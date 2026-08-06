"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  TrendingUp, CheckCircle2, Clock, 
  Scissors, Package, Box, Loader2, X, Eye, ImageIcon, Activity, Percent, Calendar, History, Check, Archive, Trophy, IndianRupee, ShoppingBag
} from "lucide-react";
import { collection, collectionGroup, getDocs, query, doc, getDoc, where } from "firebase/firestore";

// Helper to format currency
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Math.round(amount)); 
};

// Safe date parser
const getTime = (dateVal: any) => {
  if (!dateVal) return 0;
  if (typeof dateVal.toMillis === 'function') return dateVal.toMillis();
  if (typeof dateVal === 'string' || typeof dateVal === 'number') return new Date(dateVal).getTime();
  return 0;
};

// Get the upcoming Sunday
const getNextSunday = () => {
  const d = new Date();
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7));
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

// REUSABLE VIEW BADGE FOR MOBILE UX
const ViewBadge = () => (
  <div className="flex items-center gap-1 px-1.5 md:px-2 py-1 bg-white border border-[#0A0A0A]/10 text-[#0A0A0A]/40 group-hover:border-[#0A3622]/40 group-hover:text-[#0A3622] group-hover:bg-[#0A3622]/5 transition-all rounded-sm text-[6px] md:text-[7px] font-bold uppercase tracking-[0.2em] shadow-sm">
    View <Eye size={8} className="hidden sm:block" />
  </div>
);

