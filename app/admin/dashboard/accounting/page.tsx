"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy, serverTimestamp } from "firebase/firestore";
import { 
  Loader2, X, Plus, Trash2, Search, TrendingUp, TrendingDown, CheckCircle2, AlertCircle, FileText, Calendar, FilterX, Eye
} from "lucide-react";

interface LedgerEntry {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
  createdAt: any;
}

export default function AccountingLedgerPage() {
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState<{message: string, type: 'success'|'error'} | null>(null);

  // Form State
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Filter State
  const [activeFilter, setActiveFilter] = useState<'all' | 'weekly_income' | 'weekly_expense' | 'monthly_income' | 'monthly_expense'>('all');
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Metrics State
  const [metrics, setMetrics] = useState({
    weeklyIncome: 0,
    weeklyExpense: 0,
    monthlyIncome: 0,
    monthlyExpense: 0
  });

  const showToast = (message: string, toastType: 'success'|'error' = 'success') => {
    setToast({ message, type: toastType });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchLedger = async () => {
    try {
      // Dynamically import db to bypass strict static type checking
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const q = query(
        collection(db, "accounting_ledger"), 
        orderBy("date", "desc"), 
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as LedgerEntry[];
      setEntries(data);
      calculateMetrics(data);
    } catch (error) {
      console.error("Error fetching ledger:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedger();
  }, []);

  const calculateMetrics = (data: LedgerEntry[]) => {
    const today = new Date();
    
    // Start of current week (Assuming Monday)
    const currentDay = today.getDay();
    const distanceToMonday = currentDay === 0 ? 6 : currentDay - 1;
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - distanceToMonday);
    startOfWeek.setHours(0,0,0,0);

    // Start of current month
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    startOfMonth.setHours(0,0,0,0);

    let wIn = 0, wOut = 0, mIn = 0, mOut = 0;

    data.forEach(entry => {
      const entryDate = new Date(entry.date);
      
      // Monthly Calc
      if (entryDate >= startOfMonth) {
        if (entry.type === 'income') mIn += Number(entry.amount);
        if (entry.type === 'expense') mOut += Number(entry.amount);
      }
      
      // Weekly Calc
      if (entryDate >= startOfWeek) {
        if (entry.type === 'income') wIn += Number(entry.amount);
        if (entry.type === 'expense') wOut += Number(entry.amount);
      }
    });

    setMetrics({
      weeklyIncome: wIn,
      weeklyExpense: wOut,
      monthlyIncome: mIn,
      monthlyExpense: mOut
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description || !category) {
      showToast("Please fill all required fields.", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      await addDoc(collection(db, "accounting_ledger"), {
        type,
        amount: Number(amount),
        category,
        description,
        date,
        createdAt: serverTimestamp()
      });
      
      showToast(`Successfully logged ₹${amount} ${type}`);
      
      // Reset & Close
      setAmount("");
      setDescription("");
      setCategory("");
      setDate(new Date().toISOString().split('T')[0]);
      setIsFormOpen(false);
      
      await fetchLedger();
    } catch (error) {
      console.error("Error adding entry:", error);
      showToast("Failed to log entry.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Permanently delete this ledger entry?")) {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        await deleteDoc(doc(db, "accounting_ledger", id));
        const updatedEntries = entries.filter(e => e.id !== id);
        setEntries(updatedEntries);
        calculateMetrics(updatedEntries);
        showToast("Entry deleted.");
      } catch (error) {
        showToast("Failed to delete.", "error");
      }
    }
  };

  // --- SMART FILTERING ENGINE ---
  const handleCardClick = (filterName: 'weekly_income' | 'weekly_expense' | 'monthly_income' | 'monthly_expense') => {
    if (activeFilter === filterName) {
      setActiveFilter('all'); // Toggle off
    } else {
      setActiveFilter(filterName); // Toggle on
      setStartDate(""); // Clear custom dates to avoid conflicts
      setEndDate("");
    }
  };

  const handleCustomDateChange = (setter: React.Dispatch<React.SetStateAction<string>>, value: string) => {
    setter(value);
    setActiveFilter('all'); // Release card filter when custom dates are used
  };

  const clearAllFilters = () => {
    setActiveFilter('all');
    setStartDate("");
    setEndDate("");
    setSearchQuery("");
  };

  const filteredEntries = entries.filter(e => {
    // 1. Text Search Filter
    const matchesSearch = e.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          e.category.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    const entryDate = new Date(e.date);
    entryDate.setHours(0,0,0,0); // Normalize time for accurate comparison

    // Reference dates for cards
    const today = new Date();
    const currentDay = today.getDay();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1));
    startOfWeek.setHours(0,0,0,0);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    startOfMonth.setHours(0,0,0,0);

    // 2. Active Card Filter
    if (activeFilter === 'weekly_income' && (e.type !== 'income' || entryDate < startOfWeek)) return false;
    if (activeFilter === 'weekly_expense' && (e.type !== 'expense' || entryDate < startOfWeek)) return false;
    if (activeFilter === 'monthly_income' && (e.type !== 'income' || entryDate < startOfMonth)) return false;
    if (activeFilter === 'monthly_expense' && (e.type !== 'expense' || entryDate < startOfMonth)) return false;

    // 3. Custom Date Filter
    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0,0,0,0);
      if (entryDate < start) return false;
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(0,0,0,0);
      if (entryDate > end) return false;
    }

    return true;
  });

  const isFiltering = activeFilter !== 'all' || startDate !== "" || endDate !== "" || searchQuery !== "";

  if (loading) return <div className="h-[60vh] w-full flex justify-center items-center"><Loader2 className="animate-spin text-[#0A0A0A]/40 w-8 h-8" /></div>;

  return (
    <div className="pb-20 w-full max-w-[1600px] 2xl:max-w-[2000px] mx-auto mt-4 md:mt-8">
      
      {/* --- TOAST NOTIFICATION --- */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className={`fixed bottom-8 right-8 z-[200] flex items-center gap-3 px-6 py-4 rounded-sm shadow-2xl text-[10px] font-bold uppercase tracking-widest text-white ${toast.type === 'success' ? 'bg-[#0A3622]' : 'bg-red-600'}`}
          >
            {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER & CONTROLS */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5 md:gap-6 mb-8 md:mb-10">
        <div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-light tracking-[0.2em] text-[#0A0A0A] uppercase mb-2 md:mb-3">
            General Ledger
          </h1>
          <p className="text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Track daily expenses, artisan payouts, and incoming revenue.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 md:gap-4 w-full xl:w-auto">
          <div className="relative w-full sm:w-[300px]">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/30" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => handleCustomDateChange(setSearchQuery, e.target.value)}
              placeholder="Search Ledger..." 
              className="w-full bg-white border border-[#0A0A0A]/10 py-3.5 pl-10 pr-4 text-[9px] font-bold uppercase tracking-widest outline-none focus:border-[#0A3622] transition-colors rounded-sm shadow-sm"
            />
          </div>
          <button 
            onClick={() => setIsFormOpen(!isFormOpen)}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center justify-center gap-2 rounded-sm shadow-sm shrink-0"
          >
            {isFormOpen ? <><X size={14} /> Close Log</> : <><Plus size={14} /> Log Entry</>}
          </button>
        </div>
      </div>

      {/* METRICS CARDS (Interactive Filters with View Badges) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-8">
        
        {/* Weekly Income */}
        <div 
          onClick={() => handleCardClick('weekly_income')}
          className={`cursor-pointer border p-4 md:p-6 lg:p-8 shadow-sm flex flex-col justify-between rounded-sm transition-all duration-300 transform hover:-translate-y-1 ${activeFilter === 'weekly_income' ? 'bg-green-50 border-green-600 ring-1 ring-green-600' : 'bg-green-50/30 border-green-100 hover:border-green-300'}`}
        >
          <div className="flex justify-between items-start gap-2 mb-2 md:mb-3">
            <span className="text-[7px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-green-700 flex items-center gap-1.5 md:gap-2">
              <TrendingUp size={12} className="w-3 h-3 md:w-4 md:h-4 shrink-0" /> Weekly Earnings
            </span>
            <span className={`shrink-0 text-[5px] md:text-[7px] font-bold uppercase tracking-widest border px-1.5 py-0.5 rounded-sm flex items-center gap-1 transition-colors ${activeFilter === 'weekly_income' ? 'bg-green-600 text-white border-green-600' : 'border-green-700/30 text-green-700/60 hover:bg-green-700/10'}`}>
              View <Eye size={8} />
            </span>
          </div>
          <span className="text-lg md:text-2xl lg:text-3xl font-light text-green-700 truncate">
            ₹ {metrics.weeklyIncome.toLocaleString('en-IN')}
          </span>
        </div>

        {/* Weekly Expense */}
        <div 
          onClick={() => handleCardClick('weekly_expense')}
          className={`cursor-pointer border p-4 md:p-6 lg:p-8 shadow-sm flex flex-col justify-between rounded-sm transition-all duration-300 transform hover:-translate-y-1 ${activeFilter === 'weekly_expense' ? 'bg-red-50 border-red-600 ring-1 ring-red-600' : 'bg-red-50/30 border-red-100 hover:border-red-300'}`}
        >
          <div className="flex justify-between items-start gap-2 mb-2 md:mb-3">
            <span className="text-[7px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-red-600 flex items-center gap-1.5 md:gap-2">
              <TrendingDown size={12} className="w-3 h-3 md:w-4 md:h-4 shrink-0" /> Weekly Expenses
            </span>
            <span className={`shrink-0 text-[5px] md:text-[7px] font-bold uppercase tracking-widest border px-1.5 py-0.5 rounded-sm flex items-center gap-1 transition-colors ${activeFilter === 'weekly_expense' ? 'bg-red-600 text-white border-red-600' : 'border-red-600/30 text-red-600/60 hover:bg-red-600/10'}`}>
              View <Eye size={8} />
            </span>
          </div>
          <span className="text-lg md:text-2xl lg:text-3xl font-light text-red-600 truncate">
             ₹ {metrics.weeklyExpense.toLocaleString('en-IN')}
          </span>
        </div>

        {/* Monthly Income */}
        <div 
          onClick={() => handleCardClick('monthly_income')}
          className={`cursor-pointer border p-4 md:p-6 lg:p-8 shadow-sm flex flex-col justify-between rounded-sm transition-all duration-300 transform hover:-translate-y-1 ${activeFilter === 'monthly_income' ? 'bg-green-50 border-green-600 ring-1 ring-green-600' : 'bg-white border-[#0A0A0A]/10 hover:border-[#0A0A0A]/30'}`}
        >
          <div className="flex justify-between items-start gap-2 mb-2 md:mb-3">
            <span className={`text-[7px] md:text-[9px] font-bold uppercase tracking-[0.2em] ${activeFilter === 'monthly_income' ? 'text-green-700' : 'text-[#0A0A0A]/40'}`}>
              Monthly Earnings
            </span>
            <span className={`shrink-0 text-[5px] md:text-[7px] font-bold uppercase tracking-widest border px-1.5 py-0.5 rounded-sm flex items-center gap-1 transition-colors ${activeFilter === 'monthly_income' ? 'bg-green-600 text-white border-green-600' : 'border-[#0A0A0A]/20 text-[#0A0A0A]/40 hover:bg-[#0A0A0A]/5'}`}>
              View <Eye size={8} />
            </span>
          </div>
          <span className={`text-lg md:text-2xl lg:text-3xl font-light truncate ${activeFilter === 'monthly_income' ? 'text-green-700' : 'text-[#0A0A0A]'}`}>
            ₹ {metrics.monthlyIncome.toLocaleString('en-IN')}
          </span>
        </div>

        {/* Monthly Expense */}
        <div 
          onClick={() => handleCardClick('monthly_expense')}
          className={`cursor-pointer border p-4 md:p-6 lg:p-8 shadow-sm flex flex-col justify-between rounded-sm transition-all duration-300 transform hover:-translate-y-1 ${activeFilter === 'monthly_expense' ? 'bg-red-50 border-red-600 ring-1 ring-red-600' : 'bg-white border-[#0A0A0A]/10 hover:border-[#0A0A0A]/30'}`}
        >
          <div className="flex justify-between items-start gap-2 mb-2 md:mb-3">
            <span className={`text-[7px] md:text-[9px] font-bold uppercase tracking-[0.2em] ${activeFilter === 'monthly_expense' ? 'text-red-600' : 'text-[#0A0A0A]/40'}`}>
              Monthly Expenses
            </span>
            <span className={`shrink-0 text-[5px] md:text-[7px] font-bold uppercase tracking-widest border px-1.5 py-0.5 rounded-sm flex items-center gap-1 transition-colors ${activeFilter === 'monthly_expense' ? 'bg-red-600 text-white border-red-600' : 'border-[#0A0A0A]/20 text-[#0A0A0A]/40 hover:bg-[#0A0A0A]/5'}`}>
              View <Eye size={8} />
            </span>
          </div>
          <span className={`text-lg md:text-2xl lg:text-3xl font-light truncate ${activeFilter === 'monthly_expense' ? 'text-red-600' : 'text-[#0A0A0A]'}`}>
             ₹ {metrics.monthlyExpense.toLocaleString('en-IN')}
          </span>
        </div>

      </div>

      {/* CUSTOM DATE RANGE FILTER ROW */}
      <div className="flex flex-col sm:flex-row flex-wrap items-center justify-between gap-4 bg-[#FAFAFA] border border-[#0A0A0A]/10 p-4 rounded-sm shadow-sm mb-12">
        <div className="flex flex-col sm:flex-row items-center gap-3 md:gap-4 w-full md:w-auto">
          <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-2 w-full sm:w-auto">
            <Calendar size={14} className="text-[#0A0A0A]/40"/> Custom Range
          </span>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input 
              type="date" 
              value={startDate} 
              onChange={e => handleCustomDateChange(setStartDate, e.target.value)} 
              className="bg-white border border-[#0A0A0A]/10 py-2.5 px-3 text-[10px] md:text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors flex-1 sm:flex-none" 
            />
            <span className="text-[#0A0A0A]/40 text-xs">—</span>
            <input 
              type="date" 
              value={endDate} 
              onChange={e => handleCustomDateChange(setEndDate, e.target.value)} 
              className="bg-white border border-[#0A0A0A]/10 py-2.5 px-3 text-[10px] md:text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors flex-1 sm:flex-none" 
            />
          </div>
        </div>

        {/* Clear Filters Button */}
        <AnimatePresence>
          {isFiltering && (
            <motion.button 
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              onClick={clearAllFilters}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-red-50 text-red-600 border border-red-200 hover:bg-red-600 hover:text-white text-[8px] md:text-[9px] font-bold uppercase tracking-widest rounded-sm transition-colors w-full sm:w-auto shrink-0"
            >
              <FilterX size={12} /> Clear Filters
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* NEW ENTRY INLINE FORM */}
      <AnimatePresence>
        {isFormOpen && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: 'auto' }} 
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm overflow-hidden mb-12"
          >
            <div className="bg-[#FAFAFA] border-b border-[#0A0A0A]/10 p-5 md:p-6 flex justify-between items-center">
              <div>
                <h2 className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-1">
                  Log New Transaction
                </h2>
                <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                  Update the general ledger manually.
                </p>
              </div>
              <button type="button" onClick={() => setIsFormOpen(false)} className="text-[#0A0A0A]/30 hover:text-[#0A0A0A] transition-colors"><X size={16} /></button>
            </div>

            <div className="p-5 md:p-8 flex flex-col gap-6 md:gap-8">
              
              <div className="flex flex-col md:flex-row gap-5 md:gap-6 md:items-end border-b border-[#0A0A0A]/5 pb-6 md:pb-8">
                <div className="flex flex-col gap-3 w-full md:w-auto">
                  <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Transaction Type</label>
                  <div className="flex gap-2 p-1.5 bg-[#FAFAFA] border border-[#0A0A0A]/10 rounded-sm w-full md:w-fit">
                    <button type="button" onClick={() => setType('income')} className={`flex-1 md:flex-none px-6 py-3 md:py-2.5 text-[9px] font-bold uppercase tracking-widest rounded-sm transition-all ${type === 'income' ? 'bg-white shadow-sm border border-[#0A0A0A]/5 text-green-600' : 'text-[#0A0A0A]/40 hover:text-[#0A0A0A]'}`}>
                      Income
                    </button>
                    <button type="button" onClick={() => setType('expense')} className={`flex-1 md:flex-none px-6 py-3 md:py-2.5 text-[9px] font-bold uppercase tracking-widest rounded-sm transition-all ${type === 'expense' ? 'bg-white shadow-sm border border-[#0A0A0A]/5 text-red-600' : 'text-[#0A0A0A]/40 hover:text-[#0A0A0A]'}`}>
                      Expense
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-3 w-full md:w-auto md:ml-auto">
                  <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Date of Transaction</label>
                  <input type="date" required value={date} onChange={e => setDate(e.target.value)} className="w-full md:w-64 bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3.5 md:py-3 px-4 text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
                <div className="flex flex-col gap-2 md:col-span-2">
                  <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Description / Details</label>
                  <input required value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g. Purchased Raw Silk, Zardozi Payment..." className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3.5 md:py-3 px-4 text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Category</label>
                  <input required value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g. Logistics, Materials, Salary" className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3.5 md:py-3 px-4 text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Amount (₹)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#0A0A0A]/30">₹</span>
                    <input type="number" required value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-4 pl-10 pr-4 text-lg font-bold tracking-widest text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
                  </div>
                </div>
              </div>

            </div>

            <div className="bg-[#FAFAFA] border-t border-[#0A0A0A]/10 p-5 md:p-6 flex flex-col-reverse sm:flex-row justify-end gap-3 md:gap-4">
              <button type="button" onClick={() => setIsFormOpen(false)} className="w-full sm:w-auto px-8 py-4 bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-white transition-colors rounded-sm">
                Cancel
              </button>
              <button type="submit" disabled={isSubmitting} className={`w-full sm:w-auto px-8 py-4 text-white text-[9px] font-bold uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shadow-md rounded-sm ${type === 'income' ? 'bg-[#0A3622] hover:bg-[#062115]' : 'bg-red-600 hover:bg-red-700'}`}>
                {isSubmitting ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : <><CheckCircle2 size={14} /> Log {type}</>}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* --- BANK STATEMENT SECTION --- */}
      <div className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm overflow-hidden">
        <div className="p-5 md:p-6 border-b border-[#0A0A0A]/10 bg-[#FAFAFA] flex justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <FileText size={14} className="text-[#0A0A0A]/40" />
            <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
              {activeFilter !== 'all' ? 'Filtered Ledger' : 'Ledger Book'}
            </h3>
          </div>
          <span className="text-[8px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 bg-[#0A0A0A]/5 px-2 py-1 rounded-sm">
            {filteredEntries.length} Entries
          </span>
        </div>
        
        {/* MOBILE LEDGER VIEW */}
        <div className="md:hidden flex flex-col divide-y divide-[#0A0A0A]/5">
          {filteredEntries.length === 0 ? (
            <div className="py-12 text-center text-[10px] uppercase tracking-widest text-[#0A0A0A]/40 font-bold bg-[#FAFAFA]">
              No entries match the current filters.
            </div>
          ) : (
            filteredEntries.map((entry) => (
              <div key={entry.id} className="flex flex-col gap-3 p-5 hover:bg-[#FAFAFA] transition-colors">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-1 pr-4">
                    <span className="text-[8px] font-bold text-[#0A0A0A]/40 uppercase tracking-widest mb-0.5">
                      {new Date(entry.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                    <span className="text-xs font-medium text-[#0A0A0A] leading-snug">{entry.description}</span>
                    <span className="w-fit mt-1.5 px-2 py-1 bg-[#0A0A0A]/5 text-[#0A0A0A]/60 text-[7px] font-bold uppercase tracking-widest rounded-sm">
                      {entry.category}
                    </span>
                  </div>
                  <div className="flex flex-col items-end gap-3 shrink-0">
                    <span className={`text-xs font-bold tracking-widest ${entry.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                      {entry.type === 'income' ? `+ ₹${entry.amount.toLocaleString('en-IN')}` : `- ₹${entry.amount.toLocaleString('en-IN')}`}
                    </span>
                    <button 
                      onClick={() => handleDelete(entry.id)} 
                      className="text-[#0A0A0A]/20 hover:text-red-600 active:text-red-600 p-1.5 rounded-sm transition-colors border border-transparent active:border-red-200"
                      title="Delete Entry"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* DESKTOP TABLE VIEW */}
        <div className="hidden md:block overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-[#0A0A0A]/10 bg-[#FAFAFA]/50">
                <th className="py-4 px-6 text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 w-32">Date</th>
                <th className="py-4 px-6 text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Description</th>
                <th className="py-4 px-6 text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 w-40">Category</th>
                <th className="py-4 px-6 text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 text-right w-36">In (₹)</th>
                <th className="py-4 px-6 text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 text-right w-36">Out (₹)</th>
                <th className="py-4 px-6 text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 text-center w-20">Act</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A0A0A]/5">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-20 text-center text-[10px] uppercase tracking-widest text-[#0A0A0A]/40 font-bold bg-[#FAFAFA]">
                    No entries match the current filters.
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#FAFAFA] transition-colors group">
                    <td className="py-4 px-6 text-[10px] font-bold text-[#0A0A0A] uppercase tracking-widest whitespace-nowrap">
                      {new Date(entry.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-4 px-6 text-xs font-medium text-[#0A0A0A]">
                      {entry.description}
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-2.5 py-1 bg-[#0A0A0A]/5 text-[#0A0A0A]/60 text-[8px] font-bold uppercase tracking-widest rounded-sm whitespace-nowrap">
                        {entry.category}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right text-xs font-bold tracking-widest text-green-600">
                      {entry.type === 'income' ? `+ ${entry.amount.toLocaleString('en-IN')}` : "-"}
                    </td>
                    <td className="py-4 px-6 text-right text-xs font-bold tracking-widest text-red-600">
                      {entry.type === 'expense' ? `- ${entry.amount.toLocaleString('en-IN')}` : "-"}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <button 
                        onClick={() => handleDelete(entry.id)} 
                        className="text-[#0A0A0A]/20 hover:text-red-600 hover:bg-red-50 p-2 rounded-sm transition-colors opacity-100 md:opacity-0 md:group-hover:opacity-100"
                        title="Delete Entry"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}