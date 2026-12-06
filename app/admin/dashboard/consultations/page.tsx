"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { collection, getDocs, doc, updateDoc, deleteDoc, query } from "firebase/firestore";
import { Loader2, Calendar, Clock, User, Phone, Mail, CheckCircle2, Users, AlertTriangle } from "lucide-react";

export default function ConsultationsDashboard() {
  const [consultations, setConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"PENDING" | "COMPLETED">("PENDING");
  const [isWiping, setIsWiping] = useState(false);

  const fetchConsultations = async () => {
    try {
      // Dynamically import db to bypass strict static type checking
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const querySnapshot = await getDocs(collection(db, "consultations"));
      
      const allConsults = querySnapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));

      // Sort by newest requests first
      allConsults.sort((a: any, b: any) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });

      setConsultations(allConsults);
    } catch (error) {
      console.error("Error fetching consultations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConsultations();
  }, []);

  const handleMarkCompleted = async (id: string) => {
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const consultRef = doc(db, "consultations", id);
      await updateDoc(consultRef, { status: "Completed" });
      fetchConsultations(); // Refresh the list
    } catch (error) {
      console.error("Error updating consultation:", error);
      alert("Failed to mark as completed.");
    }
  };

  // TEMPORARY WIPE FUNCTION
  const handleWipeTestData = async () => {
    const isConfirmed = window.confirm("🚨 DANGER: Are you sure you want to PERMANENTLY delete ALL consultations in the database? This is for clearing test data before deployment.");
    if (!isConfirmed) return;

    const confirmAgain = window.confirm("Are you ABSOLUTELY sure? Type 'yes' to proceed.");
    if (!confirmAgain) return;

    setIsWiping(true);
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const q = query(collection(db, "consultations"));
      const snapshot = await getDocs(q);

      const deletePromises = snapshot.docs.map((d: any) => deleteDoc(doc(db, "consultations", d.id)));
      await Promise.all(deletePromises);

      setConsultations([]);
      alert("Consultations database successfully wiped! You are ready for deployment.");
    } catch (error) {
      console.error("Failed to wipe database:", error);
      alert("Failed to wipe database. Check console for errors.");
    } finally {
      setIsWiping(false);
    }
  };

  const pendingConsults = consultations.filter(c => c.status === "Pending" || !c.status);
  const completedConsults = consultations.filter(c => c.status === "Completed");

  const displayList = activeTab === "PENDING" ? pendingConsults : completedConsults;

  if (loading) {
    return (
      <div className="h-[60vh] w-full flex flex-col items-center justify-center text-[#0A0A0A]/40 pb-32">
        <Loader2 size={24} className="animate-spin mb-4 md:w-8 md:h-8" />
        <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em]">Syncing Appointments...</span>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} 
      className="pb-20 w-full max-w-[1600px] 2xl:max-w-[2000px] mx-auto"
    >
      {/* 1. FLUID PAGE HEADER */}
      <header className="mb-8 md:mb-12 flex flex-col md:flex-row md:items-end justify-between gap-5 md:gap-6 border-b border-[#0A0A0A]/10 pb-6 md:pb-8 relative">
        <div>
          <h2 className="text-2xl md:text-3xl lg:text-4xl 2xl:text-5xl font-light tracking-[0.2em] uppercase mb-2 md:mb-4 text-[#0A0A0A]">
            Consultation Hub
          </h2>
          <p className="text-[9px] md:text-[10px] 2xl:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 leading-relaxed">
            Manage Private Fitting Reservations
          </p>
        </div>
        
        {/* TEMPORARY WIPE BUTTON */}
        <button 
          onClick={handleWipeTestData} 
          disabled={isWiping}
          className="absolute right-0 top-0 md:top-auto md:-translate-y-16 px-4 py-2 bg-red-600 hover:bg-red-700 transition-colors text-white text-[9px] md:text-[10px] font-bold uppercase tracking-widest rounded-sm shadow-md flex items-center gap-2 disabled:opacity-50 z-10"
        >
          {isWiping ? <Loader2 size={14} className="animate-spin" /> : <AlertTriangle size={14} />} 
          <span className="hidden sm:inline">Wipe All Test Data</span>
          <span className="sm:hidden">Wipe</span>
        </button>

        {/* Responsive Stats Box */}
        <div className="flex items-center gap-6 md:gap-10 text-right bg-white border border-[#0A0A0A]/10 px-5 md:px-8 py-3 md:py-4 rounded-sm shadow-sm w-full md:w-auto justify-between md:justify-end shrink-0">
          <div className="flex flex-col items-start md:items-end flex-1 md:flex-none">
            <span className="text-xl md:text-2xl lg:text-3xl font-light text-[#0A0A0A] mb-0.5 md:mb-1">{pendingConsults.length}</span>
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Upcoming</span>
          </div>
          <div className="flex flex-col items-start md:items-end border-l border-[#0A0A0A]/10 pl-6 md:pl-10 flex-1 md:flex-none">
            <span className="text-xl md:text-2xl lg:text-3xl font-light text-[#0A0A0A] mb-0.5 md:mb-1">{completedConsults.length}</span>
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Completed</span>
          </div>
        </div>
      </header>

      {/* 2. NAVIGATION TABS (NON-SCROLLING MOBILE FIX) */}
      <div className="flex w-full gap-5 sm:gap-8 border-b border-[#0A0A0A]/5 mb-6 md:mb-8">
        {[
          { id: "PENDING", mobileLabel: "UPCOMING", desktopLabel: "UPCOMING APPOINTMENTS" },
          { id: "COMPLETED", mobileLabel: "COMPLETED", desktopLabel: "COMPLETED SESSIONS" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-3 md:pb-4 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.15em] md:tracking-[0.2em] transition-colors relative whitespace-nowrap px-1 ${
              activeTab === tab.id ? "text-[#0A0A0A]" : "text-[#0A0A0A]/30 hover:text-[#0A0A0A]/60"
            }`}
          >
            {/* Dynamic Label Rendering */}
            <span className="sm:hidden">{tab.mobileLabel}</span>
            <span className="hidden sm:inline">{tab.desktopLabel}</span>
            
            {activeTab === tab.id && (
              <motion.div 
                layoutId="activeTabIndicator"
                className="absolute bottom-0 left-0 w-full h-[2px] bg-[#0A0A0A]"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
          </button>
        ))}
      </div>

      {/* 3. RESERVATION LIST RENDERING */}
      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          {displayList.length === 0 ? (
            <motion.div 
              key="empty"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="w-full py-20 md:py-32 border border-dashed border-[#0A0A0A]/10 flex flex-col items-center justify-center bg-[#FAF8F5] rounded-sm mt-4"
            >
              <Users size={32} strokeWidth={1} className="text-[#0A0A0A]/20 mb-4 md:w-10 md:h-10" />
              <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 text-center px-4">
                No appointments found in this category.
              </span>
            </motion.div>
          ) : (
            <motion.div 
              key="list"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col gap-4 md:gap-6"
            >
              {displayList.map((consult) => (
                <div key={consult.id} className="bg-white border border-[#0A0A0A]/10 shadow-sm flex flex-col transition-all hover:shadow-md rounded-sm overflow-hidden">
                  
                  {/* Card Header: Client Info */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 md:p-5 lg:p-6 border-b border-[#0A0A0A]/5 bg-[#FAF8F5]/50 gap-4">
                    <div className="flex flex-col gap-1.5 md:gap-2 w-full min-w-0">
                      <h4 className="text-xs md:text-sm lg:text-base font-bold tracking-[0.2em] text-[#0A0A0A] uppercase truncate">
                        {consult.fullName}
                      </h4>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">
                        <span className="flex items-center gap-1.5 truncate"><Mail size={12} className="md:w-3 md:h-3 shrink-0" /> <span className="truncate">{consult.email}</span></span>
                        <span className="hidden sm:inline opacity-30">•</span>
                        <span className="flex items-center gap-1.5 shrink-0"><Phone size={12} className="md:w-3 md:h-3 shrink-0" /> {consult.mobileNumber}</span>
                      </div>
                    </div>
                    
                    <div className="shrink-0 w-full md:w-auto pt-3 md:pt-0 border-t border-[#0A0A0A]/5 md:border-none">
                      {consult.status === "Completed" ? (
                        <div className="flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 md:py-1.5 bg-[#0A3622]/5 border border-[#0A3622]/10 text-[#0A3622] rounded-sm w-full md:w-auto">
                          <CheckCircle2 size={12} strokeWidth={2.5} className="md:w-3.5 md:h-3.5" />
                          <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] whitespace-nowrap">Session Completed</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center md:justify-start gap-1.5 px-3 py-2 md:py-1.5 bg-[#0A0A0A]/5 border border-[#0A0A0A]/10 text-[#0A0A0A] rounded-sm w-full md:w-auto">
                          <Clock size={12} strokeWidth={2.5} className="md:w-3.5 md:h-3.5" />
                          <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] whitespace-nowrap">Awaiting Fitting</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Body: Appointment Details */}
                  <div className="flex flex-col lg:flex-row">
                    <div className="flex-1 p-4 md:p-5 lg:p-6 border-b lg:border-b-0 lg:border-r border-[#0A0A0A]/5 grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-8">
                      <div className="flex flex-col gap-1 md:gap-1.5">
                        <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-1">Scheduled Date</span>
                        <div className="flex items-center gap-1.5 md:gap-2 text-[10px] md:text-[11px] font-bold tracking-[0.2em] text-[#0A0A0A] uppercase">
                          <Calendar size={12} className="text-[#0A0A0A]/60 md:w-3.5 md:h-3.5" /> {consult.date}
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 md:gap-1.5">
                        <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-1">Time Slot</span>
                        <div className="flex items-center gap-1.5 md:gap-2 text-[10px] md:text-[11px] font-bold tracking-[0.2em] text-[#0A0A0A] uppercase">
                          <Clock size={12} className="text-[#0A0A0A]/60 md:w-3.5 md:h-3.5" /> {consult.time}
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 md:gap-1.5 col-span-2 md:col-span-1 border-t md:border-t-0 border-[#0A0A0A]/5 pt-3 md:pt-0">
                        <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-1">Focus Demographic</span>
                        <span className="text-[10px] md:text-[11px] font-bold tracking-[0.2em] text-[#0A0A0A] uppercase">
                          {consult.demographic}
                        </span>
                      </div>
                    </div>

                    {/* Action Area */}
                    <div className="w-full lg:w-[280px] p-4 md:p-5 lg:p-6 bg-[#0F1C16]/[0.02] flex items-center justify-center shrink-0">
                      {activeTab === "PENDING" ? (
                        <button 
                          onClick={() => handleMarkCompleted(consult.id)}
                          className="w-full bg-[#0A0A0A] text-white py-3.5 md:py-4 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#0A3622] transition-colors rounded-sm flex items-center justify-center gap-2 shadow-sm"
                        >
                          <CheckCircle2 size={12} className="md:w-3.5 md:h-3.5" /> Mark as Completed
                        </button>
                      ) : (
                        <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 text-center leading-relaxed w-full">
                          Fitting finalized.<br className="hidden lg:block"/> No further action required.
                        </span>
                      )}
                    </div>
                  </div>

                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}