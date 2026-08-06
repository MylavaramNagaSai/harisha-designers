"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { collection, query, orderBy, getDocs, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { 
  Loader2, PenTool, User, Calendar, Ruler, Image as ImageIcon, Video, ExternalLink, 
  Link as LinkIcon, AlertCircle, Trash2, Edit2, CheckCircle2
} from "lucide-react";

interface BespokeRequest {
  id: string;
  userEmail?: string;
  projectTitle?: string;
  category?: string;
  occasion?: string;
  targetDate?: string;
  description?: string;
  measurements?: any; 
  images?: { type: string; url: string; description?: string }[];
  customerName?: string;
  whatsapp?: string;
  targetDelivery?: string;
  itemSpecs?: string;
  workImages?: { url: string; description?: string }[];
  isPriority?: boolean;
  video?: any;
  status: string;
  designerName?: string;
  designerMobile?: string;
  createdAt: any;
}

// Bulletproof rendering to prevent React crashes from corrupted database objects
const safeRender = (val: any, fallback: string = "") => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string' || typeof val === 'number') return String(val);
  return fallback;
};

export default function CustomDesignInbox() {
  const [requests, setRequests] = useState<BespokeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Assignment Edit State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState("");
  const [editDesigner, setEditDesigner] = useState("");
  const [editMobile, setEditMobile] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      // Dynamically import db to bypass strict static type checking
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const q = query(collection(db, "bespoke_requests"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BespokeRequest[];
      
      // Sort priority to top locally
      fetched.sort((a, b) => (b.isPriority === a.isPriority) ? 0 : b.isPriority ? 1 : -1);
      
      setRequests(fetched);
    } catch (error) {
      console.error("Error fetching bespoke requests:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id: string) => {
    setSaving(true);
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const requestRef = doc(db, "bespoke_requests", id);
      await updateDoc(requestRef, {
        status: editStatus,
        designerName: editDesigner,
        designerMobile: editMobile
      });
      
      setEditingId(null);
      fetchRequests(); 
    } catch (error) {
      console.error("Update failed", error);
      alert("Failed to update assignment.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to permanently delete the submission for "${title}"?`)) {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        await deleteDoc(doc(db, "bespoke_requests", id));
        setRequests(requests.filter(req => req.id !== id));
      } catch (error) {
        console.error("Error deleting request:", error);
        alert("Failed to delete request.");
      }
    }
  };

  const startEdit = (req: BespokeRequest) => {
    setEditingId(req.id);
    setEditStatus(safeRender(req.status, "Pending Review"));
    setEditDesigner(safeRender(req.designerName) === "Pending Assignment" ? "" : safeRender(req.designerName));
    setEditMobile(safeRender(req.designerMobile) === "N/A" ? "" : safeRender(req.designerMobile));
  };

  if (loading) return <div className="h-[60vh] w-full flex justify-center items-center"><Loader2 className="animate-spin text-[#0A0A0A]/40 w-8 h-8" /></div>;

  return (
    <div className="pb-20 w-full max-w-[1600px] 2xl:max-w-[2000px] mx-auto mt-4 md:mt-8">
      
      {/* FLUID HEADER */}
      <header className="mb-8 md:mb-12 border-b border-[#0A0A0A]/10 pb-6 md:pb-8 flex flex-col gap-2 md:gap-3">
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-light tracking-[0.2em] uppercase text-[#0A0A0A]">
          Atelier Submissions
        </h1>
        <p className="text-[9px] md:text-[10px] 2xl:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 leading-relaxed">
          Review Client Sketches, Measurements & Assign Designers
        </p>
      </header>

      <div className="flex flex-col gap-6 md:gap-8">
        {requests.map((req, index) => {
          // --- UNIVERSAL DATA MAPPING ---
          const displayTitle = safeRender(req.projectTitle || req.customerName, "Untitled Request");
          const displayContact = safeRender(req.userEmail || req.whatsapp, "No Contact Provided");
          const displayDate = safeRender(req.targetDate || req.targetDelivery, "Not Specified");
          const displayCategory = safeRender(req.category || (req.isPriority ? "Priority Intake" : "Admin Intake"), "Custom");
          const displayDesc = safeRender(req.description || req.itemSpecs, "No description provided.");
          const displayOccasion = safeRender(req.occasion, "Not specified");

          return (
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: index * 0.05, duration: 0.5 }}
              key={req.id} 
              className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 hover:border-[#0A0A0A]/30 transition-all group relative shadow-sm rounded-sm flex flex-col gap-5 md:gap-6"
            >
              
              {/* TOP BAR: Title & Actions */}
              <div className="flex justify-between items-start border-b border-[#0A0A0A]/5 pb-4 md:pb-5 pr-20 md:pr-24 relative">
                <div>
                  <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1.5 md:mb-2">
                    <h3 className="text-lg md:text-xl font-bold text-[#0A0A0A] tracking-wide">{displayTitle}</h3>
                    <span className="px-2 py-0.5 md:px-2.5 md:py-1 bg-[#0A0A0A] text-white text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] rounded-sm shrink-0">
                      {displayCategory}
                    </span>
                    {req.isPriority && (
                      <span className="bg-red-50 text-red-700 border border-red-200 text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] px-2 py-0.5 md:py-1 rounded-sm flex items-center gap-1 shadow-sm">
                        <AlertCircle size={10} strokeWidth={2.5}/> Priority
                      </span>
                    )}
                  </div>
                  <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex flex-wrap items-center gap-1.5 md:gap-2">
                    <span className="font-mono">{req.id.slice(0, 8)}</span> <span className="hidden sm:inline">•</span> <span className="sm:hidden w-full"></span> 
                    <User size={10} className="md:w-3 md:h-3 shrink-0" /> <span className="truncate max-w-[200px] md:max-w-none">{displayContact}</span>
                  </p>
                </div>

                {/* Action Buttons (Always visible on mobile, hover on desktop) */}
                <div className="absolute top-0 right-0 flex items-center gap-1.5 md:gap-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                  <button onClick={() => startEdit(req)} title="Assign Designer" className="p-2.5 md:p-2.5 bg-white border border-[#0A0A0A]/10 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white transition-all text-[#0A0A0A] rounded-sm shadow-sm">
                    <PenTool size={12} className="md:w-3.5 md:h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(req.id, displayTitle)} title="Delete Request" className="p-2.5 md:p-2.5 bg-white border border-red-200 hover:border-red-600 hover:bg-red-600 hover:text-white transition-all text-red-600 rounded-sm shadow-sm">
                    <Trash2 size={12} className="md:w-3.5 md:h-3.5" />
                  </button>
                </div>
              </div>

              {/* INLINE EDIT ASSIGNMENT (Matches premium design language) */}
              <AnimatePresence>
                {editingId === req.id && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }} 
                    animate={{ opacity: 1, height: 'auto' }} 
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-5 md:p-6 bg-[#0A3622]/5 border border-[#0A3622]/20 rounded-sm flex flex-col lg:flex-row gap-4 md:gap-5 lg:items-end">
                      <div className="flex flex-col gap-2 flex-1 w-full">
                        <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]">Approval Status</label>
                        <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className="w-full py-3 md:py-3 px-3 md:px-4 border border-[#0A3622]/20 text-xs font-bold uppercase tracking-widest outline-none bg-white rounded-sm focus:border-[#0A3622] transition-colors">
                          <option value="Pending Review">Pending Review</option>
                          <option value="Approved - Designer Assigned">Approved - Designer Assigned</option>
                          <option value="In Production">In Production</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-2 flex-1 w-full">
                        <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]">Assigned Designer</label>
                        <input type="text" placeholder="e.g. Master Ramesh" value={editDesigner} onChange={(e) => setEditDesigner(e.target.value)} className="w-full py-3 md:py-3 px-3 md:px-4 border border-[#0A3622]/20 text-xs font-bold tracking-wide outline-none bg-white rounded-sm focus:border-[#0A3622] transition-colors" />
                      </div>
                      <div className="flex flex-col gap-2 flex-1 w-full">
                        <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]">Designer Contact</label>
                        <input type="text" placeholder="+91" value={editMobile} onChange={(e) => setEditMobile(e.target.value)} className="w-full py-3 md:py-3 px-3 md:px-4 border border-[#0A3622]/20 text-xs font-bold tracking-wide outline-none bg-white rounded-sm focus:border-[#0A3622] transition-colors" />
                      </div>
                      <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0 pt-2 lg:pt-0">
                        <button onClick={() => setEditingId(null)} className="w-full sm:w-auto px-6 py-4 md:py-3 text-[8px] md:text-[9px] uppercase tracking-[0.2em] font-bold text-[#0A0A0A] hover:bg-white transition-colors bg-transparent border border-[#0A0A0A]/20 rounded-sm">
                          Cancel
                        </button>
                        <button onClick={() => handleUpdate(req.id)} disabled={saving} className="w-full sm:w-auto px-8 py-4 md:py-3 bg-[#0A3622] text-white text-[8px] md:text-[9px] uppercase tracking-[0.2em] font-bold hover:bg-[#062416] transition-colors rounded-sm shadow-md flex items-center justify-center gap-2 disabled:opacity-50">
                          {saving ? <><Loader2 size={12} className="animate-spin" /> Saving...</> : <><CheckCircle2 size={12}/> Save</>}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* MIDDLE: Description & Measurements Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                
                {/* Description */}
                <div>
                  <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1.5 md:mb-2">Vision & Occasion</span>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A] mb-3">Occasion: <span className="text-[#0A0A0A]/60">{displayOccasion}</span></p>
                  <div className="bg-[#FAFAFA] p-4 md:p-5 text-xs md:text-sm leading-relaxed text-[#0A0A0A] border border-[#0A0A0A]/5 rounded-sm whitespace-pre-wrap">
                    {displayDesc}
                  </div>
                </div>

                {/* Robust Measurements Render */}
                <div>
                  <span className="flex items-center gap-1.5 text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-3 md:mb-4">
                    <Ruler size={12} /> Submitted Measurements
                  </span>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {/* Render Image Measurements */}
                    {Array.isArray(req.measurements) && req.measurements.length > 0 ? (
                      <div className="col-span-full flex flex-wrap gap-3">
                        {req.measurements.map((m: any, i: number) => {
                          if (m && m.url) return (
                            <a key={i} href={m.url} target="_blank" rel="noreferrer" title={safeRender(m.description, "Measurement Image")}>
                              <img src={m.url} className="w-16 h-20 md:w-20 md:h-24 object-cover border border-[#0A0A0A]/10 rounded-sm hover:border-[#0A3622] transition-colors shadow-sm" alt="Measurement" />
                            </a>
                          );
                          return null;
                        })}
                      </div>
                    ) : req.measurements && typeof req.measurements === 'object' && Object.keys(req.measurements).length > 0 ? (
                      // Render Text Measurements (Cleaning up legacy corrupted numeric keys)
                      Object.entries(req.measurements).map(([key, val]) => {
                        if (key.startsWith('_')) return null;
                        
                        // Clean up "0", "1" keys from botched legacy arrays
                        const displayKey = !isNaN(Number(key)) ? `Measurement ${Number(key) + 1}` : key.replace(/([A-Z])/g, ' $1').trim();
                        const displayVal = safeRender(val, "N/A");
                        
                        // Hide absolutely empty legacy fields
                        if (displayVal === "N/A" || displayVal.trim() === "") return null;

                        return (
                          <div key={key} className="flex flex-col gap-1 bg-[#FAFAFA] p-3 border border-[#0A0A0A]/5 rounded-sm justify-center">
                            <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 truncate" title={displayKey}>
                              {displayKey}
                            </span>
                            <span className="text-[10px] md:text-xs font-bold text-[#0A0A0A] truncate">{displayVal}</span>
                          </div>
                        );
                      })
                    ) : (
                      <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 col-span-full py-2">No measurements provided.</span>
                    )}
                  </div>
                </div>

              </div>

              {/* BOTTOM: Media Gallery */}
              <div className="border-t border-[#0A0A0A]/5 pt-5 md:pt-6">
                <span className="flex items-center gap-1.5 text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-3 md:mb-4">
                  <ImageIcon size={12} /> Inspiration & Work Media
                </span>
                
                <div className="flex gap-3 md:gap-4 overflow-x-auto pb-2 custom-scrollbar">
                  
                  {/* Legacy Client Images */}
                  {Array.isArray(req.images) && req.images.map((img, i) => {
                    if (!img || !img.url) return null;
                    return (
                      <div key={`img-${i}`} className="flex-shrink-0 w-24 h-32 md:w-32 md:h-40 border border-[#0A0A0A]/10 bg-[#FAFAFA] rounded-sm overflow-hidden group relative shadow-sm">
                        {img.type === 'file' || !img.type ? (
                          <a href={img.url} target="_blank" rel="noreferrer" title={safeRender(img.description)}>
                            <img src={img.url} alt={`Inspiration ${i}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            <div className="absolute inset-0 bg-[#0A0A0A]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                              <ExternalLink size={16} className="text-white" />
                            </div>
                          </a>
                        ) : (
                          <a href={img.url} target="_blank" rel="noreferrer" className="w-full h-full flex flex-col items-center justify-center p-3 text-center hover:bg-[#0A0A0A]/5 transition-colors">
                            <LinkIcon size={16} className="mb-2 text-[#0A0A0A]/40" />
                            <span className="text-[7px] md:text-[8px] font-bold text-blue-600 uppercase tracking-widest truncate w-full">View Link</span>
                          </a>
                        )}
                      </div>
                    );
                  })}

                  {/* New Admin Work Images */}
                  {Array.isArray(req.workImages) && req.workImages.map((img, i) => {
                    if (!img || !img.url) return null;
                    return (
                      <div key={`work-${i}`} className="flex-shrink-0 w-24 h-32 md:w-32 md:h-40 border border-[#0A0A0A]/10 bg-[#FAFAFA] rounded-sm overflow-hidden group relative shadow-sm">
                        <a href={img.url} target="_blank" rel="noreferrer" title={safeRender(img.description)}>
                          <img src={img.url} alt={`Reference ${i}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          <div className="absolute inset-0 bg-[#0A0A0A]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                            <ExternalLink size={16} className="text-white" />
                          </div>
                        </a>
                      </div>
                    );
                  })}

                  {/* Shared Video Component */}
                  {req.video && (
                    <div className="flex-shrink-0 w-40 h-32 md:w-56 md:h-40 border border-[#0A0A0A]/10 bg-[#0A0A0A] rounded-sm overflow-hidden relative shadow-sm">
                      {typeof req.video === 'string' ? (
                        <video src={req.video} controls className="w-full h-full object-cover" />
                      ) : (req.video.type === 'file' || !req.video.type) ? (
                        <video src={req.video.url} controls className="w-full h-full object-cover" />
                      ) : (
                        <a href={req.video.url} target="_blank" rel="noreferrer" className="w-full h-full flex flex-col items-center justify-center p-3 text-center hover:bg-[#1A1A1A] transition-colors">
                          <Video size={20} className="mb-2 text-white/50" />
                          <span className="text-[7px] md:text-[8px] font-bold text-white uppercase tracking-widest truncate w-full">Watch Video</span>
                        </a>
                      )}
                    </div>
                  )}

                  {(!Array.isArray(req.images) || req.images.length === 0) && (!Array.isArray(req.workImages) || req.workImages.length === 0) && !req.video && (
                    <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/30 py-4 w-full text-left">
                      No media files attached to this request.
                    </span>
                  )}
                </div>
              </div>

              {/* FOOTER: Production Tracking */}
              <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between bg-[#FAFAFA] p-4 md:p-5 border border-[#0A0A0A]/10 rounded-sm gap-4 mt-auto">
                
                {/* FIX: Smart mobile stacking for status blocks */}
                <div className="flex flex-col sm:flex-row sm:divide-x divide-[#0A0A0A]/10 w-full lg:w-auto gap-3 sm:gap-0">
                  <div className="flex flex-col gap-1 sm:pr-4 lg:pr-6">
                    <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Status</span>
                    <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-[#0A3622] whitespace-normal sm:truncate">
                      {safeRender(req.status, "Pending Review")}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 sm:pl-4 lg:pl-6 pt-3 sm:pt-0 border-t border-[#0A0A0A]/5 sm:border-none">
                    <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Designer Assigned</span>
                    <span className="text-[9px] md:text-[10px] font-bold text-[#0A0A0A] uppercase tracking-widest whitespace-normal sm:truncate">
                      {safeRender(req.designerName, "Unassigned")}
                    </span>
                  </div>
                </div>
                
                {/* FIX: Full width button block on mobile */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 border-t lg:border-t-0 lg:border-l border-[#0A0A0A]/10 pt-3 lg:pt-0 lg:pl-5 w-full lg:w-auto">
                   <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] flex items-center justify-center gap-1.5 bg-white border border-[#0A0A0A]/10 px-3 py-3 md:py-2 rounded-sm shadow-sm whitespace-nowrap w-full lg:w-auto">
                     <Calendar size={10} className="text-[#0A0A0A]/40"/> Due: {displayDate}
                   </span>
                </div>

              </div>

            </motion.div>
          );
        })}

        {requests.length === 0 && (
          <div className="py-24 md:py-32 text-center text-[10px] md:text-xs font-bold uppercase tracking-widest text-[#0A0A0A]/40 border border-dashed border-[#0A0A0A]/20 bg-[#FAFAFA] rounded-sm shadow-sm">
            No atelier submissions received yet.
          </div>
        )}
      </div>
    </div>
  );
}