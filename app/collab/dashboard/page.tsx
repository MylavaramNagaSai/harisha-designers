"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  TrendingUp, CheckCircle2, Clock, 
  Scissors, Package, Box, Loader2, X, Eye, ImageIcon, Activity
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

export default function CollabDashboardOverview() {
  const [isLoading, setIsLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState("");
  const [collabName, setCollabName] = useState("");

  // --- RAW DATA CACHE FOR DETAILED VIEWS ---
  const [dbCache, setDbCache] = useState<{orders: any[], products: any[]}>({
    orders: [], products: []
  });

  // --- MODAL STATE ---
  const [detailView, setDetailView] = useState<{
    title: string;
    description: string;
    type: 'orders' | 'products';
    data: any[];
  } | null>(null);

  // Computed Metric States
  const [inventory, setInventory] = useState({ women: 0, men: 0, kids: 0, designer: 0, total: 0, live: 0 });
  const [revenue, setRevenue] = useState({ total: 0, itemsSold: 0, pending: 0, avgValue: 0 });
  const [ordersSummary, setOrdersSummary] = useState({ active: 0, priority: 0, pendingDispatch: 0, dispatched: 0, inTransit: 0 });

  useEffect(() => {
    const today = new Date();
    setCurrentDate(today.toLocaleDateString('en-GB'));

    const fetchLiveMetrics = async () => {
      try {
        const storedBrand = localStorage.getItem("collab_name");
        if (!storedBrand) {
          setIsLoading(false);
          return;
        }
        setCollabName(storedBrand);
        const upperBrand = storedBrand.toUpperCase();

        // 1. FETCH PRODUCTS (STRICTLY FILTERED BY COLLAB)
        const productsSnap = await getDocs(collection(db, "products"));
        let allProducts: any[] = [];
        let w = 0, m = 0, k = 0, d = 0, t = 0, live = 0;

        productsSnap.forEach(doc => {
          const data = { id: doc.id, ...doc.data() } as any;
          const pBrand = (data.brandName || data.brand || "").toUpperCase();
          
          if (pBrand === upperBrand) {
            allProducts.push(data);
            t++;
            if (data.status !== "rejected" && data.status !== "pending") live++;

            const category = (data.category || "").toLowerCase();
            const department = (data.department || "").toLowerCase();
            
            if (department.includes("women") || category.includes("saree") || category.includes("women")) w++;
            else if (department.includes("men") || category.includes("sherwani") || category.includes("men")) m++;
            else if (department.includes("kid") || category.includes("boy") || category.includes("girl")) k++;
            else if (department.includes("designer") || category.includes("couture")) d++;
            else w++; 
          }
        });
        setInventory({ women: w, men: m, kids: k, designer: d, total: t, live: live });

        // 2. FETCH ORDERS (B2B DEEP NESTED AGGREGATION)
        const ordersQuery = query(collectionGroup(db, "orders"));
        const ordersSnap = await getDocs(ordersQuery);
        
        let allOrders: any[] = [];
        let totalRev = 0, itemsCount = 0, pendingRev = 0, activeOrd = 0, priorityOrd = 0, pDispatch = 0, dToday = 0, iTransit = 0;
        const todayString = today.toDateString();

        ordersSnap.forEach((doc) => {
          const data = { id: doc.id, ...doc.data() } as any;
          const status = (data.status || "pending").toLowerCase();
          
          let myOrderTotal = 0;
          let myItemsCount = 0;
          let isMyOrder = false;

          // Drill into cart items to isolate this collab's share
          if (data.items && Array.isArray(data.items)) {
            data.items.forEach((item: any) => {
              if ((item.brandName || item.brand || "").toUpperCase() === upperBrand) {
                isMyOrder = true;
                myOrderTotal += ((item.price || 0) * (item.quantity || 1));
                myItemsCount += (item.quantity || 1);
              }
            });
          } else {
             // Legacy flat order check
             if ((data.brandName || data.brand || "").toUpperCase() === upperBrand) {
               isMyOrder = true;
               myOrderTotal = (data.totalAmount || 0);
               myItemsCount = 1;
             }
          }

          if (!isMyOrder) return; // Skip this order if it doesn't contain their items

          // Tag the order with isolated math so the modal displays perfectly
          data._myTotal = myOrderTotal;
          data._myItems = myItemsCount;
          allOrders.push(data);

          // Revenue Calculations (Exclude cancelled/returned)
          if (!status.includes("return") && !status.includes("cancel") && !status.includes("reject")) {
            totalRev += myOrderTotal;
            itemsCount += myItemsCount;

            if (status === "pending" || status === "processing" || status === "confirmed") {
              pendingRev += myOrderTotal;
            }
          }

          // Logistics & Order Status Counters
          if (status === "pending" || status === "processing" || status === "confirmed") {
            pDispatch++;
            activeOrd++;
            if (myOrderTotal >= 10000) priorityOrd++; // Priority for collabs is lower threshold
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
          products: allProducts.sort((a, b) => getTime(b.createdAt) - getTime(a.createdAt))
        });

        setRevenue({ 
          total: totalRev, 
          itemsSold: itemsCount, 
          pending: pendingRev, 
          avgValue: itemsCount > 0 ? (totalRev / itemsCount) : 0 
        });

        setOrdersSummary({ 
          active: activeOrd, 
          priority: priorityOrd, 
          pendingDispatch: pDispatch, 
          dispatched: dToday, 
          inTransit: iTransit 
        });

      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLiveMetrics();
  }, []);

  // --- INTERACTION HANDLERS: Opening the detailed modals ---
  const openDetail = (title: string, description: string, type: 'orders'|'products', filterFn: (item: any) => boolean) => {
    let sourceData: any[] = [];
    if (type === 'orders') sourceData = dbCache.orders;
    if (type === 'products') sourceData = dbCache.products;
    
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
        <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Syncing Vendor Telemetry...</span>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="max-w-[1400px] w-full pb-20 relative">
      
      {/* HEADER */}
      <header className="mb-12 flex justify-between items-end border-b border-[#0A0A0A]/10 pb-8">
        <div>
          <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] uppercase mb-3 text-[#0A0A0A]">
            Vendor Overview
          </h2>
          <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Command Center: Isolated metrics for {collabName}.
          </p>
        </div>
        <div className="flex flex-col items-end">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">System Live</span>
          </div>
          <span className="text-[10px] tracking-widest text-[#0A0A0A]/40">{currentDate}</span>
        </div>
      </header>

      {/* TOP ROW: FINANCIALS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div 
          onClick={() => openDetail("Total Revenue Generated", "All completed and confirmed order revenue for your items.", "orders", o => !o.status?.toLowerCase().includes("return") && !o.status?.toLowerCase().includes("cancel"))}
          className="bg-white border border-[#0A0A0A]/10 p-8 shadow-sm hover:shadow-md hover:border-[#0A0A0A]/30 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <TrendingUp size={12} className="text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors" />
              <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors">Total Revenue (YTD)</h3>
            </div>
            <Eye size={12} className="text-[#0A0A0A]/0 group-hover:text-[#0A0A0A]/20 transition-all" />
          </div>
          <span className="text-4xl font-light tracking-wider text-[#0A0A0A]">{formatCurrency(revenue.total)}</span>
        </div>
        
        <div 
          onClick={() => openDetail("Total Items Sold", "Volume of individual SKUs purchased across all orders.", "orders", o => !o.status?.toLowerCase().includes("return") && !o.status?.toLowerCase().includes("cancel"))}
          className="bg-white border border-[#0A0A0A]/10 p-8 shadow-sm hover:shadow-md hover:border-[#0A0A0A]/30 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Package size={12} className="text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors" />
              <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors">Total Items Sold</h3>
            </div>
            <Eye size={12} className="text-[#0A0A0A]/0 group-hover:text-[#0A0A0A]/20 transition-all" />
          </div>
          <span className="text-4xl font-light tracking-wider text-[#0A0A0A]">{revenue.itemsSold}</span>
        </div>

        <div 
          onClick={() => openDetail("Pending Payouts", "Revenue locked in unfulfilled or processing orders.", "orders", o => o.status === "pending" || o.status === "processing" || o.status === "Confirmed")}
          className="bg-white border border-[#0A0A0A]/10 p-8 shadow-sm hover:shadow-md hover:border-[#0A0A0A]/30 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Clock size={12} className="text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors" />
              <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors">Pending Payouts</h3>
            </div>
            <Eye size={12} className="text-[#0A0A0A]/0 group-hover:text-[#0A0A0A]/20 transition-all" />
          </div>
          <span className="text-4xl font-light tracking-wider text-[#0A0A0A]">{formatCurrency(revenue.pending)}</span>
        </div>
      </div>

      {/* MIDDLE ROW: ATELIER & ANALYTICS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        
        {/* VENDOR ATELIER */}
        <div className="bg-white border border-[#0A0A0A]/10 p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-8 border-b border-[#0A0A0A]/5 pb-4">
            <Scissors size={14} className="text-[#0A0A0A]" />
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Order Stream</h3>
          </div>
          <div className="grid grid-cols-2 divide-x divide-[#0A0A0A]/5">
            <div onClick={() => openDetail("Active Orders", "All unfulfilled orders currently in your production.", "orders", o => o.status === "pending" || o.status === "processing" || o.status === "Confirmed" || o.status === "dispatched")} className="flex flex-col cursor-pointer group pr-4">
              <span className="text-3xl font-light text-[#0A0A0A] mb-2 group-hover:text-[#0A3622] transition-colors">{ordersSummary.active}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Active Orders <Eye size={8} className="opacity-0 group-hover:opacity-100" /></span>
            </div>
            <div onClick={() => openDetail("Priority Fulfillment", "High-value orders requiring expedited delivery.", "orders", o => (o._myTotal || 0) >= 10000)} className="flex flex-col pl-6 cursor-pointer group pr-4">
              <span className="text-3xl font-light text-[#0A0A0A] mb-2 group-hover:text-[#0A3622] transition-colors">{ordersSummary.priority}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Priority Fulfillment <Eye size={8} className="opacity-0 group-hover:opacity-100" /></span>
            </div>
          </div>
        </div>

        {/* VENDOR ANALYTICS */}
        <div className="bg-white border border-[#0A0A0A]/10 p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-8 border-b border-[#0A0A0A]/5 pb-4">
            <Activity size={14} className="text-[#0A0A0A]" />
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Vendor Analytics</h3>
          </div>
          <div className="grid grid-cols-3 divide-x divide-[#0A0A0A]/5">
            <div onClick={() => openDetail("Total Uploads", "Total products submitted to Harisha Designers.", "products", () => true)} className="flex flex-col cursor-pointer group pr-4">
              <span className="text-3xl font-light text-[#0A0A0A] mb-2 group-hover:text-[#0A3622] transition-colors">{inventory.total}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Total Uploads <Eye size={8} className="opacity-0 group-hover:opacity-100" /></span>
            </div>
            <div onClick={() => openDetail("Live SKUs", "Products approved and active on storefront.", "products", p => p.status !== "rejected" && p.status !== "pending")} className="flex flex-col pl-6 cursor-pointer group pr-4">
              <span className="text-3xl font-light text-[#0A0A0A] mb-2 group-hover:text-[#0A3622] transition-colors">{inventory.live}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Live SKUs <Eye size={8} className="opacity-0 group-hover:opacity-100" /></span>
            </div>
            <div className="flex flex-col pl-6">
              <span className="text-3xl font-light text-[#0A0A0A] mb-2">{formatK(revenue.avgValue)}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Avg. Item Value</span>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM ROW: LOGISTICS & INVENTORY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* GLOBAL LOGISTICS */}
        <div className="bg-white border border-[#0A0A0A]/10 p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-8 border-b border-[#0A0A0A]/5 pb-4">
            <Package size={14} className="text-[#0A0A0A]" />
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Fulfillment Pipeline</h3>
          </div>
          <div className="grid grid-cols-3 divide-x divide-[#0A0A0A]/5">
            <div onClick={() => openDetail("Pending Dispatch", "Orders queued for waybill generation.", "orders", o => o.status === "pending" || o.status === "processing" || o.status === "Confirmed")} className="flex flex-col cursor-pointer group pr-4">
              <div className="flex items-center gap-2 mb-2">
                 <span className="text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{ordersSummary.pendingDispatch}</span>
                 <Clock size={12} className="text-[#0A0A0A]/20" />
              </div>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Pending Dispatch <Eye size={8} className="opacity-0 group-hover:opacity-100" /></span>
            </div>
            <div onClick={() => openDetail("Dispatched Today", "Packages handed over to carrier today.", "orders", o => o.status === "dispatched" && new Date(o.dispatchedAt).toDateString() === new Date().toDateString())} className="flex flex-col pl-6 cursor-pointer group pr-4">
              <div className="flex items-center gap-2 mb-2">
                 <span className="text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{ordersSummary.dispatched}</span>
                 <CheckCircle2 size={12} className="text-[#0A0A0A]/20" />
              </div>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Dispatched Today <Eye size={8} className="opacity-0 group-hover:opacity-100" /></span>
            </div>
            <div onClick={() => openDetail("In Transit", "Packages currently out for delivery.", "orders", o => o.status === "dispatched")} className="flex flex-col pl-6 cursor-pointer group">
              <div className="flex items-center gap-2 mb-2">
                 <span className="text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{ordersSummary.inTransit}</span>
                 <Package size={12} className="text-[#0A0A0A]/20" />
              </div>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">In Transit <Eye size={8} className="opacity-0 group-hover:opacity-100" /></span>
            </div>
          </div>
        </div>

        {/* INVENTORY SKUS */}
        <div className="bg-white border border-[#0A0A0A]/10 p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-8 border-b border-[#0A0A0A]/5 pb-4">
            <Box size={14} className="text-[#0A0A0A]" />
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Catalog Dispersion</h3>
          </div>
          <div className="grid grid-cols-4 divide-x divide-[#0A0A0A]/5">
            <div onClick={() => openDetail("Women's Collection", "Your uploads categorized under Women.", "products", p => p.department?.toLowerCase().includes("women") || p.category?.toLowerCase().includes("women"))} className="flex flex-col cursor-pointer group pr-2">
              <span className="text-3xl font-light text-[#0A0A0A] mb-2 group-hover:text-[#0A3622] transition-colors">{inventory.women}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Women <Eye size={8} className="opacity-0 group-hover:opacity-100" /></span>
            </div>
            <div onClick={() => openDetail("Men's Collection", "Your uploads categorized under Men.", "products", p => p.department?.toLowerCase().includes("men") || p.category?.toLowerCase().includes("men"))} className="flex flex-col pl-4 cursor-pointer group pr-2">
              <span className="text-3xl font-light text-[#0A0A0A] mb-2 group-hover:text-[#0A3622] transition-colors">{inventory.men}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Men <Eye size={8} className="opacity-0 group-hover:opacity-100" /></span>
            </div>
            <div onClick={() => openDetail("Kids Collection", "Your uploads categorized under Kids.", "products", p => p.department?.toLowerCase().includes("kid") || p.category?.toLowerCase().includes("boy") || p.category?.toLowerCase().includes("girl"))} className="flex flex-col pl-4 cursor-pointer group pr-2">
              <span className="text-3xl font-light text-[#0A0A0A] mb-2 group-hover:text-[#0A3622] transition-colors">{inventory.kids}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Kids <Eye size={8} className="opacity-0 group-hover:opacity-100" /></span>
            </div>
            <div onClick={() => openDetail("Designer/Other", "Exclusive couture and miscellaneous.", "products", p => p.department?.toLowerCase().includes("designer") || p.category?.toLowerCase().includes("couture"))} className="flex flex-col pl-4 cursor-pointer group">
              <span className="text-3xl font-light text-[#0A0A0A] mb-2 group-hover:text-[#0A3622] transition-colors">{inventory.designer}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors">Designer <Eye size={8} className="opacity-0 group-hover:opacity-100" /></span>
            </div>
          </div>
        </div>

      </div>

      {/* --- DETAILED DATA EXTRACTION MODAL --- */}
      <AnimatePresence>
        {detailView && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-[#0A0A0A]/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#FAFAFA] w-full max-w-4xl shadow-2xl flex flex-col max-h-full overflow-hidden border border-white/10 rounded-sm"
            >
              {/* Modal Header */}
              <div className="bg-[#0A0A0A] text-white px-8 py-6 flex justify-between items-center shrink-0">
                <div>
                  <h2 className="text-lg font-light tracking-[0.2em] uppercase flex items-center gap-3">
                    <Box size={18} /> {detailView.title}
                  </h2>
                  <p className="text-[10px] font-medium tracking-[0.2em] text-white/50 mt-1 uppercase">
                    {detailView.description} — {detailView.data.length} Results
                  </p>
                </div>
                <button onClick={() => setDetailView(null)} className="text-white/50 hover:text-white transition-colors bg-white/5 p-2 rounded-full">
                  <X size={20} />
                </button>
              </div>

              {/* Modal Content Area */}
              <div className="overflow-y-auto custom-scrollbar p-6 md:p-8 flex flex-col gap-4 bg-[#FAFAFA]">
                
                {detailView.data.length === 0 ? (
                  <div className="py-20 flex flex-col items-center justify-center text-[#0A0A0A]/30">
                     <ImageIcon size={32} className="mb-4" />
                     <span className="text-[10px] font-bold uppercase tracking-[0.2em]">No Data Points Found</span>
                  </div>
                ) : (
                  <>
                    {/* TYPE: ORDERS */}
                    {detailView.type === 'orders' && detailView.data.map((order: any, idx: number) => (
                      <div key={idx} className="flex flex-col md:flex-row justify-between md:items-center p-6 border border-[#0A0A0A]/10 bg-white shadow-sm rounded-sm hover:border-[#0A0A0A]/30 transition-colors">
                        <div>
                           <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1 block">Order {order.id}</span>
                           <h4 className="text-sm font-bold uppercase tracking-wide text-[#0A0A0A]">{order.customerName || "Customer Name"}</h4>
                           <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#0A0A0A]/60 block mt-1">
                             {new Date(getTime(order.createdAt)).toLocaleDateString()} • Status: {order.status || 'Pending'}
                           </span>
                        </div>
                        <div className="mt-4 md:mt-0 md:text-right">
                           <span className="text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1 block">Your Subtotal</span>
                           {/* CRITICAL: ONLY SHOWS COLLAB'S CUT, NOT THE WHOLE CART! */}
                           <span className="text-lg font-medium text-[#0A0A0A]">₹{Number(order._myTotal || 0).toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    ))}

                    {/* TYPE: PRODUCTS */}
                    {detailView.type === 'products' && detailView.data.map((product: any, idx: number) => {
                      const img = product.images?.[0] || product.variants?.[0]?.images?.[0] || "https://placehold.co/100x100/eeeeee/cccccc?text=No+Image";
                      return (
                        <div key={idx} className="flex gap-4 p-4 border border-[#0A0A0A]/10 bg-white shadow-sm rounded-sm hover:border-[#0A0A0A]/30 transition-colors items-center">
                          <div className="w-16 h-20 bg-gray-100 rounded-sm overflow-hidden shrink-0 border border-[#0A0A0A]/5">
                             <img src={img} alt={product.title} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex flex-col flex-grow">
                             <h4 className="text-sm font-bold uppercase tracking-wide text-[#0A0A0A]">{product.title}</h4>
                             <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 mt-1">
                               Status: {product.status || "Pending"} • Dept: {product.department}
                             </span>
                          </div>
                          <div className="text-right shrink-0">
                             <span className="text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1 block">Listed Price</span>
                             <span className="text-sm font-medium text-[#0A0A0A]">₹{Number(product.pricing?.offerPrice || product.price || 0).toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                      );
                    })}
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