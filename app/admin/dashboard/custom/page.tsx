"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { collection, getDocs, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { Search, Plus, X, CheckCircle2, AlertCircle, Trash2, FileText, Bell } from "lucide-react";

import BespokeForm from "./components/BespokeForm";
import BespokeMetrics from "./components/BespokeMetrics";
import BespokeGrid from "./components/BespokeGrid";
import MobileLookupModal from "./components/MobileLookupModal";
import { FinancialSummaryCards, FinancialListModal, QuickPaymentModal } from "./components/FinancialModals";
import EarningsLedger from "./components/EarningsLedger";

const safeRender = (val: any, fallback: string = "") => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "string" || typeof val === "number") return String(val);
  return fallback;
};

export default function BespokeAtelierAdminPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const [viewMode, setViewMode] = useState<"dashboard" | "ledger">("dashboard");

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("totalTaken");

  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<any | null>(null);

  const [financialModalType, setFinancialModalType] = useState<"revenue" | "advances" | "pending" | null>(null);
  const [paymentOrder, setPaymentOrder] = useState<any | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);

  const [finStats, setFinStats] = useState({ revenue: 0, advances: 0, pending: 0 });
  const [opStats, setOpStats] = useState({
    totalTaken: 0,
    todayTaken: 0,
    dueToday: 0,
    tomorrowDeliveries: 0,
    upcoming5Days: 0,
    pendingOrders: 0,
    completedOrders: 0,
  });

  const [pushEnabled, setPushEnabled] = useState(false);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchOrders = async () => {
    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;

      const snapshot = await getDocs(collection(db, "custom_orders"));
      const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as any[];
      setOrders(data);

      let rev = 0,
        adv = 0,
        pend = 0;
      data.forEach((item) => {
        const orderRev = Number(item.totalAmount ?? item.total ?? 0);
        const orderAdv = Number(item.advancePaid ?? item.advance ?? 0);
        rev += orderRev;
        adv += orderAdv;
        pend += Math.max(0, orderRev - orderAdv);
      });
      setFinStats({ revenue: rev, advances: adv, pending: pend });

      let totalTaken = 0,
        todayTaken = 0,
        dueToday = 0,
        tomorrowDeliveries = 0,
        upcoming5Days = 0,
        pendingCount = 0,
        completedCount = 0;

      const dToday = new Date().toISOString().split("T")[0];
      const dTomorrowObj = new Date();
      dTomorrowObj.setDate(dTomorrowObj.getDate() + 1);
      const dTomorrow = dTomorrowObj.toISOString().split("T")[0];
      const d5DaysObj = new Date();
      d5DaysObj.setDate(d5DaysObj.getDate() + 6);
      const d5Days = d5DaysObj.toISOString().split("T")[0];

      data.forEach((item) => {
        const iDate = item.intakeDate || (item.createdAt ? item.createdAt.split("T")[0] : "");
        const stat = item.status || "Pending";
        const tDate = item.targetDelivery || item.deliveryDate;

        if (stat === "Delivered") {
          completedCount++;
        } else {
          totalTaken++;
          if (iDate === dToday) todayTaken++;
          if (stat === "Pending") pendingCount++;
          if (tDate) {
            if (tDate === dToday) dueToday++;
            if (tDate === dTomorrow) tomorrowDeliveries++;
            if (tDate > dTomorrow && tDate <= d5Days) upcoming5Days++;
          }
        }
      });

      setOpStats({
        totalTaken,
        todayTaken,
        dueToday,
        tomorrowDeliveries,
        upcoming5Days,
        pendingOrders: pendingCount,
        completedOrders: completedCount,
      });
    } catch (error) {
      console.error("Error fetching custom orders:", error);
    } finally {
      setLoading(false);
      setIsLoadingStats(false);
    }
  };

  // ==========================================
  // EXPLICIT SERVICE WORKER & TOKEN REGISTRATION
  // ==========================================
  const setupFCMToken = async () => {
    try {
      if (!("serviceWorker" in navigator)) return;

      console.log("1. Explicitly registering Service Worker...");
      const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
      console.log("Service Worker registered successfully.");

      console.log("2. Importing Firebase Messaging...");
      const { getMessaging, getToken } = await import("firebase/messaging");
      const { setDoc, doc } = await import("firebase/firestore");
      const firebaseModule = (await import("@/lib/firebase")) as any;

      const messaging = getMessaging(firebaseModule.app);

      console.log("3. Fetching FCM Token with explicit registration...");
      const currentToken = await getToken(messaging, {
        vapidKey: process.env.NEXT_PUBLIC_VAPID_KEY,
        serviceWorkerRegistration: registration,
      });

      if (currentToken) {
        console.log("4. Token Received! Saving to admin_devices in Firestore...");
        await setDoc(doc(firebaseModule.db, "admin_devices", currentToken), {
          token: currentToken,
          updatedAt: new Date().toISOString(),
          device: navigator.userAgent,
        });

        console.log("5. SUCCESS! Device permanently registered.");
        setPushEnabled(true);
      } else {
        console.log("Failed to generate token from Google.");
      }
    } catch (error) {
      console.error("FCM Setup Error:", error);
    }
  };

  useEffect(() => {
    fetchOrders();
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "granted") {
        setPushEnabled(true);
        setupFCMToken();
      }
    }
  }, []);

  const handleEnablePush = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        await setupFCMToken();
        showToast("Push Notifications Enabled Successfully!");
        new Notification("Atelier Push Connected", {
          body: "You will now receive daily automated reports here.",
          icon: "/favicon.ico",
        });
      } else {
        showToast("Notification permission denied.", "error");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const dToday = new Date().toISOString().split("T")[0];
  const dTomorrowObj = new Date();
  dTomorrowObj.setDate(dTomorrowObj.getDate() + 1);
  const dTomorrow = dTomorrowObj.toISOString().split("T")[0];
  const d5DaysObj = new Date();
  d5DaysObj.setDate(d5DaysObj.getDate() + 6);
  const d5Days = d5DaysObj.toISOString().split("T")[0];

  const filteredOrders = orders
    .filter((o) => {
      const custName = safeRender(o.customerName || o.customer).toLowerCase();
      const phoneNum = safeRender(o.whatsapp || o.phone);
      if (!custName.includes(searchQuery.toLowerCase()) && !phoneNum.includes(searchQuery)) return false;

      const iDate = o.intakeDate || (o.createdAt ? o.createdAt.split("T")[0] : "");
      const stat = o.status || "Pending";
      const tDate = o.targetDelivery || o.deliveryDate;

      if (activeFilter === "completedOrders") return stat === "Delivered";
      if (stat === "Delivered") return false;

      switch (activeFilter) {
        case "todayTaken":
          return iDate === dToday;
        case "dueToday":
          return tDate === dToday;
        case "tomorrowDeliveries":
          return tDate === dTomorrow;
        case "upcoming5Days":
          return tDate > dTomorrow && tDate <= d5Days;
        case "pendingOrders":
          return stat === "Pending";
        case "totalTaken":
        default:
          return true;
      }
    })
    .sort((a, b) => {
      const nameA = safeRender(a.customerName || a.customer).toLowerCase();
      const nameB = safeRender(b.customerName || b.customer).toLowerCase();
      return nameA.localeCompare(nameB);
    });

  const handleQuickStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;
      await updateDoc(doc(db, "custom_orders", orderId), {
        status: newStatus,
        updatedAt: new Date().toISOString(),
      });
      showToast(`Order status updated to ${newStatus}`);
      await fetchOrders();
    } catch (error) {
      showToast("Failed to update order status", "error");
    }
  };

  const handleDeleteRequest = (id: string, name: string) => setDeleteConfirm({ id, name });

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;
      await deleteDoc(doc(db, "custom_orders", deleteConfirm.id));
      await fetchOrders();
      showToast("Order permanently deleted.");
    } catch (error) {
      showToast("Failed to delete order", "error");
    } finally {
      setDeleteConfirm(null);
    }
  };

  const handleLookupProceed = (data: { customerName?: string; whatsapp: string; isFirstOrder: boolean }) => {
    setIsLookupOpen(false);
    setEditingOrder(data);
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openEditForm = (order: any) => {
    setEditingOrder(order);
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingOrder(null);
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto pb-20 mt-4 md:mt-8 relative">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className={`fixed bottom-8 right-8 z-[600] flex items-center gap-3 px-6 py-4 rounded-sm shadow-2xl text-[10px] font-bold uppercase tracking-widest text-white ${
              toast.type === "success" ? "bg-[#0A3622]" : "bg-red-600"
            }`}
          >
            {toast.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />} {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteConfirm && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirm(null)}
              className="absolute inset-0 bg-[#0A0A0A]/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white border border-[#0A0A0A]/10 shadow-2xl rounded-sm w-full max-w-sm overflow-hidden p-8 text-center flex flex-col items-center"
            >
              <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center mb-5 border border-red-100">
                <Trash2 size={24} />
              </div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A] mb-2">Delete Order?</h3>
              <p className="text-[10px] uppercase tracking-widest text-[#0A0A0A]/50 mb-8 leading-relaxed">
                Are you sure you want to permanently delete the bespoke order for{" "}
                <strong className="text-red-600">{deleteConfirm.name}</strong>? This action cannot be undone.
              </p>
              <div className="flex w-full gap-4">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 py-3.5 bg-[#FAF8F5] border border-[#0A0A0A]/10 text-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#F0F0F0] transition-colors rounded-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 py-3.5 bg-red-600 text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-red-700 transition-colors rounded-sm shadow-md shadow-red-600/20"
                >
                  Delete Order
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-10 print:hidden">
        <div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-light tracking-[0.2em] text-[#0A0A0A] uppercase mb-3">
            Bespoke Atelier
          </h1>
          <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Manage custom designs, priority deliveries, and client financials.
          </p>
        </div>

        {viewMode === "dashboard" && (
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">
            <div className="relative w-full sm:w-[300px]">
              <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/30" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Client or Phone..."
                className="w-full bg-white border border-[#0A0A0A]/10 py-3.5 pl-10 pr-4 text-[9px] font-bold uppercase tracking-widest outline-none focus:border-[#0A3622] transition-colors rounded-sm"
              />
            </div>

            {!pushEnabled && (
              <button
                onClick={handleEnablePush}
                className="w-full sm:w-auto px-6 py-3.5 bg-blue-50 border border-blue-200 text-blue-700 text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-blue-100 transition-colors flex items-center justify-center gap-2 rounded-sm shrink-0"
              >
                <Bell size={14} /> Enable Notifications
              </button>
            )}

            <button
              onClick={() => setViewMode("ledger")}
              className="w-full sm:w-auto px-6 py-3.5 bg-white border border-[#0A0A0A]/10 text-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.2em] hover:border-[#0A0A0A] transition-colors flex items-center justify-center gap-2 rounded-sm shrink-0 shadow-sm"
            >
              <FileText size={14} /> View Statement
            </button>

            <button
              onClick={() => (isFormOpen ? closeForm() : setIsLookupOpen(true))}
              className="w-full sm:w-auto px-8 py-3.5 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center justify-center gap-2 rounded-sm shrink-0 shadow-md"
            >
              {isFormOpen ? (
                <>
                  <X size={14} /> Close Form
                </>
              ) : (
                <>
                  <Plus size={14} /> New Request
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isLookupOpen && (
          <MobileLookupModal onClose={() => setIsLookupOpen(false)} onProceed={handleLookupProceed} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isFormOpen && (
          <BespokeForm
            editingId={editingOrder?.id || null}
            initialData={editingOrder}
            onClose={closeForm}
            onSuccess={() => {
              showToast(editingOrder?.id ? "Order updated!" : "Order logged!");
              fetchOrders();
              closeForm();
              setTimeout(() => document.getElementById("orders-grid")?.scrollIntoView({ behavior: "smooth" }), 300);
            }}
          />
        )}
      </AnimatePresence>

      {viewMode === "dashboard" ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="print:hidden">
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
          <BespokeGrid
            loading={loading}
            orders={filteredOrders}
            onStatusChange={handleQuickStatusChange}
            onEdit={openEditForm}
            onDelete={handleDeleteRequest}
            onOpenPayment={setPaymentOrder}
          />
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
          <EarningsLedger orders={orders} onBack={() => setViewMode("dashboard")} />
        </motion.div>
      )}

      <AnimatePresence>
        {financialModalType && (
          <FinancialListModal
            type={financialModalType}
            orders={orders}
            finStats={finStats}
            onClose={() => setFinancialModalType(null)}
            onSelectOrder={(order) => {
              setFinancialModalType(null);
              setPaymentOrder(order);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {paymentOrder && (
          <QuickPaymentModal
            order={paymentOrder}
            onClose={() => setPaymentOrder(null)}
            onSuccess={fetchOrders}
            showToast={showToast}
          />
        )}
      </AnimatePresence>
    </div>
  );
}