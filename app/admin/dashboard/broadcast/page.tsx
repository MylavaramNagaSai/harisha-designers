"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Users, Image as ImageIcon, Type, Loader2, CheckCircle2, UploadCloud, X } from "lucide-react";
import { collection, query, onSnapshot } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"; 

export default function BroadcastPage() {
  const [audienceCount, setAudienceCount] = useState(0);
  const [audienceEmails, setAudienceEmails] = useState<string[]>([]);
  
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  
  // New State for Direct Image Uploads
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<{type: 'success' | 'error' | null, text: string}>({ type: null, text: "" });

  // 1. LIVE AUDIENCE LISTENER
  useEffect(() => {
    let unsubscribe: () => void = () => {};

    const initFetch = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        const q = query(collection(db, "users"));
        
        unsubscribe = onSnapshot(q, (snapshot) => {
          setAudienceCount(snapshot.size);
          
          const emails: string[] = [];
          snapshot.forEach((doc) => {
            const data = doc.data();
            if (data.email) emails.push(data.email);
          });
          setAudienceEmails(emails);
        });
      } catch (error) {
        console.error("Error initializing Firebase:", error);
      }
    };

    initFetch();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // 2. HANDLE LOCAL IMAGE SELECTION
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file)); 
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  // 3. MASTER BROADCAST FUNCTION
  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (audienceEmails.length === 0) {
      setStatus({ type: 'error', text: "No registered users to send to." });
      return;
    }
    if (!subject.trim() || !message.trim()) {
      setStatus({ type: 'error', text: "Subject and Message are required." });
      return;
    }

    setIsSending(true);
    setStatus({ type: null, text: "" });

    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const storage = firebaseModule.storage;

      let finalImageUrl = "";

      // Step A: If an image was selected, upload it to Firebase Storage first
      if (imageFile) {
        setStatus({ type: 'success', text: "Uploading banner image..." }); 
        const fileRef = ref(storage, `broadcasts/${Date.now()}_${imageFile.name}`);
        const uploadResult = await uploadBytes(fileRef, imageFile);
        finalImageUrl = await getDownloadURL(uploadResult.ref);
      }

      setStatus({ type: 'success', text: "Transmitting to clients..." });

      // Step B: Send the email using our API
      const res = await fetch('/api/send-broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          message,
          imageUrl: finalImageUrl, 
          emails: audienceEmails
        })
      });

      const data = await res.json();
      
      if (data.success) {
        setStatus({ type: 'success', text: "Broadcast successfully delivered to all clients." });
        setSubject("");
        setMessage("");
        clearImage();
      } else {
        setStatus({ type: 'error', text: data.message || "Failed to send broadcast." });
      }
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', text: "A network error occurred." });
    } finally {
      setIsSending(false);
    }
  };

  // --- ANIMATION VARIANTS ---
  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  
  const item = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6 } } 
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#0A0A0A] pb-20 w-full mx-auto max-w-[1600px] 2xl:max-w-[2000px]">
      
      {/* FLUID PAGE HEADER */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 border-b border-[#0A0A0A]/10 pb-6 md:pb-8 mb-8 md:mb-12"
      >
        <div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl 2xl:text-5xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2">
            Client Broadcast
          </h1>
          <p className="text-[9px] md:text-[10px] 2xl:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Push Promotions & Updates to All Registered Users
          </p>
        </div>
      </motion.div>

      <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col xl:flex-row gap-6 md:gap-8 w-full">

        {/* LEFT COLUMN: LIVE AUDIENCE STATS */}
        <motion.div variants={item} className="xl:w-1/3 flex flex-col gap-4 md:gap-6">
          <div className="bg-white p-6 md:p-8 border border-[#0A0A0A]/10 shadow-sm rounded-sm relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-blue-500"></div>
            <div className="flex justify-between items-start mb-6 md:mb-8">
              <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-2">
                <Users size={12} className="md:w-3.5 md:h-3.5" /> Total Audience Reach
              </span>
              <span className="flex h-2 w-2 md:h-2.5 md:w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-full w-full bg-blue-500"></span>
              </span>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={audienceCount}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-5xl md:text-6xl font-light tracking-tighter text-[#0A0A0A]"
              >
                {audienceCount.toLocaleString()}
              </motion.div>
            </AnimatePresence>
            <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">Registered Clients Live</p>
          </div>
          
          <div className="bg-white p-5 md:p-6 border border-[#0A0A0A]/10 shadow-sm rounded-sm">
            <p className="text-[11px] md:text-xs leading-relaxed text-[#0A0A0A]/60">
              This broadcast will be sent securely to all registered clients via <span className="font-bold text-[#0A0A0A]">BCC (Blind Carbon Copy)</span>. Client email addresses remain strictly private and hidden from one another.
            </p>
          </div>
        </motion.div>

        {/* RIGHT COLUMN: COMPOSER FORM */}
        <motion.div variants={item} className="xl:w-2/3 bg-white p-5 md:p-8 lg:p-10 border border-[#0A0A0A]/10 shadow-sm rounded-sm">
          
          <form onSubmit={handleBroadcast} className="flex flex-col gap-6 md:gap-8">
            
            {/* Subject Line */}
            <div className="flex flex-col gap-2 md:gap-3">
              <label className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex items-center gap-1.5 md:gap-2">
                <Type size={12} className="md:w-3.5 md:h-3.5" /> Subject Line
              </label>
              <input 
                type="text" 
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Exclusive Festive Offers Inside"
                className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3 md:py-4 px-4 md:px-5 text-xs md:text-sm font-medium placeholder-[#0A0A0A]/30 focus:border-[#0A3622] outline-none transition-colors rounded-sm"
                required
              />
            </div>

            {/* Direct Image Upload Box */}
            <div className="flex flex-col gap-2 md:gap-3">
              <label className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex items-center gap-1.5 md:gap-2">
                <ImageIcon size={12} className="md:w-3.5 md:h-3.5" /> Banner Image (Optional)
              </label>
              
              {imagePreview ? (
                <div className="relative w-full h-40 md:h-56 bg-[#FAFAFA] border border-[#0A0A0A]/10 rounded-sm overflow-hidden group">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-contain" />
                  <button 
                    type="button" 
                    onClick={clearImage}
                    className="absolute top-3 right-3 md:top-4 md:right-4 w-8 h-8 bg-white/90 text-[#0A0A0A] flex items-center justify-center rounded-full shadow-sm md:opacity-0 md:group-hover:opacity-100 transition-opacity hover:bg-red-50 hover:text-red-600"
                  >
                    <X size={14} className="md:w-4 md:h-4" />
                  </button>
                </div>
              ) : (
                <label className="w-full h-28 md:h-32 border border-dashed border-[#0A0A0A]/20 hover:border-[#0A3622]/50 bg-[#FAFAFA] flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors rounded-sm group">
                  <UploadCloud size={20} className="md:w-6 md:h-6 text-[#0A0A0A]/30 group-hover:text-[#0A3622]/60 transition-colors" />
                  <span className="text-[11px] md:text-xs font-medium text-[#0A0A0A]/60">Click to upload banner image</span>
                  <span className="text-[8px] md:text-[9px] uppercase tracking-widest text-[#0A0A0A]/30">JPG, PNG, WEBP</span>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              )}
            </div>

            {/* Message Body */}
            <div className="flex flex-col gap-2 md:gap-3">
              <label className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex items-center gap-1.5 md:gap-2">
                <Type size={12} className="md:w-3.5 md:h-3.5" /> Message Details
              </label>
              <textarea 
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your promotional message here..."
                rows={6}
                className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3 md:py-4 px-4 md:px-5 text-xs md:text-sm font-medium placeholder-[#0A0A0A]/30 focus:border-[#0A3622] outline-none transition-colors rounded-sm resize-y"
                required
              />
            </div>

            {/* Status Messages */}
            <AnimatePresence mode="wait">
              {status.type && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  className={`p-3 md:p-4 flex items-center gap-2 md:gap-3 text-[10px] md:text-xs font-bold uppercase tracking-[0.1em] rounded-sm ${status.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}
                >
                  {status.type === 'success' ? <CheckCircle2 size={14} className="shrink-0 md:w-4 md:h-4" /> : <div className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />}
                  {status.text}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={isSending || audienceCount === 0}
              className="mt-2 w-full flex items-center justify-center gap-2 md:gap-3 bg-[#0A0A0A] text-[#FAFAFA] py-4 md:py-5 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#1A1A1A] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed rounded-sm shadow-md"
            >
              {isSending ? (
                <><Loader2 size={14} className="animate-spin md:w-4 md:h-4" /> {imageFile && !status.text.includes("Transmitting") ? "Uploading Image..." : "Transmitting..."}</>
              ) : (
                <><Send size={14} className="md:w-4 md:h-4" /> Send Broadcast to {audienceCount} Clients</>
              )}
            </button>

          </form>
        </motion.div>

      </motion.div>
    </div>
  );
}