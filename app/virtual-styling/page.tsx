"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { Video, Smartphone, Sparkles, ArrowRight, Loader2, Calendar, Globe } from "lucide-react";

export default function VirtualStylingPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    timezone: "",
    focus: "Seasonal Wardrobe Update",
    date: ""
  });

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call to save virtual styling request
    setTimeout(() => {
      setIsSubmitting(false);
      alert("Your virtual styling session request has been received. Our digital concierge will send a secure video link and calendar invite shortly.");
      setFormData({ name: "", email: "", phone: "", timezone: "", focus: "Seasonal Wardrobe Update", date: "" });
    }, 1500);
  };

  const stylingProcess = [
    {
      title: "The Discovery",
      desc: "Complete a brief digital questionnaire to outline your sartorial preferences, measurements, and the specific requirements for your upcoming events or wardrobe refresh.",
      icon: <Smartphone size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    },
    {
      title: "The Private Broadcast",
      desc: "Join a secure, high-definition video consultation. Your dedicated stylist will walk you through curated racks, fabric swatches, and silhouette options live from our flagship studio.",
      icon: <Video size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    },
    {
      title: "The Digital Lookbook",
      desc: "Following your session, receive a beautifully curated digital lookbook directly to your Client Portal, featuring your selected items ready for seamless global checkout.",
      icon: <Sparkles size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    }
  ];

  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-4xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            The Digital Atelier
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            Virtual <br /> Styling.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            Distance is no longer a barrier to impeccable style. Connect face-to-face with a senior Harisha Designers stylist from anywhere in the world. Experience personalized wardrobe curation, bespoke measurements guidance, and exclusive archival access via a secure video link.
          </p>
        </motion.div>
      </section>

      {/* How it Works */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="flex items-center justify-between mb-16 border-b border-[#0A0A0A]/10 pb-4">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
            The Consultation Process
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-8">
          {stylingProcess.map((step, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="flex flex-col relative group"
            >
              <div className="text-[80px] leading-none font-extralight text-[#0A0A0A]/5 absolute -top-8 -left-4 z-0 pointer-events-none group-hover:text-[#0A0A0A]/10 transition-colors duration-500">
                0{idx + 1}
              </div>
              <div className="w-14 h-14 bg-white border border-[#0A0A0A]/10 rounded-full flex items-center justify-center mb-8 shadow-sm group-hover:bg-[#0A0A0A] group-hover:text-white transition-all duration-500 z-10">
                <div className="group-hover:invert transition-all duration-500">
                  {step.icon}
                </div>
              </div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A] mb-4 z-10">
                {step.title}
              </h3>
              <p className="text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide z-10">
                {step.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Booking Form Section */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto bg-white border-y border-[#0A0A0A]/5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 items-start">
          
          <div className="lg:col-span-5 flex flex-col gap-8 sticky top-32">
            <div className="w-12 h-12 bg-[#FAF8F5] border border-[#0A0A0A]/10 rounded-full flex items-center justify-center text-[#0A0A0A] mb-2">
              <Globe size={18} strokeWidth={1.5} />
            </div>
            <h2 className="text-3xl font-light tracking-[0.1em] text-[#0A0A0A] uppercase leading-snug">
              Schedule Your <br /> Digital Session.
            </h2>
            <p className="text-sm text-[#0A0A0A]/60 leading-relaxed">
              Virtual styling sessions are complimentary for Noir and Privé tier members. For new clients, the consultation fee will be fully credited toward your subsequent purchase.
            </p>
            <div className="mt-4 pt-6 border-t border-[#0A0A0A]/10 flex flex-col gap-4">
              <div className="flex justify-between items-center text-xs tracking-wide">
                <span className="text-[#0A0A0A]/60 uppercase">Session Duration</span>
                <span className="font-medium text-[#0A0A0A]">45 - 60 Minutes</span>
              </div>
              <div className="flex justify-between items-center text-xs tracking-wide">
                <span className="text-[#0A0A0A]/60 uppercase">Platform</span>
                <span className="font-medium text-[#0A0A0A]">Zoom / Google Meet</span>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#FAF8F5] border border-[#0A0A0A]/10 p-8 md:p-12">
              <div className="flex items-center gap-3 text-[#0A0A0A] mb-10 border-b border-[#0A0A0A]/10 pb-4">
                <Calendar size={16} strokeWidth={1.5} />
                <h2 className="text-[10px] font-bold uppercase tracking-[0.2em]">Request a Timeslot</h2>
              </div>
              
              <form onSubmit={handleBookingSubmit} className="flex flex-col gap-8">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <input 
                    required type="text" placeholder="FULL NAME" 
                    value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" 
                  />
                  <input 
                    required type="email" placeholder="EMAIL ADDRESS" 
                    value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" 
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <input 
                    required type="tel" placeholder="MOBILE NUMBER (WITH COUNTRY CODE)" 
                    value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" 
                  />
                  <input 
                    required type="text" placeholder="YOUR TIMEZONE (E.G., EST, GMT, IST)" 
                    value={formData.timezone} onChange={(e) => setFormData({...formData, timezone: e.target.value})}
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" 
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Primary Focus</label>
                    <select 
                      value={formData.focus} onChange={(e) => setFormData({...formData, focus: e.target.value})}
                      className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors cursor-pointer"
                    >
                      <option value="Seasonal Wardrobe Update">Seasonal Wardrobe Update</option>
                      <option value="Bridal & Trousseau Curation">Bridal & Trousseau Curation</option>
                      <option value="Event Specific Styling">Event Specific Styling</option>
                      <option value="Bespoke Measurements Guide">Bespoke Measurements Guide</option>
                    </select>
                  </div>
                  <div className="relative flex flex-col gap-2">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Preferred Date</label>
                    <input 
                      required type="date" 
                      value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})}
                      className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors cursor-pointer" 
                    />
                  </div>
                </div>
                
                <div className="flex justify-end pt-4">
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="px-10 py-5 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center gap-3 disabled:opacity-50 shadow-xl w-full md:w-auto justify-center"
                  >
                    {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <>Request Virtual Session <ArrowRight size={14} /></>}
                  </button>
                </div>
              </form>

            </div>
          </div>

        </div>
      </section>
    </main>
  );
}