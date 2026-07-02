"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserCheck, Clock, ShieldAlert, ArrowUpRight, Loader2, X, Mail, Phone, MapPin, Briefcase, FileText } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";

export default function CollabDashboard() {
  const [activeTab, setActiveTab] = useState<"pending" | "active">("pending");
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // NEW STATE: Tracks which collaborator's portfolio is currently being viewed
  const [selectedCollab, setSelectedCollab] = useState<any | null>(null);

  const fetchApplications = async () => {
    setIsLoading(true);
    try {
      const snapshot = await getDocs(collection(db, "collab_applications"));
      const data = snapshot.docs.map(doc => {
        const docData = doc.data();
        return {
          id: doc.id,
          ...docData,
          date: docData.createdAt?.toDate().toLocaleDateString('en-GB') || "Recently"
        };
      });
      setApplications(data);
    } catch (error) {
      console.error("Error fetching collabs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleApprove = async (id: string, brandName: string) => {
    if (window.confirm(`Are you sure you want to approve ${brandName}?`)) {
      try {
        await updateDoc(doc(db, "collab_applications", id), {
          status: "approved"
        });
        setSelectedCollab(null); // Close modal if open
        fetchApplications(); // Refresh data
      } catch (error) {
        console.error("Error approving partner:", error);
      }
    }
  };

  const pendingApps = applications.filter(app => app.status === "pending");
  const activeApps = applications.filter(app => app.status === "approved");

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="pb-20 relative">
      
      {/* Header section */}
      <header className="mb-12 border-b border-[#0A0A0A]/10 pb-8 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-6">
        <div>
          <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] uppercase mb-4 text-[#0A0A0A]">
            Collaborator Hub
          </h2>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Manage third-party seller applications and active atelier partnerships.
          </p>
        </div>
        
        <div className="flex gap-8">
          <div className="text-right">
            <span className="block text-[20px] font-light text-[#0A0A0A]">{pendingApps.length}</span>
            <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Pending Review</span>
          </div>
          <div className="text-right border-l border-[#0A0A0A]/10 pl-8">
            <span className="block text-[20px] font-light text-[#0A0A0A]">{activeApps.length}</span>
            <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Active Partners</span>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="flex gap-8 mb-10 border-b border-[#0A0A0A]/10">
        <button 
          onClick={() => setActiveTab("pending")}
          className={`pb-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-all relative ${activeTab === "pending" ? 'text-[#0A0A0A]' : 'text-[#0A0A0A]/40 hover:text-[#0A0A0A]/70'}`}
        >
          <span className="flex items-center gap-2"><Clock size={12} /> Pending Applications</span>
          {activeTab === "pending" && <motion.div layoutId="collabTab" className="absolute bottom-0 left-0 w-full h-[1px] bg-[#0A0A0A]" />}
        </button>
        
        <button 
          onClick={() => setActiveTab("active")}
          className={`pb-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-all relative ${activeTab === "active" ? 'text-[#0A0A0A]' : 'text-[#0A0A0A]/40 hover:text-[#0A0A0A]/70'}`}
        >
          <span className="flex items-center gap-2"><UserCheck size={12} /> Active Collaborators</span>
          {activeTab === "active" && <motion.div layoutId="collabTab" className="absolute bottom-0 left-0 w-full h-[1px] bg-[#0A0A0A]" />}
        </button>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#0A0A0A]/30" size={32} /></div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div 
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 xl:grid-cols-2 gap-6"
          >
            {activeTab === "pending" ? (
              pendingApps.length === 0 ? (
                 <div className="col-span-2 text-center py-16 border border-dashed border-[#0A0A0A]/10 text-[#0A0A0A]/40 text-[10px] font-bold uppercase tracking-[0.2em]">No pending applications.</div>
              ) : (
                pendingApps.map((collab) => (
                  <div key={collab.id} className="bg-white/50 border border-[#0A0A0A]/10 p-8 hover:border-[#0A0A0A]/30 transition-colors flex flex-col gap-6 shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-light tracking-[0.1em] text-[#0A0A0A] mb-1">{collab.brandName}</h3>
                        <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">{collab.email} • Applied {collab.date}</p>
                      </div>
                      <span className="px-3 py-1 bg-yellow-50 border border-yellow-200 text-yellow-800 text-[8px] font-bold uppercase tracking-[0.2em] flex items-center gap-1 shadow-sm">
                        <ShieldAlert size={10} /> Review Required
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 border-y border-[#0A0A0A]/10 py-6">
                      <div>
                        <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Industry Experience</span>
                        <span className="text-xs font-medium text-[#0A0A0A]">{collab.experience}</span>
                      </div>
                      <div>
                        <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Legal Status</span>
                        <span className="text-xs font-medium text-[#0A0A0A]">
                          GST: <span className={collab.hasGST === "YES" ? "text-green-600" : "text-red-500"}>{collab.hasGST}</span> | FIRM: <span className={collab.hasFirmReg === "YES" ? "text-green-600" : "text-red-500"}>{collab.hasFirmReg}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <button onClick={() => handleApprove(collab.id, collab.brandName)} className="flex-1 bg-[#0A0A0A] text-white text-[9px] font-bold uppercase tracking-[0.2em] py-3 hover:bg-[#0A0A0A]/90 transition-colors shadow-sm">
                        Approve Partner
                      </button>
                      {/* ADDED onClick handler here to open the modal */}
                      <button onClick={() => setSelectedCollab(collab)} className="flex-1 border border-[#0A0A0A]/20 text-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.2em] py-3 hover:bg-[#0A0A0A]/5 transition-colors">
                        Review Portfolio
                      </button>
                    </div>
                  </div>
                ))
              )
            ) : (
              activeApps.length === 0 ? (
                 <div className="col-span-2 text-center py-16 border border-dashed border-[#0A0A0A]/10 text-[#0A0A0A]/40 text-[10px] font-bold uppercase tracking-[0.2em]">No active partners yet.</div>
              ) : (
                activeApps.map((collab) => (
                  <div key={collab.id} className="bg-white/50 border border-[#0A0A0A]/10 p-8 hover:border-[#0A0A0A]/30 transition-colors flex flex-col gap-6 shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-light tracking-[0.1em] text-[#0A0A0A] mb-1">{collab.brandName}</h3>
                        <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">{collab.phone} • Active Partner</p>
                      </div>
                      {/* ADDED onClick handler here to open the modal for active partners too */}
                      <button onClick={() => setSelectedCollab(collab)} className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors bg-[#0A0A0A]/5 p-2 rounded-full">
                        <ArrowUpRight size={14} />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 border-t border-[#0A0A0A]/10 pt-6">
                      <div>
                        <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Live Products</span>
                        <span className="text-lg font-light text-[#0A0A0A]">0</span>
                      </div>
                      <div>
                        <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Generated Revenue</span>
                        <span className="text-lg font-light text-[#0A0A0A]">₹0</span>
                      </div>
                      <div>
                        <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Commission Rate</span>
                        <span className="text-lg font-light text-[#0A0A0A]">15%</span>
                      </div>
                    </div>
                  </div>
                ))
              )
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {/* NEW: POPUP MODAL FOR REVIEWING PORTFOLIO */}
      <AnimatePresence>
        {selectedCollab && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6">
            {/* Dark blur backdrop (clicking it closes the modal) */}
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setSelectedCollab(null)}
              className="absolute inset-0 bg-[#0A0A0A]/40 backdrop-blur-sm cursor-pointer"
            />
            
            {/* Modal Container */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-3xl bg-white shadow-2xl border border-[#0A0A0A]/10 flex flex-col max-h-[90vh] overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex justify-between items-center p-8 border-b border-[#0A0A0A]/10 bg-white z-10">
                <div>
                  <h2 className="text-2xl font-light uppercase tracking-[0.15em] text-[#0A0A0A]">
                    {selectedCollab.brandName}
                  </h2>
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-1 flex items-center gap-2">
                    <FileText size={10}/> Application ID: {selectedCollab.id}
                  </p>
                </div>
                <button onClick={() => setSelectedCollab(null)} className="p-3 hover:bg-[#0A0A0A]/5 rounded-full transition-colors text-[#0A0A0A]/60 hover:text-[#0A0A0A]">
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body (Scrollable) */}
              <div className="p-8 overflow-y-auto flex-1 bg-[#FAFAFA] flex flex-col gap-10">
                
                {/* Contact Block */}
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-4 border-b border-[#0A0A0A]/10 pb-2">Contact Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-white border border-[#0A0A0A]/10"><Mail size={14} className="text-[#0A0A0A]/60"/></div>
                      <div>
                        <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Email Address</span>
                        <span className="text-sm font-medium text-[#0A0A0A]">{selectedCollab.email}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-white border border-[#0A0A0A]/10"><Phone size={14} className="text-[#0A0A0A]/60"/></div>
                      <div>
                        <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Phone Number</span>
                        <span className="text-sm font-medium text-[#0A0A0A]">{selectedCollab.phone}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Professional & Legal Block */}
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-4 border-b border-[#0A0A0A]/10 pb-2">Professional & Legal</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-4 border border-[#0A0A0A]/10">
                      <span className="flex items-center gap-2 text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1"><Briefcase size={10}/> Experience</span>
                      <span className="text-sm font-medium text-[#0A0A0A]">{selectedCollab.experience}</span>
                    </div>
                    <div className="bg-white p-4 border border-[#0A0A0A]/10">
                      <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">GST Registered</span>
                      <span className={`text-sm font-bold ${selectedCollab.hasGST === "YES" ? "text-green-600" : "text-red-500"}`}>{selectedCollab.hasGST}</span>
                    </div>
                    <div className="bg-white p-4 border border-[#0A0A0A]/10">
                      <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Firm Registered</span>
                      <span className={`text-sm font-bold ${selectedCollab.hasFirmReg === "YES" ? "text-green-600" : "text-red-500"}`}>{selectedCollab.hasFirmReg}</span>
                    </div>
                  </div>
                </div>

                {/* Location Block */}
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-4 border-b border-[#0A0A0A]/10 pb-2">Physical Location</h4>
                  <div className="flex items-start gap-3 bg-white p-6 border border-[#0A0A0A]/10">
                    <MapPin size={16} className="text-[#0A0A0A]/40 mt-1"/>
                    <div>
                      <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Full Shop/Atelier Address</span>
                      <span className="text-sm font-medium text-[#0A0A0A] leading-relaxed whitespace-pre-wrap">{selectedCollab.address}</span>
                    </div>
                  </div>
                </div>

              </div>
              
              {/* Modal Footer Actions */}
              <div className="p-6 border-t border-[#0A0A0A]/10 bg-white flex gap-4 z-10">
                <button onClick={() => setSelectedCollab(null)} className="flex-1 bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] py-4 text-[10px] font-bold uppercase tracking-[0.3em] hover:border-[#0A0A0A] transition-colors">
                  Close Portfolio
                </button>
                {selectedCollab.status === "pending" && (
                  <button onClick={() => handleApprove(selectedCollab.id, selectedCollab.brandName)} className="flex-1 bg-[#0A0A0A] text-white py-4 text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#0A0A0A]/90 transition-colors shadow-lg">
                    Approve Partner
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}