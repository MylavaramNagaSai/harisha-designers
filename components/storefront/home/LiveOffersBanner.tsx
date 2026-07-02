"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export default function LiveOffersBanner() {
  // The message you want to infinitely scroll
  const offerMessage = "COMPLIMENTARY SHIPPING ON BESPOKE ORDERS OVER ₹20,000 • USE CODE LUXE15 FOR 15% OFF BRIDAL EDIT • ";
  
  // Duplicate it so the scroll loop is seamless
  const tickerText = offerMessage.repeat(4);

  return (
    <div className="bg-[#0A0A0A] text-white py-4 overflow-hidden border-y border-white/10 flex items-center relative cursor-default">
      
      {/* Subtle fade edges so text doesn't just abruptly cut off */}
      <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-[#0A0A0A] to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-[#0A0A0A] to-transparent z-10" />

      {/* Infinite scrolling motion div */}
      <motion.div 
        className="whitespace-nowrap flex items-center gap-2 text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-[#FAFAFA]/90"
        animate={{ x: [0, -1035] }} // Adjust the negative X value based on text length to make it loop perfectly
        transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
      >
        <Sparkles size={12} className="text-[#FAFAFA]/50 inline mx-4" />
        {tickerText}
      </motion.div>
    </div>
  );
}