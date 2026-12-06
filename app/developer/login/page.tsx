"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { ArrowRight, Loader2, KeyRound, Terminal } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DeveloperLogin() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [password, setPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Validate against your secure env password
    if (password === process.env.NEXT_PUBLIC_DEV_PASSWORD) {
      setTimeout(() => {
        router.push("/developer/dashboard");
      }, 800);
    } else {
      alert("Invalid Security Clearance");
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar />

      <section className="flex-grow flex items-center justify-center px-6 py-32 mt-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} 
          className="w-full max-w-sm bg-white border border-[#0A0A0A]/10 shadow-[0_20px_60px_rgba(0,0,0,0.04)] p-10 relative overflow-hidden"
        >
          {/* Subtle Top Accent */}
          <div className="absolute top-0 left-0 w-full h-1 bg-[#0A0A0A]"></div>

          <div className="flex flex-col items-center text-center mb-10">
            <div className="w-12 h-12 bg-[#FAF8F5] rounded-full flex items-center justify-center border border-[#0A0A0A]/10 mb-6 text-[#0A0A0A]">
              <Terminal size={20} strokeWidth={1.5} />
            </div>
            <h1 className="text-xl font-light tracking-[0.3em] uppercase text-[#0A0A0A]">Dev Portal</h1>
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">Security Clearance Required</p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-8">
            <div className="relative group flex items-end gap-4">
              <KeyRound size={16} className="text-[#0A0A0A]/40 mb-3" strokeWidth={1.5} />
              <div className="flex-grow relative">
                <input 
                  required type="password" placeholder="ENTER SECURITY PASSWORD" 
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-[10px] font-bold tracking-[0.2em] text-[#0A0A0A] placeholder-[#0A0A0A]/30 outline-none focus:border-[#0A0A0A] transition-colors peer" 
                />
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#0A0A0A] transition-all duration-500 peer-focus:w-full"></span>
              </div>
            </div>

            <Link href="/forgot-password" className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors self-end -mt-4">
              Forgot Password?
            </Link>
            
            <button 
              type="submit" disabled={isSubmitting}
              className="mt-4 px-6 py-5 bg-[#0A0A0A] text-white text-[9px] font-bold uppercase tracking-[0.3em] hover:bg-[#1A1A1A] transition-all flex items-center justify-center gap-3 w-full shadow-lg"
            >
              {isSubmitting ? <Loader2 size={12} className="animate-spin" /> : <>Access System <ArrowRight size={12} /></>}
            </button>
          </form>
        </motion.div>
      </section>
    </main>
  );
}