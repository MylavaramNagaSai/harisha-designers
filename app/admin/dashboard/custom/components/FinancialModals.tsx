"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Loader2,
  Eye,
  X,
  CheckCircle2,
  Calendar,
  Clock,
  CreditCard,
  ArrowUpRight,
  History,
} from "lucide-react";
import { updateDoc, doc } from "firebase/firestore";

const PAYMENT_TYPES = [
  "UPI / GPay / PhonePe",
  "Cash",
  "Bank Transfer / NEFT",
  "Card",
  "Cheque",
];

const safeRender = (val: any, fallback: string = "") => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "string" || typeof val === "number") return String(val);
  return fallback;
};

const getTodayDate = () => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const getCurrentTime = () => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

const formatDateTimeLabel = (dateStr?: string, timeStr?: string) => {
  if (!dateStr) return "";
  const combined = new Date(`${dateStr}T${timeStr || "00:00"}`);
  if (Number.isNaN(combined.getTime())) {
    return [dateStr, timeStr].filter(Boolean).join(" ");
  }
  return combined.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

// ==========================================
// 1. FINANCIAL SUMMARY CARDS
// ==========================================
interface FinancialSummaryProps {
  finStats: { revenue: number; advances: number; pending: number };
  isLoadingStats: boolean;
  onViewDetails: (type: "revenue" | "advances" | "pending") => void;
}

export function FinancialSummaryCards({
  finStats,
  isLoadingStats,
  onViewDetails,
}: FinancialSummaryProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
      <div className="bg-white border border-[#0A0A0A]/10 p-6 md:p-8 shadow-sm flex flex-col justify-between rounded-sm relative group">
        <div className="flex justify-between items-start mb-3">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Total Revenue
          </span>
          <button
            onClick={() => onViewDetails("revenue")}
            className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border border-[#0A0A0A]/20 px-2.5 py-1 rounded-sm hover:bg-[#0A0A0A] hover:text-white transition-colors flex items-center gap-1"
          >
            <Eye size={10} /> View
          </button>
        </div>
        <span className="text-2xl md:text-3xl font-light text-[#0A0A0A]">
          {isLoadingStats ? (
            <Loader2 size={20} className="animate-spin text-[#0A0A0A]/30" />
          ) : (
            `₹ ${Math.max(0, finStats.revenue).toLocaleString("en-IN")}`
          )}
        </span>
      </div>

      <div className="bg-white border border-[#0A0A0A]/10 p-6 md:p-8 shadow-sm flex flex-col justify-between rounded-sm relative group">
        <div className="flex justify-between items-start mb-3">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]">
            Advances Received
          </span>
          <button
            onClick={() => onViewDetails("advances")}
            className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A3622] border border-[#0A3622]/20 px-2.5 py-1 rounded-sm hover:bg-[#0A3622] hover:text-white transition-colors flex items-center gap-1"
          >
            <Eye size={10} /> View
          </button>
        </div>
        <span className="text-2xl md:text-3xl font-light text-[#0A3622]">
          {isLoadingStats ? (
            <Loader2 size={20} className="animate-spin text-[#0A3622]/30" />
          ) : (
            `₹ ${Math.max(0, finStats.advances).toLocaleString("en-IN")}`
          )}
        </span>
      </div>

      <div className="bg-white border border-[#0A0A0A]/10 p-6 md:p-8 shadow-sm flex flex-col justify-between rounded-sm relative group">
        <div className="flex justify-between items-start mb-3">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-red-600">
            Pending Collections
          </span>
          <button
            onClick={() => onViewDetails("pending")}
            className="text-[7px] font-bold uppercase tracking-[0.2em] text-red-600 border border-red-200 px-2.5 py-1 rounded-sm hover:bg-red-600 hover:text-white transition-colors flex items-center gap-1"
          >
            <Eye size={10} /> View
          </button>
        </div>
        <span className="text-2xl md:text-3xl font-light text-red-600">
          {isLoadingStats ? (
            <Loader2 size={20} className="animate-spin text-red-600/30" />
          ) : (
            `₹ ${Math.max(0, finStats.pending).toLocaleString("en-IN")}`
          )}
        </span>
      </div>
    </div>
  );
}

// ==========================================
// 2. FINANCIAL LIST MODAL
// ==========================================
interface FinancialListModalProps {
  type: "revenue" | "advances" | "pending" | null;
  orders: any[];
  finStats: { revenue: number; advances: number; pending: number };
  onClose: () => void;
  onSelectOrder?: (order: any) => void;
}

