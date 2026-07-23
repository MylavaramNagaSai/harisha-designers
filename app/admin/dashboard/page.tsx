"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  TrendingUp, CheckCircle2, Clock, 
  Scissors, Users, Package, Box, Loader2, X, Eye, ImageIcon
} from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, collectionGroup, getDocs, query } from "firebase/firestore";

// Helper to format currency
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

const formatK = (amount: number) => {
  if (amount < 1000) return `₹${amount}`;
  return `₹${(amount / 1000).toFixed(1)}k`;
};

// Safe date parser
const getTime = (dateVal: any) => {
  if (!dateVal) return 0;
  if (typeof dateVal.toMillis === 'function') return dateVal.toMillis();
  return new Date(dateVal).getTime();
};

export default function AdminDashboardOverview() {
  const [isLoading, setIsLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState("");

  // --- RAW DATA CACHE FOR DETAILED VIEWS ---
  const [dbCache, setDbCache] = useState<{orders: any[], products: any[], collabs: any[]}>({
    orders: [], products: [], collabs: []
  });

  // --- MODAL STATE ---
  const [detailView, setDetailView] = useState<{
    title: string;
    description: string;
    type: 'orders' | 'products' | 'brands' | 'collabs';
    data: any[];
  } | null>(null);

  // Computed Metric States
  const [inventory, setInventory] = useState({ women: 0, men: 0, kids: 0, designer: 0 });
  const [partners, setPartners] = useState({ active: 0, pending: 0 });
  const [revenue, setRevenue] = useState({ total: 0, advances: 0, pending: 0, partnerRevenue: 0 });
  const [ordersSummary, setOrdersSummary] = useState({ active: 0, priority: 0, fitted: 0, pendingDispatch: 0, dispatched: 0, inTransit: 0 });

  useEffect(() => {
    const today = new Date();
    setCurrentDate(today.toLocaleDateString('en-GB'));

    const fetchLiveMetrics = async () => {
      try {
        // 1. FETCH PRODUCTS
        const productsSnap = await getDocs(collection(db, "products"));
        let allProducts: any[] = [];
        let w = 0, m = 0, k = 0, d = 0;

        productsSnap.forEach(doc => {
          const data = { id: doc.id, ...doc.data() } as any;
          allProducts.push(data);

          const category = (data.category || "").toLowerCase();
          const department = (data.department || "").toLowerCase();
          
          if (department.includes("women") || category.includes("saree") || category.includes("women")) w++;
          else if (department.includes("men") || category.includes("sherwani") || category.includes("men")) m++;
          else if (department.includes("kid") || category.includes("boy") || category.includes("girl")) k++;
          else if (department.includes("designer") || category.includes("couture")) d++;
          else w++; 
        });
        setInventory({ women: w, men: m, kids: k, designer: d });

        // 2. FETCH PARTNERS
        const collabsSnap = await getDocs(collection(db, "collab_applications"));
        let allCollabs: any[] = [];
        let activeCollabs = 1; 
        let pendingCollabs = 0;
        
        collabsSnap.forEach(doc => {
          const data = { id: doc.id, ...doc.data() } as any;
          allCollabs.push(data);
          if (data.status === "approved") activeCollabs++;
          if (data.status === "pending" || data.status === "pending_review") pendingCollabs++;
        });
        setPartners({ active: activeCollabs, pending: pendingCollabs });

        // 3. FETCH ORDERS
        const ordersQuery = query(collectionGroup(db, "orders"));
        const ordersSnap = await getDocs(ordersQuery);
        
        let allOrders: any[] = [];
        let totalRev = 0, partnerRev = 0, activeOrd = 0, priorityOrd = 0, pDispatch = 0, dToday = 0, iTransit = 0;
        const todayString = today.toDateString();

        ordersSnap.forEach((doc) => {
          const data = { id: doc.id, ...doc.data() } as any;
          allOrders.push(data);
          const status = (data.status || "pending").toLowerCase();
          
          if (!status.includes("return") && !status.includes("cancel") && !status.includes("reject")) {
            totalRev += (data.totalAmount || 0);
          }

          let hasPartnerItem = false;
          if (data.items && Array.isArray(data.items)) {
            data.items.forEach((item: any) => {
              const brand = (item.brandName || item.brand || "Harisha Designers").toUpperCase();
              if (brand !== "HARISHA DESIGNERS") {
                partnerRev += ((item.price || 0) * (item.quantity || 1));
                hasPartnerItem = true;
              }
            });
          } else {
            const brand = (data.brandName || data.brand || "Harisha Designers").toUpperCase();
            if (brand !== "HARISHA DESIGNERS" && !status.includes("return") && !status.includes("cancel")) {
              partnerRev += (data.totalAmount || 0);
              hasPartnerItem = true;
            }
          }
          data._isPartnerOrder = hasPartnerItem; // tag for easy filtering later

          if (status === "pending" || status === "processing" || status === "confirmed") {
            pDispatch++;
            activeOrd++;
            if ((data.totalAmount || 0) >= 15000) priorityOrd++; 
          }
          
          if (status === "dispatched") {
            iTransit++;
            activeOrd++;
            if (data.dispatchedAt && new Date(data.dispatchedAt).toDateString() === todayString) dToday++;
          }
        });

        // Save raw data to cache
        setDbCache({
          orders: allOrders.sort((a, b) => getTime(b.createdAt) - getTime(a.createdAt)),
          products: allProducts.sort((a, b) => getTime(b.createdAt) - getTime(a.createdAt)),
          collabs: allCollabs.sort((a, b) => getTime(b.createdAt) - getTime(a.createdAt))
        });

        setRevenue({ total: totalRev, advances: totalRev * 0.4, pending: totalRev * 0.1, partnerRevenue: partnerRev });
        setOrdersSummary({ active: activeOrd, priority: priorityOrd, fitted: 0, pendingDispatch: pDispatch, dispatched: dToday, inTransit: iTransit });

      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLiveMetrics();
  }, []);

  // --- INTERACTION HANDLERS: Opening the detailed modals ---
  const openDetail = (title: string, description: string, type: 'orders'|'products'|'brands'|'collabs', filterFn: (item: any) => boolean) => {
    let sourceData: any[] = [];
    if (type === 'orders') sourceData = dbCache.orders;
    if (type === 'products') sourceData = dbCache.products;
    if (type === 'collabs') sourceData = dbCache.collabs;
    
    // For brands, we derive unique names from products
    if (type === 'brands') {
      const brandSet = new Set(dbCache.products.map(p => p.brandName || p.brand || "Harisha Designers"));
      sourceData = Array.from(brandSet).map(name => ({ name }));
    }

    setDetailView({
      title,
      description,
      type,
      data: sourceData.filter(filterFn)
    });
  };

  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center text-[#0A0A0A]/40 pb-32">
        <Loader2 size={32} className="animate-spin mb-4" />
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-center px-4">Aggregating Live Telemetry...</span>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} 
      // Added horizontal padding for mobile screens
      className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-20 relative"
    >
      
      {/* HEADER: Flex-col on mobile, Flex-row on desktop */}
      <header className="mb-8 md:mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 md:gap-0 border-b border-[#0A0A0A]/10 pb-6 md:pb-8">
        <div>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-light tracking-[0.2em] uppercase mb-2 md:mb-3 text-[#0A0A0A]">
            Atelier Overview
          </h2>
          <p className="text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Command Center: Master aggregated metrics across all departments.
          </p>
        </div>
        <div className="flex flex-col items-start md:items-end">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">System Live</span>
          </div>
          <span className="text-[10px] tracking-widest text-[#0A0A0A]/40">{currentDate}</span>
        </div>
      </header>

      {/* TOP ROW: FINANCIALS - Stacks on mobile */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6">
        <div 
          onClick={() => openDetail("Total Revenue Breakdown", "All completed and confirmed orders generating income.", "orders", o => !o.status?.toLowerCase().includes("return") && !o.status?.toLowerCase().includes("cancel"))}
          className="bg-white border border-[#0A0A0A]/10 p-6 lg:p-8 shadow-sm hover:shadow-md hover:border-[#0A0A0A]/30 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <div className="flex items-center gap-2">
              <TrendingUp size={12} className="text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors" />
              <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors truncate">Total Revenue (YTD)</h3>
            </div>
            <Eye size={12} className="text-[#0A0A0A]/0 group-hover:text-[#0A0A0A]/20 transition-all flex-shrink-0" />
          </div>
          <span className="text-2xl md:text-3xl lg:text-4xl font-light tracking-wider text-[#0A0A0A] block truncate">{formatCurrency(revenue.total)}</span>
        </div>
        
        <div 
          onClick={() => openDetail("Advances Secured", "40% upfront payments calculated from live bespoke orders.", "orders", o => !o.status?.toLowerCase().includes("return"))}
          className="bg-white border border-[#0A0A0A]/10 p-6 lg:p-8 shadow-sm hover:shadow-md hover:border-[#0A0A0A]/30 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <div className="flex items-center gap-2">
              <Clock size={12} className="text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors" />
              <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors truncate">Advances Secured</h3>
            </div>
            <Eye size={12} className="text-[#0A0A0A]/0 group-hover:text-[#0A0A0A]/20 transition-all flex-shrink-0" />
          </div>
          <span className="text-2xl md:text-3xl lg:text-4xl font-light tracking-wider text-[#0A0A0A] block truncate">{formatCurrency(revenue.advances)}</span>
        </div>

        <div 
          onClick={() => openDetail("Pending Collections", "Remaining balances to be collected upon fulfillment.", "orders", o => o.status === "pending" || o.status === "processing" || o.status === "Confirmed")}
          className="bg-white border border-[#0A0A0A]/10 p-6 lg:p-8 shadow-sm hover:shadow-md hover:border-[#0A0A0A]/30 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <div className="flex items-center gap-2">
              <Clock size={12} className="text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors" />
              <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors truncate">Pending Collections</h3>
            </div>
            <Eye size={12} className="text-[#0A0A0A]/0 group-hover:text-[#0A0A0A]/20 transition-all flex-shrink-0" />
          </div>
          <span className="text-2xl md:text-3xl lg:text-4xl font-light tracking-wider text-[#0A0A0A] block truncate">{formatCurrency(revenue.pending)}</span>
        </div>
      </div>

      {/* MIDDLE ROW: ATELIER & PARTNERS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-6">
        
        {/* BESPOKE ATELIER */}
        <div className="bg-white border border-[#0A0A0A]/10 p-6 lg:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-6 md:mb-8 border-b border-[#0A0A0A]/5 pb-4">
            <Scissors size={14} className="text-[#0A0A0A]" />
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Bespoke Atelier</h3>
          </div>
          {/* Inner Grid: Stacks on mobile, inline on tablets/desktops */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-0 sm:divide-x divide-[#0A0A0A]/5">
            <div onClick={() => openDetail("Active Orders", "All unfulfilled orders currently in production.", "orders", o => o.status === "pending" || o.status === "processing" || o.status === "Confirmed" || o.status === "dispatched")} className="flex flex-col cursor-pointer group sm:pr-4 lg:pr-6">
              <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] mb-1 md:mb-2 group-hover:text-[#0A3622] transition-colors">{ordersSummary.active}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Active Orders <Eye size={8} className="opacity-0 group-hover:opacity-100 hidden sm:block" /></span>
            </div>
            <div onClick={() => openDetail("Priority Delivery", "High-value orders exceeding ₹15,000.", "orders", o => (o.totalAmount || 0) >= 15000)} className="flex flex-col cursor-pointer group sm:px-4 lg:px-6">
              <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] mb-1 md:mb-2 group-hover:text-[#0A3622] transition-colors">{ordersSummary.priority}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Priority Delivery <Eye size={8} className="opacity-0 group-hover:opacity-100 hidden sm:block" /></span>
            </div>
            <div className="flex flex-col sm:pl-4 lg:pl-6">
              <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] mb-1 md:mb-2">{ordersSummary.fitted}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Fitted Today</span>
            </div>
          </div>
        </div>

        {/* PARTNER NETWORK */}
        <div className="bg-white border border-[#0A0A0A]/10 p-6 lg:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-6 md:mb-8 border-b border-[#0A0A0A]/5 pb-4">
            <Users size={14} className="text-[#0A0A0A]" />
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Partner Network</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-0 sm:divide-x divide-[#0A0A0A]/5">
            <div onClick={() => openDetail("Active Brands", "Unique designers hosting inventory.", "brands", () => true)} className="flex flex-col cursor-pointer group sm:pr-4 lg:pr-6">
              <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] mb-1 md:mb-2 group-hover:text-[#0A3622] transition-colors">{partners.active}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Active Brands <Eye size={8} className="opacity-0 group-hover:opacity-100 hidden sm:block" /></span>
            </div>
            <div onClick={() => openDetail("Applications", "Collaborators pending admin review.", "collabs", c => c.status === "pending" || c.status === "pending_review")} className="flex flex-col cursor-pointer group sm:px-4 lg:px-6">
              <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] mb-1 md:mb-2 group-hover:text-[#0A3622] transition-colors">{partners.pending}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Applications <Eye size={8} className="opacity-0 group-hover:opacity-100 hidden sm:block" /></span>
            </div>
            <div onClick={() => openDetail("Partner Revenue", "Revenue generated by third-party designers.", "orders", o => o._isPartnerOrder)} className="flex flex-col cursor-pointer group sm:pl-4 lg:pl-6">
              <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] mb-1 md:mb-2 group-hover:text-[#0A3622] transition-colors">{formatK(revenue.partnerRevenue)}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Partner Revenue <Eye size={8} className="opacity-0 group-hover:opacity-100 hidden sm:block" /></span>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM ROW: LOGISTICS & INVENTORY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        
        {/* GLOBAL LOGISTICS */}
        <div className="bg-white border border-[#0A0A0A]/10 p-6 lg:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-6 md:mb-8 border-b border-[#0A0A0A]/5 pb-4">
            <Package size={14} className="text-[#0A0A0A]" />
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Global Logistics</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-0 sm:divide-x divide-[#0A0A0A]/5">
            <div onClick={() => openDetail("Pending Dispatch", "Orders queued for waybill generation.", "orders", o => o.status === "pending" || o.status === "processing" || o.status === "Confirmed")} className="flex flex-col cursor-pointer group sm:pr-4 lg:pr-6">
              <div className="flex items-center gap-2 mb-1 md:mb-2">
                 <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{ordersSummary.pendingDispatch}</span>
                 <Clock size={12} className="text-[#0A0A0A]/20" />
              </div>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Pending Dispatch <Eye size={8} className="opacity-0 group-hover:opacity-100 hidden sm:block" /></span>
            </div>
            <div onClick={() => openDetail("Dispatched Today", "Packages handed over to carrier today.", "orders", o => o.status === "dispatched" && new Date(o.dispatchedAt).toDateString() === new Date().toDateString())} className="flex flex-col cursor-pointer group sm:px-4 lg:px-6">
              <div className="flex items-center gap-2 mb-1 md:mb-2">
                 <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{ordersSummary.dispatched}</span>
                 <CheckCircle2 size={12} className="text-[#0A0A0A]/20" />
              </div>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Dispatched Today <Eye size={8} className="opacity-0 group-hover:opacity-100 hidden sm:block" /></span>
            </div>
            <div onClick={() => openDetail("In Transit", "Packages currently out for delivery.", "orders", o => o.status === "dispatched")} className="flex flex-col cursor-pointer group sm:pl-4 lg:pl-6">
              <div className="flex items-center gap-2 mb-1 md:mb-2">
                 <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{ordersSummary.inTransit}</span>
                 <Package size={12} className="text-[#0A0A0A]/20" />
              </div>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">In Transit <Eye size={8} className="opacity-0 group-hover:opacity-100 hidden sm:block" /></span>
            </div>
          </div>
        </div>

        {/* INVENTORY SKUS */}
        <div className="bg-white border border-[#0A0A0A]/10 p-6 lg:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-6 md:mb-8 border-b border-[#0A0A0A]/5 pb-4">
            <Box size={14} className="text-[#0A0A0A]" />
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Inventory SKUs</h3>
          </div>
          {/* Inventory is 4 items. It uses a 2x2 grid on mobile/tablet, and a straight row on desktop */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x divide-[#0A0A0A]/5">
            <div onClick={() => openDetail("Women's Collection", "All products categorized under Women.", "products", p => p.department?.toLowerCase().includes("women") || p.category?.toLowerCase().includes("women"))} className="flex flex-col cursor-pointer group lg:pr-4">
              <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] mb-1 md:mb-2 group-hover:text-[#0A3622] transition-colors">{inventory.women}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Women <Eye size={8} className="opacity-0 group-hover:opacity-100 hidden lg:block" /></span>
            </div>
            <div onClick={() => openDetail("Men's Collection", "All products categorized under Men.", "products", p => p.department?.toLowerCase().includes("men") || p.category?.toLowerCase().includes("men"))} className="flex flex-col cursor-pointer group lg:px-4">
              <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] mb-1 md:mb-2 group-hover:text-[#0A3622] transition-colors">{inventory.men}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Men <Eye size={8} className="opacity-0 group-hover:opacity-100 hidden lg:block" /></span>
            </div>
            <div onClick={() => openDetail("Kids Collection", "All products categorized under Kids.", "products", p => p.department?.toLowerCase().includes("kid") || p.category?.toLowerCase().includes("boy") || p.category?.toLowerCase().includes("girl"))} className="flex flex-col cursor-pointer group lg:px-4">
              <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] mb-1 md:mb-2 group-hover:text-[#0A3622] transition-colors">{inventory.kids}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Kids <Eye size={8} className="opacity-0 group-hover:opacity-100 hidden lg:block" /></span>
            </div>
            <div onClick={() => openDetail("Designer/Other", "Exclusive couture and miscellaneous.", "products", p => p.department?.toLowerCase().includes("designer") || p.category?.toLowerCase().includes("couture"))} className="flex flex-col cursor-pointer group lg:pl-4">
              <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] mb-1 md:mb-2 group-hover:text-[#0A3622] transition-colors">{inventory.designer}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Designer <Eye size={8} className="opacity-0 group-hover:opacity-100 hidden lg:block" /></span>
            </div>
          </div>
        </div>

      </div>

      {/* --- DETAILED DATA EXTRACTION MODAL --- */}
      <AnimatePresence>
        {detailView && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-8 bg-[#0A0A0A]/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 50 }}
              className="bg-[#FAFAFA] w-full max-w-4xl shadow-2xl flex flex-col max-h-[90vh] sm:max-h-full overflow-hidden sm:rounded-sm sm:border sm:border-white/10"
            >
              {/* Modal Header */}
              <div className="bg-[#0A0A0A] text-white px-6 md:px-8 py-5 md:py-6 flex justify-between items-start sm:items-center shrink-0 gap-4">
                <div>
                  <h2 className="text-base md:text-lg font-light tracking-[0.2em] uppercase flex items-center gap-3">
                    <Box size={18} className="hidden sm:block" /> {detailView.title}
                  </h2>
                  <p className="text-[9px] md:text-[10px] font-medium tracking-[0.2em] text-white/50 mt-1 uppercase">
                    {detailView.description} — {detailView.data.length} Results
                  </p>
                </div>
                <button onClick={() => setDetailView(null)} className="text-white/50 hover:text-white transition-colors bg-white/5 p-2 rounded-full shrink-0">
                  <X size={20} />
                </button>
              </div>

              {/* Modal Content Area */}
              <div className="overflow-y-auto custom-scrollbar p-4 sm:p-6 md:p-8 flex flex-col gap-4 bg-[#FAFAFA]">
                
                {detailView.data.length === 0 ? (
                  <div className="py-20 flex flex-col items-center justify-center text-[#0A0A0A]/30">
                     <ImageIcon size={32} className="mb-4" />
                     <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-center px-4">No Data Points Found</span>
                  </div>
                ) : (
                  <>
                    {/* TYPE: ORDERS */}
                    {detailView.type === 'orders' && detailView.data.map((order: any, idx: number) => (
                      <div key={idx} className="flex flex-col sm:flex-row justify-between sm:items-center p-4 md:p-6 border border-[#0A0A0A]/10 bg-white shadow-sm rounded-sm hover:border-[#0A0A0A]/30 transition-colors gap-4 sm:gap-0">
                        <div>
                           <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1 block">Order {order.id}</span>
                           <h4 className="text-xs md:text-sm font-bold uppercase tracking-wide text-[#0A0A0A] truncate">{order.customerName || "Customer Name"}</h4>
                           <span className="text-[9px] md:text-[10px] font-medium uppercase tracking-[0.1em] text-[#0A0A0A]/60 block mt-1">
                             {new Date(getTime(order.createdAt)).toLocaleDateString()} • Status: {order.status || 'Pending'}
                           </span>
                        </div>
                        <div className="sm:text-right border-t border-[#0A0A0A]/5 sm:border-0 pt-3 sm:pt-0">
                           <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1 block">Order Value</span>
                           <span className="text-base md:text-lg font-medium text-[#0A0A0A]">₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    ))}

                    {/* TYPE: PRODUCTS */}
                    {detailView.type === 'products' && detailView.data.map((product: any, idx: number) => {
                      const img = product.images?.[0] || product.variants?.[0]?.images?.[0] || "https://placehold.co/100x100/eeeeee/cccccc?text=No+Image";
                      return (
                        <div key={idx} className="flex flex-col sm:flex-row gap-4 p-4 border border-[#0A0A0A]/10 bg-white shadow-sm rounded-sm hover:border-[#0A0A0A]/30 transition-colors sm:items-center">
                          <div className="flex gap-4 items-center flex-grow">
                            <div className="w-16 h-20 bg-gray-100 rounded-sm overflow-hidden shrink-0 border border-[#0A0A0A]/5">
                               <img src={img} alt={product.title} className="w-full h-full object-cover" />
                            </div>
                            <div className="flex flex-col">
                               <h4 className="text-xs md:text-sm font-bold uppercase tracking-wide text-[#0A0A0A] line-clamp-2">{product.title}</h4>
                               <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 mt-1 line-clamp-1">
                                 {product.brandName || product.brand || "Harisha Designers"} • Dept: {product.department}
                               </span>
                            </div>
                          </div>
                          <div className="sm:text-right shrink-0 border-t border-[#0A0A0A]/5 sm:border-0 pt-3 sm:pt-0 mt-2 sm:mt-0">
                             <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1 block">Listed Price</span>
                             <span className="text-sm font-medium text-[#0A0A0A]">₹{Number(product.pricing?.offerPrice || product.price || 0).toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                      );
                    })}

                    {/* TYPE: BRANDS OR COLLABS */}
                    {(detailView.type === 'brands' || detailView.type === 'collabs') && detailView.data.map((entity: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center p-4 md:p-6 border border-[#0A0A0A]/10 bg-white shadow-sm rounded-sm hover:border-[#0A0A0A]/30 transition-colors">
                         <div className="flex items-center gap-3 md:gap-4">
                           <div className="w-8 h-8 md:w-10 md:h-10 bg-[#0A0A0A]/5 rounded-full flex items-center justify-center text-[#0A0A0A] border border-[#0A0A0A]/10 shrink-0">
                             <Users size={14} className="md:w-4 md:h-4" />
                           </div>
                           <h4 className="text-xs md:text-sm font-bold uppercase tracking-widest text-[#0A0A0A] truncate">{entity.name || entity.brandName || "Unknown Brand"}</h4>
                         </div>
                         {entity.status && (
                           <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] px-2 md:px-3 py-1.5 bg-gray-100 rounded-sm text-[#0A0A0A]/60 whitespace-nowrap">
                             {entity.status}
                           </span>
                         )}
                      </div>
                    ))}
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}