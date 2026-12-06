"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import { Mail, Phone, MapPin, ArrowRight, Loader2, CheckCircle2, MessageSquare } from "lucide-react";

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "General Inquiry",
    message: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API submission
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setFormData({ name: "", email: "", subject: "General Inquiry", message: "" });
      }, 5000);
    }, 1500);
  };

  const contactMethods = [
    {
      title: "Client Care & E-Commerce",
      desc: "For assistance with online orders, tracking, and general inquiries.",
      contact: "care@harishadesigners.com",
      icon: <Mail size={16} strokeWidth={1.5} />
    },
    {
      title: "Bespoke & Atelier Appointments",
      desc: "To reach our master tailors or modify an existing flagship reservation.",
      contact: "+91 98765 43210",
      icon: <Phone size={16} strokeWidth={1.5} />
    },
    {
      title: "Press & Public Relations",
      desc: "For editorial pulls, media kits, and VIP dressing requests.",
      contact: "press@harishadesigners.com",
      icon: <MessageSquare size={16} strokeWidth={1.5} />
    }
  ];

  return (
    // Changed base background to a very soft, warm off-white
    <main className="min-h-screen bg-[#FDFDFB]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A3622]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-4xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A3622]/50 mb-6 block">
            Digital Concierge
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-light tracking-tight text-[#0F1C16] mb-8 leading-[1.1] uppercase">
            Contact The <br /> Atelier.
          </h1>
          <p className="text-sm text-[#0F1C16]/70 leading-relaxed max-w-xl">
            Our dedicated Client Care team is available to assist you with styling advice, bespoke commission inquiries, and post-purchase support. We strive to respond to all digital correspondence within 24 hours.
          </p>
        </motion.div>
      </section>

      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 items-start">
          
          {/* Left Column: Contact Methods & Address */}
          <div className="lg:col-span-5 flex flex-col gap-16">
            
            <div className="flex flex-col gap-10">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F1C16] border-b border-[#0A3622]/10 pb-4">
                Direct Lines
              </h2>
              <div className="flex flex-col gap-8">
                {contactMethods.map((method, idx) => (
                  <div key={idx} className="flex gap-5 group">
                    {/* Hover state now shifts to deep Emerald instead of Black */}
                    <div className="w-10 h-10 rounded-full bg-white border border-[#0A3622]/15 flex items-center justify-center flex-shrink-0 text-[#0F1C16] group-hover:bg-[#0A3622] group-hover:border-[#0A3622] group-hover:text-white transition-all duration-300 shadow-sm">
                      {method.icon}
                    </div>
                    <div className="flex flex-col gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-[#0F1C16]">{method.title}</h3>
                      <p className="text-[11px] text-[#0F1C16]/60 leading-relaxed tracking-wide">{method.desc}</p>
                      <a href="#" className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#0A3622] mt-1 border-b border-transparent hover:border-[#0A3622] w-max transition-all">
                        {method.contact}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-8 bg-white p-8 border border-[#0A3622]/5 shadow-[0_8px_30px_rgb(10,54,34,0.04)] rounded-sm">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F1C16] border-b border-[#0A3622]/10 pb-4">
                Global Flagship
              </h2>
              <div className="flex items-start gap-4">
                <MapPin size={16} className="text-[#0A3622]/50 mt-0.5" />
                <div>
                  <p className="text-[11px] text-[#0F1C16]/80 leading-relaxed uppercase tracking-wide font-medium">
                    Harisha Designers HQ<br />
                    West Gudur Rural<br />
                    Andhra Pradesh, India
                  </p>
                  <p className="text-[10px] text-[#0A3622]/60 mt-4 tracking-wider uppercase font-bold">
                    Strictly By Appointment Only
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Secure Message Form */}
          <div className="lg:col-span-7">
            {/* The Form Tile: Given a very subtle Sage tint to look unique and premium */}
            <div className="bg-[#F4F7F5] border border-[#0A3622]/10 p-8 md:p-12 shadow-[0_15px_40px_rgba(10,54,34,0.06)] rounded-sm relative overflow-hidden">
              
              <AnimatePresence mode="wait">
                {isSuccess ? (
                  <motion.div 
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.05 }}
                    className="flex flex-col items-center justify-center text-center py-20"
                  >
                    <div className="w-16 h-16 bg-[#0A3622] rounded-full flex items-center justify-center text-white mb-6 shadow-lg shadow-[#0A3622]/20">
                      <CheckCircle2 size={32} strokeWidth={1.5} />
                    </div>
                    <h3 className="text-2xl font-light tracking-[0.1em] text-[#0F1C16] uppercase mb-4">
                      Message Received
                    </h3>
                    <p className="text-xs text-[#0F1C16]/60 max-w-md mx-auto leading-relaxed">
                      Thank you for contacting Harisha Designers. A member of our concierge team will review your inquiry and respond to your email shortly.
                    </p>
                  </motion.div>
                ) : (
                  <motion.form 
                    key="form"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    onSubmit={handleSubmit} 
                    className="flex flex-col gap-10"
                  >
                    <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F1C16] border-b border-[#0A3622]/10 pb-4">
                      Send a Secure Message
                    </h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="relative group">
                        <input 
                          required type="text" placeholder="FULL NAME" 
                          value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                          className="w-full bg-transparent border-b border-[#0A3622]/20 py-3 text-xs font-bold tracking-wide text-[#0F1C16] placeholder-[#0F1C16]/40 outline-none focus:border-[#0A3622] transition-colors peer" 
                        />
                        <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#0A3622] transition-all duration-500 peer-focus:w-full"></span>
                      </div>
                      
                      <div className="relative group">
                        <input 
                          required type="email" placeholder="EMAIL ADDRESS" 
                          value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
                          className="w-full bg-transparent border-b border-[#0A3622]/20 py-3 text-xs font-bold tracking-wide text-[#0F1C16] placeholder-[#0F1C16]/40 outline-none focus:border-[#0A3622] transition-colors peer" 
                        />
                        <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#0A3622] transition-all duration-500 peer-focus:w-full"></span>
                      </div>
                    </div>

                    <div className="relative group">
                      <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]/60 block mb-2">Subject of Inquiry</label>
                      <select 
                        value={formData.subject} onChange={(e) => setFormData({...formData, subject: e.target.value})}
                        className="w-full bg-transparent border-b border-[#0A3622]/20 py-3 text-xs font-bold tracking-wide text-[#0F1C16] outline-none focus:border-[#0A3622] transition-colors cursor-pointer peer"
                      >
                        <option value="General Inquiry">General Inquiry</option>
                        <option value="Order Status & Tracking">Order Status & Tracking</option>
                        <option value="Returns & Exchanges">Returns & Exchanges</option>
                        <option value="Bespoke Commission Inquiry">Bespoke Commission Inquiry</option>
                        <option value="Press & Media">Press & Media</option>
                      </select>
                      <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#0A3622] transition-all duration-500 peer-focus:w-full"></span>
                    </div>

                    <div className="relative group mt-2">
                      <textarea 
                        required rows={5} placeholder="HOW MAY WE ASSIST YOU TODAY?"
                        value={formData.message} onChange={(e) => setFormData({...formData, message: e.target.value})}
                        className="w-full bg-white border border-[#0A3622]/10 p-5 text-xs tracking-wide text-[#0F1C16] placeholder-[#0F1C16]/40 outline-none focus:border-[#0A3622]/40 focus:ring-1 focus:ring-[#0A3622]/20 transition-all resize-none uppercase shadow-inner"
                      />
                    </div>
                    
                    <div className="flex justify-end pt-2">
                      <motion.button 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit" 
                        disabled={isSubmitting}
                        // Replaced the harsh black button with a stunning Deep Emerald that hovers to an even darker shade
                        className="px-10 py-5 bg-[#0A3622] text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#062115] transition-all flex items-center gap-3 disabled:opacity-50 shadow-xl shadow-[#0A3622]/20 w-full md:w-auto justify-center rounded-sm"
                      >
                        {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <>Send Message <ArrowRight size={14} /></>}
                      </motion.button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

            </div>
          </div>

        </div>
      </section>
    </main>
  );
}