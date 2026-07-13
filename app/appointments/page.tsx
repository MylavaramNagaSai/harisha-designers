"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { Calendar, Clock, MapPin, ArrowRight, Loader2, Scissors, Crown, Ruler } from "lucide-react";

export default function AppointmentsPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    type: "Bespoke Couture Consultation",
    message: ""
  });

  const handleBookAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call to save appointment request
    setTimeout(() => {
      setIsSubmitting(false);
      alert("Your private appointment request has been received. Our atelier concierge will contact you shortly to confirm the exact timing.");
      setFormData({ name: "", email: "", phone: "", date: "", type: "Bespoke Couture Consultation", message: "" });
    }, 1500);
  };

  const appointmentTypes = [
    {
      title: "Bespoke Couture",
      desc: "A private session with our creative director to design a one-of-a-kind garment from scratch. Includes silhouette sketching and heritage fabric selection.",
      icon: <Scissors size={18} strokeWidth={1.5} />
    },
    {
      title: "Bridal Archive",
      desc: "An extended consultation for brides-to-be. Explore our archival bridal pieces and begin the journey of crafting your perfect trousseau.",
      icon: <Crown size={18} strokeWidth={1.5} />
    },
    {
      title: "Fittings & Alterations",
      desc: "For existing clients requiring master-tailored adjustments to ensure their Harisha Designers garments drape flawlessly.",
      icon: <Ruler size={18} strokeWidth={1.5} />
    }
  ];

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-4xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            The Flagship Experience
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            Private <br /> Appointments.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            Step into the Harisha Designers Atelier. We invite you to experience our unparalleled craftsmanship in person through a private, one-on-one styling and measurement consultation.
          </p>
        </motion.div>
      </section>

      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24">
          
          {/* Information & Types */}
          <div className="lg:col-span-5 flex flex-col gap-16">
            
            {/* Atelier Info */}
            <div className="flex flex-col gap-8 bg-white p-8 border border-[#0A0A0A]/5 shadow-sm">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-4">
                Atelier Details
              </h2>
              <div className="flex flex-col gap-6">
                <div className="flex items-start gap-4">
                  <MapPin size={16} className="text-[#0A0A0A]/40 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-widest text-[#0A0A0A] mb-1">Location</h4>
                    <p className="text-[11px] text-[#0A0A0A]/60 leading-relaxed uppercase tracking-wide">
                      Harisha Designers Flagship<br />
                      West Gudur Rural<br />
                      Andhra Pradesh, India
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Clock size={16} className="text-[#0A0A0A]/40 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-widest text-[#0A0A0A] mb-1">Consultation Hours</h4>
                    <p className="text-[11px] text-[#0A0A0A]/60 leading-relaxed uppercase tracking-wide">
                      Mon - Fri: 10:00 AM - 7:00 PM<br />
                      Sat: 11:00 AM - 5:00 PM<br />
                      Sun: Exclusive VIP Only
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Appointment Categories */}
            <div className="flex flex-col gap-8">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-4">
                Consultation Types
              </h2>
              <div className="flex flex-col gap-8">
                {appointmentTypes.map((type, idx) => (
                  <div key={idx} className="flex gap-5">
                    <div className="w-10 h-10 rounded-full bg-white border border-[#0A0A0A]/10 flex items-center justify-center flex-shrink-0 text-[#0A0A0A]">
                      {type.icon}
                    </div>
                    <div className="flex flex-col gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-[#0A0A0A]">{type.title}</h3>
                      <p className="text-[11px] text-[#0A0A0A]/60 leading-relaxed tracking-wide">{type.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Booking Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#FAFAFA] border border-[#0A0A0A]/10 p-8 md:p-12">
              <div className="flex items-center gap-3 text-[#0A0A0A] mb-10 border-b border-[#0A0A0A]/10 pb-4">
                <Calendar size={16} strokeWidth={1.5} />
                <h2 className="text-[10px] font-bold uppercase tracking-[0.2em]">Request a Date</h2>
              </div>
              
              <form onSubmit={handleBookAppointment} className="flex flex-col gap-8">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <input 
                    required type="text" placeholder="FULL NAME" 
                    value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" 
                  />
                  <input 
                    required type="tel" placeholder="MOBILE NUMBER" 
                    value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" 
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <input 
                    required type="email" placeholder="EMAIL ADDRESS" 
                    value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" 
                  />
                  <div className="relative">
                    <span className="absolute left-0 top-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 pointer-events-none">
                      {formData.date ? "" : "PREFERRED DATE"}
                    </span>
                    <input 
                      required type="date" 
                      value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})}
                      className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors cursor-pointer" 
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Purpose of Visit</label>
                  <select 
                    value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors cursor-pointer"
                  >
                    <option value="Bespoke Couture Consultation">Bespoke Couture Consultation</option>
                    <option value="Bridal Archive & Trousseau">Bridal Archive & Trousseau</option>
                    <option value="Fittings & Alterations">Fittings & Alterations</option>
                    <option value="General Studio Tour">General Studio Tour</option>
                  </select>
                </div>

                <textarea 
                  rows={4} placeholder="ANY SPECIFIC REQUIREMENTS OR DESIGN IDEAS?"
                  value={formData.message} onChange={(e) => setFormData({...formData, message: e.target.value})}
                  className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-4 text-xs tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/30 outline-none focus:border-[#0A0A0A] transition-colors resize-none mt-2"
                />
                
                <div className="flex justify-end pt-4">
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="px-10 py-5 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center gap-3 disabled:opacity-50 shadow-xl w-full md:w-auto justify-center"
                  >
                    {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <>Request Appointment <ArrowRight size={14} /></>}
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