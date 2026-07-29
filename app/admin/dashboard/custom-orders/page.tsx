"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, getDocs, doc, updateDoc } from "firebase/firestore";
import { Loader2, PenTool, User, Calendar, Ruler, Image as ImageIcon, Video, ExternalLink, Link as LinkIcon } from "lucide-react";

interface BespokeRequest {
  id: string;
  userEmail: string;
  projectTitle: string;
  category: string;
  occasion: string;
  targetDate: string;
  description: string;
  measurements: {
    height: string;
    chestBust: string;
    waist: string;
    hips: string;
    shoulders: string;
  };
  images: { type: string; url: string }[];
  video: { type: string; url: string } | null;
  status: string;
  designerName: string;
  designerMobile: string;
  createdAt: any;
}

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
      const q = query(collection(db, "bespoke_requests"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BespokeRequest[];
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
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (req: BespokeRequest) => {
    setEditingId(req.id);
    setEditStatus(req.status);
    setEditDesigner(req.designerName === "Pending Assignment" ? "" : req.designerName);
    setEditMobile(req.designerMobile === "N/A" ? "" : req.designerMobile);
  };

  if (loading) return <div className="h-[60vh] w-full flex justify-center items-center"><Loader2 className="animate-spin text-[#0A3622] w-8 h-8" /></div>;

  return (
    <div className="pb-20 w-full max-w-[1600px] 2xl:max-w-[2000px] mx-auto">
      
      {/* FLUID HEADER */}
      <header className="mb-8 md:mb-12 border-b border-[#0A0A0A]/10 pb-6 md:pb-8 flex flex-col gap-2 md:gap-4">
        <h1 className="text-2xl md:text-3xl lg:text-4xl 2xl:text-5xl font-light tracking-[0.2em] uppercase text-[#0A0A0A]">
          Atelier Submissions
        </h1>
        <p className="text-[9px] md:text-[10px] 2xl:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 leading-relaxed">
          Review Client Sketches, Measurements & Assign Designers
        </p>
      </header>

      <div className="flex flex-col gap-8 md:gap-10">
        {requests.map((req, index) => (
          <motion.div 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: index * 0.05, duration: 0.5 }}
            key={req.id} 
            className="bg-white border border-[#0A0A0A]/10 shadow-sm flex flex-col rounded-sm overflow-hidden"
          >
            
            {/* TOP BAR: Title & Status */}
            <div className="p-5 md:p-6 lg:p-8 border-b border-[#0A0A0A]/10 flex flex-col md:flex-row justify-between items-start gap-5 md:gap-6 bg-[#FAFAFA]/50">
              <div className="flex flex-col gap-3 md:gap-4 w-full md:w-auto">
                <div className="flex flex-wrap items-center gap-2 md:gap-3">
                  <h3 className="text-lg md:text-xl lg:text-2xl font-medium text-[#0A0A0A] tracking-wide">{req.projectTitle}</h3>
                  <span className="px-2.5 md:px-3 py-1 bg-[#0A0A0A] text-white text-[7px] md:text-[8px] font-bold uppercase tracking-widest rounded-sm shrink-0">
                    {req.category}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-[8px] md:text-[9px] lg:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">
                  <span className="flex items-center gap-1.5 truncate"><User size={12} className="md:w-3.5 md:h-3.5 shrink-0"/> {req.userEmail}</span>
                  <span className="hidden sm:inline opacity-30">•</span>
                  <span className="flex items-center gap-1.5 shrink-0"><Calendar size={12} className="md:w-3.5 md:h-3.5 shrink-0"/> Target: {req.targetDate}</span>
                </div>
              </div>

              {/* FIX: Changed from flex-row to flex-col on mobile to prevent buttons from overflowing */}
              <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end justify-between w-full md:w-auto gap-3 md:gap-4 pt-4 md:pt-0 border-t border-[#0A0A0A]/5 md:border-none">
                <span className={`px-3 md:px-4 py-2 md:py-1.5 text-[8px] md:text-[9px] font-bold uppercase tracking-widest border rounded-sm text-center md:text-right ${
                  req.status.includes("Approved") || req.status.includes("Completed") ? "border-[#0A3622]/30 text-[#0A3622] bg-[#0A3622]/5" : "border-[#0A0A0A]/20 text-[#0A0A0A]/60 bg-white"
                }`}>
                  {req.status}
                </span>
                <button onClick={() => startEdit(req)} className="flex items-center justify-center gap-1.5 md:gap-2 text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/60 hover:text-[#0A0A0A] transition-colors bg-white md:bg-transparent border border-[#0A0A0A]/10 md:border-none px-3 py-2 md:p-0 rounded-sm shadow-sm md:shadow-none whitespace-nowrap">
                  <PenTool size={12} className="md:w-3.5 md:h-3.5 shrink-0" /> Assign / Update
                </button>
              </div>
            </div>

            {/* EDIT ASSIGNMENT DROPDOWN (Responsive) */}
            {editingId === req.id && (
              <div className="p-5 md:p-6 lg:p-8 bg-[#0A3622]/5 border-b border-[#0A3622]/20 flex flex-col lg:flex-row gap-4 md:gap-5 lg:items-end">
                <div className="flex flex-col gap-2 flex-1 w-full">
                  <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]">Approval Status</label>
                  <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className="w-full py-2.5 px-3 md:py-3 md:px-4 border border-[#0A3622]/20 text-xs md:text-sm font-medium outline-none bg-white rounded-sm focus:border-[#0A3622] transition-colors">
                    <option value="Pending Review">Pending Review</option>
                    <option value="Approved - Designer Assigned">Approved - Designer Assigned</option>
                    <option value="In Production">In Production</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div className="flex flex-col gap-2 flex-1 w-full">
                  <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]">Assigned Designer</label>
                  <input type="text" placeholder="Designer Name" value={editDesigner} onChange={(e) => setEditDesigner(e.target.value)} className="w-full py-2.5 px-3 md:py-3 md:px-4 border border-[#0A3622]/20 text-xs md:text-sm font-medium outline-none bg-white rounded-sm focus:border-[#0A3622] transition-colors" />
                </div>
                <div className="flex flex-col gap-2 flex-1 w-full">
                  <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]">Designer Contact</label>
                  <input type="text" placeholder="Mobile Number" value={editMobile} onChange={(e) => setEditMobile(e.target.value)} className="w-full py-2.5 px-3 md:py-3 md:px-4 border border-[#0A3622]/20 text-xs md:text-sm font-medium outline-none bg-white rounded-sm focus:border-[#0A3622] transition-colors" />
                </div>
                <div className="flex flex-col sm:flex-row gap-3 md:gap-4 w-full lg:w-auto shrink-0 pt-2 lg:pt-0">
                  <button onClick={() => setEditingId(null)} className="w-full sm:w-auto px-6 py-3.5 md:py-3 text-[8px] md:text-[9px] uppercase tracking-widest font-bold text-[#0A0A0A]/60 hover:text-black transition-colors bg-white border border-[#0A0A0A]/20 rounded-sm">
                    Cancel
                  </button>
                  <button onClick={() => handleUpdate(req.id)} disabled={saving} className="w-full sm:w-auto px-8 py-3.5 md:py-3 bg-[#0A3622] text-white text-[8px] md:text-[9px] uppercase tracking-[0.2em] font-bold hover:bg-[#062416] transition-colors rounded-sm shadow-md whitespace-nowrap flex items-center justify-center gap-2 disabled:opacity-50">
                    {saving ? <><Loader2 size={12} className="animate-spin" /> Saving...</> : "Save Assignment"}
                  </button>
                </div>
              </div>
            )}

            {/* MIDDLE: Description & Measurements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 p-5 md:p-6 lg:p-8 border-b border-[#0A0A0A]/10">
              
              {/* Description */}
              <div className="flex flex-col gap-3 md:gap-4">
                <h4 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 border-b border-[#0A0A0A]/10 pb-2 md:pb-3">Vision & Occasion</h4>
                <p className="text-xs md:text-sm font-medium text-[#0A0A0A]"><span className="text-[#0A0A0A]/50">Occasion:</span> {req.occasion || "Not specified"}</p>
                <div className="bg-[#FAFAFA] p-4 md:p-5 text-xs md:text-sm leading-relaxed text-[#0A0A0A]/80 border border-[#0A0A0A]/5 rounded-sm h-full">
                  {req.description}
                </div>
              </div>

              {/* Measurements */}
              <div className="flex flex-col gap-3 md:gap-4">
                <h4 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 border-b border-[#0A0A0A]/10 pb-2 md:pb-3 flex items-center gap-2">
                  <Ruler size={14} className="md:w-4 md:h-4" /> Submitted Measurements
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 h-full">
                  {req.measurements ? Object.entries(req.measurements).map(([key, val]) => (
                    <div key={key} className="flex flex-col gap-1 md:gap-1.5 bg-[#FAFAFA] p-3 md:p-4 border border-[#0A0A0A]/5 rounded-sm justify-center">
                      <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 truncate" title={key.replace(/([A-Z])/g, ' $1').trim()}>
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                      <span className="text-xs md:text-sm font-bold text-[#0A0A0A]">{val || "N/A"}</span>
                    </div>
                  )) : (
                    <span className="text-xs text-[#0A0A0A]/40 col-span-full py-4">No measurements provided.</span>
                  )}
                </div>
              </div>

            </div>

            {/* BOTTOM: Media Gallery */}
            <div className="p-5 md:p-6 lg:p-8 flex flex-col gap-4">
              <h4 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-2">
                <ImageIcon size={14} className="md:w-4 md:h-4" /> Inspiration Media
              </h4>
              
              <div className="flex gap-3 md:gap-4 overflow-x-auto pb-4 custom-scrollbar">
                {/* Images */}
                {req.images?.map((img, i) => (
                  <div key={i} className="flex-shrink-0 w-28 h-36 md:w-36 md:h-48 border border-[#0A0A0A]/10 bg-[#FAFAFA] rounded-sm overflow-hidden group relative">
                    {img.type === 'file' ? (
                      <a href={img.url} target="_blank" rel="noreferrer">
                        <img src={img.url} alt={`Inspiration ${i}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <ExternalLink size={16} className="text-white md:w-5 md:h-5" />
                        </div>
                      </a>
                    ) : (
                      <a href={img.url} target="_blank" rel="noreferrer" className="w-full h-full flex flex-col items-center justify-center p-3 md:p-4 text-center hover:bg-[#0A0A0A]/5 transition-colors">
                        <LinkIcon size={18} className="md:w-6 md:h-6 mb-2 text-[#0A0A0A]/40" />
                        <span className="text-[7px] md:text-[8px] font-bold text-blue-600 uppercase tracking-widest truncate w-full">View Link</span>
                      </a>
                    )}
                  </div>
                ))}

                {/* Video Slot */}
                {req.video && (
                  <div className="flex-shrink-0 w-40 h-36 md:w-56 md:h-48 border border-[#0A0A0A]/10 bg-[#FAFAFA] rounded-sm overflow-hidden relative">
                    {req.video.type === 'file' ? (
                      <video src={req.video.url} controls className="w-full h-full object-cover" />
                    ) : (
                      <a href={req.video.url} target="_blank" rel="noreferrer" className="w-full h-full flex flex-col items-center justify-center p-3 md:p-4 text-center hover:bg-[#0A0A0A]/5 transition-colors">
                        <Video size={20} className="md:w-6 md:h-6 mb-2 text-[#0A0A0A]/40" />
                        <span className="text-[7px] md:text-[8px] font-bold text-blue-600 uppercase tracking-widest truncate w-full">Watch Video Ref</span>
                      </a>
                    )}
                  </div>
                )}

                {(!req.images || req.images.length === 0) && !req.video && (
                  <span className="text-[10px] md:text-xs font-medium text-[#0A0A0A]/40 py-6 md:py-8 px-2 border border-dashed border-[#0A0A0A]/10 w-full text-center rounded-sm bg-[#FAFAFA]">
                    No inspiration media uploaded by the client.
                  </span>
                )}
              </div>
            </div>

          </motion.div>
        ))}

        {requests.length === 0 && (
          <div className="py-24 md:py-32 text-center text-[10px] md:text-xs font-bold uppercase tracking-widest text-[#0A0A0A]/40 border border-dashed border-[#0A0A0A]/20 bg-[#FAFAFA] rounded-sm">
            No atelier submissions received yet.
          </div>
        )}
      </div>
    </div>
  );
}