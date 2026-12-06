"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp,
  CheckCircle2,
  Clock,
  Scissors,
  Users,
  Package,
  Box,
  Loader2,
  X,
  Eye,
  ImageIcon,
  Globe,
  ShoppingBag,
  AlertTriangle,
  IndianRupee,
  Trash2,
  AlertCircle,
} from "lucide-react";
import {
  collection,
  collectionGroup,
  getDocs,
  query,
  writeBatch,
} from "firebase/firestore";

// Helper to format currency
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatK = (amount: number) => {
  if (amount < 1000) return `₹${amount}`;
  return `₹${(amount / 1000).toFixed(1)}k`;
};

// Safe date parser
const getTime = (dateVal: any) => {
  if (!dateVal) return 0;
  if (typeof dateVal.toMillis === "function") return dateVal.toMillis();
  return new Date(dateVal).getTime();
};

// Helper to delete Firestore document refs safely in chunks (<= 400 per batch)
const deleteRefsInBatches = async (db: any, refs: any[]) => {
  const CHUNK_SIZE = 400;
  for (let i = 0; i < refs.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    refs.slice(i, i + CHUNK_SIZE).forEach((docRef) => batch.delete(docRef));
    await batch.commit();
  }
};

// REUSABLE VIEW BADGE FOR ALL SCREENS
const ViewBadge = () => (
  <div className="flex items-center gap-1 px-1.5 md:px-2 py-1 bg-white border border-[#0A0A0A]/10 text-[#0A0A0A]/40 group-hover:border-[#0A0A0A]/30 group-hover:text-[#0A0A0A] transition-all rounded-sm text-[6px] md:text-[7px] font-bold uppercase tracking-[0.2em] shadow-sm shrink-0">
    View <Eye size={8} className="hidden sm:block" />
  </div>
);

