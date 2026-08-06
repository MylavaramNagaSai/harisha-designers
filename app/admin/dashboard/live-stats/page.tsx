"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Smartphone, Tablet, Laptop, Monitor, Users, Globe, Eye, RefreshCw, Trash2 } from "lucide-react";
import { doc, collection, query, where, onSnapshot, setDoc, deleteDoc, getDocs } from "firebase/firestore";

export default function LiveStats() {
  // --- REAL FIREBASE STATES ---
  const [liveUsers, setLiveUsers] = useState(0);
  const [isResetting, setIsResetting] = useState(false);
  const [metrics, setMetrics] = useState({
    todayViews: 0,
    totalViews: 0,
    mobile: 0,
    tablet: 0,
    laptop: 0,
    desktop: 0
  });

  useEffect(() => {
    let unsubMetrics: () => void = () => {};
    let unsubLive: () => void = () => {};

    const initListeners = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        // 1. LISTEN TO AGGREGATE TRAFFIC METRICS
        unsubMetrics = onSnapshot(doc(db, "analytics", "traffic"), (docSnap: any) => {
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
        
        unsubLive = onSnapshot(liveQuery, (snapshot: any) => {
          setLiveUsers(snapshot.size); 
        });
      } catch (error) {
        console.error("Error initializing Firebase listeners:", error);
      }
    };

    initListeners();

    return () => {
      if (unsubMetrics) unsubMetrics();
      if (unsubLive) unsubLive();
    };
  }, []);

  // --- MANUAL RESET ALL TELEMETRY ---
  const handleResetTelemetry = async () => {
    const confirmReset = window.confirm("Are you sure you want to reset all traffic and device telemetry metrics to zero?");
    if (!confirmReset) return;

    setIsResetting(true);
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      // Reset aggregate counts
      await setDoc(doc(db, "analytics", "traffic"), {
        todayViews: 0,
        totalViews: 0,
        mobile: 0,
        tablet: 0,
        laptop: 0,
        desktop: 0,
        lastResetDate: new Date().toISOString()
      });

      // Clear old live visitor documents
      const liveDocs = await getDocs(collection(db, "live_visitors"));
      const deletePromises = liveDocs.docs.map((d: any) => deleteDoc(doc(db, "live_visitors", d.id)));
      await Promise.all(deletePromises);

      alert("Telemetry metrics successfully reset to zero!");
    } catch (error) {
      console.error("Error resetting telemetry:", error);
      alert("Failed to reset telemetry metrics.");
    } finally {
      setIsResetting(false);
    }
  };

  // --- DYNAMIC PERCENTAGE CALCULATIONS ---
  const totalDevices = metrics.mobile + metrics.tablet + metrics.laptop + metrics.desktop || 1;
  const getPercent = (value: number) => Math.round((value / totalDevices) * 100);

  // --- ANIMATION VARIANTS ---
  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const item = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6 } } 
  };

  return (
    <div className="pb-20 w-full max-w-[1600px] 2xl:max-w-[2000px] mx-auto mt-4 md:mt-8">
      
      {/* FLUID PAGE HEADER */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-5 md:gap-6 border-b border-[#0A0A0A]/10 pb-6 md:pb-8 mb-8 md:mb-12"
      >
        <div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl 2xl:text-5xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2 md:mb-4">
            Live Telemetry
          </h1>
          <p className="text-[9px] md:text-[10px] 2xl:text-[11px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">
            Real-Time Traffic & Device Analytics
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleResetTelemetry}
            disabled={isResetting}
            className="flex items-center gap-2 bg-white hover:bg-red-50 text-red-600 border border-red-200 px-4 py-3 text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] rounded-sm transition-colors shadow-sm disabled:opacity-50"
          >
            {isResetting ? <RefreshCw size={12} className="animate-spin" /> : <Trash2 size={12} />}
            Reset Telemetry
          </button>

          <div className="flex items-center gap-2.5 md:gap-3 bg-white px-4 py-3 md:px-5 md:py-3 border border-[#0A0A0A]/10 shadow-sm rounded-sm w-fit">
            <div className="relative flex items-center justify-center w-2 h-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75 animate-ping"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500"></span>
            </div>
            <span className="text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">System Active</span>
          </div>
        </div>
      </motion.div>

      <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-8 md:gap-12 w-full">

        {/* SECTION 1: TRAFFIC INTELLIGENCE */}
        <section>
          <motion.h2 variants={item} className="text-[9px] md:text-[11px] font-bold tracking-[0.25em] uppercase text-[#0A0A0A]/60 mb-4 md:mb-6 flex items-center gap-2 md:gap-3">
            <Activity size={14} className="md:w-4 md:h-4" /> Traffic Intelligence
          </motion.h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            
            {/* Blinking Live Card */}
            <motion.div variants={item} className="bg-white p-6 md:p-8 lg:p-10 border border-[#0A0A0A]/10 shadow-sm rounded-sm relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-green-500"></div>
              <div className="flex justify-between items-start mb-6 md:mb-8">
                <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-2">
                  <Globe size={12} className="md:w-3.5 md:h-3.5" /> Active Now
                </span>
                <span className="flex h-2 w-2 md:h-2.5 md:w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-full w-full bg-green-500"></span>
                </span>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={liveUsers}
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  transition={{ duration: 0.2 }}
                  className="text-5xl md:text-6xl font-light tracking-tighter text-[#0A0A0A]"
                >
                  {liveUsers}
                </motion.div>
              </AnimatePresence>
              <p className="text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">Users on site</p>
            </motion.div>

            {/* Today's Views */}
            <motion.div variants={item} className="bg-white p-6 md:p-8 lg:p-10 border border-[#0A0A0A]/10 shadow-sm rounded-sm">
              <div className="flex justify-between items-start mb-6 md:mb-8">
                <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-2">
                  <Users size={12} className="md:w-3.5 md:h-3.5" /> Today's Traffic
                </span>
              </div>
              <div className="text-3xl md:text-4xl font-light tracking-tight text-[#0A0A0A]">
                {metrics.todayViews.toLocaleString()}
              </div>
              <p className="text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2 flex items-center gap-1">
                Unique Sessions Today (Resets Midnight)
              </p>
            </motion.div>

            {/* Total Views */}
            <motion.div variants={item} className="bg-white p-6 md:p-8 lg:p-10 border border-[#0A0A0A]/10 shadow-sm rounded-sm">
              <div className="flex justify-between items-start mb-6 md:mb-8">
                <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-2">
                  <Eye size={12} className="md:w-3.5 md:h-3.5" /> All-Time Views
                </span>
              </div>
              <div className="text-3xl md:text-4xl font-light tracking-tight text-[#0A0A0A]">
                {metrics.totalViews.toLocaleString()}
              </div>
              <p className="text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">
                Since Inception
              </p>
            </motion.div>

          </div>
        </section>

        {/* SECTION 2: DEVICE TELEMETRY */}
        <section>
          <motion.h2 variants={item} className="text-[9px] md:text-[11px] font-bold tracking-[0.25em] uppercase text-[#0A0A0A]/60 mb-4 md:mb-6 flex items-center gap-2 md:gap-3">
            <Smartphone size={14} className="md:w-4 md:h-4" /> Device Telemetry
          </motion.h2>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            
            {/* Mobile */}
            <motion.div variants={item} className="bg-white p-5 md:p-6 border border-[#0A0A0A]/10 shadow-sm rounded-sm flex flex-col hover:border-[#0A0A0A]/30 transition-colors">
              <div className="flex items-center justify-between mb-3 md:mb-4 text-[#0A0A0A]/50">
                <Smartphone size={16} className="md:w-[18px] md:h-[18px]" strokeWidth={1.5} />
                <span className="text-[9px] md:text-[10px] font-bold tracking-[0.2em]">{getPercent(metrics.mobile)}%</span>
              </div>
              <span className="text-[10px] md:text-xs font-bold uppercase tracking-[0.15em] text-[#0A0A0A] mb-1">Mobile</span>
              <span className="text-[8px] md:text-[10px] text-[#0A0A0A]/40 uppercase tracking-widest">{metrics.mobile.toLocaleString()} Views</span>
              <div className="w-full h-1 bg-[#F5F5F5] mt-3 md:mt-4 rounded-full overflow-hidden">
                <div className="h-full bg-[#0A0A0A] transition-all duration-1000" style={{ width: `${getPercent(metrics.mobile)}%` }}></div>
              </div>
            </motion.div>

            {/* iPad/Tablet */}
            <motion.div variants={item} className="bg-white p-5 md:p-6 border border-[#0A0A0A]/10 shadow-sm rounded-sm flex flex-col hover:border-[#0A0A0A]/30 transition-colors">
              <div className="flex items-center justify-between mb-3 md:mb-4 text-[#0A0A0A]/50">
                <Tablet size={16} className="md:w-[18px] md:h-[18px]" strokeWidth={1.5} />
                <span className="text-[9px] md:text-[10px] font-bold tracking-[0.2em]">{getPercent(metrics.tablet)}%</span>
              </div>
              <span className="text-[10px] md:text-xs font-bold uppercase tracking-[0.15em] text-[#0A0A0A] mb-1 truncate">Tablet / iPad</span>
              <span className="text-[8px] md:text-[10px] text-[#0A0A0A]/40 uppercase tracking-widest">{metrics.tablet.toLocaleString()} Views</span>
              <div className="w-full h-1 bg-[#F5F5F5] mt-3 md:mt-4 rounded-full overflow-hidden">
                <div className="h-full bg-[#0A0A0A] transition-all duration-1000" style={{ width: `${getPercent(metrics.tablet)}%` }}></div>
              </div>
            </motion.div>

            {/* Laptop */}
            <motion.div variants={item} className="bg-white p-5 md:p-6 border border-[#0A0A0A]/10 shadow-sm rounded-sm flex flex-col hover:border-[#0A0A0A]/30 transition-colors">
              <div className="flex items-center justify-between mb-3 md:mb-4 text-[#0A0A0A]/50">
                <Laptop size={16} className="md:w-[18px] md:h-[18px]" strokeWidth={1.5} />
                <span className="text-[9px] md:text-[10px] font-bold tracking-[0.2em]">{getPercent(metrics.laptop)}%</span>
              </div>
              <span className="text-[10px] md:text-xs font-bold uppercase tracking-[0.15em] text-[#0A0A0A] mb-1">Laptop</span>
              <span className="text-[8px] md:text-[10px] text-[#0A0A0A]/40 uppercase tracking-widest">{metrics.laptop.toLocaleString()} Views</span>
              <div className="w-full h-1 bg-[#F5F5F5] mt-3 md:mt-4 rounded-full overflow-hidden">
                <div className="h-full bg-[#0A0A0A] transition-all duration-1000" style={{ width: `${getPercent(metrics.laptop)}%` }}></div>
              </div>
            </motion.div>

            {/* Desktop */}
            <motion.div variants={item} className="bg-white p-5 md:p-6 border border-[#0A0A0A]/10 shadow-sm rounded-sm flex flex-col hover:border-[#0A0A0A]/30 transition-colors">
              <div className="flex items-center justify-between mb-3 md:mb-4 text-[#0A0A0A]/50">
                <Monitor size={16} className="md:w-[18px] md:h-[18px]" strokeWidth={1.5} />
                <span className="text-[9px] md:text-[10px] font-bold tracking-[0.2em]">{getPercent(metrics.desktop)}%</span>
              </div>
              <span className="text-[10px] md:text-xs font-bold uppercase tracking-[0.15em] text-[#0A0A0A] mb-1">Desktop</span>
              <span className="text-[8px] md:text-[10px] text-[#0A0A0A]/40 uppercase tracking-widest">{metrics.desktop.toLocaleString()} Views</span>
              <div className="w-full h-1 bg-[#F5F5F5] mt-3 md:mt-4 rounded-full overflow-hidden">
                <div className="h-full bg-[#0A0A0A] transition-all duration-1000" style={{ width: `${getPercent(metrics.desktop)}%` }}></div>
              </div>
            </motion.div>

          </div>
        </section>

      </motion.div>
    </div>
  );
}