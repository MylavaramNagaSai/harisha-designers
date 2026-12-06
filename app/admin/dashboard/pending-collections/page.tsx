"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { collection, getDocs } from "firebase/firestore";
import {
  Search,
  Printer,
  Download,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Clock,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  History,
  IndianRupee,
  Wallet,
  CreditCard,
  Loader2,
} from "lucide-react";

import { QuickPaymentModal } from "../custom/components/FinancialModals";

const safeRender = (val: any, fallback: string = "") => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "string" || typeof val === "number") return String(val);
  return fallback;
};

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatPaymentTime = (dateStr?: string, timeStr?: string) => {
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

const buildWhatsAppLink = (phoneRaw: string, name: string, pendingAmount: number) => {
  const digits = phoneRaw.replace(/\D/g, "");
  if (!digits) return null;
  const fullPhone = digits.length === 10 ? `91${digits}` : digits;
  const message = `Namaste ${name}, this is a gentle reminder from Harisha Designers regarding your pending bespoke order balance of ₹${pendingAmount.toLocaleString("en-IN")}. Please let us know if you need any assistance. Thank you!`;
  return `https://wa.me/${fullPhone}?text=${encodeURIComponent(message)}`;
};

type FilterTab = "all_pending" | "priority" | "partial" | "unpaid" | "settled";
type SortMode = "highest_due" | "oldest" | "name_az";

export default function PendingCollectionsReportPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all_pending");
  const [sortMode, setSortMode] = useState<SortMode>("highest_due");
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  const [paymentOrder, setPaymentOrder] = useState<any | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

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
    } catch (error) {
      console.error("Error loading pending collections:", error);
      showToast("Failed to load collections report.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const todayISO = new Date().toISOString().split("T")[0];

  const enrichedOrders = useMemo(() => {
    return orders.map((o) => {
      const total = Number(o.totalAmount ?? o.total ?? 0);
      const paid = Number(o.advancePaid ?? o.advance ?? 0);
      const pending = Math.max(0, total - paid);
      const roundOff = Number(o.roundOffAmount ?? 0);
      const history = Array.isArray(o.paymentHistory) ? o.paymentHistory : [];
      const lastPayment = history.length > 0 ? history[history.length - 1] : null;
      const intakeDate = o.intakeDate || (o.createdAt ? String(o.createdAt).split("T")[0] : "");
      const targetDelivery = o.targetDelivery || o.deliveryDate || "";
      const status = o.status || "Pending";
      const isOverdue = Boolean(targetDelivery && targetDelivery < todayISO && pending > 0);
      const isDeliveredUnpaid = status === "Delivered" && pending > 0;
      const isPriority = isOverdue || isDeliveredUnpaid;
      const collectionPct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;

      let daysOpen = 0;
      if (intakeDate) {
        const start = new Date(intakeDate).getTime();
        if (!Number.isNaN(start)) {
          daysOpen = Math.max(0, Math.floor((Date.now() - start) / (1000 * 60 * 60 * 24)));
        }
      }

      return {
        ...o,
        _name: safeRender(o.customerName || o.customer, "Unnamed Client"),
        _phone: safeRender(o.whatsapp || o.phone, ""),
        _total: total,
        _paid: paid,
        _pending: pending,
        _roundOff: roundOff,
        _history: history,
        _lastPayment: lastPayment,
        _intakeDate: intakeDate,
        _targetDelivery: targetDelivery,
        _status: status,
        _isOverdue: isOverdue,
        _isDeliveredUnpaid: isDeliveredUnpaid,
        _isPriority: isPriority,
        _collectionPct: collectionPct,
        _daysOpen: daysOpen,
      };
    });
  }, [orders, todayISO]);

  const metrics = useMemo(() => {
    const pendingOrders = enrichedOrders.filter((o) => o._pending > 0);
    const settledOrders = enrichedOrders.filter((o) => o._pending === 0 && o._total > 0);
    const priorityOrders = pendingOrders.filter((o) => o._isPriority);
    const partialOrders = pendingOrders.filter((o) => o._paid > 0);
    const unpaidOrders = pendingOrders.filter((o) => o._paid === 0);

    const totalPending = pendingOrders.reduce((sum, o) => sum + o._pending, 0);
    const openBilled = pendingOrders.reduce((sum, o) => sum + o._total, 0);
    const openPaid = pendingOrders.reduce((sum, o) => sum + o._paid, 0);
    const priorityPending = priorityOrders.reduce((sum, o) => sum + o._pending, 0);
    const totalRoundOffs = enrichedOrders.reduce((sum, o) => sum + o._roundOff, 0);

    const methodTotals: Record<string, { amount: number; count: number }> = {};
    enrichedOrders.forEach((o) => {
      o._history.forEach((entry: any) => {
        const key = entry.paymentType || "Other";
        if (!methodTotals[key]) methodTotals[key] = { amount: 0, count: 0 };
        methodTotals[key].amount += Number(entry.amount || 0);
        methodTotals[key].count += 1;
      });
    });

    const overallBilled = enrichedOrders.reduce((sum, o) => sum + o._total, 0);
    const overallPaid = enrichedOrders.reduce((sum, o) => sum + o._paid, 0);
    const recoveryRate = overallBilled > 0 ? Math.round((overallPaid / overallBilled) * 100) : 100;

    return {
      totalPending,
      openBilled,
      openPaid,
      priorityPending,
      totalRoundOffs,
      recoveryRate,
      counts: {
        all_pending: pendingOrders.length,
        priority: priorityOrders.length,
        partial: partialOrders.length,
        unpaid: unpaidOrders.length,
        settled: settledOrders.length,
      },
      methodTotals: Object.entries(methodTotals).sort((a, b) => b[1].amount - a[1].amount),
    };
  }, [enrichedOrders]);

  const visibleRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return enrichedOrders
      .filter((o) => {
        if (activeTab === "all_pending" && o._pending <= 0) return false;
        if (activeTab === "priority" && !o._isPriority) return false;
        if (activeTab === "partial" && !(o._pending > 0 && o._paid > 0)) return false;
        if (activeTab === "unpaid" && !(o._pending > 0 && o._paid === 0)) return false;
        if (activeTab === "settled" && !(o._pending === 0 && o._total > 0)) return false;

        if (!q) return true;
        return (
          o._name.toLowerCase().includes(q) ||
          o._phone.toLowerCase().includes(q) ||
          String(o.id).toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortMode === "highest_due") {
          return activeTab === "settled" ? b._total - a._total : b._pending - a._pending;
        }
        if (sortMode === "oldest") {
          return (a._intakeDate || "9999").localeCompare(b._intakeDate || "9999");
        }
        return a._name.localeCompare(b._name);
      });
  }, [enrichedOrders, activeTab, searchQuery, sortMode]);

  const visibleSummary = useMemo(() => {
    return {
      billed: visibleRows.reduce((s, o) => s + o._total, 0),
      paid: visibleRows.reduce((s, o) => s + o._paid, 0),
      pending: visibleRows.reduce((s, o) => s + o._pending, 0),
    };
  }, [visibleRows]);

  const toggleExpand = (id: string) => {
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExportCSV = () => {
    const escapeCSV = (val: any) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const headers = [
      "Order ID",
      "Client Name",
      "Phone",
      "Order Status",
      "Intake Date",
      "Target Delivery",
      "Days Open",
      "Total Bill (INR)",
      "Paid So Far (INR)",
      "Pending Balance (INR)",
      "Round-Off Waived (INR)",
      "Last Payment Amount",
      "Last Payment Method",
      "Last Payment Date/Time",
    ];

    const rows = visibleRows.map((o) => [
      o.id,
      o._name,
      o._phone,
      o._status,
      o._intakeDate,
      o._targetDelivery,
      o._daysOpen,
      o._total,
      o._paid,
      o._pending,
      o._roundOff,
      o._lastPayment?.amount ?? "",
      o._lastPayment?.paymentType ?? "",
      o._lastPayment ? `${o._lastPayment.date || ""} ${o._lastPayment.time || ""}`.trim() : "",
    ]);

    const csvContent = [headers, ...rows].map((row) => row.map(escapeCSV).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `harisha-pending-collections-${todayISO}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Detailed CSV report downloaded.");
  };

  const tabItems: Array<{ key: FilterTab; label: string; count: number; alert?: boolean }> = [
    { key: "all_pending", label: "All Pending", count: metrics.counts.all_pending, alert: true },
    { key: "priority", label: "Priority / Overdue", count: metrics.counts.priority, alert: true },
    { key: "partial", label: "Partial Paid", count: metrics.counts.partial },
    { key: "unpaid", label: "Zero Advance", count: metrics.counts.unpaid },
    { key: "settled", label: "Settled Ledger", count: metrics.counts.settled },
  ];

  const sortItems: Array<{ key: SortMode; label: string }> = [
    { key: "highest_due", label: "Highest Due" },
    { key: "oldest", label: "Oldest First" },
    { key: "name_az", label: "Client A–Z" },
  ];

  return (
    <div className="w-full max-w-[1600px] mx-auto pb-20 mt-4 md:mt-8 relative">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            className={`fixed bottom-8 right-8 z-[600] flex items-center gap-3 px-6 py-4 rounded-sm shadow-2xl text-xs font-bold uppercase tracking-wider text-white print:hidden ${
              toast.type === "success" ? "bg-[#0A3622]" : "bg-red-600"
            }`}
          >
            {toast.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Print-Only Formal Statement Header */}
      <div className="hidden print:block mb-8 pb-4 border-b-2 border-[#0A0A0A]">
        <div className="flex justify-between items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#0A0A0A]/70">
              Harisha Designers • Bespoke Atelier
            </p>
            <h1 className="text-3xl font-medium uppercase tracking-wider text-[#0A0A0A] mt-1">
              Pending Collections Detailed Report
            </h1>
          </div>
          <div className="text-right text-xs font-medium text-[#0A0A0A]/70">
            <p>Generated: {new Date().toLocaleString("en-IN")}</p>
            <p>Records: {visibleRows.length}</p>
          </div>
        </div>
      </div>

      {/* Screen Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-10 print:hidden">
        <div>
          <Link
            href="/admin/dashboard/custom"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/60 hover:text-[#0A0A0A] transition-colors mb-3"
          >
            <ArrowLeft size={15} /> Back to Bespoke Atelier
          </Link>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-light tracking-[0.12em] text-[#0A0A0A] uppercase mb-2">
            Pending Collections
          </h1>
          <p className="text-sm font-medium text-[#0A0A0A]/60">
            Detailed client receivables, overdue priority tracking, payment logs &amp; instant settlement.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportCSV}
            disabled={visibleRows.length === 0}
            className="px-5 py-3.5 bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] text-xs font-bold uppercase tracking-wider hover:border-[#0A0A0A] transition-colors flex items-center gap-2 rounded-sm shadow-sm disabled:opacity-40"
          >
            <Download size={16} /> Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="px-6 py-3.5 bg-[#0A0A0A] text-[#FAF8F5] text-xs font-bold uppercase tracking-wider hover:bg-[#1A1A1A] transition-colors flex items-center gap-2 rounded-sm shadow-md"
          >
            <Printer size={16} /> Print / PDF Report
          </button>
        </div>
      </div>

      {/* Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <div className="bg-white border border-red-200 p-6 md:p-7 rounded-sm shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-red-600">
              Total Pending Due
            </span>
            <IndianRupee size={18} className="text-red-500" />
          </div>
          <div className="text-3xl md:text-4xl font-semibold text-red-600 tracking-tight">
            {loading ? <Loader2 size={24} className="animate-spin" /> : `₹ ${metrics.totalPending.toLocaleString("en-IN")}`}
          </div>
          <p className="text-xs font-medium text-[#0A0A0A]/60 mt-2.5">
            Across {metrics.counts.all_pending} Open Accounts
          </p>
        </div>

        <div className="bg-white border border-amber-200 p-6 md:p-7 rounded-sm shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Priority / Overdue Due
            </span>
            <AlertTriangle size={18} className="text-amber-600" />
          </div>
          <div className="text-3xl md:text-4xl font-semibold text-amber-700 tracking-tight">
            {loading ? <Loader2 size={24} className="animate-spin" /> : `₹ ${metrics.priorityPending.toLocaleString("en-IN")}`}
          </div>
          <p className="text-xs font-medium text-[#0A0A0A]/60 mt-2.5">
            {metrics.counts.priority} Delivered or Past Due Date
          </p>
        </div>

        <div className="bg-white border border-[#0A0A0A]/10 p-6 md:p-7 rounded-sm shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0A3622]">
              Paid on Open Bills
            </span>
            <Wallet size={18} className="text-[#0A3622]" />
          </div>
          <div className="text-3xl md:text-4xl font-semibold text-[#0A3622] tracking-tight">
            {loading ? <Loader2 size={24} className="animate-spin" /> : `₹ ${metrics.openPaid.toLocaleString("en-IN")}`}
          </div>
          <p className="text-xs font-medium text-[#0A0A0A]/60 mt-2.5">
            Out of ₹{metrics.openBilled.toLocaleString("en-IN")} Billed
          </p>
        </div>

        <div className="bg-white border border-[#0A0A0A]/10 p-6 md:p-7 rounded-sm shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65">
              Recovery Rate &amp; Waivers
            </span>
            <CheckCircle2 size={18} className="text-[#0A3622]" />
          </div>
          <div className="text-3xl md:text-4xl font-semibold text-[#0A0A0A] tracking-tight">
            {loading ? <Loader2 size={24} className="animate-spin" /> : `${metrics.recoveryRate}%`}
          </div>
          <p className="text-xs font-medium text-[#0A0A0A]/60 mt-2.5">
            Round-Offs Waived: ₹{metrics.totalRoundOffs.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Payment Method Breakdown Strip */}
      {metrics.methodTotals.length > 0 && (
        <div className="bg-white border border-[#0A0A0A]/10 p-6 rounded-sm shadow-sm mb-8">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65 mb-4">
            <CreditCard size={16} /> Logged Collections by Payment Method
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {metrics.methodTotals.map(([method, info]) => (
              <div
                key={method}
                className="bg-[#FAF8F5] border border-[#0A0A0A]/10 px-4 py-3.5 rounded-sm flex flex-col"
              >
                <span className="text-xs font-bold uppercase tracking-wide text-[#0A0A0A]/65 truncate">
                  {method}
                </span>
                <span className="text-lg font-bold text-[#0A3622] mt-1">
                  ₹{info.amount.toLocaleString("en-IN")}
                </span>
                <span className="text-xs text-[#0A0A0A]/55 font-medium mt-0.5">
                  {info.count} {info.count === 1 ? "Entry" : "Entries"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Tabs, Search & Sort Controls */}
      <div className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 rounded-sm shadow-sm mb-6 space-y-5 print:hidden">
        <div className="flex flex-wrap gap-2.5">
          {tabItems.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider border transition-colors flex items-center gap-2.5 ${
                  isActive
                    ? tab.alert
                      ? "bg-[#0A0A0A] border-[#0A0A0A] text-white"
                      : "bg-[#0A3622] border-[#0A3622] text-white"
                    : "bg-[#FAF8F5] border-[#0A0A0A]/15 text-[#0A0A0A]/80 hover:border-[#0A0A0A]/50"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-sm text-xs font-bold ${
                    isActive ? "bg-white/20 text-white" : "bg-[#0A0A0A]/10 text-[#0A0A0A]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-3 border-t border-[#0A0A0A]/10">
          <div className="relative w-full md:w-[380px]">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0A0A0A]/45" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search client name, phone, or order ID..."
              className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/15 py-3 pl-11 pr-4 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/55 mr-1">
              Sort By:
            </span>
            {sortItems.map((item) => (
              <button
                key={item.key}
                onClick={() => setSortMode(item.key)}
                className={`px-3.5 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider border transition-colors ${
                  sortMode === item.key
                    ? "bg-[#0A3622] border-[#0A3622] text-white"
                    : "bg-[#FAF8F5] border-[#0A0A0A]/15 text-[#0A0A0A]/75 hover:border-[#0A3622]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Report Table */}
      <div className="bg-white border border-[#0A0A0A]/10 rounded-sm shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center gap-3 text-sm font-semibold text-[#0A0A0A]/60">
            <Loader2 size={28} className="animate-spin text-[#0A3622]" />
            Loading Detailed Receivables Report...
          </div>
        ) : visibleRows.length === 0 ? (
          <div className="p-16 text-center text-sm font-semibold text-[#0A0A0A]/55">
            No matching client records found in this view.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-[#0A0A0A]/15 text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/70">
                  <th className="py-4 px-5">Client &amp; Order</th>
                  <th className="py-4 px-4">Status &amp; Timeline</th>
                  <th className="py-4 px-4 text-right">Total Bill</th>
                  <th className="py-4 px-4 text-right">Paid So Far</th>
                  <th className="py-4 px-4 text-right">Pending Due</th>
                  <th className="py-4 px-4">Latest Activity</th>
                  <th className="py-4 px-5 text-right print:hidden">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0A0A0A]/10">
                {visibleRows.map((o) => {
                  const isExpanded = Boolean(expandedRows[o.id]);
                  const waLink = o._pending > 0 ? buildWhatsAppLink(o._phone, o._name, o._pending) : null;

                  return (
                    <tr key={o.id} className="group hover:bg-[#FAF8F5]/80 transition-colors align-top">
                      {/* Client & Order */}
                      <td className="py-5 px-5">
                        <div className="flex flex-col">
                          <span className="text-base font-bold text-[#0A0A0A] leading-snug">
                            {o._name}
                          </span>
                          <span className="text-sm font-medium text-[#0A0A0A]/65 mt-1">
                            {o._phone ? o._phone : "No phone"}
                            <span className="font-mono text-xs text-[#0A0A0A]/45 ml-2">
                              #{String(o.id).slice(0, 8)}
                            </span>
                          </span>
                          {o._history.length > 0 && (
                            <button
                              onClick={() => toggleExpand(o.id)}
                              className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0A3622] hover:underline w-fit print:hidden"
                            >
                              <History size={14} />
                              {o._history.length} Payment {o._history.length === 1 ? "Log" : "Logs"}
                              {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </button>
                          )}

                          {/* Expanded Payment History */}
                          {isExpanded && o._history.length > 0 && (
                            <div className="mt-3 p-3.5 bg-[#FAF8F5] border border-[#0A0A0A]/15 rounded-sm space-y-2.5 min-w-[290px]">
                              {[...o._history].reverse().map((entry: any, idx: number) => (
                                <div
                                  key={entry.id || idx}
                                  className="flex justify-between items-start gap-3 text-xs pb-2.5 last:pb-0 border-b last:border-b-0 border-[#0A0A0A]/10"
                                >
                                  <div>
                                    <span className="font-bold text-[#0A0A0A] block text-sm">
                                      {entry.paymentType}
                                      {entry.roundOff > 0
                                        ? ` (+₹${Number(entry.roundOff).toLocaleString("en-IN")} waived)`
                                        : ""}
                                    </span>
                                    <span className="text-[#0A0A0A]/65 block mt-0.5">
                                      {formatPaymentTime(entry.date, entry.time)}
                                      {entry.note ? ` • ${entry.note}` : ""}
                                    </span>
                                  </div>
                                  <span className="font-bold text-sm text-[#0A3622] shrink-0">
                                    +₹{Number(entry.amount || 0).toLocaleString("en-IN")}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Status & Timeline */}
                      <td className="py-5 px-4">
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`px-2.5 py-1 text-xs font-bold uppercase tracking-wide rounded-sm border ${
                                o._status === "Delivered"
                                  ? "bg-green-50 border-green-200 text-green-700"
                                  : "bg-[#FAF8F5] border-[#0A0A0A]/20 text-[#0A0A0A]/80"
                              }`}
                            >
                              {o._status}
                            </span>
                            {o._isDeliveredUnpaid && (
                              <span className="px-2.5 py-1 text-xs font-bold uppercase tracking-wide rounded-sm bg-red-50 border border-red-200 text-red-600">
                                Delivered • Unpaid
                              </span>
                            )}
                            {o._isOverdue && !o._isDeliveredUnpaid && (
                              <span className="px-2.5 py-1 text-xs font-bold uppercase tracking-wide rounded-sm bg-amber-50 border border-amber-200 text-amber-700">
                                Past Delivery
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-medium text-[#0A0A0A]/65 flex items-center gap-1.5">
                            <Clock size={13} /> Intake: {formatDate(o._intakeDate)}
                            {o._pending > 0 && o._daysOpen > 0 ? ` (${o._daysOpen}d open)` : ""}
                          </span>
                          {o._targetDelivery && (
                            <span className="text-xs font-medium text-[#0A0A0A]/65">
                              Delivery: {formatDate(o._targetDelivery)}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Total Bill */}
                      <td className="py-5 px-4 text-right whitespace-nowrap">
                        <span className="text-base font-semibold text-[#0A0A0A]">
                          ₹{o._total.toLocaleString("en-IN")}
                        </span>
                        {o._roundOff > 0 && (
                          <span className="block text-xs text-[#0A3622] font-medium mt-1">
                            Waived ₹{o._roundOff.toLocaleString("en-IN")}
                          </span>
                        )}
                      </td>

                      {/* Paid So Far + Progress Bar */}
                      <td className="py-5 px-4 text-right whitespace-nowrap">
                        <span className="text-base font-semibold text-[#0A3622]">
                          ₹{o._paid.toLocaleString("en-IN")}
                        </span>
                        <div className="w-24 h-2 bg-[#0A0A0A]/10 rounded-full ml-auto mt-2 overflow-hidden">
                          <div
                            className="h-full bg-[#0A3622]"
                            style={{ width: `${o._collectionPct}%` }}
                          />
                        </div>
                        <span className="block text-xs font-medium text-[#0A0A0A]/60 mt-1">
                          {o._collectionPct}% paid
                        </span>
                      </td>

                      {/* Pending Due */}
                      <td className="py-5 px-4 text-right whitespace-nowrap">
                        {o._pending > 0 ? (
                          <span className="text-lg font-bold text-red-600">
                            ₹{o._pending.toLocaleString("en-IN")}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0A3622]/10 text-[#0A3622] text-xs font-bold uppercase tracking-wide rounded-sm">
                            <CheckCircle2 size={14} /> ₹0 Settled
                          </span>
                        )}
                      </td>

                      {/* Latest Activity */}
                      <td className="py-5 px-4">
                        {o._lastPayment ? (
                          <div className="leading-snug">
                            <span className="text-sm font-bold text-[#0A0A0A] block">
                              ₹{Number(o._lastPayment.amount || 0).toLocaleString("en-IN")} •{" "}
                              {o._lastPayment.paymentType}
                            </span>
                            <span className="text-xs font-medium text-[#0A0A0A]/60 block mt-0.5">
                              {formatPaymentTime(o._lastPayment.date, o._lastPayment.time)}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs font-medium text-[#0A0A0A]/45">
                            No logs yet
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-5 px-5 text-right print:hidden">
                        <div className="flex items-center justify-end gap-2.5">
                          {waLink && (
                            <a
                              href={waLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Send WhatsApp Balance Reminder"
                              className="p-2.5 border border-green-200 bg-green-50 text-green-700 hover:bg-green-600 hover:text-white transition-colors rounded-sm"
                            >
                              <MessageCircle size={16} />
                            </a>
                          )}
                          <button
                            onClick={() => setPaymentOrder(o)}
                            className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1.5 shadow-sm whitespace-nowrap ${
                              o._pending > 0
                                ? "bg-[#0A3622] text-white hover:bg-[#062115]"
                                : "bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] hover:border-[#0A0A0A]"
                            }`}
                          >
                            {o._pending > 0 ? (
                              <>
                                Receive <ArrowUpRight size={14} />
                              </>
                            ) : (
                              "History"
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              {/* Totals Footer */}
              <tfoot>
                <tr className="bg-[#FAF8F5] border-t-2 border-[#0A0A0A]/15 font-bold">
                  <td colSpan={2} className="py-5 px-5 text-sm uppercase tracking-wider text-[#0A0A0A]/75">
                    Filtered Report Totals ({visibleRows.length} Clients)
                  </td>
                  <td className="py-5 px-4 text-right text-base text-[#0A0A0A] whitespace-nowrap">
                    ₹{visibleSummary.billed.toLocaleString("en-IN")}
                  </td>
                  <td className="py-5 px-4 text-right text-base text-[#0A3622] whitespace-nowrap">
                    ₹{visibleSummary.paid.toLocaleString("en-IN")}
                  </td>
                  <td className="py-5 px-4 text-right text-lg text-red-600 whitespace-nowrap">
                    ₹{visibleSummary.pending.toLocaleString("en-IN")}
                  </td>
                  <td colSpan={2} className="py-5 px-5" />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Quick Payment Modal */}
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