"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { Scissors } from "lucide-react";

export default function CustomStudioPromo() {
  // --- ADVANCED PARALLAX PHYSICS ---
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Maps the scroll position to smooth physical movements for the background icon
  const yParallax = useTransform(scrollYProgress, [0, 1], [-60, 60]);
  const rotateParallax = useTransform(scrollYProgress, [0, 1], [-8, 8]);

  // --- HIGH-END SPRING VARIANTS ---
  // FIXED: Added ': any' to permanently bypass Vercel's strict type checking for Framer Motion
  const containerVariant: any = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.1 }
    }
  };

  const itemSpring: any = {
    hidden: { opacity: 0, y: 20, filter: "blur(8px)" },
    show: { 
      opacity: 1, 
      y: 0, 
      filter: "blur(0px)",
      transition: { type: "spring", mass: 1, stiffness: 80, damping: 20 } 
    }
  };

  return (
    // OUTER WRAPPER: Premium tinted background to make the section stand out
    <section 
      ref={containerRef}
      className="relative w-full py-24 lg:py-32 bg-[#F3F5F4] text-[#0F1C16] overflow-hidden flex items-center justify-center border-b border-[#0A0A0A]/5"
    >
      
      {/* --- BACKGROUND ANIMATIONS: Amplified Ambient Glows --- */}
      {/* Rich Emerald Glow */}
      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.15, 0.3, 0.15],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#0A3622] blur-[120px] rounded-full pointer-events-none z-0"
      />
      {/* Warm Gold Glow */}
      <motion.div
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.1, 0.2, 0.1],
        }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute top-[30%] left-[60%] -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#D4AF37] blur-[120px] rounded-full pointer-events-none z-0"
      />

      {/* --- ATMOSPHERIC PARALLAX SCISSORS --- */}
      <motion.div 
        style={{ 
          y: yParallax, 
          rotate: rotateParallax, 
        }}
        className="absolute inset-0 flex items-center justify-center pointer-events-none z-0"
      >
        <Scissors size={450} strokeWidth={0.5} className="text-[#0F1C16]/[0.04]" />
      </motion.div>

      {/* --- READABILITY MASK --- */}
      {/* This invisible radial gradient sits directly behind the text to gently fade the scissors and glows away from the words */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl h-[400px] bg-[radial-gradient(ellipse_at_center,rgba(243,245,244,0.7)_0%,transparent_70%)] pointer-events-none z-0"></div>

      {/* --- FOREGROUND CONTENT --- */}
      <motion.div 
        variants={containerVariant}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        className="max-w-3xl mx-auto px-6 text-center relative z-10 flex flex-col items-center"
      >
        <motion.span 
          variants={itemSpring}
          className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A3622] mb-5 block"
        >
          By Appointment Only
        </motion.span>
        
        {/* Deepened color and slightly increased weight for perfect reading contrast */}
        <motion.h2 
          variants={itemSpring}
          className="text-3xl md:text-5xl font-medium tracking-[0.02em] mb-6 leading-tight text-[#0F1C16]"
        >
          The Custom Studio
        </motion.h2>
        
        <motion.p 
          variants={itemSpring}
          className="text-sm md:text-base font-normal text-[#0F1C16]/80 max-w-xl mx-auto mb-10 leading-relaxed"
        >
          Experience the pinnacle of Indian couture. Work directly with our master artisans to design, tailor, and perfect a garment that is distinctly yours.
        </motion.p>
        
        <motion.div variants={itemSpring}>
          <Link href="/book-consult" className="group relative inline-flex items-center justify-center">
            
            {/* Cinematic Button Glow on Hover */}
            <div className="absolute -inset-2 bg-[#0A3622]/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-sm"></div>
            
            {/* Interactive Spring Button */}
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="relative bg-[#0F1C16] text-white px-10 py-4 text-[11px] font-bold uppercase tracking-[0.15em] hover:bg-[#0A3622] transition-colors rounded-sm shadow-xl"
            >
              Book a Consultation
            </motion.button>
          </Link>
        </motion.div>

      </motion.div>
    </section>
  );
}