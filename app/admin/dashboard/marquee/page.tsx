"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Check, AlertCircle, Megaphone, Trash2, Plus } from "lucide-react";

// --- FIREBASE IMPORTS ---
import { db } from "@/lib/firebase";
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
      <div className="flex items-center justify-center p-20 h-full">
        <Loader2 className="animate-spin text-[#0A0A0A]/20" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-20">
      
      <div className="mb-10">
        <h1 className="text-2xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase flex items-center gap-3">
          <Megaphone strokeWidth={1.5} /> Live Updates
        </h1>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">
          Add, view, or remove scrolling announcements from the live website.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {status.type === "error" && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mb-6 p-4 bg-red-50 border-l-2 border-red-600 text-red-900 flex items-start gap-3 rounded-sm">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <span className="text-xs font-medium tracking-wide">{status.message}</span>
          </motion.div>
        )}
        {status.type === "success" && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mb-6 p-4 bg-green-50 border-l-2 border-green-600 text-green-900 flex items-start gap-3 rounded-sm">
            <Check size={16} className="mt-0.5 flex-shrink-0" />
            <span className="text-xs font-medium tracking-wide">{status.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-[#0A0A0A]/5 rounded-sm p-8 md:p-10 flex flex-col gap-10">
        
        <div>
          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] block mb-4">
            Add New Update
          </label>
          <textarea 
            value={newUpdate}
            onChange={(e) => setNewUpdate(e.target.value)}
            placeholder="e.g. FLASH SALE: 20% off all Bridal Wear this weekend! Type your message here..."
            rows={2}
            className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 p-4 text-xs font-medium tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/30 focus:border-[#0A0A0A] outline-none transition-colors rounded-sm resize-none"
          />
          <div className="mt-4 flex justify-end">
            <motion.button 
              onClick={handleAddUpdate}
              disabled={isSaving}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="px-6 py-3 bg-[#0A0A0A] text-[#FAFAFA] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center gap-2 disabled:opacity-70 rounded-sm shadow-xl"
            >
              {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} 
              Push Live
            </motion.button>
          </div>
        </div>

        <div className="w-full h-[1px] bg-[#0A0A0A]/5"></div>

        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 flex items-center justify-between">
            <span>Currently Scrolling</span>
            <span className="px-2 py-1 bg-[#0A0A0A]/5 text-[#0A0A0A]/50 rounded-sm">{updates.length}</span>
          </h2>
          
          {updates.length === 0 ? (
            <div className="py-8 text-center border border-[#0A0A0A]/10 border-dashed rounded-sm">
              <p className="text-xs font-medium tracking-widest text-[#0A0A0A]/40 uppercase">No active updates running.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <AnimatePresence>
                {updates.map((item) => (
                  <motion.div 
                    key={item.id}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0, scale: 0.95 }}
                    className="bg-[#FAFAFA] p-5 border border-[#0A0A0A]/5 rounded-sm flex items-center justify-between gap-6 group"
                  >
                    <div className="flex flex-col flex-1 overflow-hidden">
                      <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                      <p className="text-[13px] tracking-wide font-medium text-[#0A0A0A] truncate">
                        {item.text}
                      </p>
                    </div>
                    
                    <button 
                      onClick={() => handleDelete(item.id)}
                      className="p-2.5 text-[#0A0A0A]/30 hover:text-red-600 hover:bg-red-50 transition-colors rounded-sm flex-shrink-0"
                      title="Remove Update"
                    >
                      <Trash2 size={14} />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
}