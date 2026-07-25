"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Sparkles, Lock, Unlock, CheckCircle2 } from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { collection, getDocs, doc, updateDoc, setDoc, query, where } from "firebase/firestore";

function PrivilegesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const autoCode = searchParams.get("code");

  const [redeemCode, setRedeemCode] = useState("");
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [hasAutoRedeemed, setHasAutoRedeemed] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [pointsBalance, setPointsBalance] = useState(0);

  // --- CALCULATE POINTS FROM FIREBASE ---
  const fetchPoints = async (currentUser: any) => {
    try {
      let earned = 0;
      let spent = 0;

      const ordersRef = collection(db, "users", currentUser.uid, "orders");
      const ordersSnap = await getDocs(ordersRef);
      ordersSnap.forEach(doc => {
        const order = doc.data();
        if (order.status !== "Cancelled" && order.status !== "Return Approved" && order.status !== "Return Requested") {
          earned += Math.floor((order.totalAmount || 0) / 100);
        }
        if (order.pointsUsed) spent += order.pointsUsed;
      });

      const offlineCouponsRef = collection(db, "users", currentUser.uid, "redeemed_coupons");
      const offlineCouponsSnap = await getDocs(offlineCouponsRef);
      offlineCouponsSnap.forEach(doc => {
        earned += doc.data().pointsValue || 0;
      });

      setPointsBalance(earned - spent);
    } catch (error) {
      console.error("Error calculating points:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // --- CORE REDEMPTION LOGIC ---
  const processRedemption = async (codeToUse: string, currentUser: any) => {
    setIsRedeeming(true);
    setMessage({ text: "", type: "" });

    try {
      if (!currentUser) throw new Error("Please log in.");

      const upperCode = codeToUse.toUpperCase();
      const q = query(collection(db, "coupons"), where("code", "==", upperCode));
      const snap = await getDocs(q);

      if (snap.empty) {
        setMessage({ text: "Invalid Code. Please check the spelling.", type: "error" });
        setIsRedeeming(false); return;
      }

      const couponDoc = snap.docs[0];
      const couponData = couponDoc.data();

      if (couponData.status === "REDEEMED") {
        setMessage({ text: "This code has already been redeemed.", type: "error" });
        setIsRedeeming(false); return;
      }
      if (couponData.assignedEmail && couponData.assignedEmail !== currentUser.email?.toLowerCase()) {
        setMessage({ text: "This code is registered to a different client email.", type: "error" });
        setIsRedeeming(false); return;
      }
      if (new Date(couponData.expiresAt) < new Date()) {
        setMessage({ text: "This code has expired.", type: "error" });
        setIsRedeeming(false); return;
      }

      await updateDoc(doc(db, "coupons", couponDoc.id), { 
        status: "REDEEMED", 
        redeemedAt: new Date().toISOString() 
      });

      await setDoc(doc(db, "users", currentUser.uid, "redeemed_coupons", couponDoc.id), {
        code: upperCode,
        pointsValue: couponData.pointsValue,
        redeemedAt: new Date().toISOString()
      });

      setMessage({ text: `Success! ${couponData.pointsValue} Points added to your Atelier Wallet.`, type: "success" });
      setRedeemCode("");
      fetchPoints(currentUser); 

    } catch (error) {
      console.error("Redemption error:", error);
      setMessage({ text: "An error occurred. Please try again.", type: "error" });
    } finally {
      setIsRedeeming(false);
    }
  };

  // --- MAGIC LINK / AUTH LISTENER ---
  useEffect(() => {
    if (autoCode && !hasAutoRedeemed) setRedeemCode(autoCode);

    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        fetchPoints(user);
        
        // Auto-Trigger Redemption if coming from email link
        if (autoCode && !hasAutoRedeemed) {
          setHasAutoRedeemed(true);
          processRedemption(autoCode, user).then(() => {
            // Clean the URL silently so a refresh doesn't trigger it again
            router.replace("/account/coupons", { scroll: false });
          });
        }
      } else {
        setIsLoading(false);
      }
    });
    return () => unsubscribe();
  }, [autoCode, hasAutoRedeemed, router]);

  const handleManualRedeem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!redeemCode.trim()) return;
    processRedemption(redeemCode, auth.currentUser);
  };

  const progressPercent = Math.min((pointsBalance / 50) * 100, 100);
  const isUnlocked = pointsBalance >= 50;

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center min-h-[40vh]">
        <Loader2 className="animate-spin text-[#0A0A0A]/20" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="relative pb-20">
      <header className="mb-10 border-b border-[#0A0A0A]/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-2xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase">
            Client Privileges
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">
            Atelier Points Wallet & Redemptions
          </p>
        </div>
      </header>

      {/* --- ATELIER POINTS WALLET --- */}
      <div className="bg-[#0A3622] text-white p-8 md:p-10 shadow-xl relative overflow-hidden rounded-sm mb-12">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Sparkles size={120} />
        </div>
        
        <div className="relative z-10">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/60 mb-2">Available Balance</h2>
          <div className="flex items-end gap-3 mb-8">
            <span className="text-6xl md:text-7xl font-light tracking-tight">{pointsBalance}</span>
            <span className="text-sm font-light uppercase tracking-widest text-white/80 mb-2">Points</span>
          </div>

          <div className="mb-6 max-w-md">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
              <span className="flex items-center gap-2">
                {isUnlocked ? <Unlock size={12} className="text-[#F2A900]" /> : <Lock size={12} className="text-white/40" />}
                {isUnlocked ? "Redemption Unlocked" : "50 Points to Unlock"}
              </span>
              <span>{Math.floor(progressPercent)}%</span>
            </div>
            <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
              <div className="bg-[#F2A900] h-full transition-all duration-1000 ease-out" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>

          <p className="text-[10px] text-white/50 tracking-wider leading-relaxed max-w-lg">
            Earn 1 point for every ₹100 spent online, or redeem offline store codes below. A minimum balance of 50 points is required to activate redemption at checkout. 1 Point = ₹1.
          </p>
        </div>
      </div>

      {/* --- REDEEM OFFLINE STORE CODE --- */}
      <div className="bg-[#FAFAFA] border border-[#0A0A0A]/5 p-6 md:p-8">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-4">
          Redeem In-Store Points Code
        </h3>
        <form onSubmit={handleManualRedeem} className="flex flex-col sm:flex-row gap-4">
          <input 
            type="text" 
            value={redeemCode}
            onChange={(e) => setRedeemCode(e.target.value.toUpperCase())}
            placeholder="E.G. HD-A1B2-C3D4" 
            className="flex-1 bg-white border border-[#0A0A0A]/20 py-3 px-4 text-xs font-bold tracking-[0.2em] text-[#0A0A0A] placeholder-[#0A0A0A]/30 outline-none focus:border-[#0A3622] transition-colors uppercase rounded-sm"
          />
          <button 
            type="submit" 
            disabled={isRedeeming || !redeemCode}
            className="px-8 py-3 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A3622] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 rounded-sm"
          >
            {isRedeeming ? <Loader2 size={14} className="animate-spin" /> : "Redeem Points"}
          </button>
        </form>

        <AnimatePresence>
          {message.text && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mt-4">
              <div className={`p-3 rounded-sm flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest ${message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-[#0A3622]/10 text-[#0A3622] border border-[#0A3622]/20'}`}>
                {message.type === 'success' && <CheckCircle2 size={14} />}
                {message.text}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </motion.div>
  );
}

// Wrap in Suspense for Next.js App Router query parameter handling
export default function PrivilegesPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-[#0A0A0A]/20" /></div>}>
      <PrivilegesContent />
    </Suspense>
  );
}