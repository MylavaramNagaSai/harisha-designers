"use client";

import { useState, Suspense } from "react";
import Navbar from "@/components/Navbar";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, Check, Eye, EyeOff } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { auth } from "@/lib/firebase";
import { confirmPasswordReset } from "firebase/auth";

// Wrapped component to safely handle URL parameters in Next.js
function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const oobCode = searchParams.get('oobCode'); // Firebase's secure token attached to the URL

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);

  const handlePasswordReset = async (e: React.MouseEvent) => {
    e.preventDefault();
    setStatusError(null);

    if (!oobCode) {
      setStatusError("Invalid or expired reset link. Please request a new one.");
      return;
    }
    if (password.length < 6) {
      setStatusError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setStatusError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Direct Firebase Client Auth call to securely update the password
      await confirmPasswordReset(auth, oobCode, password);
      setStatusSuccess("Credentials successfully updated. Redirecting to login...");
      
      setTimeout(() => {
        router.push("/login");
      }, 2500);

    } catch (error: any) {
      console.error(error);
      setStatusError("The reset link is invalid or has expired. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 sm:p-12 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-[#0A0A0A]/5 rounded-sm h-fit">
      <h2 className="text-base font-bold tracking-widest text-[#0A0A0A] uppercase mb-10 border-b border-[#0A0A0A]/10 pb-4">
        New Credentials
      </h2>

      <AnimatePresence mode="wait">
        {statusError && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mb-6 p-4 bg-red-50 border-l-2 border-red-600 text-red-900 flex items-start gap-3 rounded-sm">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <span className="text-xs font-medium">{statusError}</span>
          </motion.div>
        )}
        {statusSuccess && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mb-6 p-4 bg-green-50 border-l-2 border-green-600 text-green-900 flex items-start gap-3 rounded-sm">
            <Check size={16} className="mt-0.5 flex-shrink-0" />
            <span className="text-xs font-medium">{statusSuccess}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-8">
        <div className="relative flex items-center border-b border-[#0A0A0A]/20 focus-within:border-[#0A0A0A] transition-colors">
          <input 
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="NEW PASSWORD" 
            className="w-full bg-transparent py-3 pr-10 text-xs font-bold tracking-[0.15em] text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none" 
          />
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-0 text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors">
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <div className="relative flex items-center border-b border-[#0A0A0A]/20 focus-within:border-[#0A0A0A] transition-colors">
          <input 
            type={showPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="CONFIRM NEW PASSWORD" 
            className="w-full bg-transparent py-3 pr-10 text-xs font-bold tracking-[0.15em] text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none" 
          />
        </div>

        <button 
          onClick={handlePasswordReset}
          disabled={isSubmitting || password.length < 6} 
          className={`w-full py-5 text-xs font-bold uppercase tracking-[0.25em] rounded-sm transition-colors duration-500 ${!isSubmitting && password.length >= 6 ? "bg-[#0A0A0A] text-[#FAF8F5] hover:bg-[#1A1A1A] shadow-xl" : "bg-[#0A0A0A]/10 text-[#0A0A0A]/40 cursor-not-allowed"}`}
        >
          {isSubmitting ? "Securing Profile..." : "Confirm Credentials"}
        </button>
      </div>
    </div>
  );
}

// Main Page Container
export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      <div className="pt-32 md:pt-40 pb-20 px-4 sm:px-6 lg:px-12 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 xl:gap-32">
        <div className="flex flex-col justify-center text-center lg:text-left">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">Account Recovery</span>
          <h1 className="text-4xl md:text-6xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1]">
            Secure <br /> New Access.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-md mx-auto lg:mx-0">
            Please enter your new security credentials below. Ensure your password is at least 6 characters in length to meet security requirements.
          </p>
        </div>
        
        <Suspense fallback={<div className="animate-pulse bg-white p-12 h-96 shadow-xl rounded-sm"></div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </main>
  );
}