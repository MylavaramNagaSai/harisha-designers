"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Eye, X, CheckCircle2 } from "lucide-react";
import { updateDoc, doc } from "firebase/firestore";

const safeRender = (val: any, fallback: string = "") => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string' || typeof val === 'number') return String(val);
  return fallback;
};

// ==========================================
// 1. FINANCIAL SUMMARY CARDS
// ==========================================
interface FinancialSummaryProps {
  finStats: { revenue: number; advances: number; pending: number };
  isLoadingStats: boolean;
  onViewDetails: (type: 'revenue' | 'advances' | 'pending') => void;
}

export function FinancialSummaryCards({ finStats, isLoadingStats, onViewDetails }: FinancialSummaryProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
      <div className="bg-white border border-[#0A0A0A]/10 p-6 md:p-8 shadow-sm flex flex-col justify-between rounded-sm relative group">
        <div className="flex justify-between items-start mb-3">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Total Revenue</span>
          <button onClick={() => onViewDetails('revenue')} className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border border-[#0A0A0A]/20 px-2.5 py-1 rounded-sm hover:bg-[#0A0A0A] hover:text-white transition-colors flex items-center gap-1">
            <Eye size={10} /> View
          </button>
        </div>
        <span className="text-2xl md:text-3xl font-light text-[#0A0A0A]">{isLoadingStats ? <Loader2 size={20} className="animate-spin text-[#0A0A0A]/30" /> : `₹ ${finStats.revenue.toLocaleString('en-IN')}`}</span>
      </div>
      
      <div className="bg-white border border-[#0A0A0A]/10 p-6 md:p-8 shadow-sm flex flex-col justify-between rounded-sm relative group">
        <div className="flex justify-between items-start mb-3">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]">Advances Received</span>
          <button onClick={() => onViewDetails('advances')} className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A3622] border border-[#0A3622]/20 px-2.5 py-1 rounded-sm hover:bg-[#0A3622] hover:text-white transition-colors flex items-center gap-1">
            <Eye size={10} /> View
          </button>
        </div>
        <span className="text-2xl md:text-3xl font-light text-[#0A3622]">{isLoadingStats ? <Loader2 size={20} className="animate-spin text-[#0A3622]/30" /> : `₹ ${finStats.advances.toLocaleString('en-IN')}`}</span>
      </div>
      
      <div className="bg-white border border-[#0A0A0A]/10 p-6 md:p-8 shadow-sm flex flex-col justify-between rounded-sm relative group">
        <div className="flex justify-between items-start mb-3">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-red-600">Pending Collections</span>
          <button onClick={() => onViewDetails('pending')} className="text-[7px] font-bold uppercase tracking-[0.2em] text-red-600 border border-red-200 px-2.5 py-1 rounded-sm hover:bg-red-600 hover:text-white transition-colors flex items-center gap-1">
            <Eye size={10} /> View
          </button>
        </div>
        <span className="text-2xl md:text-3xl font-light text-red-600">{isLoadingStats ? <Loader2 size={20} className="animate-spin text-red-600/30" /> : `₹ ${finStats.pending.toLocaleString('en-IN')}`}</span>
      </div>
    </div>
  );
}

// ==========================================
// 2. FINANCIAL LIST MODAL
// ==========================================
interface FinancialListModalProps {
  type: 'revenue' | 'advances' | 'pending' | null;
  orders: any[];
  finStats: { revenue: number; advances: number; pending: number };
  onClose: () => void;
}

