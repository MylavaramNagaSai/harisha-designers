"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle, Store, Mail, Phone, MapPin, Briefcase } from "lucide-react";
import Link from "next/link";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export default function CollabRegistration() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPopup, setShowPopup] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    experience: "",
    firmRegistration: "No",
    gstAvailable: "No",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      // Push the data to Firebase, mapping the keys to match the Admin Panel's expectations
      await addDoc(collection(db, "collab_applications"), {
        brandName: formData.name, 
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        experience: formData.experience,
        hasFirmReg: formData.firmRegistration.toUpperCase(), // Converts "Yes" to "YES" for the admin panel
        hasGST: formData.gstAvailable.toUpperCase(),
        status: "pending",
        createdAt: serverTimestamp(),
      });
      
      // Show success popup on successful database write
      setShowPopup(true);
    } catch (error) {
      console.error("Error submitting application:", error);
      alert("Failed to submit application. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-[#FAFAFA] text-[#0A0A0A] flex flex-col items-center justify-center p-6 relative overflow-hidden selection:bg-[#0A0A0A] selection:text-[#FAFAFA]">
      
      {/* Ambient Background Glow */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gray-200/30 blur-[100px] rounded-full pointer-events-none -z-10 translate-x-1/3 -translate-y-1/4" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gray-200/30 blur-[100px] rounded-full pointer-events-none -z-10 -translate-x-1/3 translate-y-1/4" />

      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-2xl z-10 relative bg-white/60 backdrop-blur-xl px-8 py-12 md:p-16 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-[#0A0A0A]/[0.05]"
      >
        <header className="mb-12 text-center border-b border-[#0A0A0A]/10 pb-8">
          <h1 className="text-2xl md:text-3xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-4">
            Partner Registration
          </h1>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 leading-relaxed">
            Apply to become an exclusive third-party seller <br className="hidden md:block" /> on the Harisha Designers platform.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-10">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Name */}
            <div className="flex flex-col gap-3 relative group">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-2">
                <Store size={12} /> Brand / Owner Name
              </label>
              <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="bg-transparent border-b border-[#0A0A0A]/20 pb-3 text-xs md:text-sm font-medium outline-none focus:border-[#0A0A0A] transition-colors w-full" placeholder="e.g. Zari Boutique" />
            </div>

            {/* Email */}
            <div className="flex flex-col gap-3 relative group">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-2">
                <Mail size={12} /> Email ID (For Login)
              </label>
              <input type="email" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="bg-transparent border-b border-[#0A0A0A]/20 pb-3 text-xs md:text-sm font-medium outline-none focus:border-[#0A0A0A] transition-colors w-full" placeholder="contact@brand.com" />
            </div>

            {/* Phone */}
            <div className="flex flex-col gap-3 relative group">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-2">
                <Phone size={12} /> Contact Number
              </label>
              <input type="tel" required value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="bg-transparent border-b border-[#0A0A0A]/20 pb-3 text-xs md:text-sm font-medium outline-none focus:border-[#0A0A0A] transition-colors w-full" placeholder="+91" />
            </div>

            {/* Experience */}
            <div className="flex flex-col gap-3 relative group">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-2">
                <Briefcase size={12} /> Experience in Industry
              </label>
              <input type="text" required value={formData.experience} onChange={(e) => setFormData({...formData, experience: e.target.value})} className="bg-transparent border-b border-[#0A0A0A]/20 pb-3 text-xs md:text-sm font-medium outline-none focus:border-[#0A0A0A] transition-colors w-full" placeholder="e.g. 5 Years" />
            </div>

            {/* Shop Address (Spans both columns) */}
            <div className="flex flex-col gap-3 relative group md:col-span-2">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-2">
                <MapPin size={12} /> Complete Shop/Atelier Address
              </label>
              <textarea required rows={2} value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="bg-[#0A0A0A]/[0.02] border border-[#0A0A0A]/10 p-4 text-xs md:text-sm font-medium outline-none focus:border-[#0A0A0A] transition-colors resize-none w-full" placeholder="Include Street, City, and PIN Code..." />
            </div>

            {/* Toggles: Firm Registration & GST */}
            <div className="flex flex-col gap-3">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Firm Registration Available?</label>
              <div className="flex gap-4 mt-2">
                {["Yes", "No"].map((option) => (
                  <button type="button" key={`firm-${option}`} onClick={() => setFormData({...formData, firmRegistration: option})} className={`flex-1 py-3 border text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${formData.firmRegistration === option ? 'bg-[#0A0A0A] border-[#0A0A0A] text-white' : 'border-[#0A0A0A]/20 text-[#0A0A0A]/60 hover:border-[#0A0A0A]'}`}>
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">GST Number Available?</label>
              <div className="flex gap-4 mt-2">
                {["Yes", "No"].map((option) => (
                  <button type="button" key={`gst-${option}`} onClick={() => setFormData({...formData, gstAvailable: option})} className={`flex-1 py-3 border text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${formData.gstAvailable === option ? 'bg-[#0A0A0A] border-[#0A0A0A] text-white' : 'border-[#0A0A0A]/20 text-[#0A0A0A]/60 hover:border-[#0A0A0A]'}`}>
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <motion.button 
            whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
            type="submit" disabled={isSubmitting}
            className="w-full mt-6 bg-[#0A0A0A] text-[#FAFAFA] text-[10px] font-bold uppercase tracking-[0.3em] py-5 hover:bg-[#0A0A0A]/90 transition-colors shadow-lg flex items-center justify-center gap-3 disabled:opacity-70 disabled:pointer-events-none"
          >
            {isSubmitting ? "Submitting Protocol..." : "Submit Application"} 
            {!isSubmitting && <ArrowRight size={14} />}
          </motion.button>
        </form>

      </motion.div>

      {/* SUCCESS POPUP OVERLAY */}
      <AnimatePresence>
        {showPopup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#0A0A0A]/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white border border-[#0A0A0A]/10 p-10 md:p-14 max-w-md w-full text-center shadow-2xl flex flex-col items-center"
            >
              <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-6">
                <CheckCircle className="text-green-600" size={32} strokeWidth={1.5} />
              </div>
              <h3 className="text-xl font-light tracking-[0.1em] text-[#0A0A0A] mb-4 uppercase">
                Application Received
              </h3>
              <p className="text-xs font-medium text-[#0A0A0A]/60 leading-relaxed mb-8">
                Our team will respond to you within 24 hours. Please be available on your provided mobile number.
              </p>
              <Link href="/" className="w-full bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.3em] py-4 hover:bg-[#0A0A0A]/90 transition-colors inline-block text-center">
                Return to Storefront
              </Link>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}