export default function AdminDashboardOverview() {
  const [isLoading, setIsLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState("");

  const [dbCache, setDbCache] = useState<{
    orders: any[];
    products: any[];
    collabs: any[];
    customOrders: any[];
  }>({
    orders: [],
    products: [],
    collabs: [],
    customOrders: [],
  });

  const [detailView, setDetailView] = useState<{
    title: string;
    description: string;
    type: "orders" | "products" | "brands" | "collabs" | "customOrders";
    data: any[];
  } | null>(null);

  const [onlineStats, setOnlineStats] = useState({
    revenue: 0,
    totalOrders: 0,
    pendingDispatch: 0,
  });
  const [customStats, setCustomStats] = useState({
    totalGenerated: 0,
    totalAdvances: 0,
    totalPending: 0,
    activeOrders: 0,
    priorityOrders: 0,
  });
  const [inventory, setInventory] = useState({
    women: 0,
    men: 0,
    kids: 0,
    designer: 0,
    total: 0,
  });
  const [partners, setPartners] = useState({
    active: 0,
    pending: 0,
    partnerRevenue: 0,
  });
  const [logistics, setLogistics] = useState({
    pendingDispatch: 0,
    dispatchedToday: 0,
    inTransit: 0,
  });

  // Reset / Delete All Modal State
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetTargets, setResetTargets] = useState({
    orders: true,
    customOrders: true,
    collabs: true,
    products: true,
  });
  const [resetConfirmText, setResetConfirmText] = useState("");
  const [isResetting, setIsResetting] = useState(false);
  const [resetProgress, setResetProgress] = useState("");

  // Consistent Atelier Toast
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  const fetchLiveMetrics = useCallback(async () => {
    try {
      const today = new Date();
      setCurrentDate(today.toLocaleDateString("en-GB"));
      const todayString = today.toDateString();

      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;

      // 1. Products / Store Inventory
      const productsSnap = await getDocs(collection(db, "products"));
      const allProducts: any[] = [];
      let w = 0,
        m = 0,
        k = 0,
        d = 0;

      productsSnap.forEach((docSnap: any) => {
        const data = { id: docSnap.id, ...docSnap.data() } as any;
        allProducts.push(data);
        const category = (data.category || "").toLowerCase();
        const department = (data.department || "").toLowerCase();

        if (
          department.includes("women") ||
          category.includes("saree") ||
          category.includes("women")
        ) {
          w++;
        } else if (
          department.includes("men") ||
          category.includes("sherwani") ||
          category.includes("men")
        ) {
          m++;
        } else if (
          department.includes("kid") ||
          category.includes("boy") ||
          category.includes("girl")
        ) {
          k++;
        } else if (
          department.includes("designer") ||
          category.includes("couture")
        ) {
          d++;
        } else {
          w++;
        }
      });
      setInventory({ women: w, men: m, kids: k, designer: d, total: productsSnap.size });

      // 2. Collaborators
      const collabsSnap = await getDocs(collection(db, "collab_applications"));
      const allCollabs: any[] = [];
      let activeCollabs = 0;
      let pendingCollabs = 0;

      collabsSnap.forEach((docSnap: any) => {
        const data = { id: docSnap.id, ...docSnap.data() } as any;
        allCollabs.push(data);
        if (data.status === "approved" || data.status === "ACTIVE") activeCollabs++;
        if (data.status === "pending" || data.status === "pending_review") pendingCollabs++;
      });

      // 3. Online Orders (collectionGroup)
      const ordersQuery = query(collectionGroup(db, "orders"));
      const ordersSnap = await getDocs(ordersQuery);

      const allOrders: any[] = [];
      let oRev = 0,
        pRev = 0,
        pDispatch = 0,
        dToday = 0,
        iTransit = 0;

      ordersSnap.forEach((docSnap: any) => {
        const data = { id: docSnap.id, ...docSnap.data() } as any;
        allOrders.push(data);
        const status = (data.status || "pending").toLowerCase();

        if (
          !status.includes("return") &&
          !status.includes("cancel") &&
          !status.includes("reject")
        ) {
          oRev += Number(data.totalAmount || 0);
        }

        let hasPartnerItem = false;
        if (data.items && Array.isArray(data.items)) {
          data.items.forEach((item: any) => {
            const brand = (item.brandName || item.brand || "Harisha Designers").toUpperCase();
            if (brand !== "HARISHA DESIGNERS") {
              pRev += Number(item.price || 0) * Number(item.quantity || 1);
              hasPartnerItem = true;
            }
          });
        } else {
          const brand = (data.brandName || data.brand || "Harisha Designers").toUpperCase();
          if (
            brand !== "HARISHA DESIGNERS" &&
            !status.includes("return") &&
            !status.includes("cancel")
          ) {
            pRev += Number(data.totalAmount || 0);
            hasPartnerItem = true;
          }
        }
        data._isPartnerOrder = hasPartnerItem;

        if (
          status === "pending" ||
          status === "processing" ||
          status === "confirmed" ||
          status === "placed"
        ) {
          pDispatch++;
        }
        if (status === "dispatched") {
          iTransit++;
          if (data.dispatchedAt && new Date(data.dispatchedAt).toDateString() === todayString) {
            dToday++;
          }
        }
      });

      setOnlineStats({
        revenue: oRev,
        totalOrders: ordersSnap.size,
        pendingDispatch: pDispatch,
      });
      setPartners({
        active: activeCollabs,
        pending: pendingCollabs,
        partnerRevenue: pRev,
      });
      setLogistics({
        pendingDispatch: pDispatch,
        dispatchedToday: dToday,
        inTransit: iTransit,
      });

      // 4. Bespoke / Custom Orders
      const customSnap = await getDocs(collection(db, "custom_orders"));
      const allCustom: any[] = [];
      let cTotal = 0,
        cAdvance = 0,
        cPending = 0,
        cActive = 0,
        cPriority = 0;

      customSnap.forEach((docSnap: any) => {
        const data = { id: docSnap.id, ...docSnap.data() } as any;
        const orderTotal = Number(data.totalAmount ?? data.total ?? 0);
        const orderAdvance = Number(data.advancePaid ?? data.advance ?? 0);
        const orderPending = Math.max(0, orderTotal - orderAdvance);

        allCustom.push({
          ...data,
          _total: orderTotal,
          _advance: orderAdvance,
          _pending: orderPending,
        });

        cTotal += orderTotal;
        cAdvance += orderAdvance;
        cPending += orderPending;
        cActive++;
        if (data.priority) cPriority++;
      });

      setCustomStats({
        totalGenerated: cTotal,
        totalAdvances: cAdvance,
        totalPending: cPending,
        activeOrders: cActive,
        priorityOrders: cPriority,
      });

      setDbCache({
        orders: allOrders.sort((a, b) => getTime(b.createdAt) - getTime(a.createdAt)),
        products: allProducts.sort((a, b) => getTime(b.createdAt) - getTime(a.createdAt)),
        collabs: allCollabs.sort((a, b) => getTime(b.createdAt) - getTime(a.createdAt)),
        customOrders: allCustom.sort((a, b) => getTime(b.createdAt) - getTime(a.createdAt)),
      });
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
      showToast("Failed to sync live dashboard metrics.", "error");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveMetrics();
  }, [fetchLiveMetrics]);

  // Open Reset Modal with all active modules pre-selected
  const openResetModal = () => {
    setResetTargets({
      orders: true,
      customOrders: true,
      collabs: true,
      products: true,
    });
    setResetConfirmText("");
    setResetProgress("");
    setShowResetModal(true);
  };

  const selectedResetCount =
    (resetTargets.orders ? dbCache.orders.length : 0) +
    (resetTargets.customOrders ? dbCache.customOrders.length : 0) +
    (resetTargets.collabs ? dbCache.collabs.length : 0) +
    (resetTargets.products ? dbCache.products.length : 0);

  const anyTargetChecked =
    resetTargets.orders ||
    resetTargets.customOrders ||
    resetTargets.collabs ||
    resetTargets.products;

  // Execute Permanent Reset to Zero Values
  const handleConfirmResetAll = async () => {
    if (!anyTargetChecked || resetConfirmText.trim().toUpperCase() !== "RESET") return;

    setIsResetting(true);
    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;
      let deletedTotal = 0;

      if (resetTargets.orders) {
        setResetProgress("Deleting online orders...");
        const ordersSnap = await getDocs(query(collectionGroup(db, "orders")));
        const refs = ordersSnap.docs.map((d) => d.ref);
        if (refs.length > 0) {
          await deleteRefsInBatches(db, refs);
          deletedTotal += refs.length;
        }
      }

      if (resetTargets.customOrders) {
        setResetProgress("Deleting bespoke custom orders...");
        const customSnap = await getDocs(collection(db, "custom_orders"));
        const refs = customSnap.docs.map((d) => d.ref);
        if (refs.length > 0) {
          await deleteRefsInBatches(db, refs);
          deletedTotal += refs.length;
        }
      }

      if (resetTargets.collabs) {
        setResetProgress("Deleting collaborator applications & partners...");
        const collabsSnap = await getDocs(collection(db, "collab_applications"));
        const refs = collabsSnap.docs.map((d) => d.ref);
        if (refs.length > 0) {
          await deleteRefsInBatches(db, refs);
          deletedTotal += refs.length;
        }
      }

      if (resetTargets.products) {
        setResetProgress("Deleting store inventory SKUs...");
        const productsSnap = await getDocs(collection(db, "products"));
        const refs = productsSnap.docs.map((d) => d.ref);
        if (refs.length > 0) {
          await deleteRefsInBatches(db, refs);
          deletedTotal += refs.length;
        }
      }

      setResetProgress("Refreshing dashboard metrics...");
      setDetailView(null);
      await fetchLiveMetrics();

      setShowResetModal(false);
      setResetConfirmText("");
      showToast(
        deletedTotal > 0
          ? `Deleted ${deletedTotal} records — selected overview metrics reset to zero.`
          : "All selected metrics are already at zero."
      );
    } catch (error) {
      console.error("Failed to reset dashboard data:", error);
      showToast("Failed to reset data. Check Firestore permissions.", "error");
    } finally {
      setIsResetting(false);
      setResetProgress("");
    }
  };

  const openDetail = (
    title: string,
    description: string,
    type: "orders" | "products" | "brands" | "collabs" | "customOrders",
    filterFn: (item: any) => boolean
  ) => {
    let sourceData: any[] = [];
    if (type === "orders") sourceData = dbCache.orders;
    if (type === "products") sourceData = dbCache.products;
    if (type === "collabs") sourceData = dbCache.collabs;
    if (type === "customOrders") sourceData = dbCache.customOrders;

    if (type === "brands") {
      const brandSet = new Set(
        dbCache.products.map((p) => p.brandName || p.brand || "Harisha Designers")
      );
      sourceData = Array.from(brandSet).map((name) => ({ name }));
    }

    setDetailView({
      title,
      description,
      type,
      data: sourceData.filter(filterFn),
    });
  };

  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center text-[#0A0A0A]/40 pb-32 bg-[#FAF8F5]">
        <Loader2 size={32} className="animate-spin mb-4" />
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-center px-4">
          Aggregating Live Telemetry...
        </span>
      </div>
    );
  }

  const totalLiveRecords =
    dbCache.orders.length +
    dbCache.customOrders.length +
    dbCache.collabs.length +
    dbCache.products.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-[1600px] 2xl:max-w-[2000px] w-full mx-auto pb-20 relative bg-[#FAF8F5]"
    >
      {/* CONSISTENT ATELIER TOAST */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            className={`fixed bottom-8 right-8 z-[600] flex items-center gap-3 px-6 py-4 rounded-sm shadow-2xl text-xs font-bold uppercase tracking-wider text-white ${
              toast.type === "success" ? "bg-[#0A3622]" : "bg-red-600"
            }`}
          >
            {toast.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER */}
      <header className="mb-8 md:mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-[#0A0A0A]/10 pb-6 md:pb-8">
        <div>
          <h2 className="text-2xl md:text-3xl lg:text-4xl 2xl:text-5xl font-light tracking-[0.2em] uppercase mb-2 md:mb-3 text-[#0A0A0A]">
            Atelier Overview
          </h2>
          <p className="text-[9px] md:text-[10px] 2xl:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Command Center: Master aggregated metrics across all departments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 md:gap-6">
          {/* DELETE / RESET ALL DATA BUTTON */}
          <button
            type="button"
            onClick={openResetModal}
            disabled={isResetting || totalLiveRecords === 0}
            className="flex items-center gap-2 bg-white hover:bg-red-50 text-red-600 border border-red-200 px-4 py-2.5 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] rounded-sm transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Trash2 size={13} /> Reset All Data
          </button>

          <div className="flex flex-col items-start md:items-end">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1.5 h-1.5 rounded-full bg-green-600 animate-pulse"></div>
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">
                System Live
              </span>
            </div>
            <span className="text-[9px] md:text-[10px] tracking-widest text-[#0A0A0A]/40">
              {currentDate}
            </span>
          </div>
        </div>
      </header>

      {/* --- SECTION 1: GLOBAL E-COMMERCE --- */}
      <div className="mb-10 md:mb-12">
        <div className="flex items-center gap-3 mb-6">
          <Globe className="text-[#0A0A0A]/40" size={16} />
          <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]">
            Global E-Commerce
          </h3>
          <div className="flex-1 h-[1px] bg-[#0A0A0A]/10 ml-4"></div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          <div
            onClick={() =>
              openDetail(
                "Global E-Commerce Revenue",
                "All completed and confirmed online orders.",
                "orders",
                (o) =>
                  !o.status?.toLowerCase().includes("return") &&
                  !o.status?.toLowerCase().includes("cancel")
              )
            }
            className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 shadow-sm hover:shadow-md hover:border-[#0A0A0A]/30 transition-all cursor-pointer group relative overflow-hidden rounded-sm flex flex-col justify-between"
          >
            <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:scale-110 transition-transform duration-500 pointer-events-none">
              <TrendingUp size={100} />
            </div>
            <div className="flex items-center gap-2 mb-4 md:mb-6">
              <ShoppingBag
                size={12}
                className="text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors"
              />
              <h3 className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors truncate">
                Total Online Revenue
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              <span className="text-2xl md:text-3xl lg:text-4xl font-light tracking-wider text-[#0A0A0A] block truncate">
                {formatCurrency(onlineStats.revenue)}
              </span>
              <ViewBadge />
            </div>
          </div>

          <div
            onClick={() =>
              openDetail(
                "Total Orders Placed",
                "Complete ledger of all online transactions.",
                "orders",
                () => true
              )
            }
            className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 shadow-sm hover:shadow-md hover:border-[#0A0A0A]/30 transition-all cursor-pointer group rounded-sm flex flex-col justify-between"
          >
            <div className="flex items-center gap-2 mb-4 md:mb-6">
              <CheckCircle2
                size={12}
                className="text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors"
              />
              <h3 className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors truncate">
                Total Orders Placed
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              <span className="text-2xl md:text-3xl lg:text-4xl font-light tracking-wider text-[#0A0A0A] block truncate">
                {onlineStats.totalOrders}
              </span>
              <ViewBadge />
            </div>
          </div>

          <div
            onClick={() =>
              openDetail(
                "Pending Dispatch",
                "Online orders queued for processing.",
                "orders",
                (o) =>
                  o.status === "pending" ||
                  o.status === "processing" ||
                  o.status === "placed" ||
                  o.status === "confirmed"
              )
            }
            className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 shadow-sm hover:shadow-md hover:border-[#0A0A0A]/30 transition-all cursor-pointer group rounded-sm sm:col-span-2 lg:col-span-1 flex flex-col justify-between"
          >
            <div className="flex items-center gap-2 mb-4 md:mb-6">
              <Clock
                size={12}
                className="text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors"
              />
              <h3 className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors truncate">
                Pending Dispatch
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              <span
                className={`text-2xl md:text-3xl lg:text-4xl font-light tracking-wider block truncate ${
                  onlineStats.pendingDispatch > 0 ? "text-[#F2A900]" : "text-[#0A0A0A]"
                }`}
              >
                {onlineStats.pendingDispatch}
              </span>
              <ViewBadge />
            </div>
          </div>
        </div>
      </div>

      {/* --- SECTION 2: BESPOKE ATELIER --- */}
      <div className="mb-10 md:mb-12">
        <div className="flex items-center gap-3 mb-6">
          <Scissors className="text-[#0A0A0A]/40" size={16} />
          <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]">
            Bespoke Atelier Financials
          </h3>
          <div className="flex-1 h-[1px] bg-[#0A0A0A]/10 ml-4"></div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          <div
            onClick={() =>
              openDetail(
                "Custom Design Revenue",
                "Total gross value of all logged bespoke orders.",
                "customOrders",
                () => true
              )
            }
            className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 shadow-sm hover:shadow-md hover:border-[#0A0A0A]/30 transition-all cursor-pointer group rounded-sm flex flex-col justify-between"
          >
            <div className="flex items-center gap-2 mb-4 md:mb-6">
              <IndianRupee
                size={12}
                className="text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors"
              />
              <h3 className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors truncate">
                Total Custom Revenue
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              <span className="text-2xl md:text-3xl lg:text-4xl font-light tracking-wider text-[#0A0A0A] block truncate">
                {formatCurrency(customStats.totalGenerated)}
              </span>
              <ViewBadge />
            </div>
          </div>

          <div
            onClick={() =>
              openDetail(
                "Bespoke Advances",
                "Upfront payments collected for custom orders.",
                "customOrders",
                (o) => Number(o._advance ?? o.advancePaid ?? o.advance ?? 0) > 0
              )
            }
            className="bg-[#0A3622]/5 border border-[#0A3622]/20 p-5 md:p-6 lg:p-8 shadow-sm hover:shadow-md hover:border-[#0A3622]/40 transition-all cursor-pointer group rounded-sm flex flex-col justify-between"
          >
            <div className="flex items-center gap-2 mb-4 md:mb-6">
              <Clock
                size={12}
                className="text-[#0A3622]/60 group-hover:text-[#0A3622] transition-colors"
              />
              <h3 className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]/60 group-hover:text-[#0A3622] transition-colors truncate">
                Advances Secured
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              <span className="text-2xl md:text-3xl lg:text-4xl font-light tracking-wider text-[#0A3622] block truncate">
                {formatCurrency(customStats.totalAdvances)}
              </span>
              <ViewBadge />
            </div>
          </div>

          <div
            onClick={() =>
              openDetail(
                "Pending Collections",
                "Remaining balances due upon bespoke completion.",
                "customOrders",
                (o) => Number(o._pending ?? o.pendingBalance ?? o.pending ?? 0) > 0
              )
            }
            className="bg-red-50 border border-red-100 p-5 md:p-6 lg:p-8 shadow-sm hover:shadow-md hover:border-red-200 transition-all cursor-pointer group relative overflow-hidden rounded-sm sm:col-span-2 lg:col-span-1 flex flex-col justify-between"
          >
            {customStats.totalPending > 0 && (
              <div className="absolute top-6 right-6 animate-pulse">
                <AlertTriangle size={14} className="text-red-500/50" />
              </div>
            )}
            <div className="flex items-center gap-2 mb-4 md:mb-6">
              <Clock
                size={12}
                className="text-red-800/60 group-hover:text-red-800 transition-colors"
              />
              <h3 className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-red-800/60 group-hover:text-red-800 transition-colors truncate">
                Pending Collections
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              <span className="text-2xl md:text-3xl lg:text-4xl font-light tracking-wider text-red-600 block truncate">
                {formatCurrency(customStats.totalPending)}
              </span>
              <ViewBadge />
            </div>
          </div>
        </div>
      </div>

      {/* --- SECTION 3: PLATFORM OPERATIONS --- */}
      <div>
        <div className="flex items-center gap-3 mb-6">
          <Package className="text-[#0A0A0A]/40" size={16} />
          <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]">
            Platform Operations
          </h3>
          <div className="flex-1 h-[1px] bg-[#0A0A0A]/10 ml-4"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {/* PARTNER NETWORK */}
          <div className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 shadow-sm rounded-sm">
            <div className="flex items-center gap-2 mb-6 border-b border-[#0A0A0A]/5 pb-4">
              <Users size={14} className="text-[#0A0A0A]" />
              <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
                Partner Network
              </h3>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-0 sm:divide-x divide-[#0A0A0A]/5">
              <div
                onClick={() =>
                  openDetail("Active Brands", "Unique designers hosting inventory.", "brands", () => true)
                }
                className="flex flex-col cursor-pointer group sm:pr-4"
              >
                <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1">
                  <span className="text-xl md:text-2xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors truncate">
                    {partners.active}
                  </span>
                  <ViewBadge />
                </div>
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors truncate mt-1 md:mt-2">
                  Brands
                </span>
              </div>
              <div
                onClick={() =>
                  openDetail(
                    "Applications",
                    "Collaborators pending admin review.",
                    "collabs",
                    (c) => c.status === "pending" || c.status === "pending_review"
                  )
                }
                className="flex flex-col cursor-pointer group sm:px-4 border-l border-[#0A0A0A]/5 sm:border-0 pl-3 sm:pl-0"
              >
                <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1">
                  <span className="text-xl md:text-2xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors truncate">
                    {partners.pending}
                  </span>
                  <ViewBadge />
                </div>
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors truncate mt-1 md:mt-2">
                  Pending
                </span>
              </div>
              <div
                onClick={() =>
                  openDetail(
                    "Partner Revenue",
                    "Revenue generated by third-party designers.",
                    "orders",
                    (o) => o._isPartnerOrder
                  )
                }
                className="flex flex-col cursor-pointer group sm:pl-4 border-l border-[#0A0A0A]/5 sm:border-0 pl-3 sm:pl-0"
              >
                <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1">
                  <span className="text-xl md:text-2xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors truncate">
                    {formatK(partners.partnerRevenue)}
                  </span>
                  <ViewBadge />
                </div>
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors truncate mt-1 md:mt-2">
                  Revenue
                </span>
              </div>
            </div>
          </div>

          {/* GLOBAL LOGISTICS */}
          <div className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 shadow-sm rounded-sm">
            <div className="flex items-center gap-2 mb-6 border-b border-[#0A0A0A]/5 pb-4">
              <Package size={14} className="text-[#0A0A0A]" />
              <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
                Online Logistics
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:gap-0 sm:divide-x divide-[#0A0A0A]/5">
              <div
                onClick={() =>
                  openDetail(
                    "Dispatched Today",
                    "Packages handed over to carrier today.",
                    "orders",
                    (o) =>
                      o.status === "dispatched" &&
                      new Date(o.dispatchedAt).toDateString() === new Date().toDateString()
                  )
                }
                className="flex flex-col cursor-pointer group sm:pr-4"
              >
                <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1">
                  <span className="text-xl md:text-2xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors truncate">
                    {logistics.dispatchedToday}
                  </span>
                  <ViewBadge />
                </div>
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors truncate mt-1 md:mt-2">
                  Dispatched Today <CheckCircle2 size={10} className="text-[#0A0A0A]/20" />
                </span>
              </div>
              <div
                onClick={() =>
                  openDetail(
                    "In Transit",
                    "Packages currently out for delivery.",
                    "orders",
                    (o) => o.status === "dispatched"
                  )
                }
                className="flex flex-col cursor-pointer group sm:pl-4 border-l border-[#0A0A0A]/5 sm:border-0 pl-4 sm:pl-0"
              >
                <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1">
                  <span className="text-xl md:text-2xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors truncate">
                    {logistics.inTransit}
                  </span>
                  <ViewBadge />
                </div>
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1 group-hover:text-[#0A3622] transition-colors truncate mt-1 md:mt-2">
                  In Transit <Package size={10} className="text-[#0A0A0A]/20" />
                </span>
              </div>
            </div>
          </div>

          {/* INVENTORY SKUS */}
          <div className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 shadow-sm rounded-sm md:col-span-2 lg:col-span-1 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-6 border-b border-[#0A0A0A]/5 pb-4">
              <div className="flex items-center gap-2">
                <Box size={14} className="text-[#0A0A0A]" />
                <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
                  Store Inventory
                </h3>
              </div>
              <span className="text-[9px] md:text-[10px] font-bold text-[#0A0A0A]">
                {inventory.total} SKUs
              </span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 gap-x-4 lg:gap-x-0 lg:divide-x divide-[#0A0A0A]/5">
              <div
                onClick={() =>
                  openDetail(
                    "Women's Collection",
                    "Products categorized under Women.",
                    "products",
                    (p) =>
                      p.department?.toLowerCase().includes("women") ||
                      p.category?.toLowerCase().includes("women")
                  )
                }
                className="flex flex-col cursor-pointer group lg:pr-2"
              >
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xl md:text-2xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors truncate">
                    {inventory.women}
                  </span>
                  <ViewBadge />
                </div>
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors truncate mt-1 md:mt-2">
                  Women
                </span>
              </div>
              <div
                onClick={() =>
                  openDetail(
                    "Men's Collection",
                    "Products categorized under Men.",
                    "products",
                    (p) =>
                      p.department?.toLowerCase().includes("men") ||
                      p.category?.toLowerCase().includes("men")
                  )
                }
                className="flex flex-col cursor-pointer group lg:px-2 border-l border-[#0A0A0A]/5 lg:border-0 pl-4 lg:pl-0"
              >
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xl md:text-2xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors truncate">
                    {inventory.men}
                  </span>
                  <ViewBadge />
                </div>
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors truncate mt-1 md:mt-2">
                  Men
                </span>
              </div>
              <div
                onClick={() =>
                  openDetail(
                    "Kids Collection",
                    "Products categorized under Kids.",
                    "products",
                    (p) =>
                      p.department?.toLowerCase().includes("kid") ||
                      p.category?.toLowerCase().includes("boy") ||
                      p.category?.toLowerCase().includes("girl")
                  )
                }
                className="flex flex-col cursor-pointer group lg:px-2 border-t border-[#0A0A0A]/5 pt-4 lg:pt-0 lg:border-t-0"
              >
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xl md:text-2xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors truncate">
                    {inventory.kids}
                  </span>
                  <ViewBadge />
                </div>
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors truncate mt-1 md:mt-2">
                  Kids
                </span>
              </div>
              <div
                onClick={() =>
                  openDetail(
                    "Designer Studio",
                    "Exclusive couture and miscellaneous.",
                    "products",
                    (p) =>
                      p.department?.toLowerCase().includes("designer") ||
                      p.category?.toLowerCase().includes("couture")
                  )
                }
                className="flex flex-col cursor-pointer group lg:pl-2 border-t border-l border-[#0A0A0A]/5 pt-4 pl-4 lg:pt-0 lg:border-t-0 lg:border-l-0"
              >
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xl md:text-2xl font-light text-[#0A0A0A] group-hover:text-[#0A3622] transition-colors truncate">
                    {inventory.designer}
                  </span>
                  <ViewBadge />
                </div>
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 group-hover:text-[#0A3622] transition-colors truncate mt-1 md:mt-2">
                  Designer
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- CONSISTENT ATELIER RESET ALL DATA CONFIRMATION MODAL --- */}
      <AnimatePresence>
        {showResetModal && (
          <div className="fixed inset-0 z-[130] flex items-end sm:items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isResetting && setShowResetModal(false)}
              className="absolute inset-0 bg-[#0A0A0A]/60 backdrop-blur-sm cursor-pointer"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 40 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative bg-white w-full max-w-lg shadow-2xl border border-[#0A0A0A]/10 z-10 flex flex-col rounded-sm overflow-hidden mb-4 sm:mb-0"
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-[#FAF8F5]">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#0A0A0A]">
                    Reset Overview Data to Zero
                  </h2>
                  <p className="text-xs font-semibold text-red-600 mt-0.5">
                    {selectedResetCount} {selectedResetCount === 1 ? "Record" : "Records"} Selected
                    for Permanent Deletion
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={() => setShowResetModal(false)}
                  className="text-[#0A0A0A]/45 hover:text-[#0A0A0A] p-1 rounded-sm disabled:opacity-40"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-5">
                <div className="flex items-start gap-3.5 p-4 bg-red-50/70 border border-red-200 rounded-sm">
                  <div className="w-9 h-9 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Trash2 size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-red-600 mb-1 flex items-center gap-1.5">
                      <AlertTriangle size={13} /> Permanent Database Wipe
                    </p>
                    <p className="text-xs text-[#0A0A0A]/80 leading-relaxed">
                      This will permanently delete the checked collections from Firebase Firestore
                      and reset their overview totals back to <strong className="text-red-600">₹0 / 0</strong>.
                      This action cannot be undone.
                    </p>
                  </div>
                </div>

                {/* Selectable Modules (All Checked by Default) */}
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65 block">
                    Data Modules to Reset
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      {
                        key: "orders" as const,
                        label: "Online Orders & Logistics",
                        count: dbCache.orders.length,
                        meta: formatCurrency(onlineStats.revenue),
                      },
                      {
                        key: "customOrders" as const,
                        label: "Bespoke Custom Orders",
                        count: dbCache.customOrders.length,
                        meta: formatCurrency(customStats.totalGenerated),
                      },
                      {
                        key: "collabs" as const,
                        label: "Partner Network / Collabs",
                        count: dbCache.collabs.length,
                        meta: `${partners.active} Active`,
                      },
                      {
                        key: "products" as const,
                        label: "Store Inventory SKUs",
                        count: dbCache.products.length,
                        meta: `${inventory.total} SKUs`,
                      },
                    ].map((mod) => {
                      const checked = resetTargets[mod.key];
                      return (
                        <label
                          key={mod.key}
                          className={`flex items-start gap-3 p-3 rounded-sm border cursor-pointer transition-colors ${
                            checked
                              ? "bg-red-50/40 border-red-200"
                              : "bg-[#FAF8F5] border-[#0A0A0A]/10 opacity-65"
                          }`}
                        >
                          <input
                            type="checkbox"
                            disabled={isResetting}
                            checked={checked}
                            onChange={(e) =>
                              setResetTargets((prev) => ({
                                ...prev,
                                [mod.key]: e.target.checked,
                              }))
                            }
                            className="mt-0.5 accent-red-600"
                          />
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-[#0A0A0A] block leading-snug">
                              {mod.label}
                            </span>
                            <span className="text-[11px] font-medium text-[#0A0A0A]/60 block mt-0.5">
                              {mod.count} {mod.count === 1 ? "doc" : "docs"} • {mod.meta}
                            </span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Safety Confirmation Phrase */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/70 block">
                    Type <span className="text-red-600 font-mono">RESET</span> to confirm
                  </label>
                  <input
                    type="text"
                    disabled={isResetting}
                    value={resetConfirmText}
                    onChange={(e) => setResetConfirmText(e.target.value)}
                    placeholder="Type RESET"
                    className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/20 py-2.5 px-3.5 text-sm font-mono font-bold uppercase tracking-widest outline-none focus:border-red-600 rounded-sm"
                  />
                </div>

                {isResetting && resetProgress && (
                  <div className="flex items-center gap-2 text-xs font-bold text-red-600">
                    <Loader2 size={14} className="animate-spin" />
                    {resetProgress}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-[#0A0A0A]/10 bg-[#FAF8F5] flex flex-col-reverse sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={() => setShowResetModal(false)}
                  className="w-full sm:flex-1 py-3 bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] text-xs font-bold uppercase tracking-wider hover:bg-[#FAF8F5] transition-colors rounded-sm disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmResetAll}
                  disabled={
                    isResetting ||
                    !anyTargetChecked ||
                    resetConfirmText.trim().toUpperCase() !== "RESET"
                  }
                  className="w-full sm:flex-1 py-3 bg-red-600 text-white text-xs font-bold uppercase tracking-wider hover:bg-red-700 transition-colors flex justify-center items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed rounded-sm shadow-md shadow-red-600/20"
                >
                  {isResetting ? (
                    <>
                      <Loader2 size={15} className="animate-spin" /> Resetting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={14} /> Delete &amp; Reset to Zero
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- DETAILED DATA EXTRACTION MODAL --- */}
      <AnimatePresence>
        {detailView && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-8 bg-[#0A0A0A]/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 50 }}
              className="bg-[#FAF8F5] w-full max-w-4xl shadow-2xl flex flex-col max-h-[90vh] sm:max-h-full overflow-hidden sm:rounded-sm sm:border sm:border-white/10"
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
                <button
                  onClick={() => setDetailView(null)}
                  className="text-white/50 hover:text-white transition-colors bg-white/5 p-2 rounded-full shrink-0"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Content Area */}
              <div className="overflow-y-auto custom-scrollbar p-4 sm:p-6 md:p-8 flex flex-col gap-4 bg-[#FAF8F5]">
                {detailView.data.length === 0 ? (
                  <div className="py-20 flex flex-col items-center justify-center text-[#0A0A0A]/30">
                    <ImageIcon size={32} className="mb-4" />
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-center px-4">
                      No Data Points Found
                    </span>
                  </div>
                ) : (
                  <>
                    {/* TYPE: ONLINE ORDERS */}
                    {detailView.type === "orders" &&
                      detailView.data.map((order: any, idx: number) => (
                        <div
                          key={idx}
                          className="flex flex-col sm:flex-row justify-between sm:items-center p-4 md:p-6 border border-[#0A0A0A]/10 bg-white shadow-sm rounded-sm hover:border-[#0A0A0A]/30 transition-colors gap-4 sm:gap-0"
                        >
                          <div>
                            <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1 block">
                              Online Order {order.id.slice(0, 10)}...
                            </span>
                            <h4 className="text-xs md:text-sm font-bold uppercase tracking-wide text-[#0A0A0A] truncate">
                              {order.customerName || "Customer Name"}
                            </h4>
                            <span className="text-[9px] md:text-[10px] font-medium uppercase tracking-[0.1em] text-[#0A0A0A]/60 block mt-1">
                              {new Date(getTime(order.createdAt)).toLocaleDateString()} • Status:{" "}
                              {order.status || "Pending"}
                            </span>
                          </div>
                          <div className="sm:text-right border-t border-[#0A0A0A]/5 sm:border-0 pt-3 sm:pt-0">
                            <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1 block">
                              Order Value
                            </span>
                            <span className="text-base md:text-lg font-medium text-[#0A0A0A]">
                              ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      ))}

                    {/* TYPE: CUSTOM ORDERS (BESPOKE) */}
                    {detailView.type === "customOrders" &&
                      detailView.data.map((order: any, idx: number) => {
                        const orderTotal = Number(order._total ?? order.totalAmount ?? order.total ?? 0);
                        const orderPending = Number(order._pending ?? order.pendingBalance ?? order.pending ?? 0);
                        return (
                          <div
                            key={idx}
                            className="flex flex-col sm:flex-row justify-between sm:items-center p-4 md:p-6 border border-[#0A0A0A]/10 bg-white shadow-sm rounded-sm hover:border-[#0A0A0A]/30 transition-colors gap-4 sm:gap-0"
                          >
                            <div>
                              <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1 block">
                                Bespoke #{order.id.slice(0, 8)}
                              </span>
                              <h4 className="text-xs md:text-sm font-bold uppercase tracking-wide text-[#0A0A0A] truncate">
                                {order.customerName || order.customer || "Client"}
                              </h4>
                              <span className="text-[9px] md:text-[10px] font-medium uppercase tracking-[0.1em] text-[#0A0A0A]/60 block mt-1">
                                Target Delivery: {order.targetDelivery || order.deliveryDate || "—"}
                                {order.item ? ` • Spec: ${order.item}` : ""}
                              </span>
                            </div>
                            <div className="sm:text-right border-t border-[#0A0A0A]/5 sm:border-0 pt-3 sm:pt-0 flex flex-col gap-1">
                              <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 block">
                                Order Value
                              </span>
                              <span className="text-base md:text-lg font-medium text-[#0A0A0A]">
                                ₹{orderTotal.toLocaleString("en-IN")}
                              </span>
                              {orderPending > 0 && (
                                <span className="text-[9px] font-bold uppercase tracking-widest text-red-600">
                                  Pending: ₹{orderPending.toLocaleString("en-IN")}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}

                    {/* TYPE: PRODUCTS */}
                    {detailView.type === "products" &&
                      detailView.data.map((product: any, idx: number) => {
                        const img =
                          product.images?.[0] ||
                          product.variants?.[0]?.images?.[0] ||
                          "https://placehold.co/100x100/eeeeee/cccccc?text=No+Image";
                        return (
                          <div
                            key={idx}
                            className="flex flex-col sm:flex-row gap-4 p-4 border border-[#0A0A0A]/10 bg-white shadow-sm rounded-sm hover:border-[#0A0A0A]/30 transition-colors sm:items-center"
                          >
                            <div className="flex gap-4 items-center flex-grow">
                              <div className="w-16 h-20 bg-gray-100 rounded-sm overflow-hidden shrink-0 border border-[#0A0A0A]/5">
                                <img
                                  src={img}
                                  alt={product.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="flex flex-col">
                                <h4 className="text-xs md:text-sm font-bold uppercase tracking-wide text-[#0A0A0A] line-clamp-2">
                                  {product.title}
                                </h4>
                                <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 mt-1 line-clamp-1">
                                  {product.brandName || product.brand || "Harisha Designers"} •
                                  Dept: {product.department}
                                </span>
                              </div>
                            </div>
                            <div className="sm:text-right shrink-0 border-t border-[#0A0A0A]/5 sm:border-0 pt-3 sm:pt-0 mt-2 sm:mt-0">
                              <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1 block">
                                Listed Price
                              </span>
                              <span className="text-sm font-medium text-[#0A0A0A]">
                                ₹
                                {Number(
                                  product.pricing?.offerPrice || product.price || 0
                                ).toLocaleString("en-IN")}
                              </span>
                            </div>
                          </div>
                        );
                      })}

                    {/* TYPE: BRANDS OR COLLABS */}
                    {(detailView.type === "brands" || detailView.type === "collabs") &&
                      detailView.data.map((entity: any, idx: number) => (
                        <div
                          key={idx}
                          className="flex justify-between items-center p-4 md:p-6 border border-[#0A0A0A]/10 bg-white shadow-sm rounded-sm hover:border-[#0A0A0A]/30 transition-colors"
                        >
                          <div className="flex items-center gap-3 md:gap-4">
                            <div className="w-8 h-8 md:w-10 md:h-10 bg-[#0A0A0A]/5 rounded-full flex items-center justify-center text-[#0A0A0A] border border-[#0A0A0A]/10 shrink-0">
                              <Users size={14} className="md:w-4 md:h-4" />
                            </div>
                            <h4 className="text-xs md:text-sm font-bold uppercase tracking-widest text-[#0A0A0A] truncate">
                              {entity.name || entity.brandName || "Unknown Brand"}
                            </h4>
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