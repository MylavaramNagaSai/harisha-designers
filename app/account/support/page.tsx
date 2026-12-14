"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Clock, MessageSquare, ArrowRight, Loader2 } from "lucide-react";

export default function SupportPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setIsSubmitting(true);
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const { collection, addDoc } = await import("firebase/firestore");
      const auth = firebaseModule.auth;
      const db = firebaseModule.db;

      await addDoc(collection(db, "support_inquiries"), {
        userId: auth.currentUser?.uid || "",
        email: auth.currentUser?.email || "",
        fullName: auth.currentUser?.displayName || "Client",
        message: message.trim(),
        status: "Open",
        source: "web",
        createdAt: new Date().toISOString(),
      });
      setMessage("");
      alert("Your inquiry has been securely routed to the Harisha Designers atelier. An artisan will contact you shortly.");
    } catch (error) {
      console.error("Error saving inquiry:", error);
      alert("Failed to submit inquiry. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5 }}
      className="pb-24 lg:pb-12"
    >
      
      {/* FLUID HEADER */}
      <header className="mb-6 md:mb-10 border-b border-[#0A0A0A]/10 pb-5 md:pb-6">
        <h1 className="text-xl md:text-3xl lg:text-4xl font-light tracking-[0.15em] md:tracking-[0.2em] text-[#0A0A0A] uppercase">
          Client Care
        </h1>
        <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2 md:mt-3 leading-relaxed">
          Bespoke support and atelier contact
        </p>
      </header>

      {/* PRIMARY CONTACT CHANNELS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-8 md:mb-12">
        
        {/* Telephone */}
        <div className="flex flex-col items-center text-center p-6 md:p-8 lg:p-10 bg-white border border-[#0A0A0A]/10 hover:border-[#0A0A0A]/30 transition-colors shadow-sm rounded-sm">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-[#FAF8F5] rounded-full flex items-center justify-center border border-[#0A0A0A]/5 mb-4 md:mb-6 shrink-0">
            <Phone size={16} className="text-[#0A0A0A] md:w-5 md:h-5" strokeWidth={1.5} />
          </div>
          <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-2 md:mb-3">Direct Line</h3>
          <p className="text-[10px] md:text-[11px] text-[#0A0A0A]/50 mb-5 md:mb-6 px-2 md:px-4 leading-relaxed tracking-wide">
            Speak directly with a styling consultant regarding bespoke orders or existing purchases.
          </p>
          <a href="tel:+918897988001" className="mt-auto text-xs md:text-sm font-medium tracking-widest text-[#0A0A0A] hover:text-[#0A0A0A]/60 transition-colors">
            +91 88979 88001
          </a>
        </div>

        {/* Email */}
        <div className="flex flex-col items-center text-center p-6 md:p-8 lg:p-10 bg-white border border-[#0A0A0A]/10 hover:border-[#0A0A0A]/30 transition-colors shadow-sm rounded-sm min-w-0">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-[#FAF8F5] rounded-full flex items-center justify-center border border-[#0A0A0A]/5 mb-4 md:mb-6 shrink-0">
            <Mail size={16} className="text-[#0A0A0A] md:w-5 md:h-5" strokeWidth={1.5} />
          </div>
          <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-2 md:mb-3">Digital Atelier</h3>
          <p className="text-[10px] md:text-[11px] text-[#0A0A0A]/50 mb-5 md:mb-6 px-2 md:px-4 leading-relaxed tracking-wide">
            For collaborative inquiries, press, or detailed couture customization requests.
          </p>
          <a href="mailto:mylavaramnagasaei@gmail.com" className="w-full mt-auto text-[10px] md:text-xs font-medium tracking-widest text-[#0A0A0A] hover:text-[#0A0A0A]/60 transition-colors lowercase truncate px-4">
            mylavaramnagasaei@gmail.com
          </a>
        </div>

      </div>

      {/* SECONDARY INFO & DIRECT MESSAGE GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
        
        {/* Studio Info */}
        <div className="lg:col-span-2 flex flex-col gap-6 md:gap-8">
          
          <div className="flex flex-col gap-3 md:gap-4">
            <div className="flex items-center gap-2 md:gap-3 text-[#0A0A0A]">
              <MapPin size={16} strokeWidth={1.5} className="md:w-5 md:h-5" />
              <h4 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em]">Flagship Studio</h4>
            </div>
            <p className="text-[10px] md:text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide uppercase pl-7 md:pl-8">
              Harisha Designers<br />
              West Gudur Rural<br />
              Andhra Pradesh, India
            </p>
          </div>

          <div className="w-full h-[1px] bg-[#0A0A0A]/5"></div>

          <div className="flex flex-col gap-3 md:gap-4">
            <div className="flex items-center gap-2 md:gap-3 text-[#0A0A0A]">
              <Clock size={16} strokeWidth={1.5} className="md:w-5 md:h-5" />
              <h4 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em]">Operating Hours</h4>
            </div>
            {/* Fixed Squished Layout: Removed rigid widths and used robust flex structures */}
            <div className="text-[10px] md:text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide flex flex-col gap-3 pl-7 md:pl-8 w-full sm:w-80">
              <div className="flex justify-between items-start gap-4">
                <span className="shrink-0">MON - FRI:</span> 
                <span className="font-medium text-[#0A0A0A] text-right">10:00 AM - 7:00 PM</span>
              </div>
              <div className="flex justify-between items-start gap-4">
                <span className="shrink-0">SATURDAY:</span> 
                <span className="font-medium text-[#0A0A0A] text-right">11:00 AM - 5:00 PM</span>
              </div>
              <div className="flex justify-between items-start gap-4">
                <span className="shrink-0">SUNDAY:</span> 
                <div className="flex flex-col items-end text-right">
                  <span className="font-medium text-[#0A0A0A]">CLOSED</span>
                  <span className="text-[#0A0A0A]/40 uppercase text-[7px] md:text-[8px] tracking-[0.2em] mt-0.5">(Appointments Only)</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Direct Inquiry Form */}
        <div className="lg:col-span-3 bg-[#FAF8F5] border border-[#0A0A0A]/5 p-5 md:p-8 lg:p-10 rounded-sm">
          <div className="flex items-center gap-2 md:gap-3 text-[#0A0A0A] mb-5 md:mb-6">
            <MessageSquare size={16} strokeWidth={1.5} className="md:w-5 md:h-5" />
            <h4 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em]">Send an Inquiry</h4>
          </div>
          
          <form onSubmit={handleSendMessage} className="flex flex-col gap-5 md:gap-6">
            <textarea 
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How may we assist you with your wardrobe today?"
              className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 md:py-4 text-[11px] md:text-xs tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/30 outline-none focus:border-[#0A0A0A] transition-colors resize-none"
            />
            <div className="flex justify-end pt-2">
              <button 
                type="submit" 
                disabled={isSubmitting || !message.trim()}
                className="w-full sm:w-auto px-6 md:px-8 py-3.5 md:py-4 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center justify-center gap-2 md:gap-3 disabled:opacity-50 shadow-md rounded-sm shrink-0"
              >
                {isSubmitting ? <Loader2 size={14} className="animate-spin md:w-4 md:h-4" /> : <>Dispatch Message <ArrowRight size={14} className="md:w-4 md:h-4" /></>}
              </button>
            </div>
          </form>
        </div>

      </div>

    </motion.div>
  );
}