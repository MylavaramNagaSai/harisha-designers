"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, X, Loader2, ArrowRight, Clock, CheckCircle2, Plus, AlertTriangle } from "lucide-react";
import { collection, query, where, getDocs } from "firebase/firestore";

interface MobileLookupProps {
  onClose: () => void;
  onProceed: (data: { 
    customerName?: string; 
    whatsapp: string; 
    isFirstOrder: boolean; 
    orderCount: number; 
    carriedForwardBalance: number; 
    carriedForwardFrom: string[];
    manualMeasurements?: any[]; 
  }) => void;
}

export default function MobileLookupModal({ onClose, onProceed }: MobileLookupProps) {
  const [mobile, setMobile] = useState("+91");
  const [isSearching, setIsSearching] = useState(false);
  
  const [view, setView] = useState<'search' | 'history'>('search');
  const [clientHistory, setClientHistory] = useState<any[]>([]);
  const [totalPending, setTotalPending] = useState(0);

  const [pendingOrderIds, setPendingOrderIds] = useState<string[]>([]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mobile.length < 10) return;
    
    setIsSearching(true);
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const q = query(collection(db, "custom_orders"), where("whatsapp", "==", mobile));
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
        
        // FIXED: Sort using the precise exact millisecond timestamp (createdAt) 
        // This ensures same-day orders are ordered perfectly by the second they were submitted.
        orders.sort((a, b) => {
          const timeA = new Date(a.createdAt || a.intakeDate || 0).getTime();
          const timeB = new Date(b.createdAt || b.intakeDate || 0).getTime();
          return timeB - timeA;
        });

        // Calculate total unpaid balances & capture the IDs of orders in debt
        let pendingSum = 0;
        let idsOwningMoney: string[] = [];
        
        orders.forEach(o => {
          const due = Number(o.pendingBalance || 0);
          if (due > 0) {
            pendingSum += due;
            idsOwningMoney.push(o.id);
          }
        });

        setTotalPending(pendingSum);
        setPendingOrderIds(idsOwningMoney);
        setClientHistory(orders);
        setView('history');
      } else {
        // Brand New Client 
        onProceed({ whatsapp: mobile, isFirstOrder: true, orderCount: 1, carriedForwardBalance: 0, carriedForwardFrom: [], manualMeasurements: [] });
      }
    } catch (error) {
      console.error("Lookup failed:", error);
      onProceed({ whatsapp: mobile, isFirstOrder: true, orderCount: 1, carriedForwardBalance: 0, carriedForwardFrom: [], manualMeasurements: [] });
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-[#0A0A0A]/40 backdrop-blur-sm" />
      
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative bg-white border border-[#0A0A0A]/10 shadow-2xl rounded-sm w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
        
        <div className="bg-[#FAFAFA] border-b border-[#0A0A0A]/10 p-5 flex justify-between items-center shrink-0">
          <div>
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-1">
              {view === 'search' ? 'Client Lookup' : 'Client Profile Found'}
            </h2>
            <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
              {view === 'search' ? 'Identify client before logging order' : 'Review past orders & log new request'}
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-[#0A0A0A]/30 hover:text-[#0A0A0A] transition-colors"><X size={16} /></button>
        </div>

        {view === 'search' ? (
          <form onSubmit={handleLookup} className="p-6 flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex items-center gap-2">
                <Search size={12} /> Enter WhatsApp Number
              </label>
              <input 
                type="text" 
                autoFocus
                required 
                value={mobile} 
                onChange={e => setMobile(e.target.value)} 
                className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-4 px-5 text-sm md:text-base font-bold tracking-widest text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" 
              />
            </div>

            <button 
              type="submit" 
              disabled={isSearching}
              className="w-full py-4 bg-[#0A3622] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center justify-center gap-2 rounded-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSearching ? (
                <><Loader2 size={14} className="animate-spin" /> Scanning Atelier Database...</>
              ) : (
                <>Search Client Profile <ArrowRight size={14} /></>
              )}
            </button>
          </form>
        ) : (
          <div className="p-6 flex flex-col gap-6 overflow-y-auto custom-scrollbar">
            
            <div className="flex items-center gap-4 p-4 bg-[#0A3622]/5 border border-[#0A3622]/10 rounded-sm shrink-0">
              <div className="w-12 h-12 bg-[#0A3622] text-white rounded-full flex items-center justify-center font-bold text-lg">
                {(clientHistory[0]?.customerName || clientHistory[0]?.customer || "C").charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">
                  {clientHistory[0]?.customerName || clientHistory[0]?.customer || "Unknown Client"}
                </span>
                <span className="text-[10px] font-medium tracking-widest text-[#0A0A0A]/50">{mobile}</span>
              </div>
            </div>

            {totalPending > 0 && (
              <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-sm shrink-0">
                <AlertTriangle size={16} className="text-red-600 mt-0.5 shrink-0" />
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-red-800">Unpaid Balance Detected</span>
                  <span className="text-sm font-bold text-red-600 my-1">₹{totalPending.toLocaleString('en-IN')}</span>
                  <span className="text-[9px] font-medium tracking-wide text-red-600/80">This outstanding amount will be automatically added to their next order bill.</span>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Order History ({clientHistory.length})</span>
              
              {clientHistory.map((order) => {
                const rolledOverAmount = Number(order.rolledOverAmount || 0);
                
                return (
                  <div key={order.id} className="p-4 border border-[#0A0A0A]/10 rounded-sm flex flex-col gap-3 hover:border-[#0A3622]/30 transition-colors">
                    <div className="flex justify-between items-start">
                      <div className="flex flex-col">
                        <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]">Order #{order.id.slice(0,6)}</span>
                        <span className="text-[11px] font-medium text-[#0A0A0A]/70 line-clamp-1 mt-1">
                          {order.itemSpecs || "Custom Outfit"}
                        </span>
                      </div>
                      
                      <span className={`px-2 py-1 text-[7px] font-bold uppercase tracking-widest rounded-sm ${
                        order.status?.includes('Settled') || order.status === 'Delivered' ? 'bg-[#0A3622]/10 text-[#0A3622]' : 'bg-orange-50 text-orange-600'
                      }`}>
                        {order.status || 'Pending'}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-[#0A0A0A]/5 flex items-center justify-between text-[9px] font-bold uppercase tracking-widest">
                      <div className="flex items-center gap-2">
                        {order.status === 'Delivered' ? (
                          <><CheckCircle2 size={12} className="text-[#0A3622]" /><span className="text-[#0A3622]">Delivered</span></>
                        ) : (
                          <><Clock size={12} className="text-orange-600" /><span className="text-orange-600">Due {order.targetDelivery || "Unscheduled"}</span></>
                        )}
                      </div>
                      
                      {rolledOverAmount > 0 ? (
                        <div className="flex flex-col items-end">
                          <span className="text-gray-400 line-through">DUE: ₹{rolledOverAmount.toLocaleString('en-IN')}</span>
                          <span className="text-[6px] text-gray-500">Rolled to #{order.rolledToOrderId?.slice(0,6).toUpperCase()}</span>
                        </div>
                      ) : Number(order.pendingBalance) > 0 ? (
                        <span className="text-red-600">DUE: ₹{Number(order.pendingBalance).toLocaleString('en-IN')}</span>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>

            <button 
              onClick={() => {
                // FIXED: Actively scan for the absolute most recent order that has measurements attached
                const latestMeasurements = clientHistory.find(o => o.manualMeasurements && o.manualMeasurements.length > 0)?.manualMeasurements || [];

                onProceed({ 
                  customerName: clientHistory[0]?.customerName || clientHistory[0]?.customer || "", 
                  whatsapp: mobile, 
                  isFirstOrder: false,
                  orderCount: clientHistory.length + 1,
                  carriedForwardBalance: totalPending,
                  carriedForwardFrom: pendingOrderIds,
                  manualMeasurements: latestMeasurements 
                });
              }}
              className="w-full py-4 mt-2 shrink-0 bg-[#0A3622] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center justify-center gap-2 rounded-sm"
            >
              <Plus size={14} /> Log Order #{clientHistory.length + 1}
            </button>

          </div>
        )}
      </motion.div>
    </div>
  );
}