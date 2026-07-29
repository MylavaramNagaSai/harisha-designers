"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Sparkles, Lock, Unlock, CheckCircle2, Clock } from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { collection, getDocs, doc, updateDoc, setDoc, query, where } from "firebase/firestore";

interface RedeemedCoupon {
  id: string;
  code: string;
  pointsValue: number;
  redeemedAt: string;
  expiresAt: string;
  isExpired: boolean;
}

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
  
  // NEW: State to hold the redemption ledger
  const [redemptionHistory, setRedemptionHistory] = useState<RedeemedCoupon[]>([]);

  // --- CALCULATE POINTS & HISTORY FROM FIREBASE ---
  const fetchPoints = async (currentUser: any) => {
    try {
      let earned = 0;
      let spent = 0;
      const now = new Date();
      const historyTemp: RedeemedCoupon[] = [];

      // 1. Calculate points earned/spent from Online Orders
      const ordersRef = collection(db, "users", currentUser.uid, "orders");
      const ordersSnap = await getDocs(ordersRef);
      ordersSnap.forEach(doc => {
        const order = doc.data();
        if (order.status !== "Cancelled" && order.status !== "Return Approved" && order.status !== "Return Requested") {
          earned += Math.floor((order.totalAmount || 0) / 100);
        }
        if (order.pointsUsed) spent += order.pointsUsed;
      });

      // 2. Calculate points from In-Store Coupons & Build History
      const offlineCouponsRef = collection(db, "users", currentUser.uid, "redeemed_coupons");
      const offlineCouponsSnap = await getDocs(offlineCouponsRef);
      
      offlineCouponsSnap.forEach(doc => {
        const data = doc.data();
        
        let expiryDate;
        if (data.expiresAt) {
          expiryDate = new Date(data.expiresAt);
        } else if (data.redeemedAt) {
          expiryDate = new Date(data.redeemedAt);
          expiryDate.setFullYear(expiryDate.getFullYear() + 1);
        }

        const isExpired = expiryDate ? now > expiryDate : false;

        // Only add the points to balance if the current date is before the expiration date
        if (expiryDate && !isExpired) {
          earned += data.pointsValue || 0;
        }

        // Push to history array for the UI ledger
        historyTemp.push({
          id: doc.id,
          code: data.code,
          pointsValue: data.pointsValue || 0,
          redeemedAt: data.redeemedAt,
          expiresAt: expiryDate ? expiryDate.toISOString() : "",
          isExpired: isExpired
        });
      });

      // Sort history so the newest redemptions appear at the top
      historyTemp.sort((a, b) => new Date(b.redeemedAt).getTime() - new Date(a.redeemedAt).getTime());
      
      setRedemptionHistory(historyTemp);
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

      // Check global coupon status/expiry
      if (couponData.status === "REDEEMED") {
        setMessage({ text: "This code has already been redeemed.", type: "error" });
        setIsRedeeming(false); return;
      }
      
      if (new Date(couponData.expiresAt) < new Date()) {
        setMessage({ text: "This code has expired.", type: "error" });
        setIsRedeeming(false); return;
      }

      // Calculate the 1-year expiration date for the user's wallet
      const redeemedDate = new Date();
      const userExpiryDate = new Date(redeemedDate);
      userExpiryDate.setFullYear(userExpiryDate.getFullYear() + 1);

      // Update the global coupon document
      await updateDoc(doc(db, "coupons", couponDoc.id), { 
        status: "REDEEMED", 
        redeemedAt: redeemedDate.toISOString(),
        redeemedBy: currentUser.email 
      });

      // Save to the user's profile with the new expiresAt timestamp
      await setDoc(doc(db, "users", currentUser.uid, "redeemed_coupons", couponDoc.id), {
        code: upperCode,
        pointsValue: couponData.pointsValue,
        redeemedAt: redeemedDate.toISOString(),
        expiresAt: userExpiryDate.toISOString() 
      });

      setMessage({ text: `Success! ${couponData.pointsValue} Points added. Valid for 1 Year.`, type: "success" });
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

  // Formatting helper for beautiful date output (e.g. 27 Jul 2026)
  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="h-[50vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-[#0A0A0A]/30 w-8 h-8 md:w-10 md:h-10" />
        <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Loading Wallet...</span>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      
      {/* FLUID HEADER */}
      <header className="mb-6 md:mb-10 border-b border-[#0A0A0A]/10 pb-5 md:pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6">
        <div>
          <h1 className="text-xl md:text-3xl lg:text-4xl font-light tracking-[0.15em] md:tracking-[0.2em] text-[#0A0A0A] uppercase">
            Client Privileges
          </h1>
          <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2 md:mt-3">
            Atelier Points Wallet & Redemptions
          </p>
        </div>
      </header>

      {/* --- ATELIER POINTS WALLET --- */}
      <div className="bg-[#0A3622] text-white p-6 md:p-10 shadow-xl relative overflow-hidden rounded-sm mb-8 md:mb-12">
        <div className="absolute -top-6 -right-6 md:top-0 md:right-0 p-8 opacity-10 pointer-events-none">
          <Sparkles className="w-32 h-32 md:w-[120px] md:h-[120px]" />
        </div>
        
        <div className="relative z-10">
          <h2 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-white/60 mb-2">Available Balance</h2>
          <div className="flex items-end gap-2 md:gap-3 mb-6 md:mb-8">
            <span className="text-5xl md:text-7xl font-light tracking-tight">{pointsBalance}</span>
            <span className="text-xs md:text-sm font-light uppercase tracking-widest text-white/80 mb-1.5 md:mb-2">Points</span>
          </div>

          <div className="mb-5 md:mb-6 max-w-md">
            <div className="flex justify-between text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] mb-2 md:mb-3">
              <span className="flex items-center gap-1.5 md:gap-2">
                {isUnlocked ? <Unlock size={12} className="text-[#F2A900] md:w-3.5 md:h-3.5" /> : <Lock size={12} className="text-white/40 md:w-3.5 md:h-3.5" />}
                {isUnlocked ? "Redemption Unlocked" : "50 Points to Unlock"}
              </span>
              <span>{Math.floor(progressPercent)}%</span>
            </div>
            <div className="w-full bg-white/10 h-1 md:h-1.5 rounded-full overflow-hidden">
              <div className="bg-[#F2A900] h-full transition-all duration-1000 ease-out" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>

          <p className="text-[9px] md:text-[10px] text-white/50 tracking-wider leading-relaxed max-w-lg">
            Earn 1 point for every ₹100 spent online, or redeem offline store codes below. A minimum balance of 50 points is required to activate redemption at checkout. 1 Point = ₹1. <span className="text-white font-medium">Points redeemed from in-store codes are valid for exactly 1 year.</span>
          </p>
        </div>
      </div>

      {/* --- REDEEM OFFLINE STORE CODE --- */}
      <div className="bg-[#FAFAFA] border border-[#0A0A0A]/5 p-5 md:p-8 rounded-sm">
        <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-3 md:mb-4">
          Redeem In-Store Points Code
        </h3>
        <form onSubmit={handleManualRedeem} className="flex flex-col sm:flex-row gap-3 md:gap-4">
          <input 
            type="text" 
            value={redeemCode}
            onChange={(e) => setRedeemCode(e.target.value.toUpperCase())}
            placeholder="E.G. HD-A1B2-C3D4" 
            className="flex-1 bg-white border border-[#0A0A0A]/20 py-3.5 md:py-3 px-4 text-xs font-bold tracking-[0.2em] text-[#0A0A0A] placeholder-[#0A0A0A]/30 outline-none focus:border-[#0A3622] transition-colors uppercase rounded-sm"
          />
          <button 
            type="submit" 
            disabled={isRedeeming || !redeemCode}
            className="w-full sm:w-auto px-8 py-3.5 md:py-3 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A3622] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 rounded-sm shadow-md"
          >
            {isRedeeming ? <Loader2 size={14} className="animate-spin md:w-4 md:h-4" /> : "Redeem Points"}
          </button>
        </form>

        <AnimatePresence>
          {message.text && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mt-4">
              <div className={`p-3 md:p-4 rounded-sm flex items-center gap-2 text-[8px] md:text-[9px] font-bold uppercase tracking-widest ${message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-[#0A3622]/10 text-[#0A3622] border border-[#0A3622]/20'}`}>
                {message.type === 'success' && <CheckCircle2 size={14} className="md:w-4 md:h-4 shrink-0" />}
                {message.text}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* --- REDEMPTION HISTORY LEDGER --- */}
      {redemptionHistory.length > 0 && (
        <div className="mt-8 md:mt-10 bg-white border border-[#0A0A0A]/5 p-5 md:p-8 rounded-sm shadow-sm">
          <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-4 md:mb-6 flex items-center gap-2">
            <Clock size={14} className="text-[#0A3622] md:w-4 md:h-4" /> Code Redemption History
          </h3>
          
          <div className="flex flex-col gap-3 md:gap-4">
            {redemptionHistory.map((item) => (
              <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 md:p-5 lg:px-6 border border-[#0A0A0A]/10 bg-[#FAFAFA] rounded-sm gap-3 md:gap-4 transition-colors hover:bg-white">
                
                {/* Left: Code & Redeemed Date */}
                <div className="flex flex-col min-w-0">
                  <p className="text-[11px] md:text-xs font-bold text-[#0A0A0A] uppercase tracking-widest mb-1 truncate">{item.code}</p>
                  <p className="text-[8px] md:text-[9px] uppercase tracking-widest text-[#0A0A0A]/50 font-medium">
                    Redeemed on: {formatDate(item.redeemedAt)}
                  </p>
                </div>
                
                {/* Right: Points & Expiry Status */}
                <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 sm:gap-1.5 shrink-0 pt-3 sm:pt-0 border-t border-[#0A0A0A]/5 sm:border-none">
                  <span className={`text-xs md:text-sm font-bold tracking-wider ${item.isExpired ? 'text-[#0A0A0A]/30 line-through decoration-1' : 'text-[#0A3622]'}`}>
                    +{item.pointsValue} Points
                  </span>
                  <span className={`text-[7px] md:text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 md:py-1 rounded-sm border whitespace-nowrap ${item.isExpired ? 'bg-red-50 text-red-600 border-red-200' : 'bg-[#0A3622]/10 text-[#0A3622] border-[#0A3622]/20'}`}>
                    {item.isExpired ? 'Expired' : `Valid Till: ${formatDate(item.expiresAt)}`}
                  </span>
                </div>

              </div>
            ))}
          </div>
        </div>
      )}

    </motion.div>
  );
}

// Wrap in Suspense for Next.js App Router query parameter handling
export default function PrivilegesPage() {
  return (
    <Suspense fallback={<div className="h-[50vh] flex flex-col items-center justify-center gap-4"><Loader2 className="animate-spin text-[#0A0A0A]/30 w-8 h-8 md:w-10 md:h-10" /><span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Loading Database...</span></div>}>
      <PrivilegesContent />
    </Suspense>
  );
}