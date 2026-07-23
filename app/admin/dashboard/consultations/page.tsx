"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { Loader2, Calendar, Clock, User, Phone, Mail, CheckCircle2, Users } from "lucide-react";

export default function ConsultationsDashboard() {
  const [consultations, setConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"PENDING" | "COMPLETED">("PENDING");

  const fetchConsultations = async () => {
    try {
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
      const consultRef = doc(db, "consultations", id);
      await updateDoc(consultRef, { status: "Completed" });
      fetchConsultations(); // Refresh the list
    } catch (error) {
      console.error("Error updating consultation:", error);
      alert("Failed to mark as completed.");
    }
  };

  const pendingConsults = consultations.filter(c => c.status === "Pending" || !c.status);
  const completedConsults = consultations.filter(c => c.status === "Completed");

  const displayList = activeTab === "PENDING" ? pendingConsults : completedConsults;

  if (loading) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center text-[#0A0A0A]/40 pb-32">
        <Loader2 size={24} className="animate-spin mb-4" />
        <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Syncing Appointments...</span>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} 
      className="max-w-[1200px] w-full mx-auto"
    >
      {/* 1. PAGE HEADER */}
      <header className="mb-10 flex justify-between items-end border-b border-[#0A0A0A]/10 pb-8">
        <div>
          <h2 className="text-xl md:text-2xl font-light tracking-[0.2em] uppercase mb-2 text-[#0A0A0A]">
            Consultation Hub
          </h2>
          <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Manage Private Fitting Reservations
          </p>
        </div>
        <div className="flex gap-10 text-right">
          <div className="flex flex-col items-end">
            <span className="text-xl font-light text-[#0A0A0A] mb-1">{pendingConsults.length}</span>
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Upcoming</span>
          </div>
          <div className="flex flex-col items-end border-l border-[#0A0A0A]/10 pl-10">
            <span className="text-xl font-light text-[#0A0A0A] mb-1">{completedConsults.length}</span>
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Completed</span>
          </div>
        </div>
      </header>

      {/* 2. NAVIGATION TABS */}
      <div className="flex gap-8 border-b border-[#0A0A0A]/5 mb-8 overflow-x-auto no-scrollbar">
        {[
          { id: "PENDING", label: "UPCOMING APPOINTMENTS" },
          { id: "COMPLETED", label: "COMPLETED SESSIONS" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-colors relative whitespace-nowrap ${
              activeTab === tab.id ? "text-[#0A0A0A]" : "text-[#0A0A0A]/30 hover:text-[#0A0A0A]/60"
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <motion.div 
                layoutId="activeTabIndicator"
                className="absolute bottom-0 left-0 w-full h-[1px] bg-[#0A0A0A]"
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
              className="w-full py-24 border border-dashed border-[#0A0A0A]/10 flex flex-col items-center justify-center bg-white/30 rounded-sm"
            >
              <Users size={24} strokeWidth={1} className="text-[#0A0A0A]/20 mb-4" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                No appointments found in this category.
              </span>
            </motion.div>
          ) : (
            <motion.div 
              key="list"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col gap-4"
            >
              {displayList.map((consult) => (
                <div key={consult.id} className="bg-white border border-[#0A0A0A]/10 shadow-sm flex flex-col transition-all hover:shadow-md">
                  
                  {/* Card Header: Client Info */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-5 border-b border-[#0A0A0A]/5 bg-[#FAFAFA]/50 gap-4">
                    <div>
                      <h4 className="text-[13px] font-bold tracking-[0.2em] text-[#0A0A0A] uppercase mb-1">
                        {consult.fullName}
                      </h4>
                      <div className="flex items-center gap-4 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">
                        <span className="flex items-center gap-1.5"><Mail size={10} /> {consult.email}</span>
                        <span className="flex items-center gap-1.5"><Phone size={10} /> {consult.mobileNumber}</span>
                      </div>
                    </div>
                    
                    <div className="shrink-0">
                      {consult.status === "Completed" ? (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0A3622]/5 border border-[#0A3622]/10 text-[#0A3622] rounded-sm">
                          <CheckCircle2 size={12} strokeWidth={2.5} />
                          <span className="text-[9px] font-bold uppercase tracking-[0.2em]">Session Completed</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0A0A0A]/5 border border-[#0A0A0A]/10 text-[#0A0A0A] rounded-sm">
                          <Clock size={12} strokeWidth={2.5} />
                          <span className="text-[9px] font-bold uppercase tracking-[0.2em]">Awaiting Fitting</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Body: Appointment Details */}
                  <div className="flex flex-col md:flex-row">
                    <div className="flex-1 p-5 border-b md:border-b-0 md:border-r border-[#0A0A0A]/5 flex items-center gap-10">
                      <div>
                        <span className="block text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-1.5">Scheduled Date</span>
                        <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-[#0A0A0A] uppercase">
                          <Calendar size={12} className="text-[#0A0A0A]/60" /> {consult.date}
                        </div>
                      </div>
                      <div>
                        <span className="block text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-1.5">Time Slot</span>
                        <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-[#0A0A0A] uppercase">
                          <Clock size={12} className="text-[#0A0A0A]/60" /> {consult.time}
                        </div>
                      </div>
                      <div>
                        <span className="block text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-1.5">Focus Demographic</span>
                        <span className="text-[11px] font-bold tracking-[0.2em] text-[#0A0A0A] uppercase">
                          {consult.demographic}
                        </span>
                      </div>
                    </div>

                    {/* Action Area */}
                    <div className="w-full md:w-[250px] p-5 bg-[#0F1C16]/[0.02] flex items-center justify-center shrink-0">
                      {activeTab === "PENDING" ? (
                        <button 
                          onClick={() => handleMarkCompleted(consult.id)}
                          className="w-full bg-[#0A0A0A] text-white py-3 text-[9px] font-bold uppercase tracking-[0.3em] hover:bg-[#0A3622] transition-colors rounded-sm flex items-center justify-center gap-2 shadow-sm"
                        >
                          <CheckCircle2 size={12} /> Mark as Completed
                        </button>
                      ) : (
                        <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 text-center leading-relaxed">
                          Fitting finalized.<br/> No further action required.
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