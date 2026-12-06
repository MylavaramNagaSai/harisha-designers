"use client";

import { motion } from "framer-motion";

// The premium "Quintic" easing curve for a weightless, cinematic feel
const luxuryEasing: [number, number, number, number] = [0.85, 0, 0.15, 1];

// Orchestrates the staggered reveal sequence for the foreground elements
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.18, 
      delayChildren: 0.1,    
    },
  },
};

export default function ComingSoon() {
  return (
    <div className="relative flex flex-col items-center justify-center py-48 text-center w-full min-h-[70vh] overflow-hidden bg-[#FAF8F5]">
      
      {/* 0. Ambient Background Forms (Now powered flawlessly by Framer Motion) */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <motion.div 
          animate={{ 
            x: ["-20%", "20%"], 
            y: ["-10%", "10%"], 
            scale: [1, 1.15, 1], 
            opacity: [0.3, 0.5, 0.3] 
          }}
          transition={{ duration: 25, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }}
          className="absolute top-0 right-0 w-[60%] h-[60%] bg-[#0A0A0A]/[0.025] rounded-full blur-[100px]" 
        />
        <motion.div 
          animate={{ 
            x: ["20%", "-20%"], 
            y: ["10%", "-10%"], 
            rotate: [10, 30, 10], 
            scale: [1.1, 1, 1.1], 
            opacity: [0.2, 0.4, 0.2] 
          }}
          transition={{ duration: 30, ease: "easeInOut", repeat: Infinity, repeatType: "reverse", delay: 5 }}
          className="absolute bottom-0 left-0 w-[50%] h-[50%] bg-[#0A0A0A]/[0.02] rounded-sm blur-[120px]" 
        />
      </div>

      {/* Main Content (Elevated above background with z-10) */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative flex flex-col items-center z-10"
      >
        {/* 1. The Needle Drop */}
        <div className="w-[1px] h-32 bg-[#0A0A0A]/10 mb-16 relative overflow-hidden origin-top">
          <motion.div
            className="absolute top-0 left-0 w-full bg-[#0A0A0A] h-1/3"
            animate={{ top: ["-50%", "150%"] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          />
        </div>

        {/* 2. Masked Title Reveal with Skew */}
        <div className="overflow-hidden mb-8 pb-3">
          <motion.h3
            variants={{
              hidden: { y: "130%", opacity: 0, rotateX: 3, skewY: 1 },
              visible: { 
                y: "0%", 
                opacity: 1, 
                rotateX: 0, 
                skewY: 0,
                transition: { duration: 1.8, ease: luxuryEasing }
              },
            }}
            className="text-4xl md:text-6xl font-extralight tracking-[0.1em] text-[#0A0A0A] uppercase"
          >
            Curating The Collection
          </motion.h3>
        </div>

        {/* 3. Masked Subtext Reveal */}
        <div className="overflow-hidden mb-16">
          <motion.p
            variants={{
              hidden: { y: "120%", opacity: 0 },
              visible: { 
                y: "0%", 
                opacity: 1,
                transition: { duration: 1.8, ease: luxuryEasing }
              },
            }}
            className="text-xs font-bold uppercase tracking-[0.25em] text-[#0A0A0A]/80 max-w-xl leading-[2.6]"
          >
            Sit back and relax. We are handcrafting this page for you. <br className="hidden md:block" />
            Thank you for your patience.
          </motion.p>
        </div>

        {/* 4. Cinematic Blur Signature */}
        <motion.div
          variants={{
            hidden: { opacity: 0, filter: "blur(15px)", scale: 0.93 },
            visible: { 
              opacity: 1, 
              filter: "blur(0px)", 
              scale: 1,
              transition: { duration: 2.5, ease: "easeOut" }
            },
          }}
          className="flex items-center gap-6"
        >
          <motion.div
            className="h-[1.5px] bg-[#0A0A0A]/20"
            initial={{ width: 0 }}
            animate={{ width: 64 }}
            transition={{ duration: 1.5, ease: luxuryEasing, delay: 0.8 }}
          />
          <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#0A0A0A]/50">
            Harisha Designers Atelier
          </span>
          <motion.div
            className="h-[1.5px] bg-[#0A0A0A]/20"
            initial={{ width: 0 }}
            animate={{ width: 64 }}
            transition={{ duration: 1.5, ease: luxuryEasing, delay: 0.8 }}
          />
        </motion.div>

      </motion.div>
    </div>
  );
}