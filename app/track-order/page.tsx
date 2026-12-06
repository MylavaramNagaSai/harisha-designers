"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import { Search, Package, MapPin, Truck, CheckCircle2, Loader2, ArrowRight, Bell } from "lucide-react";
import Link from "next/link";

export default function TrackOrderPage() {
  const [trackingId, setTrackingId] = useState("");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [hasResult, setHasResult] = useState(false);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);
    
    // Simulate database/courier API lookup
    setTimeout(() => {
      setIsSearching(false);
      setHasResult(true);
    }, 1500);
  };

  const resetSearch = () => {
    setHasResult(false);
    setTrackingId("");
    setEmailOrPhone("");
  };

  // Simulated tracking timeline for a luxury garment
  const trackingTimeline = [
    { status: "Delivered", date: "Pending", location: "-", completed: false, icon: <CheckCircle2 size={16} /> },
    { status: "Out for Delivery", date: "July 03, 2026 - 08:30 AM", location: "Local Hub, Andhra Pradesh", completed: false, icon: <Truck size={16} /> },
    { status: "In Transit via Priority Courier", date: "July 02, 2026 - 18:45 PM", location: "Transit Facility, Mumbai", completed: true, icon: <MapPin size={16} /> },
    { status: "Dispatched from Atelier", date: "July 02, 2026 - 10:00 AM", location: "Harisha Designers Flagship, AP", completed: true, icon: <Package size={16} /> },
    { status: "Order Confirmed & Processed", date: "June 28, 2026 - 14:20 PM", location: "Online Portal", completed: true, icon: <CheckCircle2 size={16} /> }
  ];

  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-16 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-4xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            Global Logistics
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            Track Your <br /> Acquisition.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            Monitor the journey of your Harisha Designers garment. Enter the secure tracking credentials provided to you via SMS, WhatsApp, or Email to view real-time logistics updates.
          </p>
        </motion.div>
      </section>

      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto min-h-[500px]">
        <AnimatePresence mode="wait">
          
          {!hasResult ? (
            /* STATE 1: The Search Form */
            <motion.div 
              key="search-form"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto bg-white border border-[#0A0A0A]/10 p-10 lg:p-16 shadow-[0_10px_40px_rgba(0,0,0,0.02)]"
            >
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[#FAF8F5] border border-[#0A0A0A]/10 mb-8 mx-auto text-[#0A0A0A]">
                <Search size={18} strokeWidth={1.5} />
              </div>
              <h2 className="text-2xl font-light tracking-[0.1em] text-[#0A0A0A] uppercase text-center mb-8">
                Locate Order
              </h2>

              <form onSubmit={handleTrackSubmit} className="flex flex-col gap-8">
                <div className="relative group">
                  <input 
                    required type="text" placeholder="TRACKING ID OR ORDER NUMBER" 
                    value={trackingId} onChange={(e) => setTrackingId(e.target.value)}
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors peer" 
                  />
                  <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#0A0A0A] transition-all duration-500 peer-focus:w-full"></span>
                </div>

                <div className="relative group">
                  <input 
                    required type="text" placeholder="EMAIL OR PHONE NUMBER (FOR VERIFICATION)" 
                    value={emailOrPhone} onChange={(e) => setEmailOrPhone(e.target.value)}
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors peer" 
                  />
                  <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#0A0A0A] transition-all duration-500 peer-focus:w-full"></span>
                </div>

                <button 
                  type="submit" 
                  disabled={isSearching}
                  className="mt-4 px-10 py-5 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-xl w-full"
                >
                  {isSearching ? <Loader2 size={14} className="animate-spin" /> : <>Track Shipment <ArrowRight size={14} /></>}
                </button>
              </form>

              <div className="mt-8 flex items-start gap-3 p-4 bg-[#FAF8F5] border border-[#0A0A0A]/5">
                <Bell size={14} className="text-[#0A0A0A]/50 flex-shrink-0 mt-0.5" />
                <p className="text-[10px] text-[#0A0A0A]/60 leading-relaxed uppercase tracking-wider">
                  Automated dispatch notifications are sent via WhatsApp and Email. Please ensure your contact details are up to date in your Client Portal.
                </p>
              </div>
            </motion.div>

          ) : (

            /* STATE 2: The Tracking Result */
            <motion.div 
              key="tracking-result"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto"
            >
              <button onClick={resetSearch} className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 hover:text-[#0A0A0A] transition-colors mb-10 flex items-center gap-2">
                <ArrowRight size={12} className="rotate-180" /> Track Another Order
              </button>

              <div className="bg-white border border-[#0A0A0A]/10 p-8 lg:p-12 shadow-[0_10px_40px_rgba(0,0,0,0.02)]">
                
                {/* Header Info */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16 pb-8 border-b border-[#0A0A0A]/10">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 block mb-2">Tracking ID</span>
                    <h2 className="text-2xl font-light tracking-widest text-[#0A0A0A]">{trackingId || "HD-992014-X"}</h2>
                  </div>
                  <div className="flex flex-col md:items-end gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Logistics Partner</span>
                    <span className="text-sm font-bold tracking-widest text-[#0A0A0A]">DHL Express Priority</span>
                  </div>
                </div>

                {/* Vertical Timeline */}
                <div className="relative pl-6 md:pl-8">
                  {/* The vertical line connecting items */}
                  <div className="absolute top-4 bottom-4 left-[34px] md:left-[42px] w-[1px] bg-[#0A0A0A]/10 z-0"></div>

                  <div className="flex flex-col gap-10">
                    {trackingTimeline.map((item, idx) => (
                      <div key={idx} className="relative z-10 flex items-start gap-6 group">
                        
                        {/* Status Icon Indicator */}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 flex-shrink-0 transition-colors ${
                          item.completed 
                            ? "bg-[#0A0A0A] border-[#0A0A0A] text-white" 
                            : "bg-white border-[#0A0A0A]/20 text-[#0A0A0A]/30"
                        }`}>
                          {item.icon}
                        </div>

                        {/* Status Details */}
                        <div className={`flex flex-col gap-1 mt-1 ${item.completed ? "opacity-100" : "opacity-40"}`}>
                          <h4 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">{item.status}</h4>
                          <span className="text-[10px] uppercase tracking-[0.2em] text-[#0A0A0A]/60">{item.date}</span>
                          <span className="text-[10px] uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-1">{item.location}</span>
                        </div>

                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </section>

    </main>
  );
}