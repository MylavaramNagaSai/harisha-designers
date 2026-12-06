"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

// --- FIREBASE IMPORTS (db dynamically imported to bypass static type-checking) ---
import { doc, getDoc } from "firebase/firestore";

export default function LiveOffersBanner() {
  const [offerMessage, setOfferMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // FETCH THE LIVE BANNER TEXT FROM FIREBASE
  useEffect(() => {
    const fetchBannerText = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        const docRef = doc(db, "settings", "banner");
        const docSnap = await getDoc(docRef);

        if (docSnap.exists() && docSnap.data().message) {
          setOfferMessage(docSnap.data().message);
        }
      } catch (error) {
        console.error("Error fetching live banner message:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBannerText();
  }, []);

  // Hide the banner completely if it's done loading and there are no announcements
  if (!isLoading && !offerMessage) {
    return null;
  }

  // Duplicate the message heavily so it fills ultra-wide monitors for the seamless loop
  const tickerText = offerMessage.repeat(10);

  return (
    <div className="bg-[#0A0A0A] text-white py-4 overflow-hidden border-y border-white/10 flex items-center relative cursor-default">
      
      {/* Subtle fade edges so text doesn't abruptly cut off */}
      <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-[#0A0A0A] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-[#0A0A0A] to-transparent z-10 pointer-events-none" />

      {/* 
        INFINITE SCROLL PHYSICS: 
        Two identical spans inside a 'w-max' container translating to -50% 
        creates a mathematically perfect, seamless loop! 
      */}
      <motion.div 
        className="flex whitespace-nowrap w-max text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-[#FAF8F5]/90"
        animate={{ x: ["0%", "-50%"] }} 
        transition={{ repeat: Infinity, duration: 40, ease: "linear" }}
      >
        <span className="flex items-center">
          <Sparkles size={12} className="text-[#FAF8F5]/50 mx-4" />
          {tickerText}
        </span>
        <span className="flex items-center">
          <Sparkles size={12} className="text-[#FAF8F5]/50 mx-4" />
          {tickerText}
        </span>
      </motion.div>
    </div>
  );
}