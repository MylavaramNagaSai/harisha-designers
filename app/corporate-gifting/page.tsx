"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { Building, Gift, PenTool, ArrowRight, Loader2, Briefcase, Gem } from "lucide-react";

export default function CorporateGiftingPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    volume: "10 - 50 Units",
    budget: "₹50,000 - ₹2,00,000",
    message: ""
  });

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call to save B2B inquiry
    setTimeout(() => {
      setIsSubmitting(false);
      alert("Your corporate inquiry has been securely routed. A dedicated B2B concierge will contact you within 24 hours.");
      setFormData({ name: "", company: "", email: "", phone: "", volume: "10 - 50 Units", budget: "₹50,000 - ₹2,00,000", message: "" });
    }, 1500);
  };

  const services = [
    {
      title: "Bespoke Monogramming",
      // --- BUILD FIX: Changed 'desc' to 'description' to match the mapping ---
      description: "Personalize pure silk ties, pocket squares, and leather accessories with hand-stitched or debossed initials, adding an intimate touch to corporate appreciation.",
      icon: <PenTool size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    },
    {
      title: "Signature Packaging",
      description: "Every corporate gift is encased in our iconic Harisha Designers hard-shell boxes, finished with heavy satin ribbon and a personalized wax-sealed note.",
      icon: <Gift size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    },
    {
      title: "Dedicated Concierge",
      description: "A singular point of contact to manage your entire gifting pipeline—from initial curation and customization to global multi-address fulfillment.",
      icon: <Briefcase size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    }
  ];

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-4xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            Executive Services
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            The Art of <br /> Appreciation.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            Elevate your corporate relationships with the uncompromising elegance of Harisha Designers. We offer a curated selection of heritage accessories, bespoke tailoring packages, and unparalleled personalization for your executive team and most valued clients.
          </p>
        </motion.div>
      </section>

      {/* Gifting Pillars */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="flex items-center justify-between mb-16 border-b border-[#0A0A0A]/10 pb-4">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
            The B2B Experience
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-8">
          {services.map((service, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="flex flex-col relative group"
            >
              <div className="w-14 h-14 bg-white border border-[#0A0A0A]/10 rounded-full flex items-center justify-center mb-8 shadow-sm group-hover:bg-[#0A0A0A] group-hover:text-white transition-all duration-500">
                <div className="group-hover:invert transition-all duration-500">
                  {service.icon}
                </div>
              </div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A] mb-4">
                {service.title}
              </h3>
              <p className="text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide">
                {service.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Inquiry Form Section */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto bg-white border-y border-[#0A0A0A]/5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24">
          
          <div className="lg:col-span-5 flex flex-col gap-8">
            <div className="w-12 h-12 bg-[#FAFAFA] border border-[#0A0A0A]/10 rounded-full flex items-center justify-center text-[#0A0A0A] mb-2">
              <Gem size={18} strokeWidth={1.5} />
            </div>
            <h2 className="text-3xl font-light tracking-[0.1em] text-[#0A0A0A] uppercase leading-snug">
              Begin Your <br /> Corporate Order.
            </h2>
            <p className="text-sm text-[#0A0A0A]/60 leading-relaxed">
              Our B2B concierge operates strictly on a consultation basis to ensure every aspect of your order—from product curation to tax-exempt invoicing and multi-destination logistics—is executed flawlessly.
            </p>
            <p className="text-sm text-[#0A0A0A]/60 leading-relaxed">
              Please submit your preliminary requirements, and a dedicated executive manager will contact you with a customized digital portfolio.
            </p>
          </div>

          {/* Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#FAFAFA] border border-[#0A0A0A]/10 p-8 md:p-12">
              <div className="flex items-center gap-3 text-[#0A0A0A] mb-10 border-b border-[#0A0A0A]/10 pb-4">
                <Building size={16} strokeWidth={1.5} />
                <h2 className="text-[10px] font-bold uppercase tracking-[0.2em]">Corporate Inquiry</h2>
              </div>
              
              <form onSubmit={handleInquirySubmit} className="flex flex-col gap-8">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <input 
                    required type="text" placeholder="YOUR FULL NAME" 
                    value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" 
                  />
                  <input 
                    required type="text" placeholder="COMPANY NAME" 
                    value={formData.company} onChange={(e) => setFormData({...formData, company: e.target.value})}
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" 
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <input 
                    required type="email" placeholder="WORK EMAIL ADDRESS" 
                    value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" 
                  />
                  <input 
                    required type="tel" placeholder="DIRECT PHONE NUMBER" 
                    value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" 
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Estimated Volume</label>
                    <select 
                      value={formData.volume} onChange={(e) => setFormData({...formData, volume: e.target.value})}
                      className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors cursor-pointer"
                    >
                      <option value="10 - 50 Units">10 - 50 Units</option>
                      <option value="50 - 200 Units">50 - 200 Units</option>
                      <option value="200+ Units">200+ Units</option>
                      <option value="Executive Bespoke (1-5 Clients)">Executive Bespoke (1-5 VIPs)</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Estimated Budget</label>
                    <select 
                      value={formData.budget} onChange={(e) => setFormData({...formData, budget: e.target.value})}
                      className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors cursor-pointer"
                    >
                      <option value="₹50,000 - ₹2,00,000">₹50,000 - ₹2,00,000</option>
                      <option value="₹2,00,000 - ₹10,00,000">₹2,00,000 - ₹10,00,000</option>
                      <option value="₹10,00,000+">₹10,00,000+</option>
                      <option value="To Be Determined">To Be Determined</option>
                    </select>
                  </div>
                </div>

                <textarea 
                  rows={3} placeholder="PLEASE DESCRIBE YOUR GIFTING OCCASION (E.G., END OF YEAR, BOARD OF DIRECTORS, CLIENT APPRECIATION)..."
                  value={formData.message} onChange={(e) => setFormData({...formData, message: e.target.value})}
                  className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-4 text-xs tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/30 outline-none focus:border-[#0A0A0A] transition-colors resize-none mt-2 uppercase"
                />
                
                <div className="flex justify-end pt-4">
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="px-10 py-5 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center gap-3 disabled:opacity-50 shadow-xl w-full md:w-auto justify-center"
                  >
                    {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <>Submit Inquiry <ArrowRight size={14} /></>}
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