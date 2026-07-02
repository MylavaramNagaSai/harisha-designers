"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";

// --- FIREBASE IMPORTS ---
import { auth } from "@/lib/firebase";
import { sendPasswordResetEmail } from "firebase/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Status Messages
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!email) {
      return setErrorMsg("Please enter your registered email address.");
    }

    setIsSubmitting(true);

    try {
      // 1. Send the reset email via Firebase
      await sendPasswordResetEmail(auth, email);
      
      // 2. Show success state
      setSuccessMsg("A secure reset link has been dispatched to your inbox.");
      setEmail(""); // Clear the input
      
    } catch (error: any) {
      console.error("Password Reset Error:", error);
      
      // 3. Handle specific Firebase errors smoothly
      if (error.code === 'auth/user-not-found') {
        setErrorMsg("No account is registered with this email address.");
      } else if (error.code === 'auth/invalid-email') {
        setErrorMsg("Please enter a valid email format.");
      } else {
        setErrorMsg("Failed to send reset email. Please try again later.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />
      
      <div className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-32 h-[calc(100vh-80px)] items-center">
        
        {/* Left Column: Branding */}
        <div className="flex flex-col justify-center">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6">
            Account Recovery
          </span>
          <h1 className="text-5xl lg:text-6xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1]">
            Reset Your <br /> Credentials.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-md">
            Enter the email address associated with your Harisha Designers account. We will send you a secure link to establish a new password.
          </p>
        </div>

        {/* Right Column: Reset Form */}
        <div className="bg-white p-8 md:p-12 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-[#0A0A0A]/5 rounded-sm">
          <h2 className="text-lg font-bold tracking-widest text-[#0A0A0A] uppercase mb-10 border-b border-[#0A0A0A]/10 pb-4">
            Security Details
          </h2>

          <form onSubmit={handleResetPassword} className="flex flex-col gap-8">
            
            {/* Success Message Banner */}
            {successMsg && (
              <div className="p-4 bg-green-50 border border-green-100 text-green-700 text-[10px] font-bold uppercase tracking-[0.1em] rounded-sm text-center leading-relaxed">
                {successMsg}
              </div>
            )}

            {/* Error Message Banner */}
            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-[10px] font-bold uppercase tracking-[0.1em] rounded-sm text-center">
                {errorMsg}
              </div>
            )}

            {/* Email Input */}
            <input 
              type="email" 
              name="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="REGISTERED EMAIL ADDRESS" 
              className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-[0.15em] text-[#0A0A0A] placeholder-[#0A0A0A]/40 focus:border-[#0A0A0A] outline-none transition-colors" 
            />

            {/* Submit Button */}
            <motion.button 
              type="submit"
              whileHover={{ scale: 1.01 }} 
              whileTap={{ scale: 0.98 }} 
              disabled={isSubmitting || successMsg.length > 0} 
              className={`w-full mt-4 py-5 text-xs font-bold uppercase tracking-[0.25em] rounded-sm transition-colors duration-500 ${isSubmitting || successMsg ? "bg-[#0A0A0A]/80 text-[#FAFAFA] cursor-not-allowed" : "bg-[#0A0A0A] text-[#FAFAFA] hover:bg-[#1A1A1A] cursor-pointer shadow-xl"}`}
            >
              {isSubmitting ? "Dispatching Email..." : successMsg ? "Email Sent" : "Send Reset Link"}
            </motion.button>

            {/* Back to Login Redirect */}
            <div className="flex justify-center mt-4">
              <a href="/login" className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 hover:text-[#0A0A0A] transition-colors flex items-center gap-2">
                &larr; Return to Login
              </a>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}