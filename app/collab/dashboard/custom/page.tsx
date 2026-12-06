"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { collection, getDocs, updateDoc, deleteDoc, doc, query, where } from "firebase/firestore";
import { Search, Plus, X, CheckCircle2, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

// --- REUSED COMPONENTS ---
import BespokeForm from "./components/BespokeForm";
import BespokeMetrics from "./components/BespokeMetrics";
import BespokeGrid from "./components/BespokeGrid";
import { FinancialSummaryCards, FinancialListModal, QuickPaymentModal } from "./components/FinancialModals";

const safeRender = (val: any, fallback: string = "") => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string' || typeof val === 'number') return String(val);
  return fallback;
};

export default function CollabBespokeAtelierPage() {
  const router = useRouter();
  
  // Collab Session State
  const [collabId, setCollabId] = useState<string | null>(null);
  const [brandName, setBrandName] = useState<string>("Atelier Partner");
  
  // Core State
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [toast, setToast] = useState<{message: string, type: 'success'|'error'} | null>(null);

  // UI & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("totalTaken"); 
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<any | null>(null);

  // Modal State
  const [financialModalType, setFinancialModalType] = useState<'revenue' | 'advances' | 'pending' | null>(null);
  const [paymentOrder, setPaymentOrder] = useState<any | null>(null);

  // Stats State
  const [finStats, setFinStats] = useState({ revenue: 0, advances: 0, pending: 0 });
  const [opStats, setOpStats] = useState({
    totalTaken: 0, todayTaken: 0, toBeDeliveredToday: 0, todayDelivered: 0, tomorrowDeliveries: 0, upcoming5Days: 0, pendingOrders: 0
  });

  const showToast = (message: string, type: 'success'|'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // 1. Session Authentication
  useEffect(() => {
    const session = localStorage.getItem("collab_session");
    const storedBrand = localStorage.getItem("collab_name");
    if (!session) {
      router.push("/collab/login");
    } else {
      setCollabId(session);
      setBrandName(storedBrand || "Atelier Partner");
    }
  }, [router]);

  // 2. Fetch Isolated Orders
  const fetchOrders = async (currentCollabId: string) => {
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      // DATA SEPARATION: Only fetch orders tagged with this specific collab partner's UID
      const q = query(collection(db, "custom_orders"), where("collabId", "==", currentCollabId));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
      setOrders(data);
      
      // Calculate Financials
      let rev = 0, adv = 0;
      data.forEach(doc => {
        rev += Number(doc.totalAmount ?? doc.total ?? 0);
        adv += Number(doc.advancePaid ?? doc.advance ?? 0);
      });
      setFinStats({ revenue: rev, advances: adv, pending: rev - adv });
      
      // Calculate Operational Metrics
      let totalTaken = data.length;
      let todayTaken = 0, toBeDeliveredToday = 0, todayDelivered = 0, tomorrowDeliveries = 0, upcoming5Days = 0, pendingCount = 0;

      const dToday = new Date().toISOString().split('T')[0];
      const dTomorrowObj = new Date(); dTomorrowObj.setDate(dTomorrowObj.getDate() + 1);
      const dTomorrow = dTomorrowObj.toISOString().split('T')[0];
      const d5DaysObj = new Date(); d5DaysObj.setDate(d5DaysObj.getDate() + 6); 
      const d5Days = d5DaysObj.toISOString().split('T')[0];

      data.forEach(doc => {
        const iDate = doc.intakeDate || (doc.createdAt ? doc.createdAt.split('T')[0] : "");
        const stat = doc.status || "Pending";
        const tDate = doc.targetDelivery || doc.deliveryDate;

        if (iDate === dToday) todayTaken++;
        if (stat === "Pending") pendingCount++;

        if (tDate) {
          if (tDate === dToday && stat !== "Delivered") toBeDeliveredToday++;
          if (stat === "Delivered" && (tDate === dToday || doc.updatedAt?.split('T')[0] === dToday)) todayDelivered++;
          if (tDate === dTomorrow && stat !== "Delivered") tomorrowDeliveries++;
          if (tDate > dTomorrow && tDate <= d5Days && stat !== "Delivered") upcoming5Days++;
        }
      });

      setOpStats({ totalTaken, todayTaken, toBeDeliveredToday, todayDelivered, tomorrowDeliveries, upcoming5Days, pendingOrders: pendingCount });
    } catch (error) {
      console.error("Error fetching custom orders:", error);
    } finally {
      setLoading(false);
      setIsLoadingStats(false);
    }
  };

  useEffect(() => {
    if (collabId) {
      fetchOrders(collabId);
    }
  }, [collabId]);

  // --- FILTER & ALPHABETICAL SORT ENGINE ---
  const dToday = new Date().toISOString().split('T')[0];
  const dTomorrowObj = new Date(); dTomorrowObj.setDate(dTomorrowObj.getDate() + 1);
  const dTomorrow = dTomorrowObj.toISOString().split('T')[0];
  const d5DaysObj = new Date(); d5DaysObj.setDate(d5DaysObj.getDate() + 6);
  const d5Days = d5DaysObj.toISOString().split('T')[0];

  const filteredOrders = orders.filter(o => {
    const custName = safeRender(o.customerName || o.customer).toLowerCase();
    const phoneNum = safeRender(o.whatsapp || o.phone);
    if (!custName.includes(searchQuery.toLowerCase()) && !phoneNum.includes(searchQuery)) return false;

    const iDate = o.intakeDate || (o.createdAt ? o.createdAt.split('T')[0] : "");
    const stat = o.status || "Pending";
    const tDate = o.targetDelivery || o.deliveryDate;

    switch (activeFilter) {
      case 'todayTaken': return iDate === dToday;
      case 'toBeDeliveredToday': return tDate === dToday && stat !== "Delivered";
      case 'todayDelivered': return stat === "Delivered" && (tDate === dToday || o.updatedAt?.split('T')[0] === dToday);
      case 'tomorrowDeliveries': return tDate === dTomorrow && stat !== "Delivered";
      case 'upcoming5Days': return tDate > dTomorrow && tDate <= d5Days && stat !== "Delivered";
      case 'pendingOrders': return stat === "Pending";
      case 'totalTaken':
      default: return true;
    }
  }).sort((a, b) => {
    const nameA = safeRender(a.customerName || a.customer).toLowerCase();
    const nameB = safeRender(b.customerName || b.customer).toLowerCase();
    return nameA.localeCompare(nameB);
  });

  // --- HANDLERS ---
  const handleQuickStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;
      await updateDoc(doc(db, "custom_orders", orderId), { status: newStatus, updatedAt: new Date().toISOString() });
      showToast(`Order status updated to ${newStatus}`);
      if (collabId) await fetchOrders(collabId); 
    } catch (error) {
      showToast("Failed to update order status", "error");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Permanently delete the bespoke order for ${safeRender(name)}?`)) {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;
      await deleteDoc(doc(db, "custom_orders", id));
      if (collabId) await fetchOrders(collabId);
      showToast("Order deleted successfully.");
    }
  };

  const openEditForm = (order: any) => {
    setEditingOrder(order);
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingOrder(null);
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto pb-20 mt-4 md:mt-8">
      
      {/* GLOBAL TOAST */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.9 }} className={`fixed bottom-8 right-8 z-[200] flex items-center gap-3 px-6 py-4 rounded-sm shadow-2xl text-[10px] font-bold uppercase tracking-widest text-white ${toast.type === 'success' ? 'bg-[#0A3622]' : 'bg-red-600'}`}>
            {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />} {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER & CONTROLS */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-light tracking-[0.2em] text-[#0A0A0A] uppercase mb-3">Bespoke Atelier</h1>
          <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Manage custom designs, priority deliveries, and client financials for {brandName}.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">
          <div className="relative w-full sm:w-[300px]">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/30" />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search Client or Phone..." className="w-full bg-white border border-[#0A0A0A]/10 py-3.5 pl-10 pr-4 text-[9px] font-bold uppercase tracking-widest outline-none focus:border-[#0A3622] transition-colors rounded-sm" />
          </div>
          <button onClick={() => isFormOpen ? closeForm() : setIsFormOpen(true)} className="w-full sm:w-auto px-8 py-3.5 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center justify-center gap-2 rounded-sm shrink-0">
            {isFormOpen ? <><X size={14} /> Close Form</> : <><Plus size={14} /> New Request</>}
          </button>
        </div>
      </div>

      {/* FORM MODAL */}
      <AnimatePresence>
        {isFormOpen && collabId && (
          <BespokeForm 
            editingId={editingOrder?.id || null} 
            initialData={editingOrder} 
            collabId={collabId} 
            brandName={brandName} 
            onClose={closeForm} 
            onSuccess={() => {
              showToast(editingOrder ? "Order successfully updated!" : "Order successfully logged!");
              fetchOrders(collabId);
              closeForm();
              setTimeout(() => document.getElementById("orders-grid")?.scrollIntoView({ behavior: 'smooth' }), 300);
            }} 
          />
        )}
      </AnimatePresence>

      {/* METRICS & FINANCIALS */}
      <BespokeMetrics 
        isLoadingStats={isLoadingStats} 
        opStats={opStats} 
        activeFilter={activeFilter} 
        onFilterChange={setActiveFilter} 
      />
      
      <FinancialSummaryCards 
        finStats={finStats} 
        isLoadingStats={isLoadingStats} 
        onViewDetails={setFinancialModalType} 
      />

      {/* ORDERS GRID */}
      <BespokeGrid 
        loading={loading} 
        orders={filteredOrders} 
        onStatusChange={handleQuickStatusChange} 
        onEdit={openEditForm} 
        onDelete={handleDelete} 
        onOpenPayment={setPaymentOrder} 
      />

      {/* POPUP MODALS */}
      <AnimatePresence>
        {financialModalType && (
          <FinancialListModal 
            type={financialModalType} 
            orders={orders} 
            finStats={finStats} 
            onClose={() => setFinancialModalType(null)} 
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {paymentOrder && (
          <QuickPaymentModal 
            order={paymentOrder} 
            onClose={() => setPaymentOrder(null)} 
            onSuccess={() => collabId && fetchOrders(collabId)} 
            showToast={showToast} 
          />
        )}
      </AnimatePresence>

    </div>
  );
}