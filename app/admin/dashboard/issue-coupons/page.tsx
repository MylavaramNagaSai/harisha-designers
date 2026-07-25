"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Send, Gift, Copy, Mail, PlusCircle, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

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
      // 1. Generate Secure Random Code (e.g., HD-A1B2-C3D4)
      const code = "HD-" + Math.random().toString(36).substring(2, 6).toUpperCase() + "-" + Math.random().toString(36).substring(2, 6).toUpperCase();
      
      // 2. Calculate Strict 15-Day Expiry
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + 15);

      const couponPayload = {
        code: code,
        assignedEmail: email.toLowerCase(),
        pointsValue: parseInt(points),
        status: "ACTIVE",
        expiresAt: expiryDate.toISOString(),
        createdAt: new Date().toISOString()
      };

      // 3. Save to Firebase
      await addDoc(collection(db, "coupons"), couponPayload);

      // 4. Trigger Instant Email to Client (API Route)
      try {
        fetch('/api/email/send-coupon', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.toLowerCase(), code, points, expiresAt: expiryDate.toISOString() })
        });
      } catch (err) {
        console.error("Email trigger failed", err);
      }

      setSuccessMessage(`Code ${code} successfully generated and dispatched!`);
      setEmail("");
      setPoints("");
      fetchCoupons(); // Refresh the list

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
    <div className="min-h-screen bg-[#FDFDFB] p-8 lg:p-12">
      
      {/* HEADER */}
      <div className="mb-12">
        <h1 className="text-3xl font-light tracking-[0.2em] text-[#0A0A0A] uppercase mb-2">Issue Coupons</h1>
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/40">
          Mint and dispatch offline Atelier Points to client emails.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* --- LEFT: GENERATOR FORM --- */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm p-8 sticky top-10">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 flex items-center gap-2">
              <PlusCircle size={14} className="text-[#0A3622]" /> Generate Points Code
            </h2>
            
            <form onSubmit={handleGenerateCoupon} className="flex flex-col gap-6">
              <div>
                <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 mb-2">Client Email Address</label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]/30" />
                  <input 
                    required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="client@example.com" 
                    className="w-full bg-transparent border border-[#0A0A0A]/20 py-3 pl-10 pr-4 text-xs font-medium outline-none focus:border-[#0A3622] rounded-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 mb-2">Points to Award</label>
                <div className="relative">
                  <Gift size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]/30" />
                  <input 
                    required type="number" min="1" value={points} onChange={(e) => setPoints(e.target.value)}
                    placeholder="e.g. 50" 
                    className="w-full bg-transparent border border-[#0A0A0A]/20 py-3 pl-10 pr-4 text-xs font-medium outline-none focus:border-[#0A3622] rounded-sm"
                  />
                </div>
                <p className="text-[8px] uppercase tracking-widest text-[#0A0A0A]/40 mt-2">1 Point = ₹1 Discount. Strict 15-Day Expiry applied automatically.</p>
              </div>

              <button 
                type="submit" disabled={isGenerating}
                className="w-full bg-[#0A3622] text-white py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#062115] transition-colors flex items-center justify-center gap-2 rounded-sm disabled:opacity-50"
              >
                {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} 
                {isGenerating ? "Dispatching..." : "Dispatch to Client"}
              </button>
            </form>

            {successMessage && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 bg-[#0A3622]/10 border border-[#0A3622]/20 text-[#0A3622] p-3 rounded-sm flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest">
                <CheckCircle2 size={14} /> {successMessage}
              </motion.div>
            )}
          </div>
        </div>

        {/* --- RIGHT: DISPATCH HISTORY --- */}
        <div className="lg:col-span-8">
          <div className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm overflow-hidden">
            <div className="p-6 border-b border-[#0A0A0A]/10 bg-[#FAFAFA]">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] flex items-center gap-2">
                <Clock size={14} /> Recent Dispatch History
              </h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-[#0A0A0A]/10">
                    <th className="py-4 px-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Code</th>
                    <th className="py-4 px-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Assigned Email</th>
                    <th className="py-4 px-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 text-center">Points</th>
                    <th className="py-4 px-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Status / Expiry</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0A0A0A]/5">
                  {loadingHistory ? (
                    <tr><td colSpan={4} className="py-10 text-center"><Loader2 className="animate-spin mx-auto text-[#0A0A0A]/20" /></td></tr>
                  ) : issuedCoupons.length === 0 ? (
                    <tr><td colSpan={4} className="py-10 text-center text-[10px] uppercase tracking-widest text-[#0A0A0A]/40 font-bold">No coupons issued yet.</td></tr>
                  ) : (
                    issuedCoupons.map((coupon) => {
                      const isExpired = new Date(coupon.expiresAt) < new Date();
                      const statusColor = coupon.status === "REDEEMED" ? "text-[#0A3622] bg-[#0A3622]/10 border-[#0A3622]/20" : isExpired ? "text-red-600 bg-red-50 border-red-200" : "text-[#F2A900] bg-[#F2A900]/10 border-[#F2A900]/20";
                      const displayStatus = coupon.status === "REDEEMED" ? "Redeemed" : isExpired ? "Expired" : "Active";

                      return (
                        <tr key={coupon.id} className="hover:bg-[#FAFAFA] transition-colors">
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-[#0A0A0A] uppercase tracking-widest">{coupon.code}</span>
                              <button onClick={() => copyCode(coupon.code)} className="text-[#0A0A0A]/30 hover:text-[#0A0A0A]"><Copy size={12} /></button>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-xs text-[#0A0A0A]/80 font-medium">{coupon.assignedEmail}</td>
                          <td className="py-4 px-6 text-center text-xs font-bold text-[#0A3622]">+{coupon.pointsValue}</td>
                          <td className="py-4 px-6">
                            <div className="flex flex-col items-start gap-1">
                              <span className={`px-2 py-0.5 text-[8px] font-bold uppercase tracking-widest rounded-sm border ${statusColor}`}>
                                {displayStatus}
                              </span>
                              <span className="text-[9px] uppercase tracking-widest text-[#0A0A0A]/40 font-bold">
                                Exp: {new Date(coupon.expiresAt).toLocaleDateString('en-IN')}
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
    </div>
  );
}