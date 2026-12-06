"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import {
  Loader2,
  X,
  Plus,
  Trash2,
  Search,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  FileText,
  Calendar,
  FilterX,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Download,
  Printer,
  Wallet,
  ArrowUpDown,
  Tag,
  Banknote,
  Smartphone,
  Landmark,
  CreditCard,
} from "lucide-react";

interface LedgerEntry {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  description: string;
  date: string;
  paymentMethod?: string;
  createdAt?: any;
}

type PeriodPreset =
  | "all"
  | "today"
  | "this_week"
  | "this_month"
  | "last_month"
  | "last_3_months"
  | "this_year"
  | "custom";

type SortOption = "newest" | "oldest" | "highest" | "lowest";

const PAYMENT_METHODS = [
  { value: "Cash", label: "Cash", icon: Banknote },
  { value: "UPI / GPay", label: "UPI / GPay", icon: Smartphone },
  { value: "Bank / NEFT", label: "Bank / NEFT", icon: Landmark },
  { value: "Card", label: "Card", icon: CreditCard },
];

const DEFAULT_CATEGORIES = [
  "Workers Payment",
  "Works",
  "Materials",
  "Shop Expense",
  "Logistics",
  "Client Payment",
];

const PERIOD_LABELS: Record<PeriodPreset, string> = {
  all: "All Time",
  today: "Today",
  this_week: "This Week",
  this_month: "This Month",
  last_month: "Last Month",
  last_3_months: "Last 3 Months",
  this_year: "This Year",
  custom: "Custom Range",
};

const SORT_LABELS: Record<SortOption, string> = {
  newest: "Newest First",
  oldest: "Oldest First",
  highest: "Highest ₹",
  lowest: "Lowest ₹",
};

const toLocalISODate = (d: Date) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const formatDisplayDate = (dateStr: string) => {
  if (!dateStr) return "—";
  const parts = dateStr.split("-").map(Number);
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }
  return dateStr;
};

const getPresetDateRange = (preset: PeriodPreset): { from: string; to: string } => {
  const now = new Date();
  const today = toLocalISODate(now);

  if (preset === "today") return { from: today, to: today };
  if (preset === "this_week") {
    const day = now.getDay();
    const diffToMon = day === 0 ? 6 : day - 1;
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMon);
    return { from: toLocalISODate(start), to: today };
  }
  if (preset === "this_month") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return { from: toLocalISODate(start), to: today };
  }
  if (preset === "last_month") {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth(), 0);
    return { from: toLocalISODate(start), to: toLocalISODate(end) };
  }
  if (preset === "last_3_months") {
    const start = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    return { from: toLocalISODate(start), to: today };
  }
  if (preset === "this_year") {
    const start = new Date(now.getFullYear(), 0, 1);
    return { from: toLocalISODate(start), to: today };
  }
  return { from: "", to: "" };
};

