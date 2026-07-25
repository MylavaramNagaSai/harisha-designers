"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Smartphone, Tablet, Laptop, Monitor, Users, Globe, Eye } from "lucide-react";
import { db } from "@/lib/firebase";
import { doc, collection, query, where, onSnapshot } from "firebase/firestore";

export default function LiveStats() {
  // --- REAL FIREBASE STATES ---
  const [liveUsers, setLiveUsers] = useState(0);
  const [metrics, setMetrics] = useState({
    todayViews: 0,
    totalViews: 0,
    mobile: 0,
    tablet: 0,
    laptop: 0,
    desktop: 0
  });

  useEffect(() => {
    // 1. LISTEN TO AGGREGATE TRAFFIC METRICS
    const unsubMetrics = onSnapshot(doc(db, "analytics", "traffic"), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setMetrics({
          todayViews: data.todayViews || 0,
          totalViews: data.totalViews || 0,
          mobile: data.mobile || 0,
          tablet: data.tablet || 0,
          laptop: data.laptop || 0,
          desktop: data.desktop || 0
        });
      }
    });

    // 2. LISTEN TO LIVE ACTIVE VISITORS (Active within the last 5 minutes)
    const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
    const liveQuery = query(collection(db, "live_visitors"), where("lastActive", ">", fiveMinsAgo));
    
    const unsubLive = onSnapshot(liveQuery, (snapshot) => {
      setLiveUsers(snapshot.size); // Snapshot size is the exact number of active documents
    });

    return () => {
      unsubMetrics();
      unsubLive();
    };
  }, []);

  // --- DYNAMIC PERCENTAGE CALCULATIONS ---
  const totalDevices = metrics.mobile + metrics.tablet + metrics.laptop + metrics.desktop || 1; // || 1 prevents division by zero
  const getPercent = (value: number) => Math.round((value / totalDevices) * 100);

  // --- ANIMATION VARIANTS (STRICT TYPESCRIPT FIX APPLIED) ---
  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const item = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6 } } // Ease property removed to prevent TS inference errors
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] p-8 md:p-12 lg:p-16 text-[#0A0A0A]">
      
      {/* PAGE HEADER */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#0A0A0A]/10 pb-8 mb-12"
      >
        <div>
          <h1 className="text-3xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2">
            Live Telemetry
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">
            Real-Time Traffic & Device Analytics
          </p>
        </div>
        
        <div className="flex items-center gap-3 bg-white px-5 py-3 border border-[#0A0A0A]/10 shadow-sm rounded-sm">
          <div className="relative flex items-center justify-center w-2 h-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75 animate-ping"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500"></span>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">System Active</span>
        </div>
      </motion.div>

      <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-12 max-w-[1200px]">

        {/* SECTION 1: TRAFFIC INTELLIGENCE */}
        <section>
          <motion.h2 variants={item} className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#0A0A0A]/60 mb-6 flex items-center gap-3">
            <Activity size={14} /> Traffic Intelligence
          </motion.h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Blinking Live Card */}
            <motion.div variants={item} className="bg-white p-8 border border-[#0A0A0A]/10 shadow-[0_10px_30px_rgba(0,0,0,0.02)] rounded-sm relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-green-500"></div>
              <div className="flex justify-between items-start mb-8">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-2">
                  <Globe size={12} /> Active Now
                </span>
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={liveUsers}
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  transition={{ duration: 0.2 }}
                  className="text-6xl font-light tracking-tighter text-[#0A0A0A]"
                >
                  {liveUsers}
                </motion.div>
              </AnimatePresence>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">Users on site</p>
            </motion.div>

            {/* Today's Views */}
            <motion.div variants={item} className="bg-white p-8 border border-[#0A0A0A]/10 shadow-[0_10px_30px_rgba(0,0,0,0.02)] rounded-sm">
              <div className="flex justify-between items-start mb-8">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-2">
                  <Users size={12} /> Today's Traffic
                </span>
              </div>
              <div className="text-4xl font-light tracking-tight text-[#0A0A0A]">
                {metrics.todayViews.toLocaleString()}
              </div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2 flex items-center gap-1">
                Unique Sessions Today
              </p>
            </motion.div>

            {/* Total Views */}
            <motion.div variants={item} className="bg-white p-8 border border-[#0A0A0A]/10 shadow-[0_10px_30px_rgba(0,0,0,0.02)] rounded-sm">
              <div className="flex justify-between items-start mb-8">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-2">
                  <Eye size={12} /> All-Time Views
                </span>
              </div>
              <div className="text-4xl font-light tracking-tight text-[#0A0A0A]">
                {metrics.totalViews.toLocaleString()}
              </div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">
                Since Inception
              </p>
            </motion.div>

          </div>
        </section>

        {/* SECTION 2: DEVICE TELEMETRY */}
        <section>
          <motion.h2 variants={item} className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#0A0A0A]/60 mb-6 flex items-center gap-3">
            <Smartphone size={14} /> Device Telemetry
          </motion.h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Mobile */}
            <motion.div variants={item} className="bg-white p-6 border border-[#0A0A0A]/10 shadow-sm rounded-sm flex flex-col hover:border-[#0A0A0A]/30 transition-colors">
              <div className="flex items-center justify-between mb-4 text-[#0A0A0A]/50">
                <Smartphone size={18} strokeWidth={1.5} />
                <span className="text-[10px] font-bold tracking-[0.2em]">{getPercent(metrics.mobile)}%</span>
              </div>
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#0A0A0A] mb-1">Mobile</span>
              <span className="text-[10px] text-[#0A0A0A]/40 uppercase tracking-widest">{metrics.mobile.toLocaleString()} Views</span>
              <div className="w-full h-1 bg-[#F5F5F5] mt-4 rounded-full overflow-hidden">
                <div className="h-full bg-[#0A0A0A] transition-all duration-1000" style={{ width: `${getPercent(metrics.mobile)}%` }}></div>
              </div>
            </motion.div>

            {/* iPad/Tablet */}
            <motion.div variants={item} className="bg-white p-6 border border-[#0A0A0A]/10 shadow-sm rounded-sm flex flex-col hover:border-[#0A0A0A]/30 transition-colors">
              <div className="flex items-center justify-between mb-4 text-[#0A0A0A]/50">
                <Tablet size={18} strokeWidth={1.5} />
                <span className="text-[10px] font-bold tracking-[0.2em]">{getPercent(metrics.tablet)}%</span>
              </div>
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#0A0A0A] mb-1">Tablet / iPad</span>
              <span className="text-[10px] text-[#0A0A0A]/40 uppercase tracking-widest">{metrics.tablet.toLocaleString()} Views</span>
              <div className="w-full h-1 bg-[#F5F5F5] mt-4 rounded-full overflow-hidden">
                <div className="h-full bg-[#0A0A0A] transition-all duration-1000" style={{ width: `${getPercent(metrics.tablet)}%` }}></div>
              </div>
            </motion.div>

            {/* Laptop */}
            <motion.div variants={item} className="bg-white p-6 border border-[#0A0A0A]/10 shadow-sm rounded-sm flex flex-col hover:border-[#0A0A0A]/30 transition-colors">
              <div className="flex items-center justify-between mb-4 text-[#0A0A0A]/50">
                <Laptop size={18} strokeWidth={1.5} />
                <span className="text-[10px] font-bold tracking-[0.2em]">{getPercent(metrics.laptop)}%</span>
              </div>
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#0A0A0A] mb-1">Laptop</span>
              <span className="text-[10px] text-[#0A0A0A]/40 uppercase tracking-widest">{metrics.laptop.toLocaleString()} Views</span>
              <div className="w-full h-1 bg-[#F5F5F5] mt-4 rounded-full overflow-hidden">
                <div className="h-full bg-[#0A0A0A] transition-all duration-1000" style={{ width: `${getPercent(metrics.laptop)}%` }}></div>
              </div>
            </motion.div>

            {/* Desktop */}
            <motion.div variants={item} className="bg-white p-6 border border-[#0A0A0A]/10 shadow-sm rounded-sm flex flex-col hover:border-[#0A0A0A]/30 transition-colors">
              <div className="flex items-center justify-between mb-4 text-[#0A0A0A]/50">
                <Monitor size={18} strokeWidth={1.5} />
                <span className="text-[10px] font-bold tracking-[0.2em]">{getPercent(metrics.desktop)}%</span>
              </div>
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#0A0A0A] mb-1">Desktop</span>
              <span className="text-[10px] text-[#0A0A0A]/40 uppercase tracking-widest">{metrics.desktop.toLocaleString()} Views</span>
              <div className="w-full h-1 bg-[#F5F5F5] mt-4 rounded-full overflow-hidden">
                <div className="h-full bg-[#0A0A0A] transition-all duration-1000" style={{ width: `${getPercent(metrics.desktop)}%` }}></div>
              </div>
            </motion.div>

          </div>
        </section>

      </motion.div>
    </div>
  );
}