"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  UserCheck, Clock, ShieldAlert, ArrowUpRight, Loader2, 
  X, Mail, Phone, MapPin, Briefcase, FileText, KeyRound, 
  Trash2, Eye, EyeOff, ShieldCheck, AlertTriangle, CheckCircle2, Percent 
} from "lucide-react";
import { collection, getDocs, doc, updateDoc, deleteDoc } from "firebase/firestore";

// Helper: Get the NEXT March 31st (Financial Year End)
const getNextMarch31 = () => {
  const now = new Date();
  let targetYear = now.getFullYear();
  if (now.getMonth() > 2 || (now.getMonth() === 2 && now.getDate() >= 31)) {
    targetYear++;
  }
  return new Date(targetYear, 2, 31, 23, 59, 59).getTime(); 
};

export default function CollabDashboard() {
  const [activeTab, setActiveTab] = useState<"pending" | "active" | "renewals">("pending");
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal States
  const [selectedCollab, setSelectedCollab] = useState<any | null>(null); 
  const [confirmRenewCollab, setConfirmRenewCollab] = useState<any | null>(null);
  const [confirmDeleteCollab, setConfirmDeleteCollab] = useState<{ id: string; name: string } | null>(null);
  
  // Toast State (Replaces all native browser alerts)
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Unified Security & Legal State
  const [editPassword, setEditPassword] = useState("");
  const [editCommission, setEditCommission] = useState("15");
  const [showPassword, setShowPassword] = useState(false);
  
  // Loading Spinners
  const [isApproving, setIsApproving] = useState(false);
  const [isUpdatingSecurity, setIsUpdatingSecurity] = useState(false);
  const [isUpdatingSubscription, setIsUpdatingSubscription] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchApplications = async () => {
    setIsLoading(true);
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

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
      showToast("Failed to sync collaborator network.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Timer Logic
  useEffect(() => {
    const timer = setInterval(() => {
      const target = getNextMarch31();
      const now = new Date().getTime();
      const difference = target - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Custom Modal Subscription Renewal Logic
  const handleRenewSubscription = async () => {
    if (!confirmRenewCollab) return;
    
    const collabId = confirmRenewCollab.id;
    const collabName = confirmRenewCollab.brandName || confirmRenewCollab.name || "Partner";
    setIsUpdatingSubscription(collabId);
    
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const newValidUntil = new Date(getNextMarch31()).toISOString();
      
      await updateDoc(doc(db, "collab_applications", collabId), {
        subscriptionValidUntil: newValidUntil
      });

      setApplications(applications.map(c => 
        c.id === collabId ? { ...c, subscriptionValidUntil: newValidUntil } : c
      ));

      setConfirmRenewCollab(null);
      showToast(`${collabName} subscription renewed until March 31st.`);
    } catch (error) {
      console.error("Error renewing subscription:", error);
      showToast("Failed to update subscription status.", "error");
    } finally {
      setIsUpdatingSubscription(null);
    }
  };

  const handleOpenReview = (collab: any) => {
    setSelectedCollab(collab);
    setEditPassword(collab.password || ""); 
    setEditCommission(collab.commissionRate?.toString() || "15"); 
    setShowPassword(false);
  };

  const handleApprovePartner = async () => {
    if (!selectedCollab) return;
    if (!editPassword || editPassword.length < 6) {
      showToast("Assign a secure password (minimum 6 characters) before approving.", "error");
      return;
    }
    
    setIsApproving(true);
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      await updateDoc(doc(db, "collab_applications", selectedCollab.id), {
        status: "approved",
        password: editPassword,
        commissionRate: Number(editCommission),
        permissions: [], 
        approvedAt: new Date().toISOString(),
        subscriptionValidUntil: new Date(getNextMarch31()).toISOString() 
      });
      
      showToast(`${selectedCollab.brandName || "Partner"} approved & portal provisioned.`);
      setSelectedCollab(null); 
      fetchApplications(); 
    } catch (error) {
      console.error("Error approving partner:", error);
      showToast("Failed to provision partner credentials.", "error");
    } finally {
      setIsApproving(false);
    }
  };

  const handleUpdateSecurity = async () => {
    if (!selectedCollab) return;
    if (!editPassword || editPassword.length < 6) {
      showToast("Please provide a valid assigned password (minimum 6 characters).", "error");
      return;
    }
    
    setIsUpdatingSecurity(true);
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      await updateDoc(doc(db, "collab_applications", selectedCollab.id), {
        password: editPassword,
        commissionRate: Number(editCommission)
      });
      
      setSelectedCollab({ 
        ...selectedCollab, 
        password: editPassword, 
        commissionRate: Number(editCommission) 
      });
      showToast("Security & commission settings saved.");
      fetchApplications(); 
    } catch (error) {
      console.error("Error updating security:", error);
      showToast("Failed to update security settings.", "error");
    } finally {
      setIsUpdatingSecurity(false);
    }
  };

  // Opens consistent custom termination popup
  const handleDeleteRequest = (id: string, brandName: string) => {
    setConfirmDeleteCollab({ id, name: brandName || "Unknown Partner" });
  };

  // Executes deletion after user confirms in custom modal
  const handleConfirmDelete = async () => {
    if (!confirmDeleteCollab) return;

    setIsDeleting(true);
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      await deleteDoc(doc(db, "collab_applications", confirmDeleteCollab.id));
      if (selectedCollab?.id === confirmDeleteCollab.id) setSelectedCollab(null);
      showToast(`Partnership with ${confirmDeleteCollab.name} permanently terminated.`);
      setConfirmDeleteCollab(null);
      fetchApplications();
    } catch (error) {
      console.error("Error deleting partner:", error);
      showToast("Failed to terminate collaboration.", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  const pendingApps = applications.filter(app => app.status === "pending");
  const activeApps = applications.filter(app => app.status === "approved" || app.status === "ACTIVE");

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} 
      className="max-w-[1600px] 2xl:max-w-[2000px] mx-auto w-full pb-20 relative"
    >
      {/* CONSISTENT ATELIER TOAST */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            className={`fixed bottom-8 right-8 z-[600] flex items-center gap-3 px-6 py-4 rounded-sm shadow-2xl text-[10px] font-bold uppercase tracking-widest text-white ${
              toast.type === "success" ? "bg-[#0A3622]" : "bg-red-600"
            }`}
          >
            {toast.type === "success" ? <CheckCircle2 size={16} /> : <ShieldAlert size={16} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLUID HEADER */}
      <header className="mb-6 md:mb-10 flex flex-col md:flex-row md:justify-between md:items-end gap-6 border-b border-[#0A0A0A]/10 pb-6 md:pb-8">
        <div>
          <h2 className="text-2xl md:text-3xl lg:text-4xl 2xl:text-5xl font-light tracking-[0.2em] uppercase mb-2 md:mb-4 text-[#0A0A0A]">
            Collaborator Hub
          </h2>
          <p className="text-[9px] md:text-[10px] 2xl:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Manage third-party seller applications and active atelier partnerships.
          </p>
        </div>
        
        {/* Responsive Stats Box */}
        <div className="grid grid-cols-2 divide-x divide-[#0A0A0A]/10 border border-[#0A0A0A]/10 md:border-none md:divide-none md:flex md:gap-8 w-full md:w-auto mt-2 md:mt-0 rounded-sm bg-white md:bg-transparent">
          <div className="p-4 md:p-0 flex flex-col items-center md:items-end">
            <span className="text-2xl md:text-xl lg:text-2xl font-light text-[#0A0A0A] mb-0.5">{pendingApps.length}</span>
            <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 text-center md:text-right">Pending Review</span>
          </div>
          <div className="p-4 md:p-0 flex flex-col items-center md:items-end md:border-l md:border-[#0A0A0A]/10 md:pl-8">
            <span className="text-2xl md:text-xl lg:text-2xl font-light text-[#0A0A0A] mb-0.5">{activeApps.length}</span>
            <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 text-center md:text-right">Active Partners</span>
          </div>
        </div>
      </header>

      {/* 2x2 MOBILE GRID SEGMENTED TABS -> DESKTOP INLINE TABS */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 border-b-0 md:border-b border-[#0A0A0A]/5 mb-8 md:mb-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 md:flex gap-2 md:gap-8 w-full md:w-auto">
          {[
            { id: "pending", label: "Pending Applications", icon: Clock },
            { id: "active", label: "Active Collaborators", icon: UserCheck },
            { id: "renewals", label: "Platform Renewals", icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center justify-center gap-2 py-3.5 px-4 md:px-0 md:pb-4 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] transition-all relative rounded-sm md:rounded-none border md:border-transparent ${
                  activeTab === tab.id 
                    ? "bg-[#0A0A0A] text-white md:bg-transparent md:text-[#0A0A0A] border-[#0A0A0A] shadow-md md:shadow-none" 
                    : "bg-white text-[#0A0A0A]/40 border-[#0A0A0A]/10 hover:border-[#0A0A0A]/30 md:bg-transparent md:border-transparent hover:text-[#0A0A0A]/60"
                }`}
              >
                <Icon size={14} className="md:w-3 md:h-3" /> 
                {tab.label}
                {/* Desktop underline only */}
                {activeTab === tab.id && (
                  <motion.div 
                    layoutId="collabTabIndicator"
                    className="hidden md:block absolute bottom-0 left-0 w-full h-[1.5px] bg-[#0A0A0A]"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex flex-col justify-center items-center py-24">
          <Loader2 className="animate-spin text-[#0A0A0A]/30 mb-4" size={32} />
          <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Syncing Network...</span>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          
          {/* --- PENDING TAB --- */}
          {activeTab === "pending" && (
            <motion.div key="pending" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }} className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
              {pendingApps.length === 0 ? (
                 <div className="col-span-1 xl:col-span-2 text-center py-20 border border-dashed border-[#0A0A0A]/10 bg-white/50 text-[#0A0A0A]/40 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] rounded-sm">No pending applications.</div>
              ) : (
                pendingApps.map((collab) => (
                  <div key={collab.id} className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow rounded-sm">
                    <div className="flex justify-between items-start mb-6">
                      <div className="pr-4">
                        <h3 className="text-lg md:text-xl lg:text-2xl font-light tracking-wide text-[#0A0A0A] mb-1.5 truncate">{collab.brandName}</h3>
                        <p className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">{collab.phone} <span className="hidden sm:inline">• PENDING APPROVAL</span></p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button 
                          onClick={() => handleDeleteRequest(collab.id, collab.brandName || collab.name)} 
                          title="Delete Application"
                          className="w-8 h-8 rounded-sm md:rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors"
                        >
                          <Trash2 size={12} />
                        </button>
                        <button 
                          onClick={() => handleOpenReview(collab)} 
                          title="Review Portfolio"
                          className="w-8 h-8 rounded-sm md:rounded-full bg-[#0A0A0A]/5 text-[#0A0A0A]/60 flex items-center justify-center hover:bg-[#0A0A0A] hover:text-white transition-colors inline-flex"
                        >
                          <ArrowUpRight size={14} />
                        </button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#0A0A0A]/10 pt-5 md:pt-6 mb-5 md:mb-6">
                      <div>
                        <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1.5">Applicant Email</span>
                        <span className="text-[10px] md:text-xs font-bold text-[#0A0A0A] truncate block pr-4">{collab.email}</span>
                      </div>
                      <div>
                        <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1.5">Legal Status</span>
                        <span className="text-[10px] md:text-xs font-bold text-[#0A0A0A]">
                          GST: <span className={collab.hasGST === "YES" ? "text-green-600" : "text-red-500"}>{collab.hasGST}</span>
                        </span>
                      </div>
                    </div>

                    <button onClick={() => handleOpenReview(collab)} className="w-full border border-[#0A0A0A]/20 text-[#0A0A0A] text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] py-3.5 hover:bg-[#0A0A0A]/5 transition-colors rounded-sm">
                      Review & Approve Access
                    </button>
                  </div>
                ))
              )}
            </motion.div>
          )}

          {/* --- ACTIVE TAB --- */}
          {activeTab === "active" && (
            <motion.div key="active" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }} className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
              {activeApps.length === 0 ? (
                 <div className="col-span-1 xl:col-span-2 text-center py-20 border border-dashed border-[#0A0A0A]/10 bg-white/50 text-[#0A0A0A]/40 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] rounded-sm">No active partners yet.</div>
              ) : (
                activeApps.map((collab) => (
                  <div key={collab.id} className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow rounded-sm">
                    
                    <div className="flex justify-between items-start mb-6">
                      <div className="pr-4">
                        <h3 className="text-lg md:text-xl lg:text-2xl font-light tracking-wide text-[#0A0A0A] mb-1.5 truncate">{collab.brandName || collab.name}</h3>
                        <p className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">{collab.phone} <span className="hidden sm:inline">• ACTIVE PARTNER</span></p>
                      </div>
                      
                      <div className="flex gap-2 shrink-0">
                        <button 
                          onClick={() => handleDeleteRequest(collab.id, collab.brandName || collab.name)} 
                          title="Terminate Partnership"
                          className="w-8 h-8 rounded-sm md:rounded-full bg-red-50 text-red-400 flex items-center justify-center hover:bg-red-100 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={12} />
                        </button>
                        <a 
                          href={`/admin/dashboard/collab/${collab.id}`}
                          title="View Full Partner Dossier"
                          className="w-8 h-8 rounded-sm md:rounded-full bg-[#0A0A0A]/5 text-[#0A0A0A]/60 flex items-center justify-center hover:bg-[#0A0A0A] hover:text-white transition-colors inline-flex"
                        >
                          <ArrowUpRight size={14} />
                        </a>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#0A0A0A]/10 pt-5 md:pt-6 mb-5 md:mb-6">
                      <div>
                        <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1.5">Assigned Email</span>
                        <span className="text-[10px] md:text-xs font-bold text-[#0A0A0A] truncate block pr-4">{collab.email}</span>
                      </div>
                      <div>
                        <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1.5">Commission Rate</span>
                        <span className="text-[10px] md:text-xs font-bold text-[#0A0A0A]">{collab.commissionRate || "15"}%</span>
                      </div>
                    </div>
                    
                    <button onClick={() => handleOpenReview(collab)} className="w-full border border-[#0A0A0A]/20 text-[#0A0A0A] text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] py-3.5 hover:bg-[#0A0A0A]/5 transition-colors rounded-sm">
                      Security & Legal Settings
                    </button>

                  </div>
                ))
              )}
            </motion.div>
          )}

          {/* --- RENEWALS TAB --- */}
          {activeTab === "renewals" && (
            <motion.div key="renewals" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }} className="flex flex-col gap-6 md:gap-8">
              
              <div className="bg-[#0A0A0A] text-white p-6 md:p-8 lg:p-10 rounded-sm shadow-xl flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6 md:gap-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none hidden md:block">
                  <ShieldCheck size={160} />
                </div>
                
                <div className="relative z-10 w-full xl:max-w-md">
                  <h2 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#F2A900] mb-2 md:mb-3 flex items-center gap-2">
                    <Clock size={14} /> Financial Year End Deadline
                  </h2>
                  <p className="text-2xl md:text-3xl lg:text-4xl font-light tracking-wide mb-2 md:mb-3">March 31st Renewal</p>
                  <p className="text-[9px] md:text-[10px] text-white/60 tracking-widest leading-relaxed uppercase font-medium">
                    Collaborators who fail to pay their yearly platform fee before the timer expires will be automatically locked out of their dashboard. Their products will remain intact.
                  </p>
                </div>

                <div className="relative z-10 flex gap-2 sm:gap-4 bg-white/5 p-4 sm:p-6 rounded-sm border border-white/10 backdrop-blur-md w-full xl:w-auto justify-center">
                  <div className="flex flex-col items-center">
                    <span className="text-3xl sm:text-4xl font-light text-white w-10 sm:w-14 text-center">{String(timeLeft.days).padStart(2, '0')}</span>
                    <span className="text-[6px] sm:text-[7px] font-bold uppercase tracking-[0.2em] text-white/40 mt-1 sm:mt-2">Days</span>
                  </div>
                  <span className="text-xl sm:text-2xl font-light text-white/20 mt-1">:</span>
                  <div className="flex flex-col items-center">
                    <span className="text-3xl sm:text-4xl font-light text-white w-10 sm:w-14 text-center">{String(timeLeft.hours).padStart(2, '0')}</span>
                    <span className="text-[6px] sm:text-[7px] font-bold uppercase tracking-[0.2em] text-white/40 mt-1 sm:mt-2">Hours</span>
                  </div>
                  <span className="text-xl sm:text-2xl font-light text-white/20 mt-1">:</span>
                  <div className="flex flex-col items-center">
                    <span className="text-3xl sm:text-4xl font-light text-white w-10 sm:w-14 text-center">{String(timeLeft.minutes).padStart(2, '0')}</span>
                    <span className="text-[6px] sm:text-[7px] font-bold uppercase tracking-[0.2em] text-white/40 mt-1 sm:mt-2">Mins</span>
                  </div>
                  <span className="text-xl sm:text-2xl font-light text-white/20 mt-1">:</span>
                  <div className="flex flex-col items-center">
                    <span className="text-3xl sm:text-4xl font-light text-[#F2A900] w-10 sm:w-14 text-center">{String(timeLeft.seconds).padStart(2, '0')}</span>
                    <span className="text-[6px] sm:text-[7px] font-bold uppercase tracking-[0.2em] text-[#F2A900]/60 mt-1 sm:mt-2">Secs</span>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm overflow-hidden">
                <div className="p-4 md:p-6 border-b border-[#0A0A0A]/10 bg-[#FAF8F5]">
                  <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Active Partner Subscriptions</h3>
                </div>
                
                {/* Mobile Stacked Cards */}
                <div className="flex flex-col lg:hidden p-4 gap-4">
                  {activeApps.length === 0 ? (
                    <div className="py-10 text-center text-[9px] md:text-[10px] uppercase tracking-widest text-[#0A0A0A]/40 font-bold border border-dashed border-[#0A0A0A]/20 bg-white/50 rounded-sm">No active partners to manage.</div>
                  ) : (
                    activeApps.map(collab => {
                      const validUntilDate = collab.subscriptionValidUntil ? new Date(collab.subscriptionValidUntil) : new Date(0);
                      const isExpired = validUntilDate < new Date();
                      const displayDate = collab.subscriptionValidUntil ? validUntilDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : "Never Paid";

                      return (
                        <div key={collab.id} className="border border-[#0A0A0A]/10 p-4 rounded-sm bg-white flex flex-col gap-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="text-xs font-bold text-[#0A0A0A] uppercase tracking-widest mb-1">{collab.name || collab.brandName || "Unknown"}</h4>
                              <span className="text-[8px] font-medium text-[#0A0A0A]/60 uppercase tracking-widest">Valid Until: {displayDate}</span>
                            </div>
                            {isExpired ? (
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-red-50 border border-red-200 text-[7px] font-bold uppercase tracking-widest text-red-600">
                                <AlertTriangle size={8} /> Payment Due
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-[#0A3622]/10 border border-[#0A3622]/20 text-[7px] font-bold uppercase tracking-widest text-[#0A3622]">
                                <CheckCircle2 size={8} /> Active
                              </span>
                            )}
                          </div>
                          <button
                            onClick={() => setConfirmRenewCollab(collab)}
                            disabled={isUpdatingSubscription === collab.id || (!isExpired && collab.subscriptionValidUntil)} 
                            className="w-full py-2.5 bg-[#0A0A0A] text-white text-[8px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm disabled:opacity-30 disabled:hover:bg-[#0A0A0A] flex items-center justify-center gap-2"
                          >
                            {isUpdatingSubscription === collab.id ? <Loader2 size={12} className="animate-spin" /> : "Log Payment & Renew"}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Desktop Data Table */}
                <div className="hidden lg:block overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[800px]">
                    <thead>
                      <tr className="border-b border-[#0A0A0A]/5 bg-[#FAF8F5]/50">
                        <th className="py-4 px-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Partner Name</th>
                        <th className="py-4 px-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Valid Until</th>
                        <th className="py-4 px-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Status</th>
                        <th className="py-4 px-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0A0A0A]/5">
                      {activeApps.length === 0 ? (
                        <tr><td colSpan={4} className="py-10 text-center text-[10px] uppercase tracking-widest text-[#0A0A0A]/40 font-bold">No active partners to manage.</td></tr>
                      ) : (
                        activeApps.map(collab => {
                          const validUntilDate = collab.subscriptionValidUntil ? new Date(collab.subscriptionValidUntil) : new Date(0);
                          const isExpired = validUntilDate < new Date();
                          const displayDate = collab.subscriptionValidUntil ? validUntilDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : "Never Paid";

                          return (
                            <tr key={collab.id} className="hover:bg-[#FAF8F5] transition-colors">
                              <td className="py-5 px-6 text-xs font-bold text-[#0A0A0A] uppercase tracking-widest">
                                {collab.name || collab.brandName || "Unknown"}
                              </td>
                              <td className="py-5 px-6 text-xs font-medium text-[#0A0A0A]/60 uppercase tracking-widest">
                                {displayDate}
                              </td>
                              <td className="py-5 px-6">
                                {isExpired ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-red-50 border border-red-200 text-[8px] font-bold uppercase tracking-widest text-red-600">
                                    <AlertTriangle size={10} /> Payment Due
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#0A3622]/10 border border-[#0A3622]/20 text-[8px] font-bold uppercase tracking-widest text-[#0A3622]">
                                    <CheckCircle2 size={10} /> Active
                                  </span>
                                )}
                              </td>
                              <td className="py-5 px-6 text-right">
                                <button
                                  onClick={() => setConfirmRenewCollab(collab)}
                                  disabled={isUpdatingSubscription === collab.id || (!isExpired && collab.subscriptionValidUntil)} 
                                  className="px-5 py-2.5 bg-[#0A0A0A] text-white text-[8px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm disabled:opacity-30 disabled:hover:bg-[#0A0A0A]"
                                >
                                  {isUpdatingSubscription === collab.id ? <Loader2 size={12} className="animate-spin inline" /> : "Log Payment & Renew"}
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      )}

      {/* --- POPUP MODAL 1: REVIEW PORTFOLIO, SECURITY & APPROVAL --- */}
      <AnimatePresence>
        {selectedCollab && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedCollab(null)} className="absolute inset-0 bg-[#0A0A0A]/60 backdrop-blur-sm cursor-pointer" />
            
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 50 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 50 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="relative w-full max-w-3xl bg-white shadow-2xl border border-[#0A0A0A]/10 flex flex-col max-h-[90vh] sm:max-h-[90vh] overflow-hidden sm:rounded-sm">
              
              {/* Modal Header */}
              <div className="flex justify-between items-start md:items-center p-5 md:p-8 border-b border-[#0A0A0A]/10 bg-white z-10 shrink-0 gap-4">
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl md:text-2xl font-light uppercase tracking-[0.15em] text-[#0A0A0A] truncate">
                    {selectedCollab.brandName}
                  </h2>
                  <p className="text-[7px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-1 flex flex-wrap items-center gap-1.5 md:gap-2">
                    <FileText size={10} className="hidden sm:block"/> <span className="truncate max-w-[150px] sm:max-w-none">ID: {selectedCollab.id}</span> <span className="hidden sm:inline">•</span> Status: {selectedCollab.status}
                  </p>
                </div>
                <button onClick={() => setSelectedCollab(null)} className="p-2 hover:bg-[#0A0A0A]/5 rounded-sm transition-colors text-[#0A0A0A]/60 hover:text-[#0A0A0A] shrink-0 border border-transparent hover:border-[#0A0A0A]/10">
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 md:p-8 overflow-y-auto flex-1 bg-[#FAF8F5] flex flex-col gap-8 md:gap-10 custom-scrollbar">
                
                {/* Contact Details */}
                <div>
                  <h4 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-3 md:mb-4 border-b border-[#0A0A0A]/10 pb-2">Contact Details</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 md:p-3 bg-white border border-[#0A0A0A]/10 rounded-sm shadow-sm"><Mail size={14} className="text-[#0A0A0A]/60"/></div>
                      <div className="min-w-0 flex-1">
                        <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-0.5">Email Address</span>
                        <span className="text-xs md:text-sm font-medium text-[#0A0A0A] truncate block">{selectedCollab.email}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 md:p-3 bg-white border border-[#0A0A0A]/10 rounded-sm shadow-sm"><Phone size={14} className="text-[#0A0A0A]/60"/></div>
                      <div className="min-w-0 flex-1">
                        <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-0.5">Phone Number</span>
                        <span className="text-xs md:text-sm font-medium text-[#0A0A0A] truncate block">{selectedCollab.phone}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Portal Access & Security */}
                <div>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mb-3 md:mb-4 border-b border-[#0A0A0A]/10 pb-2 gap-3 sm:gap-0">
                    <h4 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Portal Access & Security</h4>
                    {selectedCollab.status === "approved" && (
                      <button 
                        onClick={handleUpdateSecurity}
                        disabled={isUpdatingSecurity || !editPassword || editPassword.length < 6}
                        className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] bg-[#0A0A0A] text-white px-4 py-2 hover:bg-[#1A1A1A] transition-colors disabled:opacity-50 rounded-sm flex items-center justify-center gap-2 shadow-sm w-full sm:w-auto"
                      >
                        {isUpdatingSecurity ? <Loader2 size={10} className="animate-spin" /> : "Save Changes"}
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Password Input */}
                    <div className="flex items-center border border-[#0A0A0A]/10 p-3 md:p-4 rounded-sm bg-white focus-within:border-[#0A3622] transition-colors shadow-sm">
                      <div className="w-8 h-8 rounded-full bg-[#0A3622]/5 flex items-center justify-center text-[#0A3622] mr-3 md:mr-4 shrink-0">
                        <KeyRound size={12} className="md:w-3.5 md:h-3.5" />
                      </div>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Assigned Password</span>
                        <div className="flex items-center justify-between">
                          <input
                            type={showPassword ? "text" : "password"}
                            value={editPassword}
                            onChange={(e) => setEditPassword(e.target.value)}
                            placeholder="Secure password..."
                            className="text-[10px] md:text-xs font-bold tracking-widest text-[#0A0A0A] bg-transparent outline-none w-full placeholder:text-[#0A0A0A]/20 placeholder:font-normal placeholder:tracking-normal truncate"
                          />
                          <button 
                            type="button" 
                            onClick={() => setShowPassword(!showPassword)} 
                            className="text-[#0A0A0A]/40 hover:text-[#0A3622] transition-colors ml-2 shrink-0 p-1"
                          >
                            {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Commission Rate Input */}
                    <div className="flex items-center border border-[#0A0A0A]/10 p-3 md:p-4 rounded-sm bg-white focus-within:border-[#0A3622] transition-colors shadow-sm">
                      <div className="w-8 h-8 rounded-full bg-[#0A3622]/5 flex items-center justify-center text-[#0A3622] mr-3 md:mr-4 shrink-0">
                        <Percent size={12} className="md:w-3.5 md:h-3.5" />
                      </div>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1 truncate">Harisha Designers Rate</span>
                        <div className="flex items-center justify-between relative">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={editCommission}
                            onChange={(e) => setEditCommission(e.target.value)}
                            placeholder="15"
                            className="text-[10px] md:text-xs font-bold tracking-widest text-[#0A0A0A] bg-transparent outline-none w-full placeholder:text-[#0A0A0A]/20 placeholder:font-normal placeholder:tracking-normal"
                          />
                          <span className="text-[#0A0A0A]/40 text-[10px] md:text-xs font-bold absolute right-0">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Professional & Legal */}
                <div>
                  <h4 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-3 md:mb-4 border-b border-[#0A0A0A]/10 pb-2">Professional & Legal</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
                    <div className="bg-white p-3 md:p-4 border border-[#0A0A0A]/10 rounded-sm shadow-sm">
                      <span className="flex items-center gap-1.5 md:gap-2 text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1"><Briefcase size={10}/> Experience</span>
                      <span className="text-xs md:text-sm font-medium text-[#0A0A0A] truncate block">{selectedCollab.experience}</span>
                    </div>
                    <div className="bg-white p-3 md:p-4 border border-[#0A0A0A]/10 rounded-sm shadow-sm">
                      <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">GST Registered</span>
                      <span className={`text-xs md:text-sm font-bold ${selectedCollab.hasGST === "YES" ? "text-green-600" : "text-red-500"}`}>{selectedCollab.hasGST}</span>
                    </div>
                    <div className="bg-white p-3 md:p-4 border border-[#0A0A0A]/10 rounded-sm shadow-sm">
                      <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Firm Registered</span>
                      <span className={`text-xs md:text-sm font-bold ${selectedCollab.hasFirmReg === "YES" ? "text-green-600" : "text-red-500"}`}>{selectedCollab.hasFirmReg}</span>
                    </div>
                  </div>
                </div>

                {/* Physical Location */}
                <div>
                  <h4 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-3 md:mb-4 border-b border-[#0A0A0A]/10 pb-2">Physical Location</h4>
                  <div className="flex items-start gap-2.5 md:gap-3 bg-white p-4 md:p-6 border border-[#0A0A0A]/10 rounded-sm shadow-sm">
                    <MapPin size={16} className="text-[#0A0A0A]/40 mt-0.5 shrink-0"/>
                    <div className="min-w-0">
                      <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Full Shop/Atelier Address</span>
                      <span className="text-xs md:text-sm font-medium text-[#0A0A0A] leading-relaxed whitespace-pre-wrap break-words">{selectedCollab.address}</span>
                    </div>
                  </div>
                </div>

              </div>
              
              {/* Modal Footer */}
              <div className="p-4 md:p-6 border-t border-[#0A0A0A]/10 bg-white flex flex-col sm:flex-row gap-3 md:gap-4 z-10 shrink-0">
                <button onClick={() => setSelectedCollab(null)} className="w-full sm:flex-1 bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] py-3.5 md:py-4 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#FAF8F5] transition-colors rounded-sm shadow-sm">
                  Close Portfolio
                </button>
                
                {selectedCollab.status === "pending" && (
                  <button 
                    onClick={handleApprovePartner} 
                    disabled={isApproving || !editPassword || editPassword.length < 6}
                    className="w-full sm:flex-1 bg-[#0A0A0A] text-white py-3.5 md:py-4 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#1A1A1A] transition-colors shadow-lg rounded-sm disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isApproving ? <Loader2 size={14} className="animate-spin" /> : "Approve Partner"}
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- POPUP MODAL 2: BEAUTIFUL CONFIRM RENEWAL --- */}
      <AnimatePresence>
        {confirmRenewCollab && (
          <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setConfirmRenewCollab(null)} className="absolute inset-0 bg-[#0A0A0A]/60 backdrop-blur-sm cursor-pointer" />
            
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 50 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 50 }} className="relative bg-white w-full max-w-md shadow-2xl border border-[#0A0A0A]/10 z-10 flex flex-col rounded-sm overflow-hidden mb-4 sm:mb-0">
              <div className="px-5 py-4 md:px-6 md:py-5 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-[#FAF8F5]">
                <div>
                  <h2 className="text-xs md:text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">Confirm Payment</h2>
                  <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-1 truncate max-w-[200px] md:max-w-[250px]">
                    {confirmRenewCollab.brandName || "Partner"}
                  </p>
                </div>
                <button onClick={() => setConfirmRenewCollab(null)} className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors p-1 border border-transparent hover:border-[#0A0A0A]/10 rounded-sm">
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>
              
              <div className="p-5 md:p-6">
                <div className="flex items-start gap-3 md:gap-4 p-4 bg-[#0A3622]/5 border border-[#0A3622]/20 rounded-sm shadow-sm">
                  <ShieldCheck size={20} className="text-[#0A3622] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-[#0A3622] mb-1.5">Platform Fee Logged</p>
                    <p className="text-[9px] md:text-[10px] text-[#0A0A0A]/70 leading-relaxed uppercase tracking-wider">
                      Confirming this action will log the payment and unlock their dashboard access until the NEXT financial year end (March 31st).
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 md:p-5 border-t border-[#0A0A0A]/10 bg-[#FAF8F5] flex flex-col-reverse sm:flex-row gap-3 shrink-0">
                <button type="button" onClick={() => setConfirmRenewCollab(null)} className="w-full sm:flex-1 py-3.5 bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-white transition-colors rounded-sm shadow-sm">
                  Cancel
                </button>
                <button 
                  onClick={handleRenewSubscription} 
                  disabled={isUpdatingSubscription === confirmRenewCollab.id} 
                  className="w-full sm:flex-1 py-3.5 bg-[#0A3622] text-white text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#062115] transition-colors flex justify-center items-center gap-2 disabled:opacity-50 rounded-sm shadow-md"
                >
                  {isUpdatingSubscription === confirmRenewCollab.id ? <Loader2 size={14} className="animate-spin" /> : "Confirm & Renew"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- POPUP MODAL 3: CONSISTENT TERMINATE PARTNERSHIP CONFIRMATION --- */}
      <AnimatePresence>
        {confirmDeleteCollab && (
          <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isDeleting && setConfirmDeleteCollab(null)}
              className="absolute inset-0 bg-[#0A0A0A]/60 backdrop-blur-sm cursor-pointer"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 50 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative bg-white w-full max-w-md shadow-2xl border border-[#0A0A0A]/10 z-10 flex flex-col rounded-sm overflow-hidden mb-4 sm:mb-0"
            >
              {/* Header */}
              <div className="px-5 py-4 md:px-6 md:py-5 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-[#FAF8F5]">
                <div>
                  <h2 className="text-xs md:text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">
                    Terminate Partnership
                  </h2>
                  <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-red-600/80 mt-1 truncate max-w-[220px] md:max-w-[260px]">
                    {confirmDeleteCollab.name}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setConfirmDeleteCollab(null)}
                  className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors p-1 border border-transparent hover:border-[#0A0A0A]/10 rounded-sm disabled:opacity-40"
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 md:p-6">
                <div className="flex items-start gap-3 md:gap-4 p-4 bg-red-50/70 border border-red-200 rounded-sm shadow-sm">
                  <div className="w-9 h-9 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Trash2 size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-red-600 mb-1.5 flex items-center gap-1.5">
                      <AlertTriangle size={12} /> Critical Action
                    </p>
                    <p className="text-[10px] md:text-[11px] text-[#0A0A0A]/75 leading-relaxed">
                      Are you sure you want to permanently terminate the partnership with{" "}
                      <strong className="text-red-600 uppercase">{confirmDeleteCollab.name}</strong>? This will immediately revoke their portal access and permanently delete their collaborator record.
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 md:p-5 border-t border-[#0A0A0A]/10 bg-[#FAF8F5] flex flex-col-reverse sm:flex-row gap-3 shrink-0">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setConfirmDeleteCollab(null)}
                  className="w-full sm:flex-1 py-3.5 bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-white transition-colors rounded-sm shadow-sm disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="w-full sm:flex-1 py-3.5 bg-red-600 text-white text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-red-700 transition-colors flex justify-center items-center gap-2 disabled:opacity-50 rounded-sm shadow-md shadow-red-600/20"
                >
                  {isDeleting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <>
                      <Trash2 size={13} /> Terminate Partner
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}