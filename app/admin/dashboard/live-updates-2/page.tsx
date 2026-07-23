"use client";

import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase"; 
import { Loader2, Megaphone, Trash2 } from "lucide-react";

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
      <div className="flex items-center justify-center h-full">
        <Loader2 className="animate-spin text-[#0A0A0A]/30" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pt-4 pb-20 animate-in fade-in duration-500">
      
      {/* HEADER MATCHING SCREENSHOT 1 */}
      <div className="flex flex-col items-center justify-center mb-12 text-center">
        <div className="flex items-center gap-3 mb-3">
          <Megaphone size={22} strokeWidth={1.5} className="text-[#0A0A0A]" />
          <h1 className="text-2xl font-light tracking-[0.2em] uppercase text-[#0A0A0A]">
            Live Updates
          </h1>
        </div>
        <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
          Add, view, or remove scrolling announcements from the live website.
        </p>
      </div>

      {/* MAIN CENTERED CARD */}
      <div className="bg-white p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[#0A0A0A]/5 rounded-sm">
        
        {/* ADD NEW UPDATE SECTION */}
        <form onSubmit={handleSave} className="flex flex-col">
          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-4">
            Add New Update
          </label>
          
          {/* Note: 'uppercase' class removed so text stays normal case */}
          <textarea 
            required
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="e.g. FLASH SALE: 20% off all Bridal Wear this weekend! Type your message here..."
            className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 p-5 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A0A0A]/30 transition-all rounded-sm resize-none placeholder:text-[#0A0A0A]/30"
          />
          
          <div className="flex justify-end mt-4">
            <button 
              type="submit" 
              disabled={isSaving || !message.trim()}
              className="px-8 py-3.5 bg-[#0A0A0A] text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm flex items-center gap-2 disabled:opacity-50"
            >
              {isSaving ? (
                <><Loader2 size={14} className="animate-spin" /> Pushing...</>
              ) : (
                "+ Push Live"
              )}
            </button>
          </div>
        </form>

        {/* DIVIDER */}
        <div className="w-full h-[1px] bg-[#0A0A0A]/5 my-10"></div>

        {/* CURRENTLY SCROLLING LIST */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
              Currently Scrolling
            </h2>
            <span className="bg-gray-100 px-2.5 py-1 text-[10px] font-bold rounded-sm text-[#0A0A0A]/60">
              {history.length}
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {history.length === 0 ? (
              <div className="text-center py-10 bg-[#FAFAFA] border border-[#0A0A0A]/5 rounded-sm">
                <p className="text-[10px] uppercase tracking-widest text-[#0A0A0A]/40">
                  No announcements currently scrolling.
                </p>
              </div>
            ) : (
              history.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-[#FAFAFA] border border-[#0A0A0A]/5 p-5 flex flex-row items-center justify-between rounded-sm group hover:border-[#0A0A0A]/10 transition-colors gap-4"
                >
                  <div className="flex flex-col gap-1.5 flex-1 overflow-hidden">
                    <span className="text-[9px] font-bold tracking-widest text-[#0A0A0A]/30">
                      {formatDate(item.date)}
                    </span>
                    {/* Normal case text as requested */}
                    <p className="text-sm font-medium text-[#0A0A0A] break-words">
                      {item.text}
                    </p>
                  </div>
                  
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="text-[#0A0A0A]/20 hover:text-red-500 transition-colors p-2 shrink-0"
                    title="Remove from live website"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}