"use client";

import { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  TrendingUp, ShoppingBag, CreditCard, Percent, 
  Mail, Phone, MapPin, Shield, Loader2, Check, FileText, X, Calendar, IndianRupee, History, Archive, Trophy
} from "lucide-react";
import { doc, getDoc, collectionGroup, getDocs, updateDoc, collection, addDoc, query, where } from "firebase/firestore";

const PERMISSION_MODULES = [
  { id: "module_women", label: "Women's Wear" },
  { id: "module_men", label: "Men's Wear" },
  { id: "module_kids", label: "Kids Collection" },
  { id: "module_designer", label: "Designer Studio" },
  { id: "module_accessories", label: "Accessories" },
  { id: "module_orders", label: "Order Fulfillment" },
  { id: "module_custom", label: "Custom Design" } 
];

const getNextSunday = () => {
  const d = new Date();
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7));
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const getTime = (dateVal: any) => {
  if (!dateVal) return 0;
  if (typeof dateVal.toMillis === 'function') return dateVal.toMillis();
  if (typeof dateVal === 'string' || typeof dateVal === 'number') return new Date(dateVal).getTime();
  return 0;
};

export default function PartnerDetailDashboard({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const [partner, setPartner] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [showSettlementConfirm, setShowSettlementConfirm] = useState(false);
  const [isSettling, setIsSettling] = useState(false);
  
  // Advanced Financial State (Split between Lifetime and Current Cycle)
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
    pendingPayout: 0
  });

  const [settlementHistory, setSettlementHistory] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<string[]>([]);
  const nextSettlementDate = getNextSunday();

  useEffect(() => {
    const fetchPartnerAndStats = async () => {
      try {
        // Dynamically import db to bypass strict static type checking
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        const partnerRef = doc(db, "collab_applications", id);
        const partnerSnap = await getDoc(partnerRef);
        
        if (!partnerSnap.exists()) {
          console.error("Partner not found");
          setLoading(false);
          return;
        }

        const partnerData = { id: partnerSnap.id, ...partnerSnap.data() } as any;
        setPartner(partnerData);
        setPermissions(partnerData.permissions || []);
        
        const brandName = (partnerData.brandName || partnerData.name || "").toUpperCase();
        const commission = partnerData.commissionRate || 15; 
        const settledAmt = partnerData.totalSettledAmount || 0;
        const lastSettlementTime = partnerData.lastSettlementDate ? new Date(partnerData.lastSettlementDate).getTime() : 0;

        const ordersQuery = collectionGroup(db, "orders");
        const ordersSnap = await getDocs(ordersQuery);
        
        let lGross = 0;
        let lOrders = 0;
        let cGross = 0;
        let cOrders = 0;

        ordersSnap.forEach((orderDoc) => {
          const orderData = orderDoc.data();
          const status = (orderData.status || "").toLowerCase();
          
          if (status.includes("return") || status.includes("cancel") || status.includes("reject")) return;

          let hasPartnerItem = false;
          let myOrderTotal = 0;
          
          if (orderData.items && Array.isArray(orderData.items)) {
            orderData.items.forEach((item: any) => {
              if ((item.brandName || item.brand || "").toUpperCase() === brandName) {
                myOrderTotal += ((item.price || 0) * (item.quantity || 1));
                hasPartnerItem = true;
              }
            });
          } else {
             if ((orderData.brandName || orderData.brand || "").toUpperCase() === brandName) {
                myOrderTotal += (orderData.totalAmount || 0);
                hasPartnerItem = true;
             }
          }

          if (hasPartnerItem) {
            lOrders++;
            lGross += myOrderTotal;
            
            // If the order was created AFTER the last settlement, it belongs to the current cycle
            const orderTime = getTime(orderData.createdAt);
            if (orderTime > lastSettlementTime) {
              cOrders++;
              cGross += myOrderTotal;
            }
          }
        });

        const lPlatformFee = lGross * (commission / 100);
        const lNet = lGross - lPlatformFee;
        const cPlatformFee = cGross * (commission / 100);
        const cNet = cGross - cPlatformFee;
        const pending = lNet - settledAmt;

        setStats({
          currentGross: cGross,
          currentOrders: cOrders,
          currentPlatformFee: cPlatformFee,
          currentNet: cNet,
          lifetimeGross: lGross,
          lifetimeOrders: lOrders,
          lifetimePlatformFee: lPlatformFee,
          lifetimeNet: lNet,
          commissionRate: commission,
          totalSettled: settledAmt,
          pendingPayout: pending > 0 ? pending : 0 
        });

        const historyQuery = query(collection(db, "collab_settlements"), where("collabId", "==", id));
        const historySnap = await getDocs(historyQuery);
        
        const historyData = historySnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
        historyData.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        setSettlementHistory(historyData);

      } catch (error) {
         console.error("Error fetching partner details:", error);
      } finally {
         setLoading(false);
      }
    };

    if (id) {
      fetchPartnerAndStats();
    }
  }, [id]);

  const confirmAndProcessSettlement = async () => {
    setIsSettling(true);
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const newSettledTotal = stats.totalSettled + stats.pendingPayout;
      const timestamp = new Date().toISOString();
      
      await updateDoc(doc(db, "collab_applications", id), {
        totalSettledAmount: newSettledTotal,
        lastSettlementDate: timestamp
      });

      const settlementRecord = {
        collabId: id,
        amount: stats.pendingPayout,
        date: timestamp,
        status: "Cleared",
        referenceId: `SET-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
      };
      await addDoc(collection(db, "collab_settlements"), settlementRecord);
      
      setStats(prev => ({
        ...prev,
        totalSettled: newSettledTotal,
        pendingPayout: 0,
        currentGross: 0,
        currentOrders: 0,
        currentPlatformFee: 0,
        currentNet: 0
      }));
      
      setSettlementHistory(prev => [settlementRecord, ...prev]);
      setShowSettlementConfirm(false);
    } catch (error) {
      console.error("Error processing settlement:", error);
      alert("Failed to process settlement. Please check your connection.");
    } finally {
      setIsSettling(false);
    }
  };

  const handleSavePermissions = async () => {
    setSaveStatus('saving');
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      await updateDoc(doc(db, "collab_applications", id), {
        permissions: permissions
      });
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      console.error("Error updating permissions:", error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  const togglePermission = (moduleId: string) => {
    setPermissions(prev => prev.includes(moduleId) ? prev.filter(p => p !== moduleId) : [...prev, moduleId]);
  };

  const formatDate = (dateVal: any) => {
    if (!dateVal) return "N/A";
    const d = typeof dateVal.toDate === 'function' ? dateVal.toDate() : new Date(dateVal);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  if (loading || !partner) {
    return (
      <div className="h-[60vh] w-full flex flex-col items-center justify-center text-[#0A0A0A]/40 pb-32">
        <Loader2 size={32} className="animate-spin mb-4 md:w-8 md:h-8" />
        <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-center">Loading Partner Dossier...</span>
      </div>
    );
  }

  return (
    <div className="pb-20 px-4 sm:px-6 md:px-8 lg:px-12 w-full max-w-[1600px] 2xl:max-w-[2000px] mx-auto mt-6 md:mt-8">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="flex flex-col gap-8 md:gap-10">
        
        {/* --- 1. HEADER CARD --- */}
        <div className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm p-6 md:p-8 lg:p-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-5 md:gap-6">
          <div className="flex flex-col gap-2 md:gap-3 w-full min-w-0">
            <h1 className="text-xl md:text-3xl lg:text-4xl font-light tracking-[0.2em] text-[#0A0A0A] uppercase truncate">
              {partner.brandName || partner.name || "Unknown Partner"}
            </h1>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">
              <span className="flex items-center gap-1.5 shrink-0">
                <FileText size={12} className="md:w-3.5 md:h-3.5"/> ID: {partner.id}
              </span>
              <span className="hidden sm:inline text-[#0A0A0A]/20">•</span>
              <span className="shrink-0">ACTIVE SINCE: {formatDate(partner.approvedAt || partner.createdAt)}</span>
            </div>
          </div>
          <div className="px-3 py-1.5 md:px-4 md:py-2 bg-green-50 border border-green-200 text-green-700 text-[8px] md:text-[10px] font-bold uppercase tracking-widest rounded-sm shrink-0">
            STATUS: {partner.status || "APPROVED"}
          </div>
        </div>

        {/* --- 2. CURRENT BILLING CYCLE --- */}
        <section>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mb-4 ml-1 gap-2">
            <h3 className="text-[10px] md:text-[11px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]">Current Billing Cycle</h3>
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1.5">
              <Calendar size={12} className="md:w-3.5 md:h-3.5" /> Next Settlement: {nextSettlementDate}
            </span>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
            <div className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 shadow-sm rounded-sm flex flex-col gap-2">
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-2">
                <TrendingUp size={12} className="md:w-3.5 md:h-3.5" /> Gross Sales
              </span>
              <span className="text-xl md:text-2xl lg:text-3xl font-light text-[#0A0A0A] mt-1">₹ {Math.round(stats.currentGross).toLocaleString('en-IN')}</span>
            </div>
            
            <div className="bg-[#0A0A0A]/5 border border-[#0A0A0A]/10 p-5 md:p-6 shadow-sm rounded-sm flex flex-col gap-2 relative overflow-hidden">
              <div className="absolute -right-4 -bottom-4 opacity-5"><Percent size={100} /></div>
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex items-center gap-2 z-10">
                Platform Fee ({stats.commissionRate}%)
              </span>
              <span className="text-xl md:text-2xl lg:text-3xl font-light text-[#0A0A0A] z-10 mt-1">₹ {Math.round(stats.currentPlatformFee).toLocaleString('en-IN')}</span>
            </div>

            <div className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 shadow-sm rounded-sm flex flex-col gap-2">
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-2">
                <CreditCard size={12} className="md:w-3.5 md:h-3.5" /> Net Earnings
              </span>
              <span className="text-xl md:text-2xl lg:text-3xl font-light text-[#0A0A0A] mt-1">₹ {Math.round(stats.currentNet).toLocaleString('en-IN')}</span>
            </div>

            <div className="bg-green-50 border border-green-200 p-5 md:p-6 shadow-sm rounded-sm flex flex-col gap-2">
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-green-700 flex items-center gap-2">
                <IndianRupee size={12} className="md:w-3.5 md:h-3.5" /> Pending Settlement
              </span>
              <span className="text-xl md:text-2xl lg:text-3xl font-bold text-green-700 mt-1">₹ {Math.round(stats.pendingPayout).toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="flex justify-end mb-10 md:mb-12">
            <button 
              onClick={() => setShowSettlementConfirm(true)}
              disabled={stats.pendingPayout <= 0}
              className="w-full md:w-auto bg-[#0A3622] text-white px-6 md:px-8 py-4 md:py-3.5 text-[9px] md:text-[10px] font-bold uppercase tracking-widest hover:bg-[#062115] transition-colors rounded-sm flex items-center justify-center gap-2 disabled:opacity-50 shadow-md"
            >
              <Check size={14} className="md:w-4 md:h-4" />
              {stats.pendingPayout <= 0 ? "All Dues Cleared" : "Process Weekly Settlement"}
            </button>
          </div>
        </section>

        {/* --- 3. LIFETIME PERFORMANCE --- */}
        <section>
          <div className="flex justify-between items-end mb-4 ml-1">
            <h3 className="text-[10px] md:text-[11px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Lifetime Performance</h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8 md:mb-10">
            <div className="bg-[#FAFAFA] border border-[#0A0A0A]/10 p-5 md:p-6 shadow-sm rounded-sm flex flex-col gap-2">
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-2">
                <Archive size={12} /> Lifetime Gross
              </span>
              <span className="text-lg md:text-xl font-medium text-[#0A0A0A] mt-1">₹ {Math.round(stats.lifetimeGross).toLocaleString('en-IN')}</span>
            </div>
            
            <div className="bg-[#FAFAFA] border border-[#0A0A0A]/10 p-5 md:p-6 shadow-sm rounded-sm flex flex-col gap-2">
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-2">
                <ShoppingBag size={12} /> Lifetime Orders
              </span>
              <span className="text-lg md:text-xl font-medium text-[#0A0A0A] mt-1">{stats.lifetimeOrders}</span>
            </div>

            <div className="bg-[#FAFAFA] border border-[#0A0A0A]/10 p-5 md:p-6 shadow-sm rounded-sm flex flex-col gap-2">
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-2">
                <Percent size={12} /> Lifetime Cut
              </span>
              <span className="text-lg md:text-xl font-medium text-[#0A0A0A] mt-1">₹ {Math.round(stats.lifetimePlatformFee).toLocaleString('en-IN')}</span>
            </div>

            <div className="bg-[#FAFAFA] border border-[#0A0A0A]/10 p-5 md:p-6 shadow-sm rounded-sm flex flex-col gap-2">
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-2">
                <Trophy size={12} /> Lifetime Net
              </span>
              <span className="text-lg md:text-xl font-medium text-[#0A0A0A] mt-1">₹ {Math.round(stats.lifetimeNet).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </section>

        {/* --- 4. SETTLEMENT LEDGER --- */}
        <section className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm overflow-hidden mb-8 md:mb-10">
          <div className="p-5 md:p-6 border-b border-[#0A0A0A]/10 bg-[#FAFAFA] flex items-center gap-2">
            <History size={14} className="text-[#0A0A0A]/40 md:w-4 md:h-4" />
            <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Settlement Ledger</h3>
          </div>
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="border-b border-[#0A0A0A]/5 bg-[#FAFAFA]/50">
                  <th className="py-3 px-4 md:py-4 md:px-6 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Date Processed</th>
                  <th className="py-3 px-4 md:py-4 md:px-6 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Reference ID</th>
                  <th className="py-3 px-4 md:py-4 md:px-6 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Amount Settled</th>
                  <th className="py-3 px-4 md:py-4 md:px-6 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0A0A0A]/5">
                {settlementHistory.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 md:py-16 text-center text-[9px] md:text-[10px] uppercase tracking-widest text-[#0A0A0A]/40 font-bold border-dashed border-[#0A0A0A]/10">
                      No settlements processed yet.
                    </td>
                  </tr>
                ) : (
                  settlementHistory.map((record, idx) => (
                    <tr key={idx} className="hover:bg-[#FAFAFA] transition-colors">
                      <td className="py-4 px-4 md:px-6 text-[10px] md:text-xs font-bold text-[#0A0A0A] uppercase tracking-widest">
                        {new Date(record.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="py-4 px-4 md:px-6 text-[10px] md:text-xs font-medium text-[#0A0A0A]/60 font-mono tracking-widest">
                        {record.referenceId}
                      </td>
                      <td className="py-4 px-4 md:px-6 text-xs md:text-sm font-light text-[#0A0A0A]">
                        ₹ {Math.round(record.amount).toLocaleString('en-IN')}
                      </td>
                      <td className="py-4 px-4 md:px-6 text-right">
                        <span className="inline-flex items-center gap-1.5 px-2 md:px-2.5 py-1 rounded-sm bg-[#0A3622]/10 border border-[#0A3622]/20 text-[7px] md:text-[8px] font-bold uppercase tracking-widest text-[#0A3622]">
                          <Check size={10} className="md:w-3 md:h-3" /> Cleared
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* --- 5. PARTNER DOSSIER --- */}
        <section className="mb-8 md:mb-10">
          <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-3 md:mb-4 ml-1">Partner Dossier</h3>
          <div className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm flex flex-col md:grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#0A0A0A]/10">
            <div className="p-5 md:p-6 lg:p-8 flex items-start gap-3 md:gap-4">
               <Mail size={16} className="text-[#0A0A0A]/40 mt-0.5 md:mt-1 md:w-5 md:h-5 shrink-0" />
               <div className="flex flex-col gap-1 min-w-0">
                 <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Username / Email</span>
                 <span className="text-xs md:text-sm font-medium text-[#0A0A0A] truncate pr-2">{partner.email || "N/A"}</span>
               </div>
            </div>
            <div className="p-5 md:p-6 lg:p-8 flex items-start gap-3 md:gap-4">
               <Phone size={16} className="text-[#0A0A0A]/40 mt-0.5 md:mt-1 md:w-5 md:h-5 shrink-0" />
               <div className="flex flex-col gap-1 min-w-0">
                 <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Contact Number</span>
                 <span className="text-xs md:text-sm font-medium text-[#0A0A0A] truncate pr-2">{partner.phone || "N/A"}</span>
               </div>
            </div>
            <div className="p-5 md:p-6 lg:p-8 flex items-start gap-3 md:gap-4">
               <MapPin size={16} className="text-[#0A0A0A]/40 mt-0.5 md:mt-1 md:w-5 md:h-5 shrink-0" />
               <div className="flex flex-col gap-1 min-w-0">
                 <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Physical Location</span>
                 <span className="text-xs md:text-sm font-medium text-[#0A0A0A] line-clamp-2 pr-2 leading-relaxed">{partner.address || "Location not provided"}</span>
               </div>
            </div>
          </div>
        </section>

        {/* --- 6. MODULE ACCESS CONTROL --- */}
        <section>
          <div className="flex flex-col md:flex-row justify-between md:items-end mb-4 ml-1 gap-3 md:gap-0">
            <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 flex items-center gap-2">
               <Shield size={12} className="md:w-3.5 md:h-3.5" /> Module Access Control
            </h3>
            <button 
              onClick={handleSavePermissions}
              disabled={saveStatus !== 'idle'}
              className={`w-full md:w-auto px-6 py-4 md:py-3 text-[9px] md:text-[10px] font-bold uppercase tracking-widest transition-colors rounded-sm flex justify-center items-center gap-2 shadow-md ${
                saveStatus === 'success' ? 'bg-[#0A3622] text-white' : 
                saveStatus === 'error' ? 'bg-red-600 text-white' : 
                'bg-[#0A0A0A] text-white hover:bg-[#1A1A1A]'
              }`}
            >
              {saveStatus === 'saving' && <Loader2 size={12} className="animate-spin md:w-3.5 md:h-3.5" />}
              {saveStatus === 'success' && <Check size={12} className="md:w-3.5 md:h-3.5" />}
              {saveStatus === 'error' && <X size={12} className="md:w-3.5 md:h-3.5" />}
              {saveStatus === 'idle' && "Save Access Details"}
              {saveStatus === 'saving' && "Saving..."}
              {saveStatus === 'success' && "Saved Successfully"}
              {saveStatus === 'error' && "Update Failed"}
            </button>
          </div>
          
          <div className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm p-6 md:p-8 lg:p-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-6 md:gap-y-8 gap-x-6">
              {PERMISSION_MODULES.map((module) => {
                const isSelected = permissions.includes(module.id);
                return (
                  <label 
                    key={module.id} 
                    className="flex items-center gap-3 md:gap-4 cursor-pointer group w-fit"
                    onClick={(e) => {
                      e.preventDefault(); 
                      togglePermission(module.id);
                    }}
                  >
                    <div className={`w-4 h-4 md:w-5 md:h-5 border rounded-sm flex items-center justify-center transition-colors shrink-0 ${
                      isSelected 
                        ? 'bg-[#0A0A0A] border-[#0A0A0A]' 
                        : 'border-[#0A0A0A]/20 group-hover:border-[#0A0A0A]/50 bg-transparent'
                    }`}>
                      {isSelected && <Check size={10} className="text-[#FAFAFA] md:w-3 md:h-3" strokeWidth={3} />}
                    </div>
                    <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mt-0.5">
                      {module.label}
                    </span>
                  </label>
                );
              })}
            </div>
            
            {permissions.length === 0 && (
              <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-red-500 mt-6 md:mt-8 border-t border-red-100 pt-4 md:pt-6 leading-relaxed">
                * Warning: This partner currently has no access to the B2B dashboard.
              </p>
            )}
          </div>
        </section>

      </motion.div>

      {/* --- BEAUTIFUL CONFIRMATION MODAL --- */}
      <AnimatePresence>
        {showSettlementConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowSettlementConfirm(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer" />
            
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative bg-white w-full max-w-md shadow-2xl border border-[#0A0A0A]/10 z-10 flex flex-col rounded-sm overflow-hidden">
              <div className="px-5 md:px-6 py-4 md:py-5 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-[#FAFAFA]">
                <div className="pr-4">
                  <h2 className="text-xs md:text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">Confirm Settlement</h2>
                  <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-1 truncate">
                    {partner?.brandName || "Partner"}
                  </p>
                </div>
                <button onClick={() => setShowSettlementConfirm(false)} className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors p-1 shrink-0">
                  <X size={18} strokeWidth={1.5} className="md:w-5 md:h-5" />
                </button>
              </div>
              
              <div className="p-5 md:p-6">
                <div className="flex items-start gap-3 md:gap-4 p-4 md:p-5 bg-[#0A3622]/5 border border-[#0A3622]/20 rounded-sm">
                  <IndianRupee size={20} className="text-[#0A3622] shrink-0 mt-0.5 md:w-6 md:h-6" />
                  <div>
                    <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-[#0A3622] mb-1">Clear Pending Dues</p>
                    <p className="text-[9px] md:text-[10px] text-[#0A0A0A]/60 leading-relaxed uppercase tracking-wider">
                      You are about to log a settlement of <span className="font-bold text-[#0A3622]">₹{Math.round(stats.pendingPayout).toLocaleString('en-IN')}</span>. Confirming this action will zero out their pending balance and write a permanent receipt to the ledger.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 md:p-5 border-t border-[#0A0A0A]/10 bg-[#FAFAFA] flex flex-col-reverse sm:flex-row gap-3 shrink-0">
                <button type="button" onClick={() => setShowSettlementConfirm(false)} className="w-full sm:w-1/2 py-3.5 md:py-3 bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-white transition-colors rounded-sm">
                  Cancel
                </button>
                <button 
                  onClick={confirmAndProcessSettlement} 
                  disabled={isSettling} 
                  className="w-full sm:w-1/2 py-3.5 md:py-3 bg-[#0A3622] text-white text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#062115] transition-colors flex justify-center items-center gap-2 disabled:opacity-50 rounded-sm shadow-md"
                >
                  {isSettling ? <Loader2 size={14} className="animate-spin md:w-4 md:h-4" /> : "Confirm & Process"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}