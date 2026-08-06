"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Check, AlertCircle, Megaphone, Trash2, Plus } from "lucide-react";
import { doc, getDoc, setDoc } from "firebase/firestore";

interface UpdateItem {
  id: string;
  text: string;
  createdAt: string;
}

export default function AdminMarqueeEditor() {
  const [updates, setUpdates] = useState<UpdateItem[]>([]);
  const [newUpdate, setNewUpdate] = useState("");
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error" | null; message: string }>({ type: null, message: "" });

  useEffect(() => {
    const fetchUpdates = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        const docRef = doc(db, "settings", "announcement");
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists() && docSnap.data().updates) {
          setUpdates(docSnap.data().updates);
        }
      } catch (error) {
        console.error("Failed to fetch announcements:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUpdates();
  }, []);

  const syncToDatabase = async (updatedList: UpdateItem[]) => {
    setIsSaving(true);
    setStatus({ type: null, message: "" });

    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      // Stripped out emojis. Replaced with a clean separator for database fallback.
      let finalMarqueeMessage = updatedList.map(u => u.text).join(" • ");
      
      if (!finalMarqueeMessage) {
        finalMarqueeMessage = "Welcome to Harisha Designers.";
      }

      await setDoc(doc(db, "settings", "announcement"), {
        message: finalMarqueeMessage,
        updates: updatedList, 
        updatedAt: new Date().toISOString()
      }, { merge: true });

      setUpdates(updatedList);
      setStatus({ type: "success", message: "Live site updated successfully!" });
      setTimeout(() => setStatus({ type: null, message: "" }), 3000);
      
    } catch (error) {
      console.error("Error saving announcement:", error);
      setStatus({ type: "error", message: "Failed to update the live site." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddUpdate = async () => {
    if (!newUpdate.trim()) {
      setStatus({ type: "error", message: "Please enter an update message." });
      return;
    }

    const newItem: UpdateItem = {
      id: Date.now().toString(),
      text: newUpdate.trim(),
      createdAt: new Date().toISOString()
    };

    const updatedList = [newItem, ...updates];
    await syncToDatabase(updatedList);
    
    setNewUpdate(""); 
  };

  const handleDelete = async (id: string) => {
    const updatedList = updates.filter(item => item.id !== id);
    await syncToDatabase(updatedList);
  };

  if (isLoading) {
    return (
      <div className="h-[60vh] w-full flex flex-col items-center justify-center text-[#0A0A0A]/40 pb-32">
        <Loader2 size={24} className="animate-spin mb-4 md:w-8 md:h-8" />
        <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em]">Loading Updates...</span>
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
      <header className="mb-8 md:mb-12 border-b border-[#0A0A0A]/10 pb-6 md:pb-8 flex flex-col gap-2 md:gap-4">
        <h1 className="text-2xl md:text-3xl lg:text-4xl 2xl:text-5xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] flex items-center gap-3 md:gap-4">
          <Megaphone strokeWidth={1.5} className="w-6 h-6 md:w-8 md:h-8 lg:w-10 lg:h-10 text-[#0A0A0A]" /> Live Updates
        </h1>
        <p className="text-[9px] md:text-[10px] 2xl:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 leading-relaxed">
          Add, view, or remove scrolling announcements from the live website.
        </p>
      </header>

      {/* 2. MAIN EDITOR WRAPPER (Constrained for reading width) */}
      <div className="w-full max-w-4xl">
        <AnimatePresence mode="wait">
          {status.type === "error" && (
            <motion.div initial={{ opacity: 0, y: -10, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, y: -10, height: 0 }} className="mb-6 p-3 md:p-4 bg-red-50 border-l-2 border-red-600 text-red-900 flex items-start gap-2 md:gap-3 rounded-sm">
              <AlertCircle size={16} className="mt-0.5 md:mt-0 flex-shrink-0 md:w-5 md:h-5" />
              <span className="text-[10px] md:text-xs font-medium tracking-wide">{status.message}</span>
            </motion.div>
          )}
          {status.type === "success" && (
            <motion.div initial={{ opacity: 0, y: -10, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, y: -10, height: 0 }} className="mb-6 p-3 md:p-4 bg-green-50 border-l-2 border-green-600 text-green-900 flex items-start gap-2 md:gap-3 rounded-sm">
              <Check size={16} className="mt-0.5 md:mt-0 flex-shrink-0 md:w-5 md:h-5" />
              <span className="text-[10px] md:text-xs font-medium tracking-wide">{status.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="bg-white shadow-sm border border-[#0A0A0A]/10 rounded-sm p-5 md:p-8 lg:p-10 flex flex-col gap-8 md:gap-10">
          
          {/* Add New Section */}
          <div>
            <label className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] block mb-3 md:mb-4">
              Add New Update
            </label>
            <textarea 
              value={newUpdate}
              onChange={(e) => setNewUpdate(e.target.value)}
              placeholder="e.g. FLASH SALE: 20% off all Bridal Wear this weekend! Type your message here..."
              rows={3}
              className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 p-4 md:p-5 text-xs md:text-sm font-medium tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/30 focus:border-[#0A3622] outline-none transition-colors rounded-sm resize-none"
            />
            <div className="mt-4 md:mt-5 flex justify-end">
              <motion.button 
                onClick={handleAddUpdate}
                disabled={isSaving}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full md:w-auto px-6 md:px-8 py-4 md:py-3.5 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center justify-center gap-2 disabled:opacity-70 rounded-sm shadow-md"
              >
                {isSaving ? <Loader2 size={14} className="animate-spin md:w-4 md:h-4" /> : <Plus size={14} className="md:w-4 md:h-4" />} 
                Push Live
              </motion.button>
            </div>
          </div>

          <div className="w-full h-[1px] bg-[#0A0A0A]/10"></div>

          {/* Currently Scrolling Section */}
          <div>
            <h2 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-5 md:mb-6 flex items-center justify-between">
              <span>Currently Scrolling</span>
              <span className="px-2 md:px-2.5 py-1 md:py-1.5 bg-[#0A0A0A]/5 text-[#0A0A0A]/60 rounded-sm">{updates.length}</span>
            </h2>
            
            {updates.length === 0 ? (
              <div className="py-12 md:py-16 text-center border border-[#0A0A0A]/10 border-dashed rounded-sm bg-[#FAFAFA]">
                <p className="text-[9px] md:text-[10px] font-bold tracking-widest text-[#0A0A0A]/40 uppercase">No active updates running.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3 md:gap-4">
                <AnimatePresence>
                  {updates.map((item) => (
                    <motion.div 
                      key={item.id}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0, scale: 0.95 }}
                      className="bg-[#FAFAFA] p-4 md:p-5 border border-[#0A0A0A]/5 rounded-sm flex items-center justify-between gap-4 md:gap-6 group transition-colors hover:border-[#0A0A0A]/10"
                    >
                      <div className="flex flex-col flex-1 overflow-hidden">
                        <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1 md:mb-1.5">
                          {new Date(item.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                        <p className="text-xs md:text-sm tracking-wide font-medium text-[#0A0A0A] truncate pr-2">
                          {item.text}
                        </p>
                      </div>
                      
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="p-2 md:p-2.5 text-[#0A0A0A]/30 hover:text-red-600 hover:bg-red-50 transition-colors rounded-sm flex-shrink-0 bg-white border border-transparent hover:border-red-100 shadow-sm md:shadow-none md:opacity-0 md:group-hover:opacity-100"
                        title="Remove Update"
                      >
                        <Trash2 size={14} className="md:w-4 md:h-4" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
          
        </div>
      </div>
    </motion.div>
  );
}