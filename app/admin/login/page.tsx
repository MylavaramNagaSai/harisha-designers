"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { ArrowRight, Loader2, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();
  
  const [otp, setOtp] = useState("");
  const [isDispatching, setIsDispatching] = useState(true); // True on mount
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  
  // Prevent strict-mode double-firing
  const hasRequested = useRef(false); 
  // Prevent double-submission race conditions (The Fix)
  const isVerifyingRef = useRef(false);

  // --- AUTO-SEND OTP ON PAGE LOAD ---
  useEffect(() => {
    if (hasRequested.current) return;
    hasRequested.current = true;

    const autoSendOTP = async () => {
      try {
        const res = await fetch('/api/admin/send-otp', { method: 'POST' });
        const data = await res.json();

        if (!res.ok) throw new Error(data.error || "Failed to dispatch protocol.");

        setMessage("Secure code dispatched.");
      } catch (err: any) {
        setError(err.message || "Failed to dispatch protocol.");
      } finally {
        setIsDispatching(false);
      }
    };

    autoSendOTP();
  }, []);

  // --- VERIFY OTP & LOGIN ---
  const handleVerifyOTP = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (otp.length !== 6) return setError("Protocol requires exactly 6 digits.");
    
    // THE FIX: If already verifying, ignore extra clicks/enters!
    if (isVerifyingRef.current) return;
    
    isVerifyingRef.current = true; // Lock the function
    setIsVerifying(true);
    setError("");

    try {
      const res = await fetch('/api/admin/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otp }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      // Backend gave us a Custom Token. Log into Firebase.
      const firebaseModule = await import("@/lib/firebase") as any;
      const auth = firebaseModule.auth;
      const { signInWithCustomToken } = await import("firebase/auth");

      await signInWithCustomToken(auth, data.token);
      
      router.push("/admin/dashboard");
      
    } catch (err: any) {
      setError(err.message || "Verification failed. Access Denied.");
      setOtp(""); // Clear input on failure
      isVerifyingRef.current = false; // Unlock only if it fails
    } finally {
      setIsVerifying(false);
    }
  };

  // --- AUTO-SUBMIT WHEN 6 DIGITS ENTERED ---
  useEffect(() => {
    // Only auto-submit if we aren't already verifying
    if (otp.length === 6 && !isVerifying && !isDispatching && !isVerifyingRef.current) {
      handleVerifyOTP();
    }
  }, [otp, isVerifying, isDispatching]);

  // Animations
  const container: Variants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } }
  };

  const item: Variants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <main className="min-h-screen w-full bg-[#FAFAFA] text-[#0A0A0A] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden selection:bg-[#0A0A0A] selection:text-[#FAFAFA]">
      
      {/* Responsive Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150vw] h-[150vw] max-w-[600px] max-h-[600px] bg-[#0A0A0A]/[0.02] blur-[80px] md:blur-[100px] rounded-full pointer-events-none" />

      <motion.div variants={container} initial="hidden" animate="show" className="w-full max-w-[440px] z-10 relative">
        <div className="bg-white p-10 md:p-12 shadow-[0_30px_60px_rgba(0,0,0,0.04)] border border-[#0A0A0A]/5 rounded-sm flex flex-col items-center relative overflow-hidden">
          
          <div className="absolute top-0 left-0 w-full h-[2px] bg-[#0A0A0A]"></div>

          <motion.div variants={item} className="flex flex-col items-center mb-10 w-full border-b border-[#0A0A0A]/5 pb-8">
            <h1 className="text-xl md:text-2xl font-light tracking-[0.25em] text-[#0A0A0A] mb-3 text-center uppercase whitespace-nowrap">
              Harisha
            </h1>
            <p className="text-[9px] font-bold uppercase tracking-[0.4em] text-[#0A0A0A]/40 text-center flex items-center gap-2">
              <ShieldAlert size={10} className="text-[#0A0A0A]/40" />
              Admin Gateway
            </p>
          </motion.div>

          <AnimatePresence mode="wait">
            {isDispatching ? (
              <motion.div 
                key="dispatching"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center gap-4 py-8 w-full"
              >
                <Loader2 size={24} className="animate-spin text-[#0A0A0A]/40" />
                <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 text-center">
                  Dispatching Access Protocol...
                </p>
              </motion.div>
            ) : (
              <motion.form 
                key="verify"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                onSubmit={handleVerifyOTP} 
                className="flex flex-col gap-6 w-full"
              >
                <div className="flex flex-col gap-2 relative">
                  <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 text-center">
                    Enter 6-Digit Protocol
                  </label>
                  <input 
                    autoFocus
                    type="text" 
                    maxLength={6}
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value.replace(/[^0-9]/g, '')); // Only allow numbers
                      if (error) setError(""); 
                    }}
                    placeholder="••••••" 
                    required
                    disabled={isVerifying}
                    className={`w-full bg-[#FAFAFA] border py-4 text-center text-2xl tracking-[0.75em] placeholder-[#0A0A0A]/10 outline-none transition-all duration-300 rounded-sm ${error ? 'border-red-500/50 focus:border-red-500 text-red-600' : 'border-[#0A0A0A]/10 focus:border-[#0A0A0A] text-[#0A3622]'}`}
                  />
                </div>

                <div className="h-5 flex items-center justify-center text-center">
                  {error ? (
                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-red-500">{error}</span>
                  ) : (
                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]">{message}</span>
                  )}
                </div>

                <button 
                  type="submit" disabled={isVerifying || otp.length !== 6}
                  className="group flex items-center justify-center w-full bg-[#0A0A0A] text-[#FAFAFA] py-4.5 text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#1A1A1A] transition-all duration-500 rounded-sm shadow-md disabled:opacity-50"
                >
                  <span className="transition-all duration-500 group-hover:tracking-[0.4em]">
                    {isVerifying ? "Verifying..." : "Authorize"}
                  </span> 
                  {isVerifying ? <Loader2 size={14} className="ml-4 animate-spin" /> : <ArrowRight size={14} className="ml-4 transition-transform group-hover:translate-x-2" />}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

        </div>
      </motion.div>
    </main>
  );
}