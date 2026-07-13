"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Ticket, Copy, CheckCircle2, Loader2, ArrowRight } from "lucide-react";

export default function CouponsPage() {
  const [redeemCode, setRedeemCode] = useState("");
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Hardcoded VIP Welcome Coupons (Later, these can be fetched from Firebase)
  const [coupons, setCoupons] = useState([
    {
      id: "c1",
      code: "VIPWELCOME20",
      discount: "20% OFF",
      description: "Exclusive welcome privilege on your first bespoke couture or studio order.",
      expiry: "Valid until Dec 31, 2026",
      isPremium: true,
    },
    {
      id: "c2",
      code: "GLOBALSHIP",
      discount: "FREE SHIPPING",
      description: "Complimentary worldwide shipping on all premium accessories.",
      expiry: "No expiration",
      isPremium: false,
    }
  ]);

  const handleRedeem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!redeemCode.trim()) return;
    
    setIsRedeeming(true);
    // Simulate a database check for the coupon
    setTimeout(() => {
      setIsRedeeming(false);
      alert(`The code "${redeemCode.toUpperCase()}" is either invalid or expired.`);
      setRedeemCode("");
    }, 1500);
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      
      {/* Header */}
      <header className="mb-10 border-b border-[#0A0A0A]/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-2xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase">
            Client Privileges
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">
            Active Coupons & Gift Cards
          </p>
        </div>
      </header>

      {/* Redeem Code Section */}
      <div className="bg-[#FAFAFA] border border-[#0A0A0A]/5 p-6 md:p-8 mb-12">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-4">
          Redeem a Code
        </h3>
        <form onSubmit={handleRedeem} className="flex flex-col sm:flex-row gap-4">
          <input 
            type="text" 
            value={redeemCode}
            onChange={(e) => setRedeemCode(e.target.value.toUpperCase())}
            placeholder="ENTER PROMO OR GIFT CARD" 
            className="flex-1 bg-white border border-[#0A0A0A]/20 py-3 px-4 text-xs font-bold tracking-[0.2em] text-[#0A0A0A] placeholder-[#0A0A0A]/30 outline-none focus:border-[#0A0A0A] transition-colors uppercase"
          />
          <button 
            type="submit" 
            disabled={isRedeeming || !redeemCode}
            className="px-8 py-3 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isRedeeming ? <Loader2 size={14} className="animate-spin" /> : "Apply Code"}
          </button>
        </form>
      </div>

      {/* Available Coupons Grid */}
      <div className="flex flex-col gap-6">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">
          Available Offers ({coupons.length})
        </h3>

        {coupons.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center border border-[#0A0A0A]/5 bg-[#FAFAFA] text-center">
            <Ticket size={24} className="text-[#0A0A0A]/20 mb-4" strokeWidth={1.5} />
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">No active coupons</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {coupons.map((coupon) => (
              <div 
                key={coupon.id} 
                className={`relative flex flex-col p-6 md:p-8 border transition-all duration-300 ${coupon.isPremium ? "bg-[#0A0A0A] border-[#0A0A0A] text-white shadow-xl" : "bg-white border-[#0A0A0A]/10 hover:border-[#0A0A0A]/30"}`}
              >
                
                {/* Decorative cutouts to look like a ticket */}
                <div className={`absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-r ${coupon.isPremium ? "bg-white border-white" : "bg-[#FAFAFA] border-[#0A0A0A]/10"}`}></div>
                <div className={`absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-l ${coupon.isPremium ? "bg-white border-white" : "bg-[#FAFAFA] border-[#0A0A0A]/10"}`}></div>

                <div className="flex items-start justify-between gap-4 mb-6">
                  <span className={`text-2xl font-light tracking-widest uppercase ${coupon.isPremium ? "text-[#FAFAFA]" : "text-[#0A0A0A]"}`}>
                    {coupon.discount}
                  </span>
                  <button 
                    onClick={() => copyToClipboard(coupon.code)}
                    className={`flex-shrink-0 p-2 rounded-full transition-colors ${coupon.isPremium ? "bg-white/10 hover:bg-white/20 text-white" : "bg-[#0A0A0A]/5 hover:bg-[#0A0A0A]/10 text-[#0A0A0A]"}`}
                    title="Copy Code"
                  >
                    {copiedCode === coupon.code ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                  </button>
                </div>

                <p className={`text-xs leading-relaxed tracking-wide mb-8 ${coupon.isPremium ? "text-white/70" : "text-[#0A0A0A]/60"}`}>
                  {coupon.description}
                </p>

                <div className={`mt-auto flex items-center justify-between pt-6 border-t ${coupon.isPremium ? "border-white/20" : "border-[#0A0A0A]/10"}`}>
                  <span className={`text-[10px] font-bold tracking-[0.2em] uppercase ${coupon.isPremium ? "text-white/50" : "text-[#0A0A0A]/40"}`}>
                    {coupon.expiry}
                  </span>
                  <div className={`flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] uppercase ${coupon.isPremium ? "text-white" : "text-[#0A0A0A]"}`}>
                    {coupon.code}
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </motion.div>
  );
}