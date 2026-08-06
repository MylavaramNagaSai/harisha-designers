"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";
import { Upload, X, Scissors, Ruler, Video, Image as ImageIcon, Send, Link as LinkIcon, Check, Loader2 } from "lucide-react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useRouter } from "next/navigation";

interface MediaSlot {
  mode: 'empty' | 'link_input' | 'filled_file' | 'filled_link';
  file: File | null;
  link: string;
  preview: string;
}

export default function SketchToRealityPage() {
  const router = useRouter(); // <-- Properly initialized router!

  // --- STATE MANAGEMENT ---
  const [projectTitle, setProjectTitle] = useState("");
  const [category, setCategory] = useState("Women");
  const [occasion, setOccasion] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Media (10 Images, 1 Video)
  const [images, setImages] = useState<MediaSlot[]>(
    Array.from({ length: 10 }, () => ({ mode: 'empty', file: null, link: '', preview: '' }))
  );
  const [video, setVideo] = useState<MediaSlot>({ mode: 'empty', file: null, link: '', preview: '' });

  // --- IMAGE HANDLERS ---
  const updateImage = (index: number, updates: Partial<MediaSlot>) => {
    setImages(prev => {
      const next = [...prev];
      next[index] = { ...next[index], ...updates };
      return next;
    });
  };

  const handleImageSelect = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      updateImage(index, { mode: 'filled_file', file, preview: URL.createObjectURL(file) });
    }
  };

  const saveImageLink = (index: number) => {
    if (images[index].link.trim() !== "") {
      updateImage(index, { mode: 'filled_link' });
    } else {
      updateImage(index, { mode: 'empty' });
    }
  };

  const removeImage = (index: number) => {
    updateImage(index, { mode: 'empty', file: null, link: '', preview: '' });
  };

  // --- VIDEO HANDLERS ---
  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideo({ mode: 'filled_file', file, link: '', preview: URL.createObjectURL(file) });
    }
  };

  const saveVideoLink = () => {
    if (video.link.trim() !== "") {
      setVideo(prev => ({ ...prev, mode: 'filled_link' }));
    } else {
      setVideo(prev => ({ ...prev, mode: 'empty' }));
    }
  };

  const removeVideo = () => {
    setVideo({ mode: 'empty', file: null, link: '', preview: '' });
  };

  // --- FIREBASE SUBMIT HANDLER ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const auth = firebaseModule.auth;
      const db = firebaseModule.db;
      const storage = firebaseModule.storage;

      // 1. Check Auth (Lock it down)
      const user = auth.currentUser;
      if (!user) {
        alert("Please log in or create an account to submit an Atelier Request.");
        return;
      }

      setIsSubmitting(true);

      // 2. Upload Image Files to Firebase Storage
      const processedImages = await Promise.all(images.map(async (slot, index) => {
        if (slot.mode === 'filled_file' && slot.file) {
          const fileName = `bespoke/${user.uid}/${Date.now()}-img-${index}`;
          const fileRef = ref(storage, fileName);
          await uploadBytes(fileRef, slot.file);
          const url = await getDownloadURL(fileRef);
          return { type: 'file', url };
        } else if (slot.mode === 'filled_link') {
          return { type: 'link', url: slot.link };
        }
        return null;
      }));

      // 3. Upload Video File
      let processedVideo = null;
      if (video.mode === 'filled_file' && video.file) {
        const videoName = `bespoke/${user.uid}/${Date.now()}-video`;
        const videoRef = ref(storage, videoName);
        await uploadBytes(videoRef, video.file);
        processedVideo = { type: 'file', url: await getDownloadURL(videoRef) };
      } else if (video.mode === 'filled_link') {
        processedVideo = { type: 'link', url: video.link };
      }

      // 4. Save to Firestore Collection
      await addDoc(collection(db, "bespoke_requests"), {
        userId: user.uid,
        userEmail: user.email,
        projectTitle,
        category,
        occasion,
        targetDate,
        description,
        images: processedImages.filter(img => img !== null),
        video: processedVideo,
        status: "Pending Review", 
        designerName: "Pending Assignment",
        designerMobile: "N/A",
        createdAt: serverTimestamp()
      });

      alert("Your Atelier Request has been submitted successfully!");
      
      // 5. REDIRECT DIRECTLY TO THE USER'S ACCOUNT PORTAL!
      router.push("/account/custom-designs");
      
    } catch (error) {
      console.error("Submission Error:", error);
      alert("An error occurred while submitting. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />
      
      {/* HEADER */}
      <section className="pt-32 pb-12 px-6 lg:px-12 max-w-[1200px] mx-auto border-b border-[#0A0A0A]/10">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            <span>Studio</span>
            <span>/</span>
            <span>The Process</span>
            <span>/</span>
            <span className="text-[#0A0A0A]">Sketch to Reality</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-light tracking-[0.1em] uppercase text-[#0A0A0A]">
            Sketch To Reality
          </h1>
          <p className="text-sm font-medium text-[#0A0A0A]/60 max-w-2xl leading-relaxed mt-2">
            Bring your dream garment to life. Submit your inspiration and requirements below, and our master tailors will begin crafting your bespoke masterpiece.
          </p>
        </div>
      </section>

      {/* FORM SECTION */}
      <section className="py-16 px-6 lg:px-12 max-w-[1200px] mx-auto">
        <form onSubmit={handleSubmit} className="flex flex-col gap-20">
          
          {/* 01. PROJECT DETAILS */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="flex flex-col gap-8">
            <div className="flex items-center gap-3 border-b border-[#0A0A0A]/10 pb-4">
              <Scissors size={18} className="text-[#0A3622]" />
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">01 / The Vision</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Project Name</label>
                <input type="text" placeholder="e.g. My Wedding Reception Lehenga" required value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-sm text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors placeholder:text-[#0A0A0A]/30" />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Category</label>
                <div className="flex gap-4 mt-2">
                  {["Women", "Men", "Kids"].map(cat => (
                    <button type="button" key={cat} onClick={() => setCategory(cat)} className={`px-6 py-2 border text-[10px] font-bold uppercase tracking-widest transition-all ${category === cat ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white' : 'border-[#0A0A0A]/20 text-[#0A0A0A]/70 hover:border-[#0A0A0A]/60'}`}>
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Occasion / Event</label>
                <input type="text" placeholder="e.g. Sangeet, Black Tie Gala, Casual" value={occasion} onChange={(e) => setOccasion(e.target.value)} className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-sm text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors placeholder:text-[#0A0A0A]/30" />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Target Delivery Date</label>
                <input type="date" required value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-sm text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors" />
              </div>

              <div className="flex flex-col gap-2 md:col-span-2 mt-4">
                <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Design Description</label>
                <textarea rows={4} placeholder="Describe your dream outfit. Mention specific fabrics, cuts, embroidery styles, or fit preferences..." required value={description} onChange={(e) => setDescription(e.target.value)} className="bg-white border border-[#0A0A0A]/10 p-4 text-sm text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors resize-none placeholder:text-[#0A0A0A]/30 shadow-sm rounded-sm" />
              </div>
            </div>
          </motion.div>

          {/* 02. MEDIA UPLOADS */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="flex flex-col gap-8">
            <div className="flex items-center gap-3 border-b border-[#0A0A0A]/10 pb-4">
              <ImageIcon size={18} className="text-[#0A3622]" />
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">02 / Inspiration & References</h2>
            </div>

            {/* Images (Up to 10) */}
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-end">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Inspiration Images (Max 10)</label>
                <span className="text-[9px] font-medium text-[#0A0A0A]/50">Upload sketches, color palettes, or paste reference links.</span>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {images.map((slot, index) => (
                  <div key={index} className="relative aspect-[3/4] border border-[#0A0A0A]/10 bg-white transition-colors group overflow-hidden rounded-sm shadow-sm">
                    
                    {slot.mode === 'empty' && (
                      <div className="flex flex-col items-center justify-center h-full gap-3 opacity-60 hover:opacity-100 transition-opacity">
                        <label className="cursor-pointer hover:text-[#0A3622] flex flex-col items-center gap-1.5 p-2 w-full">
                          <Upload size={14} />
                          <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-center">Upload Image</span>
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageSelect(index, e)} />
                        </label>
                        <div className="w-10 h-[1px] bg-[#0A0A0A]/10"></div>
                        <button type="button" onClick={() => updateImage(index, { mode: 'link_input' })} className="cursor-pointer hover:text-[#0A3622] flex flex-col items-center gap-1.5 p-2 w-full">
                          <LinkIcon size={14} />
                          <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-center">Paste Link</span>
                        </button>
                      </div>
                    )}

                    {slot.mode === 'link_input' && (
                      <div className="flex flex-col items-center justify-center h-full p-4 gap-4 bg-[#FAFAFA]">
                        <input 
                          autoFocus type="url" placeholder="Paste URL..." 
                          value={slot.link} onChange={(e) => updateImage(index, { link: e.target.value })}
                          className="w-full bg-transparent border-b border-[#0A0A0A]/30 pb-2 text-[10px] outline-none text-center" 
                        />
                        <div className="flex gap-4">
                          <button type="button" onClick={() => updateImage(index, { mode: 'empty', link: '' })} className="p-1.5 bg-red-50 text-red-500 rounded-sm hover:bg-red-100"><X size={14}/></button>
                          <button type="button" onClick={() => saveImageLink(index)} className="p-1.5 bg-[#0A3622]/10 text-[#0A3622] rounded-sm hover:bg-[#0A3622]/20"><Check size={14}/></button>
                        </div>
                      </div>
                    )}

                    {(slot.mode === 'filled_file' || slot.mode === 'filled_link') && (
                      <>
                        {slot.mode === 'filled_file' ? (
                          <img src={slot.preview} alt={`Upload ${index + 1}`} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-[#FAFAFA] p-4 text-center">
                            <LinkIcon size={24} className="mb-3 text-[#0A3622]/50" />
                            <a href={slot.link} target="_blank" rel="noreferrer" className="text-[9px] font-medium text-blue-600 underline line-clamp-3 break-all hover:text-blue-800">
                              {slot.link}
                            </a>
                          </div>
                        )}
                        <button type="button" onClick={() => removeImage(index)} className="absolute top-2 right-2 w-6 h-6 bg-white text-red-500 flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity rounded-sm">
                          <X size={12} strokeWidth={2} />
                        </button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Video Upload or Link */}
            <div className="flex flex-col gap-4 mt-6">
              <div className="flex justify-between items-end">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] flex items-center gap-2"><Video size={14}/> Video Reference (Optional)</label>
                <span className="text-[9px] font-medium text-[#0A0A0A]/50">Upload a 360° view or paste a video link.</span>
              </div>
              
              <div className="relative h-40 border border-[#0A0A0A]/10 bg-white transition-colors group overflow-hidden rounded-sm shadow-sm flex items-center justify-center">
                
                {video.mode === 'empty' && (
                  <div className="flex items-center gap-12 opacity-60 hover:opacity-100 transition-opacity">
                    <label className="cursor-pointer hover:text-[#0A3622] flex flex-col items-center gap-2 p-4">
                      <Upload size={20} />
                      <span className="text-[9px] font-bold uppercase tracking-[0.2em]">Upload Video File</span>
                      <input type="file" accept="video/*" className="hidden" onChange={handleVideoSelect} />
                    </label>
                    <div className="h-10 w-[1px] bg-[#0A0A0A]/10"></div>
                    <button type="button" onClick={() => setVideo(prev => ({ ...prev, mode: 'link_input' }))} className="cursor-pointer hover:text-[#0A3622] flex flex-col items-center gap-2 p-4">
                      <LinkIcon size={20} />
                      <span className="text-[9px] font-bold uppercase tracking-[0.2em]">Paste Video Link</span>
                    </button>
                  </div>
                )}

                {video.mode === 'link_input' && (
                  <div className="flex items-center gap-4 w-full max-w-md mx-auto p-4">
                    <input 
                      autoFocus type="url" placeholder="Paste YouTube, Drive, or Vimeo link..." 
                      value={video.link} onChange={(e) => setVideo(prev => ({ ...prev, link: e.target.value }))}
                      className="flex-1 bg-transparent border-b border-[#0A0A0A]/30 pb-2 text-xs outline-none" 
                    />
                    <button type="button" onClick={() => setVideo(prev => ({ ...prev, mode: 'empty', link: '' }))} className="p-2 bg-red-50 text-red-500 rounded-sm hover:bg-red-100"><X size={14}/></button>
                    <button type="button" onClick={saveVideoLink} className="p-2 bg-[#0A3622]/10 text-[#0A3622] rounded-sm hover:bg-[#0A3622]/20"><Check size={14}/></button>
                  </div>
                )}

                {(video.mode === 'filled_file' || video.mode === 'filled_link') && (
                  <>
                    {video.mode === 'filled_file' ? (
                      <video src={video.preview} controls className="h-full w-full object-contain bg-black/5" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-[#FAFAFA] p-4 text-center">
                        <Video size={32} className="mb-3 text-[#0A3622]/50" />
                        <a href={video.link} target="_blank" rel="noreferrer" className="text-xs font-medium text-blue-600 underline hover:text-blue-800">
                          {video.link}
                        </a>
                      </div>
                    )}
                    <button type="button" onClick={removeVideo} className="absolute top-4 right-4 w-8 h-8 bg-white text-red-500 flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity rounded-sm">
                      <X size={14} strokeWidth={2} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>

          {/* 03. MEASUREMENTS (Info Only) */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="flex flex-col gap-6">
            <div className="flex items-center gap-3 border-b border-[#0A0A0A]/10 pb-4">
              <Ruler size={18} className="text-[#0A3622]" />
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">03 / Body Measurements</h2>
            </div>
            
            <div className="bg-white border border-[#0A0A0A]/10 p-8 rounded-sm text-center shadow-sm flex flex-col items-center justify-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/80 leading-relaxed max-w-2xl">
                Based on the design patterns, the required measurements may vary. <br className="hidden md:block mt-2" />
                Once you submit this request, our styling team will contact you within <span className="text-[#0A3622] font-black">12 hours</span> to collect your exact measurements.
              </p>
            </div>
          </motion.div>

          {/* SUBMIT BUTTON */}
          <div className="flex justify-end pt-4">
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="px-10 py-5 bg-[#0A3622] text-white text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#062416] transition-all shadow-xl rounded-sm flex items-center gap-3 disabled:opacity-70"
            >
              {isSubmitting ? (
                <><Loader2 size={14} className="animate-spin" /> Uploading Request...</>
              ) : (
                <>Submit Atelier Request <Send size={14} /></>
              )}
            </button>
          </div>

        </form>
      </section>
    </main>
  );
}