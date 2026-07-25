"use client";

import { useState } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Loader2, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function AdminLogin() {
  const router = useRouter();
  
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [resetSent, setResetSent] = useState(false);

  // The hidden master email tied to your Firebase account
  const ADMIN_EMAIL = "mylavaramnagasaei@gmail.com";

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      await signInWithEmailAndPassword(auth, ADMIN_EMAIL, password);
      router.push("/admin/dashboard");
    } catch (err: any) {
      // REMOVED console.error(err) so Next.js doesn't trigger the full-screen dev overlay!
      
      // Specifically catch the invalid credential error for better UI feedback
      if (err.code === 'auth/invalid-credential') {
        setError("Invalid password. Access denied.");
      } else {
        setError("Invalid access protocol.");
      }
      
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    try {
      await sendPasswordResetEmail(auth, ADMIN_EMAIL);
      setResetSent(true);
      setTimeout(() => setResetSent(false), 5000); 
    } catch (err) {
      // Safe logging that won't crash the UI
      console.log("Reset email dispatch failed. Ensure account exists.");
    }
  };

  // Staggered entrance animations strictly typed for Vercel
  const container: Variants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } }
  };

  const item: Variants = {
    hidden: { opacity: 0, y: 15 },
    show: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        duration: 0.6, 
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number] 
      } 
    }
  };

  return (
    <main className="min-h-screen w-full bg-[#FAFAFA] text-[#0A0A0A] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden selection:bg-[#0A0A0A] selection:text-[#FAFAFA]">
      
      {/* Responsive Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150vw] h-[150vw] max-w-[600px] max-h-[600px] bg-[#0A0A0A]/[0.02] blur-[80px] md:blur-[100px] rounded-full pointer-events-none" />

      <motion.div 
        variants={container} 
        initial="hidden" 
        animate="show" 
        className="w-full max-w-[440px] z-10 relative"
      >
        {/* The "Square" Polished Card Container */}
        <div className="bg-white p-10 md:p-12 shadow-[0_30px_60px_rgba(0,0,0,0.04)] border border-[#0A0A0A]/5 rounded-sm flex flex-col items-center relative overflow-hidden">
          
          {/* Subtle top accent line */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-[#0A0A0A]"></div>

          {/* Brand Typography Header */}
          <motion.div variants={item} className="flex flex-col items-center mb-10 w-full border-b border-[#0A0A0A]/5 pb-8">
            <h1 className="text-xl md:text-2xl font-light tracking-[0.25em] text-[#0A0A0A] mb-3 text-center uppercase whitespace-nowrap">
              Harisha
            </h1>
            <p className="text-[9px] font-bold uppercase tracking-[0.4em] text-[#0A0A0A]/40 text-center flex items-center gap-2">
              <ShieldAlert size={10} className="text-[#0A0A0A]/40" />
              Admin Gateway
            </p>
          </motion.div>

          {/* Minimalist Form */}
          <form onSubmit={handleLogin} className="flex flex-col gap-6 w-full">
            
            <motion.div variants={item} className="relative group/input flex flex-col gap-2">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 ml-1">
                Access Protocol
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(""); 
                  }}
                  placeholder="ENTER MASTER PASSWORD" 
                  required
                  disabled={isLoading}
                  className={`w-full bg-[#FAFAFA] border py-4 px-5 text-[10px] md:text-[11px] font-bold tracking-[0.2em] placeholder-[#0A0A0A]/20 outline-none transition-all duration-300 rounded-sm ${error ? 'border-red-500/50 focus:border-red-500 text-red-600' : 'border-[#0A0A0A]/10 focus:border-[#0A0A0A] text-[#0A0A0A]'}`}
                />
                
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-0 pr-4 text-[#0A0A0A]/30 hover:text-[#0A0A0A] transition-colors z-20 flex items-center h-full"
                >
                  {showPassword ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                </button>
              </div>

              {/* Error Message Space (Reserved height to prevent layout shift) */}
              <div className="h-5 flex items-center ml-1">
                <AnimatePresence>
                  {error && (
                    <motion.span 
                      initial={{ opacity: 0, x: -5 }} 
                      animate={{ opacity: 1, x: 0 }} 
                      exit={{ opacity: 0 }} 
                      className="text-[9px] font-bold uppercase tracking-[0.2em] text-red-500 flex items-center gap-1.5"
                    >
                      <span className="w-1 h-1 rounded-full bg-red-500"></span>
                      {error}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            <motion.div variants={item} className="flex flex-col gap-4 mt-2">
              {/* Login Button */}
              <button 
                type="submit" 
                disabled={isLoading}
                className="group/btn flex items-center justify-center w-full bg-[#0A0A0A] text-[#FAFAFA] py-4 md:py-4.5 text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#1A1A1A] transition-all duration-500 active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none rounded-sm shadow-md"
              >
                <span className="transition-all duration-500 group-hover/btn:tracking-[0.4em]">
                  {isLoading ? "Authenticating" : "Authorize"}
                </span> 
                {isLoading ? (
                  <Loader2 size={14} className="ml-4 animate-spin" />
                ) : (
                  <ArrowRight size={14} className="ml-4 transition-transform duration-500 group-hover/btn:translate-x-2" />
                )}
              </button>
              
              {/* Reset Password Button */}
              <button 
                type="button"
                onClick={handleResetPassword}
                disabled={isLoading || resetSent}
                className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors text-center w-full mt-2"
              >
                {resetSent ? "Reset Protocol Sent to Master Email" : "Reset Password"}
              </button>
            </motion.div>
          </form>

        </div>
      </motion.div>
      
    </main>
  );
}