export default function CollabDashboardOverview() {
  const [isLoading, setIsLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState("");
  const [collabName, setCollabName] = useState("");

  const [dbCache, setDbCache] = useState<{orders: any[], products: any[]}>({
    orders: [], products: []
  });

  const [detailView, setDetailView] = useState<{
    title: string;
    description: string;
    type: 'orders' | 'products';
    data: any[];
  } | null>(null);

  const [inventory, setInventory] = useState({ women: 0, men: 0, kids: 0, designer: 0, total: 0, live: 0 });
  const [ordersSummary, setOrdersSummary] = useState({ active: 0, priority: 0, pendingDispatch: 0, dispatched: 0, inTransit: 0 });
  
  const [stats, setStats] = useState({
    currentGross: 0,
    currentOrders: 0,
    currentPlatformFee: 0,
    currentNet: 0,
    lifetimeGross: 0,
    lifetimeOrders: 0,
    lifetimePlatformFee: 0,
    lifetimeNet: 0,
    commissionRate: 15,
    totalSettled: 0,
    pendingPayout: 0,
    avgValue: 0
  });

  const [lastSettlementTime, setLastSettlementTime] = useState<number>(0);
  const [settlementHistory, setSettlementHistory] = useState<any[]>([]);

  const nextSettlementDate = getNextSunday();

  useEffect(() => {
    const today = new Date();
    setCurrentDate(today.toLocaleDateString('en-GB'));

    const fetchLiveMetrics = async () => {
      try {
        const collabId = localStorage.getItem("collab_session");
        const storedBrand = localStorage.getItem("collab_name");
        
        if (!collabId || !storedBrand) {
          setIsLoading(false);
          return;
        }
        
        setCollabName(storedBrand);
        const upperBrand = storedBrand.toUpperCase();

        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        const collabDocRef = doc(db, "collab_applications", collabId);
        const collabDocSnap = await getDoc(collabDocRef);
        
        let collabCommission = 15;
        let totalSettled = 0;
        let lastSettlement = 0;
        
        if (collabDocSnap.exists()) {
          const cData = collabDocSnap.data();
          collabCommission = cData.commissionRate ?? 15; 
          totalSettled = cData.totalSettledAmount || 0; 
          lastSettlement = cData.lastSettlementDate ? new Date(cData.lastSettlementDate).getTime() : 0;
          setLastSettlementTime(lastSettlement);
        }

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

        const ordersQuery = query(collectionGroup(db, "orders"));
        const ordersSnap = await getDocs(ordersQuery);
        
        let allOrders: any[] = [];
        let lGross = 0, lOrders = 0, cGross = 0, cOrders = 0;
        let activeOrd = 0, priorityOrd = 0, pDispatch = 0, dToday = 0, iTransit = 0;
        const todayString = today.toDateString();

        ordersSnap.forEach((doc) => {
          const data = { id: doc.id, ...doc.data() } as any;
          
          // STRICT EXCLUSION OF CUSTOM/BESPOKE ORDERS
          const isCustomOrder = data.orderType === "custom" || data.isCustom === true || data.isBespoke === true;
          if (isCustomOrder) return; 

          const status = (data.status || "pending").toLowerCase();
          
          let myOrderTotal = 0;
          let myItemsCount = 0;
          let isMyOrder = false;

          if (data.items && Array.isArray(data.items)) {
            data.items.forEach((item: any) => {
              if ((item.brandName || item.brand || "").toUpperCase() === upperBrand) {
                isMyOrder = true;
                myOrderTotal += ((item.price || 0) * (item.quantity || 1));
                myItemsCount += (item.quantity || 1);
              }
            });
          } else {
             if ((data.brandName || data.brand || "").toUpperCase() === upperBrand) {
               isMyOrder = true;
               myOrderTotal = (data.totalAmount || 0);
               myItemsCount = 1;
             }
          }

          if (!isMyOrder) return; 

          data._myTotal = myOrderTotal;
          data._myItems = myItemsCount;
          allOrders.push(data);

          if (!status.includes("return") && !status.includes("cancel") && !status.includes("reject")) {
            lGross += myOrderTotal;
            lOrders += myItemsCount;

            const orderTime = getTime(data.createdAt);
            if (orderTime > lastSettlement) {
              cGross += myOrderTotal;
              cOrders += myItemsCount;
            }
          }

          if (status === "pending" || status === "processing" || status === "confirmed") {
            pDispatch++;
            activeOrd++;
            if (myOrderTotal >= 10000) priorityOrd++; 
          }
          
          if (status === "dispatched") {
            iTransit++;
            activeOrd++;
            if (data.dispatchedAt && new Date(data.dispatchedAt).toDateString() === todayString) dToday++;
          }
        });

        const historyQuery = query(collection(db, "collab_settlements"), where("collabId", "==", collabId));
        const historySnap = await getDocs(historyQuery);
        
        // FIX: Added 'as any' to bypass TypeScript error during Vercel build
        const historyData = historySnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
        
        // FIX: Explicitly set 'a' and 'b' to 'any'
        historyData.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        setSettlementHistory(historyData);

        setDbCache({
          orders: allOrders.sort((a, b) => getTime(b.createdAt) - getTime(a.createdAt)),
          products: allProducts.sort((a, b) => getTime(b.createdAt) - getTime(a.createdAt))
        });

        const lPlatformFee = lGross * (collabCommission / 100);
        const lNet = lGross - lPlatformFee;
        
        const cPlatformFee = cGross * (collabCommission / 100);
        const cNet = cGross - cPlatformFee;
        
        const pending = lNet - totalSettled;

        setStats({
          currentGross: cGross,
          currentOrders: cOrders,
          currentPlatformFee: cPlatformFee,
          currentNet: cNet,
          lifetimeGross: lGross,
          lifetimeOrders: lOrders,
          lifetimePlatformFee: lPlatformFee,
          lifetimeNet: lNet,
          commissionRate: collabCommission,
          totalSettled: totalSettled,
          pendingPayout: pending > 0 ? pending : 0,
          avgValue: lOrders > 0 ? (lGross / lOrders) : 0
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
      <div className="h-full w-full flex flex-col items-center justify-center text-[#0A0A0A]/40 pb-32">
        <Loader2 size={32} className="animate-spin mb-4" />
        <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Syncing Vendor Telemetry...</span>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="max-w-[1400px] w-full pb-20 relative mx-auto">
      
      {/* HEADER */}
      <header className="mb-8 md:mb-12 flex flex-col md:flex-row md:justify-between md:items-end gap-4 border-b border-[#0A0A0A]/10 pb-6 md:pb-8">
        <div>
          <h2 className="text-2xl md:text-4xl font-light tracking-[0.2em] uppercase mb-2 md:mb-3 text-[#0A0A0A]">
            Vendor Overview
          </h2>
          <p className="text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Command Center: Isolated metrics for {collabName}.
          </p>
        </div>
        <div className="flex flex-col items-start md:items-end">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">System Live</span>
          </div>
          <span className="text-[9px] md:text-[10px] tracking-widest text-[#0A0A0A]/40">{currentDate}</span>
        </div>
      </header>

      {/* --- 1. CURRENT BILLING CYCLE --- */}
      <div className="mb-8">
        <div className="flex justify-between items-end mb-4">
          <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 md:ml-1">Current Billing Cycle</h3>
          <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1.5">
            <Calendar size={12} className="hidden sm:block" /> Next Settlement: {nextSettlementDate}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
          <div 
            onClick={() => openDetail("Current Sales Revenue", "Total value of items sold since last settlement.", "orders", o => getTime(o.createdAt) > lastSettlementTime && !o.status?.toLowerCase().includes("return") && !o.status?.toLowerCase().includes("cancel"))}
            className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 shadow-sm hover:shadow-md hover:border-[#0A0A0A]/30 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors flex items-center gap-2">
                <TrendingUp size={12} /> Gross Sales
              </span>
              <ViewBadge />
            </div>
            <span className="text-xl md:text-2xl font-light tracking-wider text-[#0A0A0A]">{formatCurrency(stats.currentGross)}</span>
          </div>

          <div className="bg-[#0A0A0A]/5 border border-[#0A0A0A]/10 p-5 md:p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 opacity-5"><Percent size={100} /></div>
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 z-10 flex items-center gap-2 mb-4">
               Platform Fee ({stats.commissionRate}%)
            </span>
            <span className="text-xl md:text-2xl font-light tracking-wider text-[#0A0A0A]/60 z-10">- {formatCurrency(stats.currentPlatformFee)}</span>
          </div>
          
          <div className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 shadow-sm flex flex-col justify-between">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-2 mb-4">
              <CheckCircle2 size={12} /> Net Earnings
            </span>
            <span className="text-xl md:text-2xl font-bold tracking-wider text-[#0A0A0A]">{formatCurrency(stats.currentNet)}</span>
          </div>

          <div className="bg-green-50 border border-green-200 p-5 md:p-6 shadow-sm flex flex-col justify-between">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-green-700 flex items-center gap-2 mb-4">
              <IndianRupee size={12} /> Pending Settlement
            </span>
            <span className="text-xl md:text-2xl font-bold tracking-wider text-green-700">{formatCurrency(stats.pendingPayout)}</span>
          </div>
        </div>
      </div>

      {/* --- 2. LIFETIME PERFORMANCE --- */}
      <div className="mb-8">
        <div className="flex justify-between items-end mb-4 md:ml-1">
          <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Lifetime Performance</h3>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
          <div className="bg-[#FAFAFA] border border-[#0A0A0A]/10 p-5 md:p-6 shadow-sm rounded-sm flex flex-col gap-2">
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-2">
              <Archive size={12} /> Lifetime Gross
            </span>
            <span className="text-lg md:text-xl font-medium text-[#0A0A0A]">₹ {Math.round(stats.lifetimeGross).toLocaleString('en-IN')}</span>
          </div>
          
          <div className="bg-[#FAFAFA] border border-[#0A0A0A]/10 p-5 md:p-6 shadow-sm rounded-sm flex flex-col gap-2">
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-2">
              <ShoppingBag size={12} /> Lifetime Orders
            </span>
            <span className="text-lg md:text-xl font-medium text-[#0A0A0A]">{stats.lifetimeOrders}</span>
          </div>

          <div className="bg-[#FAFAFA] border border-[#0A0A0A]/10 p-5 md:p-6 shadow-sm rounded-sm flex flex-col gap-2">
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-2">
              <Percent size={12} /> Lifetime Platform Cut
            </span>
            <span className="text-lg md:text-xl font-medium text-[#0A0A0A]">₹ {Math.round(stats.lifetimePlatformFee).toLocaleString('en-IN')}</span>
          </div>

          <div className="bg-[#FAFAFA] border border-[#0A0A0A]/10 p-5 md:p-6 shadow-sm rounded-sm flex flex-col gap-2">
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-2">
              <Trophy size={12} /> Lifetime Net Earnings
            </span>
            <span className="text-lg md:text-xl font-medium text-[#0A0A0A]">₹ {Math.round(stats.lifetimeNet).toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* --- 3. SETTLEMENT LEDGER --- */}
      <div className="mb-8 bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm overflow-hidden">
        <div className="p-4 md:p-6 border-b border-[#0A0A0A]/10 bg-[#FAFAFA] flex items-center gap-2">
          <History size={14} className="text-[#0A0A0A]/40" />
          <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Settlement Ledger</h3>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead>
              <tr className="border-b border-[#0A0A0A]/5 bg-[#FAFAFA]/50">
                <th className="py-3 md:py-4 px-4 md:px-6 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Date Processed</th>
                <th className="py-3 md:py-4 px-4 md:px-6 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Reference ID</th>
                <th className="py-3 md:py-4 px-4 md:px-6 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Amount Settled</th>
                <th className="py-3 md:py-4 px-4 md:px-6 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A0A0A]/5">
              {settlementHistory.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 md:py-10 text-center text-[9px] md:text-[10px] uppercase tracking-widest text-[#0A0A0A]/40 font-bold">
                    No settlements processed yet.
                  </td>
                </tr>
              ) : (
                settlementHistory.map((record, idx) => (
                  <tr key={idx} className="hover:bg-[#FAFAFA] transition-colors">
                    <td className="py-3 md:py-4 px-4 md:px-6 text-[10px] md:text-xs font-bold text-[#0A0A0A] uppercase tracking-widest">
                      {new Date(record.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-3 md:py-4 px-4 md:px-6 text-[10px] md:text-xs font-medium text-[#0A0A0A]/60 font-mono tracking-widest">
                      {record.referenceId}
                    </td>
                    <td className="py-3 md:py-4 px-4 md:px-6 text-xs md:text-sm font-light text-[#0A0A0A]">
                      ₹ {Math.round(record.amount).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 md:py-4 px-4 md:px-6 text-right">
                      <span className="inline-flex items-center gap-1.5 px-2 md:px-2.5 py-1 rounded-sm bg-[#0A3622]/10 border border-[#0A3622]/20 text-[7px] md:text-[8px] font-bold uppercase tracking-widest text-[#0A3622]">
                        <Check size={10} /> Cleared
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- 4. MIDDLE ROW: ATELIER & ANALYTICS --- */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6 mb-4 md:mb-6">
        
        {/* VENDOR ATELIER */}
        <div className="bg-white border border-[#0A0A0A]/10 p-5 md:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-6 md:mb-8 border-b border-[#0A0A0A]/5 pb-4">
            <Scissors size={14} className="text-[#0A0A0A]" />
            <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Order Stream</h3>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:gap-0 lg:divide-x divide-[#0A0A0A]/5">
            <div onClick={() => openDetail("Active Orders", "All unfulfilled orders currently in your production.", "orders", o => o.status === "pending" || o.status === "processing" || o.status === "Confirmed" || o.status === "dispatched")} className="flex flex-col cursor-pointer group lg:pr-4">
              <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1 md:mb-2">
                <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{ordersSummary.active}</span>
                <ViewBadge />
              </div>
              <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors leading-tight">Active Orders</span>
            </div>
            
            <div onClick={() => openDetail("Priority Fulfillment", "High-value orders requiring expedited delivery.", "orders", o => (o._myTotal || 0) >= 10000)} className="flex flex-col lg:pl-6 cursor-pointer group lg:pr-4">
              <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1 md:mb-2">
                <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{ordersSummary.priority}</span>
                <ViewBadge />
              </div>
              <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors leading-tight">Priority Fulfillment</span>
            </div>
          </div>
        </div>

        {/* VENDOR ANALYTICS */}
        <div className="bg-white border border-[#0A0A0A]/10 p-5 md:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-6 md:mb-8 border-b border-[#0A0A0A]/5 pb-4">
            <Activity size={14} className="text-[#0A0A0A]" />
            <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Vendor Analytics</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4 md:gap-y-0 md:gap-x-0 md:divide-x divide-[#0A0A0A]/5">
            <div onClick={() => openDetail("Total Uploads", "Total products submitted to Harisha Designers.", "products", () => true)} className="flex flex-col cursor-pointer group md:pr-4">
              <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1 md:mb-2">
                <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{inventory.total}</span>
                <ViewBadge />
              </div>
              <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors leading-tight">Total Uploads</span>
            </div>
            
            <div onClick={() => openDetail("Live SKUs", "Products approved and active on storefront.", "products", p => p.status !== "rejected" && p.status !== "pending")} className="flex flex-col md:pl-6 cursor-pointer group md:pr-4">
              <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1 md:mb-2">
                <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{inventory.live}</span>
                <ViewBadge />
              </div>
              <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors leading-tight">Live SKUs</span>
            </div>
            
            <div className="flex flex-col col-span-2 md:col-span-1 md:pl-6">
              <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] mb-1 md:mb-2">{formatCurrency(stats.avgValue)}</span>
              <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 leading-tight">Avg. Item Value</span>
            </div>
          </div>
        </div>
      </div>

      {/* --- 5. BOTTOM ROW: LOGISTICS & INVENTORY --- */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
        
        {/* GLOBAL LOGISTICS */}
        <div className="bg-white border border-[#0A0A0A]/10 p-5 md:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-6 md:mb-8 border-b border-[#0A0A0A]/5 pb-4">
            <Package size={14} className="text-[#0A0A0A]" />
            <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Fulfillment Pipeline</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4 md:gap-y-0 md:gap-x-0 md:divide-x divide-[#0A0A0A]/5">
            <div onClick={() => openDetail("Pending Dispatch", "Orders queued for waybill generation.", "orders", o => o.status === "pending" || o.status === "processing" || o.status === "Confirmed")} className="flex flex-col cursor-pointer group md:pr-4">
              <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1 md:mb-2">
                 <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{ordersSummary.pendingDispatch}</span>
                 <ViewBadge />
              </div>
              <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors leading-tight">Pending Dispatch</span>
            </div>
            
            <div onClick={() => openDetail("Dispatched Today", "Packages handed over to carrier today.", "orders", o => o.status === "dispatched" && new Date(o.dispatchedAt).toDateString() === new Date().toDateString())} className="flex flex-col md:pl-6 cursor-pointer group md:pr-4">
              <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1 md:mb-2">
                 <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{ordersSummary.dispatched}</span>
                 <ViewBadge />
              </div>
              <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors leading-tight">Dispatched Today</span>
            </div>
            
            <div onClick={() => openDetail("In Transit", "Packages currently out for delivery.", "orders", o => o.status === "dispatched")} className="flex flex-col col-span-2 md:col-span-1 md:pl-6 cursor-pointer group">
              <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1 md:mb-2">
                 <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{ordersSummary.inTransit}</span>
                 <ViewBadge />
              </div>
              <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors leading-tight">In Transit</span>
            </div>
          </div>
        </div>

        {/* INVENTORY SKUS */}
        <div className="bg-white border border-[#0A0A0A]/10 p-5 md:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-6 md:mb-8 border-b border-[#0A0A0A]/5 pb-4">
            <Box size={14} className="text-[#0A0A0A]" />
            <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Catalog Dispersion</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-4 md:gap-y-0 md:gap-x-0 md:divide-x divide-[#0A0A0A]/5">
            <div onClick={() => openDetail("Women's Collection", "Your uploads categorized under Women.", "products", p => p.department?.toLowerCase().includes("women") || p.category?.toLowerCase().includes("women"))} className="flex flex-col cursor-pointer group md:pr-4">
              <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1 md:mb-2">
                <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{inventory.women}</span>
                <ViewBadge />
              </div>
              <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors leading-tight">Women</span>
            </div>
            
            <div onClick={() => openDetail("Men's Collection", "Your uploads categorized under Men.", "products", p => p.department?.toLowerCase().includes("men") || p.category?.toLowerCase().includes("men"))} className="flex flex-col md:pl-4 cursor-pointer group md:pr-4">
              <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1 md:mb-2">
                <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{inventory.men}</span>
                <ViewBadge />
              </div>
              <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors leading-tight">Men</span>
            </div>
            
            <div onClick={() => openDetail("Kids Collection", "Your uploads categorized under Kids.", "products", p => p.department?.toLowerCase().includes("kid") || p.category?.toLowerCase().includes("boy") || p.category?.toLowerCase().includes("girl"))} className="flex flex-col md:pl-4 cursor-pointer group md:pr-4">
              <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1 md:mb-2">
                <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{inventory.kids}</span>
                <ViewBadge />
              </div>
              <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors leading-tight">Kids</span>
            </div>
            
            <div onClick={() => openDetail("Designer/Other", "Exclusive couture and miscellaneous.", "products", p => p.department?.toLowerCase().includes("designer") || p.category?.toLowerCase().includes("couture"))} className="flex flex-col md:pl-4 cursor-pointer group">
              <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1 md:mb-2">
                <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors">{inventory.designer}</span>
                <ViewBadge />
              </div>
              <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors leading-tight">Designer</span>
            </div>
          </div>
        </div>

      </div>

      {/* --- DETAILED DATA EXTRACTION MODAL --- */}
      <AnimatePresence>
        {detailView && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 md:p-8 bg-[#0A0A0A]/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#FAFAFA] w-full max-w-4xl shadow-2xl flex flex-col max-h-[95vh] sm:max-h-full overflow-hidden border border-white/10 rounded-sm"
            >
              <div className="bg-[#0A0A0A] text-white px-4 md:px-8 py-4 md:py-6 flex justify-between items-center shrink-0">
                <div>
                  <h2 className="text-sm md:text-lg font-light tracking-[0.2em] uppercase flex items-center gap-2 md:gap-3">
                    <Box size={16} className="md:w-[18px] md:h-[18px]" /> {detailView.title}
                  </h2>
                  <p className="text-[8px] md:text-[10px] font-medium tracking-[0.2em] text-white/50 mt-1 uppercase">
                    {detailView.description} — {detailView.data.length} Results
                  </p>
                </div>
                <button onClick={() => setDetailView(null)} className="text-white/50 hover:text-white transition-colors bg-white/5 p-2 rounded-full">
                  <X size={16} className="md:w-[20px] md:h-[20px]" />
                </button>
              </div>

              <div className="overflow-y-auto custom-scrollbar p-4 md:p-8 flex flex-col gap-4 bg-[#FAFAFA]">
                
                {detailView.data.length === 0 ? (
                  <div className="py-12 md:py-20 flex flex-col items-center justify-center text-[#0A0A0A]/30">
                     <ImageIcon size={24} className="mb-4 md:w-[32px] md:h-[32px]" />
                     <span className="text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em]">No Data Points Found</span>
                  </div>
                ) : (
                  <>
                    {detailView.type === 'orders' && detailView.data.map((order: any, idx: number) => (
                      <div key={idx} className="flex flex-col sm:flex-row justify-between sm:items-center p-4 md:p-6 border border-[#0A0A0A]/10 bg-white shadow-sm rounded-sm hover:border-[#0A0A0A]/30 transition-colors gap-4 sm:gap-0">
                        <div>
                           <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1 block">Order {order.id}</span>
                           <h4 className="text-xs md:text-sm font-bold uppercase tracking-wide text-[#0A0A0A]">{order.customerName || "Customer Name"}</h4>
                           <span className="text-[9px] md:text-[10px] font-medium uppercase tracking-[0.1em] text-[#0A0A0A]/60 block mt-1">
                             {new Date(getTime(order.createdAt)).toLocaleDateString()} • Status: {order.status || 'Pending'}
                           </span>
                        </div>
                        <div className="sm:text-right">
                           <span className="text-[8px] md:text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1 block">Your Subtotal</span>
                           <span className="text-base md:text-lg font-medium text-[#0A0A0A]">₹{Number(order._myTotal || 0).toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    ))}

                    {detailView.type === 'products' && detailView.data.map((product: any, idx: number) => {
                      const img = product.images?.[0] || product.variants?.[0]?.images?.[0] || "https://placehold.co/100x100/eeeeee/cccccc?text=No+Image";
                      return (
                        <div key={idx} className="flex gap-3 md:gap-4 p-3 md:p-4 border border-[#0A0A0A]/10 bg-white shadow-sm rounded-sm hover:border-[#0A0A0A]/30 transition-colors items-center">
                          <div className="w-12 h-16 md:w-16 md:h-20 bg-gray-100 rounded-sm overflow-hidden shrink-0 border border-[#0A0A0A]/5">
                             <img src={img} alt={product.title} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex flex-col flex-grow min-w-0">
                             <h4 className="text-xs md:text-sm font-bold uppercase tracking-wide text-[#0A0A0A] truncate">{product.title}</h4>
                             <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 mt-1 truncate block">
                               Status: {product.status || "Pending"} • Dept: {product.department}
                             </span>
                          </div>
                          <div className="text-right shrink-0 pl-2">
                             <span className="text-[8px] md:text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1 block">Listed Price</span>
                             <span className="text-xs md:text-sm font-medium text-[#0A0A0A]">₹{Number(product.pricing?.offerPrice || product.price || 0).toLocaleString('en-IN')}</span>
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