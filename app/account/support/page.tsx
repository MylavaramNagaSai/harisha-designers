"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Clock, MessageSquare, ArrowRight, Loader2 } from "lucide-react";

export default function SupportPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    
    setIsSubmitting(true);
    // Simulate sending message
    setTimeout(() => {
      setIsSubmitting(false);
      setMessage("");
      alert("Your inquiry has been securely routed to the Harisha Designers atelier. An artisan will contact you shortly.");
    }, 1500);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      
      {/* Header */}
      <header className="mb-10 border-b border-[#0A0A0A]/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-2xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase">
            Client Care
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">
            Bespoke support and atelier contact
          </p>
        </div>
      </header>

      {/* Primary Contact Channels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        
        {/* Telephone */}
        <div className="flex flex-col items-center text-center p-10 bg-white border border-[#0A0A0A]/10 hover:border-[#0A0A0A]/30 transition-colors shadow-sm">
          <div className="w-12 h-12 bg-[#FAFAFA] rounded-full flex items-center justify-center border border-[#0A0A0A]/5 mb-6">
            <Phone size={18} className="text-[#0A0A0A]" strokeWidth={1.5} />
          </div>
          <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-3">Direct Line</h3>
          <p className="text-[11px] text-[#0A0A0A]/50 mb-6 px-4 leading-relaxed tracking-wide">
            Speak directly with a styling consultant regarding bespoke orders or existing purchases.
          </p>
          <a href="tel:+918897988001" className="mt-auto text-sm font-medium tracking-widest text-[#0A0A0A] hover:text-[#0A0A0A]/60 transition-colors">
            +91 88979 88001
          </a>
        </div>

        {/* Email */}
        <div className="flex flex-col items-center text-center p-10 bg-white border border-[#0A0A0A]/10 hover:border-[#0A0A0A]/30 transition-colors shadow-sm">
          <div className="w-12 h-12 bg-[#FAFAFA] rounded-full flex items-center justify-center border border-[#0A0A0A]/5 mb-6">
            <Mail size={18} className="text-[#0A0A0A]" strokeWidth={1.5} />
          </div>
          <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-3">Digital Atelier</h3>
          <p className="text-[11px] text-[#0A0A0A]/50 mb-6 px-4 leading-relaxed tracking-wide">
            For collaborative inquiries, press, or detailed couture customization requests.
          </p>
          <a href="mailto:mylavaramnagasaei@gmail.com" className="mt-auto text-xs font-medium tracking-widest text-[#0A0A0A] hover:text-[#0A0A0A]/60 transition-colors lowercase">
            mylavaramnagasaei@gmail.com
          </a>
        </div>

      </div>

      {/* Secondary Info & Direct Message Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-12">
        
        {/* Studio Info */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 text-[#0A0A0A]">
              <MapPin size={16} strokeWidth={1.5} />
              <h4 className="text-[10px] font-bold uppercase tracking-[0.2em]">Flagship Studio</h4>
            </div>
            <p className="text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide uppercase">
              Harisha Designers<br />
              West Gudur Rural<br />
              Andhra Pradesh, India
            </p>
          </div>

          <div className="w-full h-[1px] bg-[#0A0A0A]/5"></div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 text-[#0A0A0A]">
              <Clock size={16} strokeWidth={1.5} />
              <h4 className="text-[10px] font-bold uppercase tracking-[0.2em]">Operating Hours</h4>
            </div>
            <div className="text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide flex flex-col gap-2">
              <div className="flex justify-between w-48"><span>MON - FRI:</span> <span className="font-medium text-[#0A0A0A]">10:00 AM - 7:00 PM</span></div>
              <div className="flex justify-between w-48"><span>SATURDAY:</span> <span className="font-medium text-[#0A0A0A]">11:00 AM - 5:00 PM</span></div>
              <div className="flex justify-between w-48"><span>SUNDAY:</span> <span className="text-[#0A0A0A]/40 uppercase text-[10px] tracking-[0.2em] pt-0.5">Closed (Appointments Only)</span></div>
            </div>
          </div>

        </div>

        {/* Direct Inquiry Form */}
        <div className="lg:col-span-3 bg-[#FAFAFA] border border-[#0A0A0A]/5 p-8 md:p-10">
          <div className="flex items-center gap-3 text-[#0A0A0A] mb-6">
            <MessageSquare size={16} strokeWidth={1.5} />
            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em]">Send an Inquiry</h4>
          </div>
          
          <form onSubmit={handleSendMessage} className="flex flex-col gap-6">
            <textarea 
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How may we assist you with your wardrobe today?"
              className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-4 text-xs tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/30 outline-none focus:border-[#0A0A0A] transition-colors resize-none"
            />
            <div className="flex justify-end pt-2">
              <button 
                type="submit" 
                disabled={isSubmitting || !message.trim()}
                className="px-8 py-4 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center gap-3 disabled:opacity-50 shadow-lg"
              >
                {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <>Dispatch Message <ArrowRight size={14} /></>}
              </button>
            </div>
          </form>
        </div>

      </div>

    </motion.div>
  );
}