"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, query, orderBy } from "firebase/firestore";
import { Send, Gift, Copy, Mail, PlusCircle, CheckCircle2, Clock, Loader2, Unlock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function IssueCouponsPage() {
  const [email, setEmail] = useState("");
  const [points, setPoints] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  
  const [issuedCoupons, setIssuedCoupons] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  // Fetch Coupon History
  const fetchCoupons = async () => {
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const q = query(collection(db, "coupons"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setIssuedCoupons(data);
    } catch (error) {
      console.error("Error fetching coupons:", error);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleGenerateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !points || parseInt(points) <= 0) return;

    setIsGenerating(true);
    setSuccessMessage("");

    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      // 1. Generate Secure Random Code (e.g., HD-A1B2-C3D4)
      const code = "HD-" + Math.random().toString(36).substring(2, 6).toUpperCase() + "-" + Math.random().toString(36).substring(2, 6).toUpperCase();
      
      // 2. Strict 1-Year Expiry
      const expiryDate = new Date();
      expiryDate.setFullYear(expiryDate.getFullYear() + 1);

      const couponPayload = {
        code: code,
        dispatchedTo: email.toLowerCase(), 
        pointsValue: parseInt(points),
        status: "ACTIVE",
        expiresAt: expiryDate.toISOString(),
        createdAt: new Date().toISOString(),
        isTransferable: true 
      };

      // 3. Save to Firebase
      await addDoc(collection(db, "coupons"), couponPayload);

      // 4. Trigger Instant Email to Client
      try {
        fetch('/api/email/send-coupon', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.toLowerCase(), code, points, expiresAt: expiryDate.toISOString() })
        });
      } catch (err) {
        console.error("Email trigger failed", err);
      }

      setSuccessMessage(`Code ${code} dispatched!`);
      setEmail("");
      setPoints("");
      fetchCoupons(); 

      setTimeout(() => setSuccessMessage(""), 5000);
    } catch (error) {
      console.error("Error generating coupon:", error);
      alert("Failed to generate coupon.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    alert(`${code} copied to clipboard`);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="pb-20 w-full max-w-[1600px] 2xl:max-w-[2000px] mx-auto"
    >
      
      {/* FLUID HEADER */}
      <header className="mb-8 md:mb-12 border-b border-[#0A0A0A]/10 pb-6 md:pb-8 flex flex-col gap-2 md:gap-4">
        <h1 className="text-2xl md:text-3xl lg:text-4xl 2xl:text-5xl font-light tracking-[0.2em] uppercase text-[#0A0A0A]">
          Issue Coupons
        </h1>
        <p className="text-[9px] md:text-[10px] 2xl:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex flex-wrap items-center gap-1.5 md:gap-2 leading-relaxed">
          Mint and dispatch offline Atelier Points. <span className="hidden sm:inline">•</span> <Unlock size={10} className="md:w-3 md:h-3"/> Codes are fully transferable.
        </p>
      </header>

      {/* RESPONSIVE GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 lg:gap-10">
        
        {/* --- LEFT: GENERATOR FORM --- */}
        <div className="lg:col-span-4 xl:col-span-3">
          <div className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm p-5 md:p-6 lg:p-8 lg:sticky lg:top-10">
            <h2 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-5 md:mb-6 flex items-center gap-2">
              <PlusCircle size={14} className="text-[#0A3622] md:w-4 md:h-4" /> Generate Points Code
            </h2>
            
            <form onSubmit={handleGenerateCoupon} className="flex flex-col gap-5 md:gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Dispatch To (Email Address)</label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3.5 md:left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/30 md:w-4 md:h-4" />
                  <input 
                    required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="client@example.com" 
                    className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3 md:py-3.5 pl-10 md:pl-12 pr-4 text-xs md:text-sm font-medium outline-none focus:border-[#0A3622] rounded-sm transition-colors placeholder:text-[#0A0A0A]/20"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Points to Award</label>
                <div className="relative">
                  <Gift size={14} className="absolute left-3.5 md:left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/30 md:w-4 md:h-4" />
                  <input 
                    required type="number" min="1" value={points} onChange={(e) => setPoints(e.target.value)}
                    placeholder="e.g. 50" 
                    className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3 md:py-3.5 pl-10 md:pl-12 pr-4 text-xs md:text-sm font-medium outline-none focus:border-[#0A3622] rounded-sm transition-colors placeholder:text-[#0A0A0A]/20"
                  />
                </div>
                <p className="text-[7px] md:text-[8px] uppercase tracking-widest text-[#0A0A0A]/40 mt-1 md:mt-2 leading-relaxed">
                  1 Point = ₹1 Discount. Strict 1-Year Expiry applied automatically.
                </p>
              </div>

              <button 
                type="submit" disabled={isGenerating}
                className="mt-2 w-full bg-[#0A3622] text-white py-4 md:py-4 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#062115] transition-colors flex items-center justify-center gap-2 rounded-sm shadow-md disabled:opacity-50"
              >
                {isGenerating ? <Loader2 size={14} className="animate-spin md:w-4 md:h-4" /> : <Send size={14} className="md:w-4 md:h-4" />} 
                {isGenerating ? "Dispatching..." : "Dispatch to Client"}
              </button>
            </form>

            <AnimatePresence>
              {successMessage && (
                <motion.div 
                  initial={{ opacity: 0, y: -10, height: 0 }} 
                  animate={{ opacity: 1, y: 0, height: 'auto' }} 
                  exit={{ opacity: 0, y: -10, height: 0 }}
                  className="mt-4 bg-[#0A3622]/10 border border-[#0A3622]/20 text-[#0A3622] p-3 md:p-4 rounded-sm flex items-center gap-2 md:gap-3 text-[8px] md:text-[9px] font-bold uppercase tracking-widest"
                >
                  <CheckCircle2 size={14} className="shrink-0 md:w-4 md:h-4" /> {successMessage}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* --- RIGHT: DISPATCH HISTORY --- */}
        <div className="lg:col-span-8 xl:col-span-9">
          <div className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm overflow-hidden">
            <div className="p-5 md:p-6 border-b border-[#0A0A0A]/10 bg-[#FAFAFA]">
              <h2 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] flex items-center gap-2">
                <Clock size={14} className="md:w-4 md:h-4" /> Recent Dispatch History
              </h2>
            </div>
            
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-[#0A0A0A]/10 bg-[#FAFAFA]/50">
                    <th className="py-4 md:py-5 px-5 md:px-6 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Code</th>
                    <th className="py-4 md:py-5 px-5 md:px-6 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Dispatched To</th>
                    <th className="py-4 md:py-5 px-5 md:px-6 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 text-center">Points</th>
                    <th className="py-4 md:py-5 px-5 md:px-6 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Status / Expiry</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0A0A0A]/5">
                  {loadingHistory ? (
                    <tr><td colSpan={4} className="py-16 text-center"><Loader2 className="animate-spin mx-auto text-[#0A0A0A]/20 md:w-6 md:h-6" /></td></tr>
                  ) : issuedCoupons.length === 0 ? (
                    <tr><td colSpan={4} className="py-16 text-center text-[9px] md:text-[10px] uppercase tracking-widest text-[#0A0A0A]/40 font-bold">No coupons issued yet.</td></tr>
                  ) : (
                    issuedCoupons.map((coupon) => {
                      const isExpired = new Date(coupon.expiresAt) < new Date();
                      const statusColor = coupon.status === "REDEEMED" ? "text-[#0A3622] bg-[#0A3622]/10 border-[#0A3622]/20" : isExpired ? "text-red-600 bg-red-50 border-red-200" : "text-[#F2A900] bg-[#F2A900]/10 border-[#F2A900]/20";
                      const displayStatus = coupon.status === "REDEEMED" ? "Redeemed" : isExpired ? "Expired" : "Active";
                      
                      const receiverEmail = coupon.dispatchedTo || coupon.assignedEmail;

                      return (
                        <tr key={coupon.id} className="hover:bg-[#FAFAFA] transition-colors">
                          <td className="py-4 px-5 md:px-6">
                            <div className="flex items-center gap-2 md:gap-3">
                              <span className="text-[10px] md:text-xs font-bold text-[#0A0A0A] uppercase tracking-widest">{coupon.code}</span>
                              <button onClick={() => copyCode(coupon.code)} className="text-[#0A0A0A]/30 hover:text-[#0A0A0A] p-1"><Copy size={12} className="md:w-3.5 md:h-3.5" /></button>
                            </div>
                          </td>
                          <td className="py-4 px-5 md:px-6 text-[10px] md:text-xs text-[#0A0A0A]/80 font-medium">
                            <div className="flex flex-col gap-1">
                              <span>{receiverEmail}</span>
                              {coupon.status === "REDEEMED" && coupon.redeemedBy && coupon.redeemedBy !== receiverEmail && (
                                <span className="text-[8px] md:text-[9px] uppercase tracking-widest text-[#0A3622] font-bold">
                                  Claimed by: {coupon.redeemedBy}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-5 md:px-6 text-center text-xs md:text-sm font-bold text-[#0A3622]">+{coupon.pointsValue}</td>
                          <td className="py-4 px-5 md:px-6">
                            <div className="flex flex-col items-start gap-1.5 md:gap-2">
                              <span className={`px-2 md:px-2.5 py-0.5 md:py-1 text-[7px] md:text-[8px] font-bold uppercase tracking-widest rounded-sm border ${statusColor}`}>
                                {displayStatus}
                              </span>
                              <span className="text-[8px] md:text-[9px] uppercase tracking-widest text-[#0A0A0A]/40 font-bold whitespace-nowrap">
                                Exp: {new Date(coupon.expiresAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                              </span>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}