export default function AccountingLedgerPage() {
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<LedgerEntry | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Form State
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [date, setDate] = useState(() => toLocalISODate(new Date()));

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">("all");
  const [showFilters, setShowFilters] = useState(false);
  const [periodPreset, setPeriodPreset] = useState<PeriodPreset>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedMethod, setSelectedMethod] = useState<string>("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const showToast = (message: string, toastType: "success" | "error" = "success") => {
    setToast({ message, type: toastType });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchLedger = async () => {
    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;

      const q = query(
        collection(db, "accounting_ledger"),
        orderBy("date", "desc"),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as LedgerEntry[];
      setEntries(data);
    } catch (error) {
      console.error("Error fetching ledger:", error);
      showToast("Failed to load general ledger.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedger();
  }, []);

  // Build deduplicated category chips with counts from real entries
  const categoryOptions = useMemo(() => {
    const map = new Map<string, { label: string; count: number }>();
    entries.forEach((e) => {
      const raw = (e.category || "Uncategorized").trim();
      const key = raw.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, { label: raw.toUpperCase(), count: 1 });
      }
    });
    return Array.from(map.entries())
      .map(([key, info]) => ({ key, ...info }))
      .sort((a, b) => b.count - a.count);
  }, [entries]);

  const selectedCategoryLabel = useMemo(() => {
    if (selectedCategory === "all") return "";
    const found = categoryOptions.find((c) => c.key === selectedCategory);
    return found ? found.label : selectedCategory.toUpperCase();
  }, [selectedCategory, categoryOptions]);

  // Suggestions for the "Log Entry" form
  const formCategorySuggestions = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    [...categoryOptions.map((c) => c.label), ...DEFAULT_CATEGORIES].forEach((cat) => {
      const k = cat.trim().toLowerCase();
      if (k && !seen.has(k)) {
        seen.add(k);
        list.push(cat.trim());
      }
    });
    return list.slice(0, 8);
  }, [categoryOptions]);

  // Apply all active filters & sorting
  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minVal = minAmount !== "" ? Number(minAmount) : null;
    const maxVal = maxAmount !== "" ? Number(maxAmount) : null;

    const range =
      periodPreset === "custom"
        ? { from: startDate, to: endDate }
        : getPresetDateRange(periodPreset);

    return entries
      .filter((e) => {
        if (typeFilter !== "all" && e.type !== typeFilter) return false;

        if (selectedCategory !== "all") {
          const entryCat = (e.category || "Uncategorized").trim().toLowerCase();
          if (entryCat !== selectedCategory) return false;
        }

        if (selectedMethod !== "all") {
          const entryMethod = (e.paymentMethod || "").trim().toLowerCase();
          if (entryMethod !== selectedMethod.toLowerCase()) return false;
        }

        if (range.from && e.date < range.from) return false;
        if (range.to && e.date > range.to) return false;

        const amt = Number(e.amount || 0);
        if (minVal !== null && !Number.isNaN(minVal) && amt < minVal) return false;
        if (maxVal !== null && !Number.isNaN(maxVal) && amt > maxVal) return false;

        if (q) {
          const haystack = [
            e.description,
            e.category,
            e.paymentMethod || "",
            e.date,
            formatDisplayDate(e.date),
            String(amt),
          ]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "oldest") return (a.date || "").localeCompare(b.date || "");
        if (sortBy === "highest") return Number(b.amount || 0) - Number(a.amount || 0);
        if (sortBy === "lowest") return Number(a.amount || 0) - Number(b.amount || 0);
        return (b.date || "").localeCompare(a.date || "");
      });
  }, [
    entries,
    searchQuery,
    typeFilter,
    periodPreset,
    selectedCategory,
    selectedMethod,
    startDate,
    endDate,
    minAmount,
    maxAmount,
    sortBy,
  ]);

  // Live metrics for the currently displayed entries + this month pulse
  const summary = useMemo(() => {
    let totalIn = 0;
    let totalOut = 0;
    let inCount = 0;
    let outCount = 0;

    filteredEntries.forEach((e) => {
      const amt = Number(e.amount || 0);
      if (e.type === "income") {
        totalIn += amt;
        inCount += 1;
      } else {
        totalOut += amt;
        outCount += 1;
      }
    });

    const { from: monthStart } = getPresetDateRange("this_month");
    let monthIn = 0;
    let monthOut = 0;
    entries.forEach((e) => {
      if (e.date >= monthStart) {
        if (e.type === "income") monthIn += Number(e.amount || 0);
        else monthOut += Number(e.amount || 0);
      }
    });

    return {
      totalIn,
      totalOut,
      net: totalIn - totalOut,
      inCount,
      outCount,
      monthIn,
      monthOut,
    };
  }, [filteredEntries, entries]);

  // Count of filters inside the expandable Filters panel
  const panelFilterCount =
    (periodPreset !== "all" ? 1 : 0) +
    (selectedCategory !== "all" ? 1 : 0) +
    (selectedMethod !== "all" ? 1 : 0) +
    (minAmount !== "" || maxAmount !== "" ? 1 : 0) +
    (sortBy !== "newest" ? 1 : 0);

  const isFiltering =
    searchQuery.trim() !== "" || typeFilter !== "all" || panelFilterCount > 0;

  const clearAllFilters = () => {
    setSearchQuery("");
    setTypeFilter("all");
    setPeriodPreset("all");
    setSelectedCategory("all");
    setSelectedMethod("all");
    setStartDate("");
    setEndDate("");
    setMinAmount("");
    setMaxAmount("");
    setSortBy("newest");
  };

  const handlePresetClick = (preset: PeriodPreset) => {
    setPeriodPreset(preset);
    if (preset !== "custom") {
      setStartDate("");
      setEndDate("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description.trim() || !category.trim()) {
      showToast("Please fill in description, category, and amount.", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;

      await addDoc(collection(db, "accounting_ledger"), {
        type,
        amount: Number(amount),
        category: category.trim(),
        description: description.trim(),
        paymentMethod,
        date,
        createdAt: serverTimestamp(),
      });

      showToast(
        `Logged ₹${Number(amount).toLocaleString("en-IN")} ${type} (${paymentMethod}).`
      );

      setAmount("");
      setDescription("");
      setCategory("");
      setPaymentMethod("Cash");
      setDate(toLocalISODate(new Date()));
      setIsFormOpen(false);

      await fetchLedger();
    } catch (error) {
      console.error("Error adding entry:", error);
      showToast("Failed to log ledger entry.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;

      await deleteDoc(doc(db, "accounting_ledger", deleteTarget.id));
      setEntries((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      showToast("Ledger entry permanently deleted.");
      setDeleteTarget(null);
    } catch (error) {
      console.error("Error deleting entry:", error);
      showToast("Failed to delete entry.", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportCSV = () => {
    const escapeCSV = (val: any) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const headers = [
      "Date",
      "Type",
      "Description",
      "Category",
      "Payment Method",
      "In (INR)",
      "Out (INR)",
    ];
    const rows = filteredEntries.map((e) => [
      e.date,
      e.type.toUpperCase(),
      e.description,
      e.category,
      e.paymentMethod || "",
      e.type === "income" ? e.amount : 0,
      e.type === "expense" ? e.amount : 0,
    ]);

    const csv = [headers, ...rows].map((r) => r.map(escapeCSV).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `harisha-general-ledger-${toLocalISODate(new Date())}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Ledger CSV exported.");
  };

  if (loading) {
    return (
      <div className="h-[60vh] w-full flex flex-col justify-center items-center gap-3 text-sm font-semibold text-[#0A0A0A]/50">
        <Loader2 className="animate-spin text-[#0A3622] w-8 h-8" />
        Loading General Ledger...
      </div>
    );
  }

  return (
    <div className="pb-20 w-full max-w-[1600px] 2xl:max-w-[2000px] mx-auto mt-4 md:mt-8 relative">
      {/* TOAST NOTIFICATION */}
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

      {/* PRINT HEADER */}
      <div className="hidden print:block mb-8 pb-4 border-b-2 border-[#0A0A0A]">
        <div className="flex justify-between items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#0A0A0A]/60">
              Harisha Designers • Accounting
            </p>
            <h1 className="text-3xl font-medium uppercase tracking-wider text-[#0A0A0A] mt-1">
              General Ledger Statement ({PERIOD_LABELS[periodPreset]})
            </h1>
          </div>
          <div className="text-right text-xs text-[#0A0A0A]/70">
            <p>Generated: {new Date().toLocaleString("en-IN")}</p>
            <p>Entries: {filteredEntries.length}</p>
          </div>
        </div>
      </div>

      {/* CLEAN TOP HEADER */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5 mb-8 print:hidden">
        <div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-light tracking-[0.14em] text-[#0A0A0A] uppercase mb-2">
            General Ledger
          </h1>
          <p className="text-sm font-medium text-[#0A0A0A]/60">
            Clear cash flow summary, daily expenses, artisan payouts, and incoming payments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportCSV}
            disabled={filteredEntries.length === 0}
            className="px-4 py-3 bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] text-xs font-bold uppercase tracking-wider hover:border-[#0A0A0A] transition-colors flex items-center gap-2 rounded-sm shadow-sm disabled:opacity-40"
          >
            <Download size={15} /> Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-3 bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] text-xs font-bold uppercase tracking-wider hover:border-[#0A0A0A] transition-colors flex items-center gap-2 rounded-sm shadow-sm"
          >
            <Printer size={15} /> Print
          </button>
          <button
            onClick={() => setIsFormOpen(!isFormOpen)}
            className="px-6 py-3 bg-[#0A0A0A] text-[#FAF8F5] text-xs font-bold uppercase tracking-wider hover:bg-[#1A1A1A] transition-colors flex items-center gap-2 rounded-sm shadow-md"
          >
            {isFormOpen ? (
              <>
                <X size={16} /> Close Form
              </>
            ) : (
              <>
                <Plus size={16} /> Log Entry
              </>
            )}
          </button>
        </div>
      </div>

      {/* CLEAR 4-CARD SUMMARY */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-5 mb-8">
        {/* Total Income */}
        <button
          type="button"
          onClick={() => setTypeFilter(typeFilter === "income" ? "all" : "income")}
          className={`text-left border p-6 rounded-sm shadow-sm transition-all flex flex-col justify-between ${
            typeFilter === "income"
              ? "bg-green-50 border-[#0A3622] ring-1 ring-[#0A3622]"
              : "bg-white border-[#0A0A0A]/10 hover:border-[#0A3622]/50"
          }`}
        >
          <div className="flex items-center justify-between w-full mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0A3622] flex items-center gap-2">
              <TrendingUp size={16} /> Total Earnings (In)
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-sm bg-[#0A3622]/10 text-[#0A3622]">
              {PERIOD_LABELS[periodPreset]}
            </span>
          </div>
          <span className="text-2xl md:text-3xl font-semibold text-[#0A3622] tracking-tight">
            ₹ {summary.totalIn.toLocaleString("en-IN")}
          </span>
          <span className="text-xs font-medium text-[#0A0A0A]/55 mt-2">
            {summary.inCount} {summary.inCount === 1 ? "entry" : "entries"} • Click to filter
          </span>
        </button>

        {/* Total Expenses */}
        <button
          type="button"
          onClick={() => setTypeFilter(typeFilter === "expense" ? "all" : "expense")}
          className={`text-left border p-6 rounded-sm shadow-sm transition-all flex flex-col justify-between ${
            typeFilter === "expense"
              ? "bg-red-50 border-red-600 ring-1 ring-red-600"
              : "bg-white border-[#0A0A0A]/10 hover:border-red-300"
          }`}
        >
          <div className="flex items-center justify-between w-full mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-red-600 flex items-center gap-2">
              <TrendingDown size={16} /> Total Expenses (Out)
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-sm bg-red-50 text-red-600 border border-red-200/70">
              {PERIOD_LABELS[periodPreset]}
            </span>
          </div>
          <span className="text-2xl md:text-3xl font-semibold text-red-600 tracking-tight">
            ₹ {summary.totalOut.toLocaleString("en-IN")}
          </span>
          <span className="text-xs font-medium text-[#0A0A0A]/55 mt-2">
            {summary.outCount} {summary.outCount === 1 ? "entry" : "entries"} • Click to filter
          </span>
        </button>

        {/* Net Cash Flow */}
        <div className="bg-white border border-[#0A0A0A]/10 p-6 rounded-sm shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65 flex items-center gap-2">
              <Wallet size={16} /> Net Cash Flow
            </span>
            <span
              className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-sm ${
                summary.net >= 0
                  ? "bg-[#0A3622]/10 text-[#0A3622]"
                  : "bg-red-50 text-red-600"
              }`}
            >
              {summary.net >= 0 ? "Surplus" : "Deficit"}
            </span>
          </div>
          <span
            className={`text-2xl md:text-3xl font-semibold tracking-tight ${
              summary.net >= 0 ? "text-[#0A0A0A]" : "text-red-600"
            }`}
          >
            {summary.net < 0 ? "- " : ""}₹ {Math.abs(summary.net).toLocaleString("en-IN")}
          </span>
          <span className="text-xs font-medium text-[#0A0A0A]/55 mt-2">
            Based on {filteredEntries.length} visible{" "}
            {filteredEntries.length === 1 ? "record" : "records"}
          </span>
        </div>

        {/* Current Month Pulse */}
        <button
          type="button"
          onClick={() => handlePresetClick(periodPreset === "this_month" ? "all" : "this_month")}
          className={`text-left border p-6 rounded-sm shadow-sm transition-all flex flex-col justify-between ${
            periodPreset === "this_month"
              ? "bg-[#FAF8F5] border-[#0A0A0A] ring-1 ring-[#0A0A0A]"
              : "bg-white border-[#0A0A0A]/10 hover:border-[#0A0A0A]/40"
          }`}
        >
          <div className="flex items-center justify-between w-full mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65 flex items-center gap-2">
              <Calendar size={16} /> This Month
            </span>
            <span className="text-[11px] font-bold uppercase text-[#0A0A0A]/50">
              {new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
            </span>
          </div>
          <div className="flex items-baseline gap-4">
            <div>
              <span className="block text-[11px] font-bold uppercase text-[#0A3622]">In</span>
              <span className="text-lg font-bold text-[#0A3622]">
                ₹{summary.monthIn.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="h-7 w-[1px] bg-[#0A0A0A]/10" />
            <div>
              <span className="block text-[11px] font-bold uppercase text-red-600">Out</span>
              <span className="text-lg font-bold text-red-600">
                ₹{summary.monthOut.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
          <span className="text-xs font-medium text-[#0A0A0A]/55 mt-2">
            Click to view this month only
          </span>
        </button>
      </div>

      {/* NEW ENTRY INLINE FORM */}
      <AnimatePresence>
        {isFormOpen && (
          <motion.form
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={handleSubmit}
            className="bg-white border border-[#0A0A0A]/15 shadow-md rounded-sm overflow-hidden mb-8 print:hidden"
          >
            <div className="bg-[#FAF8F5] border-b border-[#0A0A0A]/10 px-6 py-4 flex justify-between items-center">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#0A0A0A]">
                  Log New Transaction
                </h2>
                <p className="text-xs text-[#0A0A0A]/55 mt-0.5">
                  Record incoming earnings, worker wages, or atelier expenses.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 text-[#0A0A0A]/40 hover:text-[#0A0A0A] rounded-sm"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/70">
                    Transaction Type
                  </label>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-[#FAF8F5] border border-[#0A0A0A]/15 rounded-sm">
                    <button
                      type="button"
                      onClick={() => setType("income")}
                      className={`py-2.5 text-xs font-bold uppercase tracking-wider rounded-sm transition-all ${
                        type === "income"
                          ? "bg-[#0A3622] text-white shadow-sm"
                          : "text-[#0A0A0A]/60 hover:text-[#0A0A0A]"
                      }`}
                    >
                      + Income
                    </button>
                    <button
                      type="button"
                      onClick={() => setType("expense")}
                      className={`py-2.5 text-xs font-bold uppercase tracking-wider rounded-sm transition-all ${
                        type === "expense"
                          ? "bg-red-600 text-white shadow-sm"
                          : "text-[#0A0A0A]/60 hover:text-[#0A0A0A]"
                      }`}
                    >
                      - Expense
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/70">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/15 py-3 px-4 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/70">
                    Amount (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-bold text-[#0A0A0A]/40">
                      ₹
                    </span>
                    <input
                      type="number"
                      min="1"
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0"
                      className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/15 py-3 pl-9 pr-4 text-base font-bold text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/70">
                    Description / Paid To
                  </label>
                  <input
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Workers weekly payout, Raw silk purchase..."
                    className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/15 py-3 px-4 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/70">
                    Category
                  </label>
                  <input
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Select below or type category..."
                    className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/15 py-3 px-4 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {formCategorySuggestions.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide rounded-sm border transition-colors ${
                          category.toLowerCase() === cat.toLowerCase()
                            ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                            : "bg-[#FAF8F5] text-[#0A0A0A]/70 border-[#0A0A0A]/15 hover:border-[#0A0A0A]"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/70">
                  Payment Mode
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {PAYMENT_METHODS.map(({ value, label, icon: Icon }) => {
                    const active = paymentMethod === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setPaymentMethod(value)}
                        className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-sm border text-xs font-bold uppercase tracking-wider transition-all ${
                          active
                            ? "bg-[#0A3622] border-[#0A3622] text-white shadow-sm"
                            : "bg-[#FAF8F5] border-[#0A0A0A]/15 text-[#0A0A0A]/75 hover:border-[#0A3622]"
                        }`}
                      >
                        <Icon size={15} />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="bg-[#FAF8F5] border-t border-[#0A0A0A]/10 px-6 py-4 flex flex-col-reverse sm:flex-row justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-6 py-3 bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] text-xs font-bold uppercase tracking-wider hover:bg-[#FAF8F5] transition-colors rounded-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`px-7 py-3 text-white text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm rounded-sm ${
                  type === "income"
                    ? "bg-[#0A3622] hover:bg-[#062115]"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={15} className="animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={15} /> Save {type}
                  </>
                )}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* CLEAN COMPACT SEARCH BAR + ON-DEMAND FILTERS PANEL */}
      <div className="bg-white border border-[#0A0A0A]/10 rounded-sm shadow-sm mb-6 overflow-hidden print:hidden">
        {/* Default Clean Single Row */}
        <div className="p-4 md:p-5 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          {/* Simple Search Input */}
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/45"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search description, category, date, or amount..."
              className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/15 py-3 pl-11 pr-10 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#0A0A0A]/45 hover:text-[#0A0A0A]"
                title="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Type Quick Toggle */}
          <div className="flex items-center bg-[#FAF8F5] border border-[#0A0A0A]/15 p-1 rounded-sm shrink-0">
            {[
              { id: "all", label: "All" },
              { id: "income", label: "Income" },
              { id: "expense", label: "Expense" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTypeFilter(t.id as any)}
                className={`flex-1 lg:flex-none px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-sm transition-all ${
                  typeFilter === t.id
                    ? t.id === "income"
                      ? "bg-[#0A3622] text-white"
                      : t.id === "expense"
                      ? "bg-red-600 text-white"
                      : "bg-[#0A0A0A] text-white"
                    : "text-[#0A0A0A]/65 hover:text-[#0A0A0A]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Single Filters Toggle Button */}
          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className={`px-5 py-3 rounded-sm border text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shrink-0 ${
              showFilters || panelFilterCount > 0
                ? "bg-[#0A3622] border-[#0A3622] text-white shadow-sm"
                : "bg-[#FAF8F5] border-[#0A0A0A]/15 text-[#0A0A0A] hover:border-[#0A0A0A]"
            }`}
          >
            <SlidersHorizontal size={15} />
            <span>Filters</span>
            {panelFilterCount > 0 && (
              <span className="px-1.5 py-0.5 bg-white text-[#0A3622] rounded-sm text-[10px] font-bold leading-none">
                {panelFilterCount}
              </span>
            )}
            {showFilters ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>

          {/* Reset All Button (Only visible when filtering) */}
          {isFiltering && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="px-4 py-3 bg-red-50 border border-red-200 text-red-600 hover:bg-red-600 hover:text-white text-xs font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center justify-center gap-1.5 shrink-0"
            >
              <FilterX size={15} /> Reset
            </button>
          )}
        </div>

        {/* Slim Active Filter Chips Strip (Only appears when panel is closed & filters are active) */}
        {!showFilters && panelFilterCount > 0 && (
          <div className="px-5 py-3 bg-[#FAF8F5] border-t border-[#0A0A0A]/10 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A0A0A]/50 mr-1">
              Active:
            </span>

            {periodPreset !== "all" && (
              <button
                type="button"
                onClick={() => handlePresetClick("all")}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-[#0A0A0A]/15 rounded-sm text-xs font-semibold text-[#0A0A0A] hover:border-red-400"
              >
                Period:{" "}
                {periodPreset === "custom"
                  ? `${startDate || "..."} to ${endDate || "..."}`
                  : PERIOD_LABELS[periodPreset]}
                <X size={12} className="text-[#0A0A0A]/50" />
              </button>
            )}

            {selectedCategory !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-[#0A3622]/30 rounded-sm text-xs font-semibold text-[#0A3622] hover:border-red-400"
              >
                Category: {selectedCategoryLabel}
                <X size={12} />
              </button>
            )}

            {selectedMethod !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedMethod("all")}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-[#0A0A0A]/15 rounded-sm text-xs font-semibold text-[#0A0A0A] hover:border-red-400"
              >
                Mode: {selectedMethod}
                <X size={12} className="text-[#0A0A0A]/50" />
              </button>
            )}

            {(minAmount !== "" || maxAmount !== "") && (
              <button
                type="button"
                onClick={() => {
                  setMinAmount("");
                  setMaxAmount("");
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-[#0A0A0A]/15 rounded-sm text-xs font-semibold text-[#0A0A0A] hover:border-red-400"
              >
                Amount: ₹{minAmount || "0"} – ₹{maxAmount || "Any"}
                <X size={12} className="text-[#0A0A0A]/50" />
              </button>
            )}

            {sortBy !== "newest" && (
              <button
                type="button"
                onClick={() => setSortBy("newest")}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-[#0A0A0A]/15 rounded-sm text-xs font-semibold text-[#0A0A0A] hover:border-red-400"
              >
                Sort: {SORT_LABELS[sortBy]}
                <X size={12} className="text-[#0A0A0A]/50" />
              </button>
            )}
          </div>
        )}

        {/* EXPANDABLE CLEAR FILTERS PANEL (Opens Only When "Filters" Is Selected) */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden border-t border-[#0A0A0A]/10 bg-[#FAF8F5]"
            >
              <div className="p-5 md:p-6 space-y-6">
                {/* 1. Time Period */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65 flex items-center gap-2">
                      <Calendar size={14} className="text-[#0A3622]" /> 1. Time Period
                    </span>
                    {periodPreset !== "all" && (
                      <button
                        type="button"
                        onClick={() => handlePresetClick("all")}
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(PERIOD_LABELS) as PeriodPreset[]).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handlePresetClick(preset)}
                        className={`px-3.5 py-2 rounded-sm text-xs font-bold uppercase tracking-wide border transition-colors ${
                          periodPreset === preset
                            ? "bg-[#0A0A0A] border-[#0A0A0A] text-white shadow-sm"
                            : "bg-white border-[#0A0A0A]/15 text-[#0A0A0A]/75 hover:border-[#0A0A0A]"
                        }`}
                      >
                        {PERIOD_LABELS[preset]}
                      </button>
                    ))}
                  </div>

                  {periodPreset === "custom" && (
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase text-[#0A0A0A]/60">From:</span>
                        <input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="bg-white border border-[#0A0A0A]/20 py-2 px-3 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase text-[#0A0A0A]/60">To:</span>
                        <input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          className="bg-white border border-[#0A0A0A]/20 py-2 px-3 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Categories */}
                {categoryOptions.length > 0 && (
                  <div className="pt-5 border-t border-[#0A0A0A]/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65 flex items-center gap-2">
                        <Tag size={14} className="text-[#0A3622]" /> 2. Category
                      </span>
                      {selectedCategory !== "all" && (
                        <button
                          type="button"
                          onClick={() => setSelectedCategory("all")}
                          className="text-xs font-semibold text-red-600 hover:underline"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCategory("all")}
                        className={`px-3.5 py-2 rounded-sm text-xs font-bold uppercase tracking-wide border transition-colors ${
                          selectedCategory === "all"
                            ? "bg-[#0A3622] border-[#0A3622] text-white shadow-sm"
                            : "bg-white border-[#0A0A0A]/15 text-[#0A0A0A]/75 hover:border-[#0A3622]"
                        }`}
                      >
                        All Categories ({entries.length})
                      </button>
                      {categoryOptions.map((cat) => (
                        <button
                          key={cat.key}
                          type="button"
                          onClick={() =>
                            setSelectedCategory(selectedCategory === cat.key ? "all" : cat.key)
                          }
                          className={`px-3.5 py-2 rounded-sm text-xs font-bold uppercase tracking-wide border transition-colors ${
                            selectedCategory === cat.key
                              ? "bg-[#0A3622] border-[#0A3622] text-white shadow-sm"
                              : "bg-white border-[#0A0A0A]/15 text-[#0A0A0A]/75 hover:border-[#0A3622]"
                          }`}
                        >
                          {cat.label} ({cat.count})
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Amount Range, Payment Mode & Sort Order */}
                <div className="pt-5 border-t border-[#0A0A0A]/10 grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Amount Range */}
                  <div className="space-y-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65 block">
                      3. Amount Range (₹)
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        value={minAmount}
                        onChange={(e) => setMinAmount(e.target.value)}
                        placeholder="Min ₹"
                        className="w-full bg-white border border-[#0A0A0A]/20 py-2.5 px-3 text-sm font-medium outline-none focus:border-[#0A3622] rounded-sm"
                      />
                      <span className="text-[#0A0A0A]/40 font-bold">—</span>
                      <input
                        type="number"
                        min="0"
                        value={maxAmount}
                        onChange={(e) => setMaxAmount(e.target.value)}
                        placeholder="Max ₹"
                        className="w-full bg-white border border-[#0A0A0A]/20 py-2.5 px-3 text-sm font-medium outline-none focus:border-[#0A3622] rounded-sm"
                      />
                    </div>
                  </div>

                  {/* Payment Mode */}
                  <div className="space-y-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65 block">
                      4. Payment Mode
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedMethod("all")}
                        className={`px-3 py-2 rounded-sm text-xs font-bold uppercase border transition-colors ${
                          selectedMethod === "all"
                            ? "bg-[#0A0A0A] border-[#0A0A0A] text-white"
                            : "bg-white border-[#0A0A0A]/15 text-[#0A0A0A]/75 hover:border-[#0A0A0A]"
                        }`}
                      >
                        Any
                      </button>
                      {PAYMENT_METHODS.map((m) => (
                        <button
                          key={m.value}
                          type="button"
                          onClick={() =>
                            setSelectedMethod(selectedMethod === m.value ? "all" : m.value)
                          }
                          className={`px-3 py-2 rounded-sm text-xs font-bold uppercase border transition-colors ${
                            selectedMethod === m.value
                              ? "bg-[#0A3622] border-[#0A3622] text-white"
                              : "bg-white border-[#0A0A0A]/15 text-[#0A0A0A]/75 hover:border-[#0A3622]"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sort Order */}
                  <div className="space-y-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65 flex items-center gap-1.5">
                      <ArrowUpDown size={13} className="text-[#0A3622]" /> 5. Sort Entries
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSortBy(key)}
                          className={`px-3 py-2 rounded-sm text-xs font-bold uppercase border transition-colors ${
                            sortBy === key
                              ? "bg-[#0A3622] border-[#0A3622] text-white"
                              : "bg-white border-[#0A0A0A]/15 text-[#0A0A0A]/75 hover:border-[#0A3622]"
                          }`}
                        >
                          {SORT_LABELS[key]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Panel Footer */}
                <div className="pt-4 border-t border-[#0A0A0A]/10 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-[#0A0A0A]/60">
                    Matching Entries:{" "}
                    <strong className="text-[#0A0A0A]">{filteredEntries.length}</strong> of{" "}
                    {entries.length}
                  </span>
                  <div className="flex items-center gap-2.5">
                    {isFiltering && (
                      <button
                        type="button"
                        onClick={clearAllFilters}
                        className="px-4 py-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold uppercase tracking-wider rounded-sm transition-colors"
                      >
                        Reset All
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowFilters(false)}
                      className="px-5 py-2 bg-[#0A0A0A] text-white hover:bg-[#1A1A1A] text-xs font-bold uppercase tracking-wider rounded-sm transition-colors"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* LEDGER STATEMENT TABLE */}
      <div className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[#0A0A0A]/10 bg-[#FAF8F5] flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-2.5">
            <FileText size={16} className="text-[#0A0A0A]/55" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#0A0A0A]">
              {isFiltering ? "Filtered Ledger Book" : "Complete Ledger Book"}
            </h3>
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65 bg-white border border-[#0A0A0A]/10 px-3 py-1 rounded-sm">
            Showing {filteredEntries.length} of {entries.length} Entries
          </span>
        </div>

        {/* MOBILE VIEW */}
        <div className="md:hidden divide-y divide-[#0A0A0A]/10">
          {filteredEntries.length === 0 ? (
            <div className="py-14 px-6 text-center text-sm font-semibold text-[#0A0A0A]/50 bg-[#FAF8F5]">
              No transactions match your current filters.
            </div>
          ) : (
            filteredEntries.map((entry) => (
              <div key={entry.id} className="p-5 flex justify-between items-start gap-4">
                <div className="min-w-0">
                  <span className="text-xs font-bold uppercase text-[#0A0A0A]/55 block">
                    {formatDisplayDate(entry.date)}
                  </span>
                  <p className="text-base font-semibold text-[#0A0A0A] mt-1 leading-snug">
                    {entry.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedCategory(
                          (entry.category || "Uncategorized").trim().toLowerCase()
                        )
                      }
                      className="px-2.5 py-1 bg-[#FAF8F5] border border-[#0A0A0A]/10 text-[#0A0A0A]/75 text-xs font-bold uppercase rounded-sm"
                    >
                      {entry.category}
                    </button>
                    {entry.paymentMethod && (
                      <span className="text-xs font-medium text-[#0A0A0A]/55">
                        • {entry.paymentMethod}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-3 shrink-0">
                  <span
                    className={`text-base font-bold ${
                      entry.type === "income" ? "text-[#0A3622]" : "text-red-600"
                    }`}
                  >
                    {entry.type === "income" ? "+ " : "- "}₹
                    {Number(entry.amount || 0).toLocaleString("en-IN")}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(entry)}
                    className="p-2 text-[#0A0A0A]/35 hover:text-red-600 hover:bg-red-50 rounded-sm transition-colors print:hidden"
                    title="Delete Entry"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* DESKTOP TABLE VIEW */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#0A0A0A]/15 bg-[#FAF8F5] text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65">
                <th className="py-4 px-6 w-40">Date</th>
                <th className="py-4 px-6">Description</th>
                <th className="py-4 px-6 w-52">Category</th>
                <th className="py-4 px-6 text-right w-40">In (₹)</th>
                <th className="py-4 px-6 text-right w-40">Out (₹)</th>
                <th className="py-4 px-6 text-center w-20 print:hidden">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A0A0A]/10">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-16 text-center text-sm font-semibold text-[#0A0A0A]/50 bg-[#FAF8F5]"
                  >
                    No transactions match your current filters.
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#FAF8F5]/80 transition-colors group">
                    <td className="py-4 px-6 text-sm font-semibold text-[#0A0A0A] whitespace-nowrap">
                      {formatDisplayDate(entry.date)}
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-base font-medium text-[#0A0A0A] block">
                        {entry.description}
                      </span>
                      {entry.paymentMethod && (
                        <span className="text-xs font-medium text-[#0A0A0A]/50 mt-0.5 block">
                          Paid via {entry.paymentMethod}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedCategory(
                            (entry.category || "Uncategorized").trim().toLowerCase()
                          )
                        }
                        title="Filter by this category"
                        className="px-3 py-1.5 bg-[#FAF8F5] border border-[#0A0A0A]/10 hover:border-[#0A3622] text-[#0A0A0A]/80 text-xs font-bold uppercase tracking-wide rounded-sm whitespace-nowrap transition-colors"
                      >
                        {entry.category}
                      </button>
                    </td>
                    <td className="py-4 px-6 text-right text-base font-bold text-[#0A3622] whitespace-nowrap">
                      {entry.type === "income"
                        ? `+ ₹${Number(entry.amount || 0).toLocaleString("en-IN")}`
                        : "—"}
                    </td>
                    <td className="py-4 px-6 text-right text-base font-bold text-red-600 whitespace-nowrap">
                      {entry.type === "expense"
                        ? `- ₹${Number(entry.amount || 0).toLocaleString("en-IN")}`
                        : "—"}
                    </td>
                    <td className="py-4 px-6 text-center print:hidden">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(entry)}
                        className="p-2 text-[#0A0A0A]/30 hover:text-red-600 hover:bg-red-50 rounded-sm transition-colors"
                        title="Delete Entry"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>

            {/* TOTALS FOOTER */}
            {filteredEntries.length > 0 && (
              <tfoot>
                <tr className="bg-[#FAF8F5] border-t-2 border-[#0A0A0A]/15 font-bold">
                  <td
                    colSpan={3}
                    className="py-4 px-6 text-xs uppercase tracking-wider text-[#0A0A0A]/75"
                  >
                    Filtered Totals ({filteredEntries.length} Entries) • Net:{" "}
                    <span className={summary.net >= 0 ? "text-[#0A3622]" : "text-red-600"}>
                      {summary.net < 0 ? "- " : "+ "}₹
                      {Math.abs(summary.net).toLocaleString("en-IN")}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right text-base text-[#0A3622] whitespace-nowrap">
                    + ₹{summary.totalIn.toLocaleString("en-IN")}
                  </td>
                  <td className="py-4 px-6 text-right text-base text-red-600 whitespace-nowrap">
                    - ₹{summary.totalOut.toLocaleString("en-IN")}
                  </td>
                  <td className="py-4 px-6 print:hidden" />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* CONSISTENT ATELIER DELETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-4 print:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isDeleting && setDeleteTarget(null)}
              className="absolute inset-0 bg-[#0A0A0A]/60 backdrop-blur-sm cursor-pointer"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 40 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative bg-white w-full max-w-md shadow-2xl border border-[#0A0A0A]/10 z-10 flex flex-col rounded-sm overflow-hidden mb-4 sm:mb-0"
            >
              <div className="px-6 py-4 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-[#FAF8F5]">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#0A0A0A]">
                    Delete Ledger Entry
                  </h2>
                  <p className="text-xs font-semibold text-red-600 mt-0.5">
                    {formatDisplayDate(deleteTarget.date)} • ₹
                    {Number(deleteTarget.amount || 0).toLocaleString("en-IN")}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setDeleteTarget(null)}
                  className="text-[#0A0A0A]/45 hover:text-[#0A0A0A] p-1 rounded-sm disabled:opacity-40"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6">
                <div className="flex items-start gap-3.5 p-4 bg-red-50/70 border border-red-200 rounded-sm">
                  <div className="w-9 h-9 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Trash2 size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-red-600 mb-1 flex items-center gap-1.5">
                      <AlertTriangle size={13} /> Permanent Removal
                    </p>
                    <p className="text-xs text-[#0A0A0A]/80 leading-relaxed">
                      Are you sure you want to permanently delete{" "}
                      <strong className="text-[#0A0A0A]">{deleteTarget.description}</strong> (
                      {deleteTarget.category}) from the General Ledger? This action cannot be
                      undone.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-[#0A0A0A]/10 bg-[#FAF8F5] flex flex-col-reverse sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setDeleteTarget(null)}
                  className="w-full sm:flex-1 py-3 bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] text-xs font-bold uppercase tracking-wider hover:bg-[#FAF8F5] transition-colors rounded-sm disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="w-full sm:flex-1 py-3 bg-red-600 text-white text-xs font-bold uppercase tracking-wider hover:bg-red-700 transition-colors flex justify-center items-center gap-2 disabled:opacity-50 rounded-sm shadow-md shadow-red-600/20"
                >
                  {isDeleting ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <>
                      <Trash2 size={14} /> Delete Entry
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}