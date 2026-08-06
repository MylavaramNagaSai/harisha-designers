"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { ArrowRight, Loader2, KeyRound, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { collection, query, where, getDocs } from "firebase/firestore";

export default function CollabLoginPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");
    
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      // 1. Query Firestore for an approved application with this email
      const q = query(
        collection(db, "collab_applications"), 
        where("email", "==", formData.email.trim()),
        where("status", "==", "approved")
      );
      
      const querySnapshot = await getDocs(q);

      // 2. If no matching approved email is found
      if (querySnapshot.empty) {
        setErrorMsg("Invalid credentials or account pending approval.");
        setIsSubmitting(false);
        return;
      }

      // 3. Verify the password assigned by the Admin
      const collabData = querySnapshot.docs[0].data();
      const collabId = querySnapshot.docs[0].id;

      if (collabData.password === formData.password) {
        // Success! Save session and PERMISSIONS to localStorage
        localStorage.setItem("collab_session", collabId);
        localStorage.setItem("collab_name", collabData.brandName);
        
        // --- NEW: Save the user's specific module permissions ---
        localStorage.setItem("collab_permissions", JSON.stringify(collabData.permissions || []));
        
        // Redirect to the collaborator's private portal
        router.push("/collab/dashboard"); 
      } else {
        setErrorMsg("Invalid password.");
      }
      
    } catch (error) {
      console.error("Login error:", error);
      setErrorMsg("An error occurred connecting to the secure server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA] flex flex-col">
      <Navbar />

      <section className="flex-grow flex items-center justify-center px-6 py-32 mt-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full max-w-lg bg-white border border-[#0A0A0A]/10 shadow-[0_20px_60px_rgba(0,0,0,0.03)] p-10 md:p-14 relative overflow-hidden"
        >
          {/* Subtle Top Border Accent */}
          <div className="absolute top-0 left-0 w-full h-1 bg-[#0A0A0A]"></div>

          <div className="flex flex-col items-center text-center mb-12">
            <div className="w-12 h-12 bg-[#FAFAFA] rounded-full flex items-center justify-center border border-[#0A0A0A]/10 mb-6 text-[#0A0A0A]">
              <ShieldCheck size={20} strokeWidth={1.5} />
            </div>
            <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-3 block">
              Restricted Access
            </span>
            <h1 className="text-3xl font-light tracking-tight text-[#0A0A0A] uppercase">
              Collab Portal
            </h1>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-8">
            
            {/* Email Input */}
            <div className="relative group flex items-end gap-4">
              <Mail size={18} className="text-[#0A0A0A]/40 mb-3" strokeWidth={1.5} />
              <div className="flex-grow relative">
                <input 
                  required 
                  type="email" 
                  placeholder="REGISTERED EMAIL ADDRESS" 
                  value={formData.email} 
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors peer" 
                />
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#0A0A0A] transition-all duration-500 peer-focus:w-full"></span>
              </div>
            </div>

            {/* Password Input */}
            <div className="relative group flex items-end gap-4">
              <KeyRound size={18} className="text-[#0A0A0A]/40 mb-3" strokeWidth={1.5} />
              <div className="flex-grow relative">
                <input 
                  required 
                  type="password" 
                  placeholder="PASSWORD" 
                  value={formData.password} 
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors peer" 
                />
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#0A0A0A] transition-all duration-500 peer-focus:w-full"></span>
              </div>
            </div>

            {/* Error Message Display */}
            {errorMsg && (
              <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-red-600 bg-red-50 p-3 border border-red-100 text-center">
                {errorMsg}
              </div>
            )}

            {/* Forgot Password Link */}
            <div className="flex justify-end mt-[-10px]">
              <Link 
                href="/collab/recovery" 
                className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#0A0A0A]/50 hover:text-[#0A0A0A] transition-colors"
              >
                Forgot Password?
              </Link>
            </div>
            
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="mt-4 px-10 py-5 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-xl w-full"
            >
              {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <>Authenticate <ArrowRight size={14} /></>}
            </button>

          </form>

          {/* Admin Provisioning Notice */}
          <div className="mt-10 pt-6 border-t border-[#0A0A0A]/5 text-center">
            <p className="text-[10px] text-[#0A0A0A]/40 leading-relaxed uppercase tracking-wider">
              Access to this portal requires an approved application. If your application is pending, please wait for email confirmation from the Harisha Designers Administrative Team.
            </p>
          </div>

        </motion.div>
      </section>
    </main>
  );
}