export function FinancialListModal({
  type,
  orders,
  finStats,
  onClose,
  onSelectOrder,
}: FinancialListModalProps) {
  const [filterText, setFilterText] = useState("");

  if (!type) return null;

  let list: Array<{
    name: string;
    amount: number;
    id: string;
    order: any;
    lastPayment?: any;
  }> = [];
  let title = "";
  let total = 0;

  const getOrderNumbers = (o: any) => {
    const rev = Number(o.totalAmount ?? o.total ?? 0);
    const adv = Number(o.advancePaid ?? o.advance ?? 0);
    const pend = Math.max(0, rev - adv);
    return { rev, adv, pend };
  };

  if (type === "revenue") {
    title = "Total Revenue Breakdown";
    list = orders
      .filter((o) => getOrderNumbers(o).rev > 0)
      .map((o) => ({
        name: safeRender(o.customerName || o.customer, "Unknown"),
        amount: getOrderNumbers(o).rev,
        id: o.id,
        order: o,
        lastPayment: Array.isArray(o.paymentHistory)
          ? o.paymentHistory[o.paymentHistory.length - 1]
          : null,
      }));
    total = finStats.revenue;
  } else if (type === "advances") {
    title = "Advances Received Breakdown";
    list = orders
      .filter((o) => getOrderNumbers(o).adv > 0)
      .map((o) => ({
        name: safeRender(o.customerName || o.customer, "Unknown"),
        amount: getOrderNumbers(o).adv,
        id: o.id,
        order: o,
        lastPayment: Array.isArray(o.paymentHistory)
          ? o.paymentHistory[o.paymentHistory.length - 1]
          : null,
      }));
    total = finStats.advances;
  } else if (type === "pending") {
    title = "Pending Collections Breakdown";
    list = orders
      .filter((o) => getOrderNumbers(o).pend > 0)
      .map((o) => ({
        name: safeRender(o.customerName || o.customer, "Unknown"),
        amount: getOrderNumbers(o).pend,
        id: o.id,
        order: o,
        lastPayment: Array.isArray(o.paymentHistory)
          ? o.paymentHistory[o.paymentHistory.length - 1]
          : null,
      }));
    total = finStats.pending;
  }

  if (filterText.trim()) {
    const q = filterText.toLowerCase();
    list = list.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        safeRender(item.order.whatsapp || item.order.phone).includes(q)
    );
  }

  list.sort((a, b) => b.amount - a.amount);

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-[#0A0A0A]/60 backdrop-blur-sm cursor-pointer"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-white w-full max-w-xl shadow-2xl border border-[#0A0A0A]/10 z-10 flex flex-col rounded-sm overflow-hidden max-h-[82vh]"
      >
        <div className="px-5 md:px-6 py-4 md:py-5 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-[#FAF8F5]">
          <div>
            <h2 className="text-xs md:text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">
              {title}
            </h2>
            <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-0.5">
              {list.length} {list.length === 1 ? "Record" : "Records"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors shrink-0 p-1"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <div className="px-5 md:px-6 py-3 border-b border-[#0A0A0A]/10 bg-white">
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Search client name or phone..."
            className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/10 px-3 py-2 text-[10px] font-bold uppercase tracking-widest outline-none focus:border-[#0A3622] rounded-sm"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-5 md:p-6 custom-scrollbar">
          {list.length === 0 ? (
            <p className="text-center text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 py-10">
              No records found.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-[#0A0A0A]/5">
              {list.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-center gap-3 py-3.5"
                >
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] md:text-xs font-bold text-[#0A0A0A] uppercase tracking-wide truncate">
                      {item.name}
                    </span>
                    <span className="text-[7px] md:text-[8px] font-bold text-[#0A0A0A]/40 uppercase tracking-[0.2em] font-mono mt-0.5">
                      #{item.id.slice(0, 8)}
                      {item.order.whatsapp || item.order.phone
                        ? ` • ${safeRender(item.order.whatsapp || item.order.phone)}`
                        : ""}
                    </span>
                    {item.lastPayment && (
                      <span className="text-[8px] text-[#0A3622]/80 font-medium mt-1">
                        Last: ₹
                        {Number(item.lastPayment.amount || 0).toLocaleString(
                          "en-IN"
                        )}{" "}
                        via {item.lastPayment.paymentType} (
                        {formatDateTimeLabel(
                          item.lastPayment.date,
                          item.lastPayment.time
                        )}
                        )
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-[11px] md:text-sm font-bold tracking-widest ${
                        type === "pending"
                          ? "text-red-600"
                          : type === "advances"
                          ? "text-[#0A3622]"
                          : "text-[#0A0A0A]"
                      }`}
                    >
                      ₹{item.amount.toLocaleString("en-IN")}
                    </span>

                    {type === "pending" && onSelectOrder && (
                      <button
                        onClick={() => onSelectOrder(item.order)}
                        className="px-3 py-1.5 bg-[#0A3622] text-white text-[8px] font-bold uppercase tracking-[0.18em] hover:bg-[#062115] transition-colors rounded-sm flex items-center gap-1 shadow-sm"
                      >
                        Receive <ArrowUpRight size={11} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-5 md:px-6 py-4 border-t border-[#0A0A0A]/10 bg-[#FAF8F5] flex justify-between items-center">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">
            Grand Total
          </span>
          <span className="text-sm md:text-base font-bold tracking-widest text-[#0A0A0A]">
            ₹{Math.max(0, total).toLocaleString("en-IN")}
          </span>
        </div>
      </motion.div>
    </div>
  );
}

// ==========================================
// 3. QUICK PAYMENT MODAL (RECEIVE + MANUAL)
// ==========================================
interface QuickPaymentModalProps {
  order: any;
  onClose: () => void;
  onSuccess: () => void;
  showToast: (msg: string, type: "success" | "error") => void;
}

export function QuickPaymentModal({
  order,
  onClose,
  onSuccess,
  showToast,
}: QuickPaymentModalProps) {
  const currentTotal = Number(order.totalAmount ?? order.total ?? 0);
  const currentAdvance = Number(order.advancePaid ?? order.advance ?? 0);
  const currentPending = Math.max(0, currentTotal - currentAdvance);

  const [mode, setMode] = useState<"receive" | "manual">("receive");
  const [isPaymentSubmitting, setIsPaymentSubmitting] = useState(false);

  // Receive Payment State
  const [receivedAmount, setReceivedAmount] = useState<string>(
    currentPending > 0 ? String(currentPending) : ""
  );
  const [paymentType, setPaymentType] = useState<string>(PAYMENT_TYPES[0]);
  const [paymentDate, setPaymentDate] = useState<string>(getTodayDate);
  const [paymentTime, setPaymentTime] = useState<string>(getCurrentTime);
  const [roundToZero, setRoundToZero] = useState<boolean>(true);
  const [paymentNote, setPaymentNote] = useState<string>("");

  // Manual Override State (Original behavior preserved)
  const [paymentForm, setPaymentForm] = useState({
    total: currentTotal.toString(),
    advance: currentAdvance.toString(),
    pending: currentPending.toString(),
  });

  const numReceived = Math.max(0, Number(receivedAmount) || 0);
  const isFullOrMore = numReceived >= currentPending;
  const shouldSettleToZero = isFullOrMore || roundToZero;

  // If settled to zero with a slightly lower amount, waive the difference so Total - Advance = 0 everywhere
  const roundOffWaived =
    shouldSettleToZero && numReceived < currentPending
      ? currentPending - numReceived
      : 0;

  const computedAdvance = currentAdvance + numReceived;
  const computedTotal = shouldSettleToZero
    ? computedAdvance
    : Math.max(currentTotal, computedAdvance);
  const computedPending = shouldSettleToZero
    ? 0
    : Math.max(0, computedTotal - computedAdvance);

  const handlePaymentChange = (
    field: "total" | "advance" | "pending",
    value: string
  ) => {
    const numVal = Number(value) || 0;
    setPaymentForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "total")
        next.pending = Math.max(0, numVal - Number(next.advance)).toString();
      else if (field === "advance")
        next.pending = Math.max(0, Number(next.total) - numVal).toString();
      else if (field === "pending")
        next.advance = Math.max(0, Number(next.total) - numVal).toString();
      return next;
    });
  };

  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPaymentSubmitting(true);

    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;
      const existingHistory = Array.isArray(order.paymentHistory)
        ? order.paymentHistory
        : [];

      if (mode === "receive") {
        if (numReceived <= 0 && !shouldSettleToZero) {
          showToast("Please enter the amount received.", "error");
          setIsPaymentSubmitting(false);
          return;
        }

        const newEntry = {
          id: `pay_${Date.now()}`,
          amount: numReceived,
          roundOff: roundOffWaived,
          paymentType,
          date: paymentDate,
          time: paymentTime,
          note: paymentNote.trim(),
          settledToZero: computedPending === 0,
          recordedAt: new Date().toISOString(),
        };

        const payload: Record<string, any> = {
          totalAmount: computedTotal,
          advancePaid: computedAdvance,
          pendingBalance: computedPending,
          paymentStatus: computedPending === 0 ? "Paid" : "Partial",
          lastPaymentAmount: numReceived,
          lastPaymentType: paymentType,
          lastPaymentDate: paymentDate,
          lastPaymentTime: paymentTime,
          paymentHistory: [...existingHistory, newEntry],
          updatedAt: new Date().toISOString(),
        };

        if (roundOffWaived > 0) {
          payload.originalTotalAmount =
            order.originalTotalAmount ?? currentTotal;
          payload.roundOffAmount =
            Number(order.roundOffAmount || 0) + roundOffWaived;
        }

        await updateDoc(doc(db, "custom_orders", order.id), payload);
        onSuccess();
        showToast(
          computedPending === 0
            ? `₹${numReceived.toLocaleString("en-IN")} received (${paymentType}) — Pending rounded to ₹0!`
            : `₹${numReceived.toLocaleString("en-IN")} received via ${paymentType}!`,
          "success"
        );
        onClose();
      } else {
        const nextTotal = Math.max(0, Number(paymentForm.total) || 0);
        const nextAdvance = Math.max(0, Number(paymentForm.advance) || 0);
        const nextPending = Math.max(0, Number(paymentForm.pending) || 0);

        await updateDoc(doc(db, "custom_orders", order.id), {
          totalAmount: nextTotal,
          advancePaid: nextAdvance,
          pendingBalance: nextPending,
          paymentStatus: nextPending === 0 ? "Paid" : "Partial",
          updatedAt: new Date().toISOString(),
        });
        onSuccess();
        showToast("Financials updated successfully!", "success");
        onClose();
      }
    } catch (error) {
      console.error("Payment update error:", error);
      showToast("Failed to update financials.", "error");
    } finally {
      setIsPaymentSubmitting(false);
    }
  };

  const paymentHistory = Array.isArray(order.paymentHistory)
    ? [...order.paymentHistory].reverse()
    : [];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-[#0A0A0A]/60 backdrop-blur-sm cursor-pointer"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-white w-full max-w-lg shadow-2xl border border-[#0A0A0A]/10 z-10 flex flex-col rounded-sm overflow-hidden max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-5 md:px-6 py-4 md:py-5 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-[#FAF8F5] shrink-0">
          <div className="pr-4">
            <h2 className="text-xs md:text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">
              Update Financials
            </h2>
            <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-1 truncate">
              {safeRender(order.customerName || order.customer)} • #
              {safeRender(order.id).slice(0, 8)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors shrink-0 p-1"
          >
            <X size={18} strokeWidth={1.5} className="md:w-5 md:h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 border-b border-[#0A0A0A]/10 bg-[#FAF8F5] shrink-0">
          <button
            type="button"
            onClick={() => setMode("receive")}
            className={`py-3 text-[9px] font-bold uppercase tracking-[0.2em] transition-colors ${
              mode === "receive"
                ? "bg-white text-[#0A3622] border-b-2 border-[#0A3622]"
                : "text-[#0A0A0A]/45 hover:text-[#0A0A0A]"
            }`}
          >
            Receive Payment
          </button>
          <button
            type="button"
            onClick={() => setMode("manual")}
            className={`py-3 text-[9px] font-bold uppercase tracking-[0.2em] transition-colors ${
              mode === "manual"
                ? "bg-white text-[#0A0A0A] border-b-2 border-[#0A0A0A]"
                : "text-[#0A0A0A]/45 hover:text-[#0A0A0A]"
            }`}
          >
            Manual Edit
          </button>
        </div>

        <form
          id="payment-form"
          onSubmit={submitPayment}
          className="p-5 md:p-6 flex flex-col gap-5 overflow-y-auto custom-scrollbar"
        >
          {mode === "receive" ? (
            <>
              {/* Current Summary Strip */}
              <div className="grid grid-cols-3 gap-2 bg-[#FAF8F5] border border-[#0A0A0A]/10 p-3.5 rounded-sm text-center">
                <div>
                  <span className="block text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/45">
                    Total Bill
                  </span>
                  <span className="text-xs md:text-sm font-bold text-[#0A0A0A]">
                    ₹{currentTotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <div>
                  <span className="block text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A3622]">
                    Paid So Far
                  </span>
                  <span className="text-xs md:text-sm font-bold text-[#0A3622]">
                    ₹{currentAdvance.toLocaleString("en-IN")}
                  </span>
                </div>
                <div>
                  <span className="block text-[7px] font-bold uppercase tracking-[0.2em] text-red-600">
                    Pending Now
                  </span>
                  <span className="text-xs md:text-sm font-bold text-red-600">
                    ₹{currentPending.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Amount Received */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">
                    Amount Received Now (₹)
                  </label>
                  {currentPending > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setReceivedAmount(String(currentPending));
                        setRoundToZero(true);
                      }}
                      className="text-[8px] font-bold uppercase tracking-widest text-[#0A3622] underline hover:opacity-75"
                    >
                      Fill Full ₹{currentPending.toLocaleString("en-IN")}
                    </button>
                  )}
                </div>
                <input
                  type="number"
                  min="0"
                  required
                  value={receivedAmount}
                  onChange={(e) => setReceivedAmount(e.target.value)}
                  placeholder="Enter received amount"
                  className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-sm font-bold outline-none focus:border-[#0A3622] bg-[#FAF8F5] transition-colors"
                />
              </div>

              {/* Payment Type */}
              <div className="flex flex-col gap-2">
                <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex items-center gap-1.5">
                  <CreditCard size={12} /> Payment Type
                </label>
                <select
                  value={paymentType}
                  onChange={(e) => setPaymentType(e.target.value)}
                  className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-xs font-bold uppercase tracking-wider outline-none focus:border-[#0A3622] bg-[#FAF8F5] transition-colors"
                >
                  {PAYMENT_TYPES.map((pt) => (
                    <option key={pt} value={pt}>
                      {pt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex items-center gap-1.5">
                    <Calendar size={12} /> Received Date
                  </label>
                  <input
                    type="date"
                    required
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="border border-[#0A0A0A]/20 py-2.5 px-3 rounded-sm text-xs font-medium outline-none focus:border-[#0A3622] bg-[#FAF8F5]"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex items-center gap-1.5">
                    <Clock size={12} /> Received Time
                  </label>
                  <input
                    type="time"
                    required
                    value={paymentTime}
                    onChange={(e) => setPaymentTime(e.target.value)}
                    className="border border-[#0A0A0A]/20 py-2.5 px-3 rounded-sm text-xs font-medium outline-none focus:border-[#0A3622] bg-[#FAF8F5]"
                  />
                </div>
              </div>

              {/* Round Remaining Balance to Zero */}
              <label className="flex items-start gap-3 p-3.5 bg-[#0A3622]/5 border border-[#0A3622]/20 rounded-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={shouldSettleToZero}
                  onChange={(e) => setRoundToZero(e.target.checked)}
                  className="mt-0.5 accent-[#0A3622]"
                />
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#0A3622]">
                    Round Pending Balance to ₹0 (Full Settlement)
                  </span>
                  <span className="text-[9px] text-[#0A0A0A]/60 mt-0.5 leading-relaxed">
                    {roundOffWaived > 0
                      ? `Rounds off the remaining ₹${roundOffWaived.toLocaleString("en-IN")} so this client's pending balance becomes ₹0 across the site.`
                      : "Marks this order completely settled with ₹0 pending."}
                  </span>
                </div>
              </label>

              {/* Optional Reference Note */}
              <div className="flex flex-col gap-2">
                <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">
                  Reference / UTR Note (Optional)
                </label>
                <input
                  type="text"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="e.g. GPay ref, received at store..."
                  className="border border-[#0A0A0A]/15 py-2.5 px-3 rounded-sm text-xs outline-none focus:border-[#0A3622] bg-[#FAF8F5]"
                />
              </div>

              {/* Live Result Preview */}
              <div className="flex items-center justify-between px-4 py-3 bg-[#FAF8F5] border border-[#0A0A0A]/10 rounded-sm">
                <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">
                  New Pending Balance
                </span>
                <span
                  className={`text-sm font-bold tracking-wider ${
                    computedPending === 0 ? "text-[#0A3622]" : "text-red-600"
                  }`}
                >
                  ₹{computedPending.toLocaleString("en-IN")}
                  {computedPending === 0 ? " (SETTLED)" : ""}
                </span>
              </div>

              {/* Payment History Log */}
              {paymentHistory.length > 0 && (
                <div className="border-t border-[#0A0A0A]/10 pt-4">
                  <div className="flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 mb-2.5">
                    <History size={11} /> Recorded Payments ({paymentHistory.length})
                  </div>
                  <div className="flex flex-col gap-2 max-h-32 overflow-y-auto pr-1">
                    {paymentHistory.map((entry: any, i: number) => (
                      <div
                        key={entry.id || i}
                        className="flex justify-between items-center text-[10px] bg-[#FAF8F5] border border-[#0A0A0A]/5 px-3 py-2 rounded-sm"
                      >
                        <div className="flex flex-col">
                          <span className="font-bold text-[#0A0A0A]">
                            {entry.paymentType}
                            {entry.roundOff > 0
                              ? ` (+₹${Number(entry.roundOff).toLocaleString("en-IN")} round-off)`
                              : ""}
                          </span>
                          <span className="text-[8px] text-[#0A0A0A]/50">
                            {formatDateTimeLabel(entry.date, entry.time)}
                            {entry.note ? ` • ${entry.note}` : ""}
                          </span>
                        </div>
                        <span className="font-bold text-[#0A3622]">
                          +₹{Number(entry.amount || 0).toLocaleString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="p-3 bg-[#0A3622]/5 border border-[#0A3622]/10 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]/80 rounded-sm leading-relaxed">
                Changing any value automatically recalculates the rest.
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">
                  Total Order Value (₹)
                </label>
                <input
                  type="number"
                  required
                  value={paymentForm.total}
                  onChange={(e) => handlePaymentChange("total", e.target.value)}
                  className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-[10px] md:text-sm outline-none focus:border-[#0A3622] bg-[#FAF8F5] transition-colors"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">
                  Advance Paid (₹)
                </label>
                <input
                  type="number"
                  required
                  value={paymentForm.advance}
                  onChange={(e) =>
                    handlePaymentChange("advance", e.target.value)
                  }
                  className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-[10px] md:text-sm outline-none focus:border-[#0A3622] bg-[#FAF8F5] transition-colors"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  className={`text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] ${
                    Number(paymentForm.pending) > 0
                      ? "text-red-600/80"
                      : "text-green-700/80"
                  }`}
                >
                  Pending Balance (₹)
                </label>
                <div className="flex items-stretch gap-2">
                  <input
                    type="number"
                    required
                    value={paymentForm.pending}
                    onChange={(e) =>
                      handlePaymentChange("pending", e.target.value)
                    }
                    className={`flex-1 border py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-[10px] md:text-sm outline-none font-bold transition-colors ${
                      Number(paymentForm.pending) > 0
                        ? "border-red-200 focus:border-red-600 bg-red-50 text-red-600"
                        : "border-green-200 focus:border-green-700 bg-green-50 text-green-700"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => handlePaymentChange("pending", "0")}
                    disabled={Number(paymentForm.pending) <= 0}
                    className={`px-4 rounded-sm flex items-center justify-center transition-all border shrink-0 ${
                      Number(paymentForm.pending) > 0
                        ? "bg-white border-[#0A0A0A]/10 text-[#0A0A0A]/30 hover:border-green-600 hover:bg-green-50 hover:text-green-600 shadow-sm"
                        : "bg-green-600 border-green-600 text-white cursor-default"
                    }`}
                    title="Mark as Fully Paid"
                  >
                    <CheckCircle2
                      size={16}
                      strokeWidth={Number(paymentForm.pending) > 0 ? 2.5 : 3}
                      className="md:w-5 md:h-5"
                    />
                  </button>
                </div>
              </div>
            </>
          )}
        </form>

        {/* Footer */}
        <div className="p-4 md:p-5 border-t border-[#0A0A0A]/10 bg-[#FAF8F5] flex flex-col-reverse sm:flex-row gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-1/2 py-3.5 md:py-3 bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-white transition-colors rounded-sm"
          >
            Cancel
          </button>
          <button
            form="payment-form"
            type="submit"
            disabled={isPaymentSubmitting}
            className="w-full sm:w-1/2 py-3.5 md:py-3 bg-[#0A3622] text-white text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#062115] transition-colors flex justify-center items-center gap-2 disabled:opacity-50 rounded-sm shadow-md"
          >
            {isPaymentSubmitting ? (
              <Loader2 size={14} className="animate-spin md:w-4 md:h-4" />
            ) : mode === "receive" ? (
              "Confirm Payment"
            ) : (
              "Save Financials"
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}