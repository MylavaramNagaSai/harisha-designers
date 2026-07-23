"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  UserCheck, Clock, ShieldAlert, ArrowUpRight, Loader2, 
  X, Mail, Phone, MapPin, Briefcase, FileText, KeyRound, Trash2, Check, Shield, Eye, EyeOff
} from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, updateDoc, deleteDoc } from "firebase/firestore";

// --- Define the available access modules ---
const PERMISSION_MODULES = [
  { id: "module_women", label: "Women's Wear" },
  { id: "module_men", label: "Men's Wear" },
  { id: "module_kids", label: "Kids Collection" },
  { id: "module_designer", label: "Designer Studio" },
  { id: "module_accessories", label: "Accessories" },
  { id: "module_orders", label: "Order Fulfillment" }
];

export default function CollabDashboard() {
  const [activeTab, setActiveTab] = useState<"pending" | "active">("pending");
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal States
  const [selectedCollab, setSelectedCollab] = useState<any | null>(null); 
  const [provisionCollab, setProvisionCollab] = useState<any | null>(null); 
  
  // Provisioning Form State
  const [provisionPassword, setProvisionPassword] = useState("");
  const [isApproving, setIsApproving] = useState(false);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  // --- NEW: State for editing an ACTIVE partner's roles & password ---
  const [editPermissions, setEditPermissions] = useState<string[]>([]);
  const [editPassword, setEditPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isUpdatingRoles, setIsUpdatingRoles] = useState(false);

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

  // Open the Review Modal & Seed existing permissions + password
  const handleOpenReview = (collab: any) => {
    setSelectedCollab(collab);
    setEditPermissions(collab.permissions || []);
    setEditPassword(collab.password || ""); // Seed the existing password
    setShowPassword(false);
  };

  // Open the provisioning modal
  const openProvisionModal = (collab: any) => {
    setSelectedCollab(null); 
    setProvisionPassword("");
    setSelectedPermissions([]); 
    setProvisionCollab(collab);
  };

  // Toggle checkbox logic for Provisioning
  const togglePermission = (id: string) => {
    setSelectedPermissions((prev) => 
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  // Toggle checkbox logic for Editing Roles
  const toggleEditPermission = (id: string) => {
    setEditPermissions((prev) => 
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  // Handle saving modified roles and password for active partners
  const handleUpdateRoles = async () => {
    if (!selectedCollab) return;
    if (editPermissions.length === 0) {
      alert("Please assign at least one permission module.");
      return;
    }
    if (!editPassword || editPassword.length < 6) {
      alert("Please provide a valid assigned password (minimum 6 characters).");
      return;
    }
    
    setIsUpdatingRoles(true);
    try {
      await updateDoc(doc(db, "collab_applications", selectedCollab.id), {
        permissions: editPermissions,
        password: editPassword // Update the password in Firestore
      });
      
      // Instantly update the local modal state so the UI feels fast
      setSelectedCollab({ ...selectedCollab, permissions: editPermissions, password: editPassword });
      fetchApplications(); // Refresh the list in the background
    } catch (error) {
      console.error("Error updating roles & password:", error);
      alert("Failed to update access settings.");
    } finally {
      setIsUpdatingRoles(false);
    }
  };

  // Handle final submission to Firebase (Approval)
  const confirmProvision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!provisionCollab) return;
    
    if (selectedPermissions.length === 0) {
      alert("Please assign at least one permission module before approving.");
      return;
    }
    
    setIsApproving(true);
    try {
      await updateDoc(doc(db, "collab_applications", provisionCollab.id), {
        status: "approved",
        password: provisionPassword,
        permissions: selectedPermissions,
        approvedAt: new Date().toISOString()
      });
      
      setProvisionCollab(null); 
      fetchApplications(); 
    } catch (error) {
      console.error("Error approving partner:", error);
      alert("Failed to provision credentials.");
    } finally {
      setIsApproving(false);
    }
  };

  // Handle Deletion / Termination
  const handleDelete = async (id: string, brandName: string) => {
    if (window.confirm(`CRITICAL ACTION: Are you absolutely sure you want to permanently terminate the partnership with ${brandName}? This will immediately revoke their portal access and delete their data.`)) {
      try {
        await deleteDoc(doc(db, "collab_applications", id));
        if (selectedCollab?.id === id) setSelectedCollab(null);
        fetchApplications(); 
      } catch (error) {
        console.error("Error deleting partner:", error);
        alert("Failed to terminate collaboration. Please check your permissions.");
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
                      <button onClick={() => handleDelete(collab.id, collab.brandName)} className="flex-shrink-0 border border-red-200 text-red-600 hover:bg-red-50 py-3 px-4 transition-colors">
                        <Trash2 size={16} />
                      </button>
                      <button onClick={() => handleOpenReview(collab)} className="flex-1 border border-[#0A0A0A]/20 text-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.2em] py-3 hover:bg-[#0A0A0A]/5 transition-colors">
                        Review
                      </button>
                      <button onClick={() => openProvisionModal(collab)} className="flex-1 bg-[#0A0A0A] text-white text-[9px] font-bold uppercase tracking-[0.2em] py-3 hover:bg-[#0A0A0A]/90 transition-colors shadow-sm">
                        Approve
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
                      
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleDelete(collab.id, collab.brandName)} 
                          title="Terminate Partnership"
                          className="text-red-500/60 hover:text-red-600 transition-colors bg-red-50 hover:bg-red-100 p-2 rounded-full"
                        >
                          <Trash2 size={14} />
                        </button>
                        <button 
                          onClick={() => handleOpenReview(collab)} 
                          title="View Portfolio & Roles"
                          className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors bg-[#0A0A0A]/5 hover:bg-[#0A0A0A]/10 p-2 rounded-full"
                        >
                          <ArrowUpRight size={14} />
                        </button>
                      </div>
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

      {/* --- POPUP MODAL 1: REVIEW PORTFOLIO & ASSIGNED ROLES --- */}
      <AnimatePresence>
        {selectedCollab && (
          <div className="fixed inset-0 z-40 flex items-center justify-center p-4 md:p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedCollab(null)} className="absolute inset-0 bg-[#0A0A0A]/40 backdrop-blur-sm cursor-pointer" />
            
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="relative w-full max-w-3xl bg-white shadow-2xl border border-[#0A0A0A]/10 flex flex-col max-h-[90vh] overflow-hidden">
              <div className="flex justify-between items-center p-8 border-b border-[#0A0A0A]/10 bg-white z-10">
                <div>
                  <h2 className="text-2xl font-light uppercase tracking-[0.15em] text-[#0A0A0A]">
                    {selectedCollab.brandName}
                  </h2>
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-1 flex items-center gap-2">
                    <FileText size={10}/> Application ID: {selectedCollab.id} • Status: {selectedCollab.status}
                  </p>
                </div>
                <button onClick={() => setSelectedCollab(null)} className="p-3 hover:bg-[#0A0A0A]/5 rounded-full transition-colors text-[#0A0A0A]/60 hover:text-[#0A0A0A]">
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 overflow-y-auto flex-1 bg-[#FAFAFA] flex flex-col gap-10">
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

                {/* --- NEW: PORTAL ACCESS & SECURITY --- */}
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-4 border-b border-[#0A0A0A]/10 pb-2">Portal Access & Security</h4>
                  <div className="flex items-center border border-[#0A0A0A]/10 p-4 rounded-sm bg-white focus-within:border-[#0A3622] transition-colors">
                    <div className="w-8 h-8 rounded-full bg-[#0A3622]/5 flex items-center justify-center text-[#0A3622] mr-4 shrink-0">
                      <KeyRound size={14} />
                    </div>
                    <div className="flex flex-col flex-1">
                      <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Assigned Password</span>
                      <div className="flex items-center justify-between">
                        <input
                          type={showPassword ? "text" : "password"}
                          value={editPassword}
                          onChange={(e) => setEditPassword(e.target.value)}
                          placeholder="Assign a secure password..."
                          className="text-xs font-bold tracking-widest text-[#0A0A0A] bg-transparent outline-none w-full placeholder:text-[#0A0A0A]/20 placeholder:font-normal placeholder:tracking-normal"
                        />
                        <button 
                          type="button" 
                          onClick={() => setShowPassword(!showPassword)} 
                          className="text-[#0A0A0A]/40 hover:text-[#0A3622] transition-colors"
                        >
                          {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                    </div>
                  </div>
                  <p className="text-[8px] text-[#0A0A0A]/40 uppercase tracking-widest mt-2">
                    Updating this sets the collaborator's login credentials for the atelier portal.
                  </p>
                </div>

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

                {/* --- ASSIGNED ROLES AND MODIFICATIONS --- */}
                {selectedCollab.status === "approved" && (
                  <div>
                    <div className="flex justify-between items-end mb-4 border-b border-[#0A0A0A]/10 pb-2">
                      <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 flex items-center gap-2">
                        <Shield size={12} /> Assigned Module Access
                      </h4>
                      <button 
                        onClick={handleUpdateRoles}
                        disabled={isUpdatingRoles || editPermissions.length === 0 || !editPassword || editPassword.length < 6}
                        className="text-[9px] font-bold uppercase tracking-[0.2em] bg-[#0A0A0A] text-white px-6 py-3 hover:bg-[#1A1A1A] transition-colors disabled:opacity-50 flex items-center gap-2 shadow-md rounded-sm"
                      >
                        {isUpdatingRoles ? <Loader2 size={12} className="animate-spin" /> : "Save Changes"}
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {PERMISSION_MODULES.map((module) => {
                        const isSelected = editPermissions.includes(module.id);
                        return (
                          <label 
                            key={module.id} 
                            className={`flex items-center gap-3 cursor-pointer group bg-white p-4 border transition-colors ${isSelected ? 'border-[#0A3622]/30' : 'border-[#0A0A0A]/10'}`}
                            onClick={(e) => {
                              e.preventDefault(); 
                              toggleEditPermission(module.id);
                            }}
                          >
                            <div className={`w-4 h-4 border rounded-sm flex items-center justify-center transition-colors shrink-0 ${
                              isSelected 
                                ? 'bg-[#0A0A0A] border-[#0A0A0A]' 
                                : 'border-[#0A0A0A]/20 group-hover:border-[#0A0A0A]/50 bg-transparent'
                            }`}>
                              {isSelected && <Check size={10} className="text-[#FAFAFA]" strokeWidth={3} />}
                            </div>
                            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mt-0.5">
                              {module.label}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    {editPermissions.length === 0 && (
                      <p className="text-[8px] font-bold uppercase tracking-widest text-red-500 mt-3">
                        * You must assign at least one module.
                      </p>
                    )}
                  </div>
                )}
              </div>
              
              <div className="p-6 border-t border-[#0A0A0A]/10 bg-white flex gap-4 z-10 shrink-0">
                <button onClick={() => setSelectedCollab(null)} className="flex-1 bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] py-4 text-[10px] font-bold uppercase tracking-[0.3em] hover:border-[#0A0A0A] transition-colors">
                  Close Portfolio
                </button>

                {/* Conditional Actions based on Status */}
                {selectedCollab.status === "pending" && (
                  <button onClick={() => openProvisionModal(selectedCollab)} className="flex-1 bg-[#0A0A0A] text-white py-4 text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#0A0A0A]/90 transition-colors shadow-lg">
                    Approve Partner
                  </button>
                )}
                {selectedCollab.status === "approved" && (
                  <button onClick={() => handleDelete(selectedCollab.id, selectedCollab.brandName)} className="flex-1 bg-red-50 text-red-600 py-4 text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-red-100 transition-colors border border-red-200">
                    Terminate Partnership
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- POPUP MODAL 2: SECURE PROVISIONING --- */}
      <AnimatePresence>
        {provisionCollab && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setProvisionCollab(null)} className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer" />

            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative bg-white w-full max-w-lg shadow-2xl border border-[#0A0A0A]/10 z-10 flex flex-col max-h-[90vh]">
              
              <div className="px-8 py-6 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-[#FAFAFA] shrink-0">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">Provision Credentials</h2>
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-1">
                    Approving: {provisionCollab.brandName}
                  </p>
                </div>
                <button onClick={() => setProvisionCollab(null)} className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors">
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>

              <div className="overflow-y-auto custom-scrollbar flex-1">
                <form id="provision-form" onSubmit={confirmProvision} className="p-8 flex flex-col gap-8">
                  <div className="p-4 bg-[#F4F4F4] border border-[#0A0A0A]/5 text-[10px] text-[#0A0A0A]/60 leading-relaxed uppercase tracking-wider">
                    Upon approval, this collaborator will be granted immediate access to the B2B portal. An automated email containing these credentials will be dispatched.
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-2">
                      <Mail size={12} /> Assigned Username (Locked)
                    </label>
                    <input type="email" disabled value={provisionCollab.email} className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3 px-4 text-xs font-bold tracking-wide text-[#0A0A0A]/50 cursor-not-allowed rounded-sm" />
                  </div>

                  <div className="flex flex-col gap-2 relative group">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] flex items-center gap-2">
                      <KeyRound size={12} /> Initial Password Assignment
                    </label>
                    <input required type="text" placeholder="ENTER SECURE PASSWORD" value={provisionPassword} onChange={(e) => setProvisionPassword(e.target.value)} className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 px-2 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/30 outline-none focus:border-[#0A0A0A] transition-colors" />
                  </div>

                  {/* --- MODULE ACCESS CONTROL CHECKBOXES --- */}
                  <div className="pt-2">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 block mb-4">
                      Assign Module Access
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {PERMISSION_MODULES.map((module) => {
                        const isSelected = selectedPermissions.includes(module.id);
                        return (
                          <label 
                            key={module.id} 
                            className="flex items-center gap-3 cursor-pointer group"
                            onClick={(e) => {
                              e.preventDefault(); 
                              togglePermission(module.id);
                            }}
                          >
                            <div className={`w-4 h-4 border rounded-sm flex items-center justify-center transition-colors ${
                              isSelected 
                                ? 'bg-[#0A0A0A] border-[#0A0A0A]' 
                                : 'border-[#0A0A0A]/20 group-hover:border-[#0A0A0A]/50 bg-transparent'
                            }`}>
                              {isSelected && <Check size={10} className="text-[#FAFAFA]" strokeWidth={3} />}
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mt-0.5">
                              {module.label}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    {selectedPermissions.length === 0 && (
                      <p className="text-[8px] font-bold uppercase tracking-widest text-red-500 mt-4">
                        * You must assign at least one module.
                      </p>
                    )}
                  </div>
                </form>
              </div>

              <div className="p-6 border-t border-[#0A0A0A]/10 bg-[#FAFAFA] flex gap-4 shrink-0">
                <button type="button" onClick={() => setProvisionCollab(null)} className="flex-1 py-4 bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-white transition-colors rounded-sm">
                  Cancel
                </button>
                <button 
                  form="provision-form"
                  type="submit" 
                  disabled={isApproving || provisionPassword.length < 6 || selectedPermissions.length === 0} 
                  className="flex-1 py-4 bg-[#0A0A0A] text-white text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex justify-center items-center gap-2 disabled:opacity-50 rounded-sm shadow-xl"
                >
                  {isApproving ? <Loader2 size={14} className="animate-spin" /> : "Confirm Approval"}
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}