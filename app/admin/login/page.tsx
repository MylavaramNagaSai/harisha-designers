"use client";

import { useState } from "react";
// Added Variants type for Vercel strict checking
import { motion, AnimatePresence, Variants } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase"; // Ensure this matches your Firebase config path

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
      console.error(err);
      setError("Invalid access protocol.");
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    try {
      await sendPasswordResetEmail(auth, ADMIN_EMAIL);
      setResetSent(true);
      setTimeout(() => setResetSent(false), 5000); 
    } catch (err) {
      console.error("Error sending reset email", err);
    }
  };

  // Staggered entrance animations strictly typed for Vercel
  const container: Variants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } }
  };

  const item: Variants = {
    hidden: { opacity: 0, y: 10 },
    show: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        duration: 0.6, 
        // Explicitly casting the array as a 4-number tuple
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number] 
      } 
    }
  };

  return (
    <main className="min-h-screen w-full bg-[#FAFAFA] text-[#0A0A0A] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden selection:bg-[#0A0A0A] selection:text-[#FAFAFA]">
      
      {/* Responsive Ambient Glow - Prevents mobile overflow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150vw] h-[150vw] max-w-[600px] max-h-[600px] bg-[#0A0A0A]/[0.015] blur-[80px] md:blur-[100px] rounded-full pointer-events-none" />

      <motion.div variants={container} initial="hidden" animate="show" className="w-full max-w-[380px] md:max-w-[400px] z-10 relative">
        
        {/* Brand Typography Header */}
        <motion.div variants={item} className="flex flex-col items-center mb-12 md:mb-16">
          <h1 className="text-lg md:text-xl font-light tracking-[0.25em] text-[#0A0A0A] mb-4 text-center uppercase whitespace-nowrap">
            Harisha Designers
          </h1>
          <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.4em] text-[#0A0A0A]/40 text-center">
            Administrative Access
          </p>
        </motion.div>

        {/* Minimalist Form */}
        <form onSubmit={handleLogin} className="flex flex-col gap-10 md:gap-12 w-full px-2 sm:px-0">
          
          <motion.div variants={item} className="relative group/input">
            <input 
              type={showPassword ? "text" : "password"} 
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(""); 
              }}
              placeholder="ACCESS PROTOCOL (PASSWORD)" 
              required
              disabled={isLoading}
              // FIX APPLIED: 'uppercase' class removed so passwords type correctly
              className={`w-full bg-transparent text-[10px] md:text-[11px] font-bold tracking-[0.2em] placeholder-[#0A0A0A]/30 outline-none pb-3 md:pb-4 text-center transition-colors duration-500 relative z-10 ${error ? 'text-red-500' : 'text-[#0A0A0A]'}`}
            />
            
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-0 top-0 pb-3 md:pb-4 text-[#0A0A0A]/30 hover:text-[#0A0A0A]/80 transition-colors z-20 flex items-center h-full"
            >
              {showPassword ? <EyeOff size={14} strokeWidth={1.5} /> : <Eye size={14} strokeWidth={1.5} />}
            </button>

            {/* Error Message Space */}
            <div className="absolute -bottom-6 left-0 w-full text-center">
              <AnimatePresence>
                {error && (
                  <motion.span initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-red-500">
                    {error}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            {/* Baseline */}
            <div className={`absolute bottom-0 left-0 w-full h-[1px] transition-colors duration-300 ${error ? 'bg-red-500/30' : 'bg-[#0A0A0A]/10'}`}></div>
            {/* Animated center-out focus line */}
            <div className={`absolute bottom-0 left-1/2 w-0 h-[1px] transition-all duration-500 ease-out group-focus-within/input:w-full group-focus-within/input:left-0 z-20 ${error ? 'bg-red-500' : 'bg-[#0A0A0A]'}`}></div>
          </motion.div>

          <motion.div variants={item} className="flex flex-col gap-5 md:gap-6 mt-2 md:mt-4">
            {/* Login Button */}
            <button 
              type="submit" 
              disabled={isLoading}
              className="group/btn flex items-center justify-center w-full bg-[#0A0A0A] text-[#FAFAFA] py-4 md:py-4 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#0A0A0A]/90 transition-all duration-500 active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none"
            >
              <span className="transition-all duration-500 group-hover/btn:tracking-[0.4em]">
                {isLoading ? "Authenticating" : "Login"}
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
              className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors text-center w-full mt-1"
            >
              {resetSent ? "Reset Protocol Sent to Master Email" : "Reset Password"}
            </button>
          </motion.div>
        </form>
      </motion.div>
      
    </main>
  );
}