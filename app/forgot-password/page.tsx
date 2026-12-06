"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, Check } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Dynamic App Notification States
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusError(null);
    setStatusSuccess(null);

    if (!email || !email.includes('@')) {
      setStatusError("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);

    try {
      const standardizedEmail = email.toLowerCase().trim();
      
      // Route request to your custom premium email backend
      const res = await fetch('/api/send-reset-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: standardizedEmail })
      });
      
      const data = await res.json();

      if (data.success) {
        setStatusSuccess("A secure recovery link has been dispatched to your inbox.");
        setEmail(""); // Clear the input field for security
      } else {
        setStatusError(data.message || "Failed to send recovery email. Please try again.");
      }
    } catch (error) {
      console.error("Reset Request Error:", error);
      setStatusError("Network error. Could not connect to authorization servers.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      
      <div className="pt-32 md:pt-40 pb-20 px-4 sm:px-6 lg:px-12 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 xl:gap-32 h-[calc(100vh-80px)] items-center">
        
        {/* Left Column: Editorial Branding */}
        <div className="flex flex-col justify-center text-center lg:text-left mt-4 lg:mt-0">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4 md:mb-6 block">
            Account Recovery
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight text-[#0A0A0A] mb-6 md:mb-8 leading-[1.1]">
            Reset Your <br className="hidden md:block" /> Credentials.
          </h1>
          <p className="text-xs md:text-sm text-[#0A0A0A]/70 leading-relaxed max-w-md mx-auto lg:mx-0">
            Enter the email address associated with your Harisha Designers account. We will send you a secure, time-sensitive link to establish a new password.
          </p>
        </div>

        {/* Right Column: Clean Interactive Form */}
        <div className="bg-white p-6 sm:p-8 md:p-12 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-[#0A0A0A]/5 rounded-sm h-fit">
          <h2 className="text-base md:text-lg font-bold tracking-widest text-[#0A0A0A] uppercase mb-8 md:mb-10 border-b border-[#0A0A0A]/10 pb-4">
            Security Details
          </h2>

          <form onSubmit={handleResetRequest} className="flex flex-col gap-8">
            
            {/* DYNAMIC NOTIFICATION SYSTEM */}
            <AnimatePresence mode="wait">
              {statusError && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: -10 }} 
                  className="p-4 bg-red-50 border-l-2 border-red-600 text-red-900 flex items-start gap-3 rounded-sm"
                >
                  <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                  <span className="text-xs font-medium tracking-wide">{statusError}</span>
                </motion.div>
              )}
              {statusSuccess && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: -10 }} 
                  className="p-4 bg-green-50 border-l-2 border-green-600 text-green-900 flex items-start gap-3 rounded-sm"
                >
                  <Check size={16} className="mt-0.5 flex-shrink-0" />
                  <span className="text-xs font-medium tracking-wide">{statusSuccess}</span>
                </motion.div>
              )}
            </AnimatePresence>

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
              disabled={isSubmitting || statusSuccess !== null} 
              className={`w-full mt-2 py-4 md:py-5 text-xs font-bold uppercase tracking-[0.25em] rounded-sm transition-colors duration-500 ${isSubmitting || statusSuccess !== null ? "bg-[#0A0A0A]/80 text-[#FAF8F5] cursor-not-allowed" : "bg-[#0A0A0A] text-[#FAF8F5] hover:bg-[#1A1A1A] cursor-pointer shadow-xl"}`}
            >
              {isSubmitting ? "Authorizing..." : statusSuccess ? "Email Sent" : "Send Reset Link"}
            </motion.button>

            {/* Back to Login Redirect */}
            <div className="flex justify-center mt-2">
              <a href="/login" className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors flex items-center gap-2">
                &larr; Return to Login
              </a>
            </div>
            
          </form>
        </div>
      </div>
    </main>
  );
}