export function FinancialListModal({ type, orders, finStats, onClose }: FinancialListModalProps) {
  if (!type) return null;

  let list: any[] = [];
  let title = "";
  let total = 0;

  if (type === 'revenue') {
    title = "Total Revenue Breakdown";
    list = orders.filter(o => Number(o.totalAmount ?? o.total ?? 0) > 0).map(o => ({ name: safeRender(o.customerName || o.customer, "Unknown"), amount: Number(o.totalAmount ?? o.total ?? 0), id: o.id }));
    total = finStats.revenue;
  } else if (type === 'advances') {
    title = "Advances Received Breakdown";
    list = orders.filter(o => Number(o.advancePaid ?? o.advance ?? 0) > 0).map(o => ({ name: safeRender(o.customerName || o.customer, "Unknown"), amount: Number(o.advancePaid ?? o.advance ?? 0), id: o.id }));
    total = finStats.advances;
  } else if (type === 'pending') {
    title = "Pending Collections Breakdown";
    list = orders.filter(o => Number(o.pendingBalance ?? o.pending ?? 0) > 0).map(o => ({ name: safeRender(o.customerName || o.customer, "Unknown"), amount: Number(o.pendingBalance ?? o.pending ?? 0), id: o.id }));
    total = finStats.pending;
  }

  list.sort((a, b) => b.amount - a.amount); // Sort Highest Amount First

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-[#0A0A0A]/60 backdrop-blur-sm cursor-pointer" />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative bg-white w-full max-w-lg shadow-2xl border border-[#0A0A0A]/10 z-10 flex flex-col rounded-sm overflow-hidden max-h-[80vh]">
        
        <div className="px-5 md:px-6 py-4 md:py-5 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-[#FAFAFA]">
          <h2 className="text-xs md:text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">{title}</h2>
          <button onClick={onClose} className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors shrink-0 p-1">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 md:p-6 custom-scrollbar">
          {list.length === 0 ? (
            <p className="text-center text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 py-10">No records found.</p>
          ) : (
            <div className="flex flex-col divide-y divide-[#0A0A0A]/5">
              {list.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center py-3">
                  <div className="flex flex-col">
                    <span className="text-[10px] md:text-xs font-bold text-[#0A0A0A] uppercase tracking-wide">{item.name}</span>
                    <span className="text-[7px] md:text-[8px] font-bold text-[#0A0A0A]/40 uppercase tracking-[0.2em] font-mono mt-0.5">#{item.id.slice(0, 8)}</span>
                  </div>
                  <span className={`text-[11px] md:text-sm font-bold tracking-widest ${type === 'pending' ? 'text-red-600' : type === 'advances' ? 'text-[#0A3622]' : 'text-[#0A0A0A]'}`}>
                    ₹{item.amount.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-5 md:px-6 py-4 border-t border-[#0A0A0A]/10 bg-[#FAFAFA] flex justify-between items-center">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Grand Total</span>
          <span className="text-sm md:text-base font-bold tracking-widest text-[#0A0A0A]">₹{total.toLocaleString('en-IN')}</span>
        </div>
      </motion.div>
    </div>
  );
}

// ==========================================
// 3. QUICK PAYMENT MODAL
// ==========================================
interface QuickPaymentModalProps {
  order: any;
  onClose: () => void;
  onSuccess: () => void;
  showToast: (msg: string, type: 'success'|'error') => void;
}

export function QuickPaymentModal({ order, onClose, onSuccess, showToast }: QuickPaymentModalProps) {
  const [isPaymentSubmitting, setIsPaymentSubmitting] = useState(false);
  const [paymentForm, setPaymentForm] = useState({ 
    total: (order.totalAmount ?? order.total ?? 0).toString(), 
    advance: (order.advancePaid ?? order.advance ?? 0).toString(), 
    pending: (order.pendingBalance ?? order.pending ?? 0).toString() 
  });

  const handlePaymentChange = (field: 'total' | 'advance' | 'pending', value: string) => {
    const numVal = Number(value) || 0;
    setPaymentForm(prev => {
      let next = { ...prev, [field]: value };
      if (field === 'total') next.pending = (numVal - Number(next.advance)).toString();
      else if (field === 'advance') next.pending = (Number(next.total) - numVal).toString();
      else if (field === 'pending') next.advance = (Number(next.total) - numVal).toString();
      return next;
    });
  };

  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPaymentSubmitting(true);
    try {
      // Dynamically import db to bypass strict static type checking
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      await updateDoc(doc(db, "custom_orders", order.id), { 
        totalAmount: Number(paymentForm.total), 
        advancePaid: Number(paymentForm.advance), 
        pendingBalance: Number(paymentForm.pending) 
      });
      onSuccess();
      showToast("Financials updated successfully!", "success");
      onClose();
    } catch (error) {
      showToast("Failed to update financials.", "error");
    } finally {
      setIsPaymentSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-[#0A0A0A]/60 backdrop-blur-sm cursor-pointer" />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative bg-white w-full max-w-md shadow-2xl border border-[#0A0A0A]/10 z-10 flex flex-col rounded-sm overflow-hidden">
        
        <div className="px-5 md:px-6 py-4 md:py-5 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-[#FAFAFA]">
          <div className="pr-4">
            <h2 className="text-xs md:text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">Update Financials</h2>
            <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-1 truncate">
              {safeRender(order.customerName || order.customer)} • #{safeRender(order.id).slice(0,8)}
            </p>
          </div>
          <button onClick={onClose} className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors shrink-0 p-1">
            <X size={18} strokeWidth={1.5} className="md:w-5 md:h-5" />
          </button>
        </div>

        <form id="payment-form" onSubmit={submitPayment} className="p-5 md:p-6 flex flex-col gap-5 md:gap-6">
          <div className="p-3 bg-[#0A3622]/5 border border-[#0A3622]/10 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]/80 rounded-sm leading-relaxed">
            Changing any value automatically recalculates the rest.
          </div>
          
          <div className="flex flex-col gap-2">
            <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Total Order Value (₹)</label>
            <input type="number" required value={paymentForm.total} onChange={e => handlePaymentChange('total', e.target.value)} className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-[10px] md:text-sm outline-none focus:border-[#0A3622] bg-[#FAFAFA] transition-colors" />
          </div>
          
          <div className="flex flex-col gap-2">
            <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Advance Paid (₹)</label>
            <input type="number" required value={paymentForm.advance} onChange={e => handlePaymentChange('advance', e.target.value)} className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-[10px] md:text-sm outline-none focus:border-[#0A3622] bg-[#FAFAFA] transition-colors" />
          </div>
          
          <div className="flex flex-col gap-2">
            <label className={`text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] ${Number(paymentForm.pending) > 0 ? 'text-red-600/80' : 'text-green-700/80'}`}>
              Pending Balance (₹)
            </label>
            <div className="flex items-stretch gap-2">
              <input 
                type="number" 
                required 
                value={paymentForm.pending} 
                onChange={e => handlePaymentChange('pending', e.target.value)} 
                className={`flex-1 border py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-[10px] md:text-sm outline-none font-bold transition-colors ${
                  Number(paymentForm.pending) > 0
                    ? 'border-red-200 focus:border-red-600 bg-red-50 text-red-600' 
                    : 'border-green-200 focus:border-green-700 bg-green-50 text-green-700'
                }`} 
              />
              <button
                type="button"
                onClick={() => handlePaymentChange('pending', '0')}
                disabled={Number(paymentForm.pending) <= 0}
                className={`px-4 rounded-sm flex items-center justify-center transition-all border shrink-0 ${
                  Number(paymentForm.pending) > 0
                    ? 'bg-white border-[#0A0A0A]/10 text-[#0A0A0A]/30 hover:border-green-600 hover:bg-green-50 hover:text-green-600 shadow-sm' 
                    : 'bg-green-600 border-green-600 text-white cursor-default'
                }`}
                title="Mark as Fully Paid"
              >
                <CheckCircle2 size={16} strokeWidth={Number(paymentForm.pending) > 0 ? 2.5 : 3} className="md:w-5 md:h-5" />
              </button>
            </div>
          </div>
        </form>

        <div className="p-4 md:p-5 border-t border-[#0A0A0A]/10 bg-[#FAFAFA] flex flex-col-reverse sm:flex-row gap-3 shrink-0">
          <button type="button" onClick={onClose} className="w-full sm:w-1/2 py-3.5 md:py-3 bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-white transition-colors rounded-sm">
            Cancel
          </button>
          <button form="payment-form" type="submit" disabled={isPaymentSubmitting} className="w-full sm:w-1/2 py-3.5 md:py-3 bg-[#0A3622] text-white text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#062115] transition-colors flex justify-center items-center gap-2 disabled:opacity-50 rounded-sm shadow-md">
            {isPaymentSubmitting ? <Loader2 size={14} className="animate-spin md:w-4 md:h-4" /> : "Save Financials"}
          </button>
        </div>

      </motion.div>
    </div>
  );
}