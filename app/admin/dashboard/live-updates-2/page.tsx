"use client";

import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { Loader2, Megaphone, Trash2, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface HistoryItem {
  id: string;
  text: string;
  date: number;
}

export default function LiveUpdatesTwoPage() {
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // FETCH CURRENT UPDATES FROM FIREBASE
  useEffect(() => {
    const fetchCurrentBanner = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        const docRef = doc(db, "settings", "banner");
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists() && docSnap.data().history) {
          setHistory(docSnap.data().history);
        }
      } catch (error) {
        console.error("Error fetching banner data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCurrentBanner();
  }, []);

  // HELPER: COMBINES ALL LIST ITEMS INTO ONE SCROLLING STRING
  const updateLiveWebsite = async (newHistory: HistoryItem[]) => {
    const firebaseModule = await import("@/lib/firebase") as any;
    const db = firebaseModule.db;

    const docRef = doc(db, "settings", "banner");
    
    // Combine all active announcements with a bullet point separator
    const combinedMessage = newHistory.length > 0 
      ? newHistory.map(item => item.text).join(" • ") + " • "
      : "";

    await setDoc(docRef, { 
      message: combinedMessage,
      history: newHistory
    }, { merge: true });
  };

  // ADD NEW UPDATE
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    
    setIsSaving(true);

    try {
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        text: message.trim(),
        date: Date.now()
      };
      
      // Add new item to the top of the list
      const newHistory = [newItem, ...history]; 

      await updateLiveWebsite(newHistory);
      
      setHistory(newHistory);
      setMessage(""); // Clear input
      
    } catch (error) {
      console.error("Error updating banner:", error);
      alert("Failed to push update live.");
    } finally {
      setIsSaving(false);
    }
  };

  // DELETE AN UPDATE
  const handleDelete = async (idToDelete: string) => {
    try {
      const newHistory = history.filter(item => item.id !== idToDelete);
      
      await updateLiveWebsite(newHistory);
      setHistory(newHistory);
      
    } catch (error) {
      console.error("Error deleting history item:", error);
      alert("Failed to delete announcement.");
    }
  };

  // FORMAT DATE TO MATCH SCREENSHOT (DD/MM/YYYY)
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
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

      {/* 2. MAIN EDITOR WRAPPER (Constrained width for comfortable reading) */}
      <div className="w-full max-w-4xl">
        
        {/* MAIN CENTERED CARD */}
        <div className="bg-white shadow-sm border border-[#0A0A0A]/10 rounded-sm p-5 md:p-8 lg:p-10 flex flex-col gap-8 md:gap-10">
          
          {/* ADD NEW UPDATE SECTION */}
          <form onSubmit={handleSave} className="flex flex-col">
            <label className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-3 md:mb-4">
              Add New Update
            </label>
            
            <textarea 
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="e.g. FLASH SALE: 20% off all Bridal Wear this weekend! Type your message here..."
              className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/10 p-4 md:p-5 text-xs md:text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] transition-colors rounded-sm resize-none placeholder:text-[#0A0A0A]/30"
            />
            
            <div className="flex justify-end mt-4 md:mt-5">
              <button 
                type="submit" 
                disabled={isSaving || !message.trim()}
                className="w-full md:w-auto px-6 md:px-8 py-4 md:py-3.5 bg-[#0A0A0A] text-white text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm flex items-center justify-center gap-2 disabled:opacity-50 shadow-md"
              >
                {isSaving ? (
                  <><Loader2 size={14} className="animate-spin md:w-4 md:h-4" /> Pushing...</>
                ) : (
                  <><Plus size={14} className="md:w-4 md:h-4" /> Push Live</>
                )}
              </button>
            </div>
          </form>

          {/* DIVIDER */}
          <div className="w-full h-[1px] bg-[#0A0A0A]/10"></div>

          {/* CURRENTLY SCROLLING LIST */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-5 md:mb-6">
              <h2 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
                Currently Scrolling
              </h2>
              <span className="bg-[#0A0A0A]/5 px-2 md:px-2.5 py-1 md:py-1.5 text-[9px] md:text-[10px] font-bold rounded-sm text-[#0A0A0A]/60">
                {history.length}
              </span>
            </div>

            <div className="flex flex-col gap-3 md:gap-4">
              <AnimatePresence>
                {history.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="text-center py-12 md:py-16 bg-[#FAF8F5] border border-[#0A0A0A]/10 border-dashed rounded-sm"
                  >
                    <p className="text-[9px] md:text-[10px] uppercase tracking-widest text-[#0A0A0A]/40 font-bold">
                      No announcements currently scrolling.
                    </p>
                  </motion.div>
                ) : (
                  history.map((item) => (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0, scale: 0.95 }}
                      key={item.id} 
                      className="bg-[#FAF8F5] border border-[#0A0A0A]/5 p-4 md:p-5 flex flex-row items-center justify-between rounded-sm group hover:border-[#0A0A0A]/10 transition-colors gap-4 md:gap-6"
                    >
                      <div className="flex flex-col gap-1 md:gap-1.5 flex-1 overflow-hidden">
                        <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/40">
                          {formatDate(item.date)}
                        </span>
                        <p className="text-xs md:text-sm font-medium text-[#0A0A0A] break-words line-clamp-3 md:line-clamp-none pr-2">
                          {item.text}
                        </p>
                      </div>
                      
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="text-[#0A0A0A]/30 hover:text-red-500 hover:bg-red-50 transition-colors p-2 md:p-2.5 rounded-sm shrink-0 bg-white border border-transparent hover:border-red-100 shadow-sm md:shadow-none md:opacity-0 md:group-hover:opacity-100"
                        title="Remove from live website"
                      >
                        <Trash2 size={14} className="md:w-4 md:h-4" />
                      </button>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>

        </div>
      </div>
    </motion.div>
  );
}