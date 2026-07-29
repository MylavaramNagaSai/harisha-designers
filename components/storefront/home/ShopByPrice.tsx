"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const priceBuckets = [
  { id: 1, label: "Under ₹500", link: "/shop?price=under-500" },
  { id: 2, label: "₹501 - ₹1500", link: "/shop?price=501-1500" },
  { id: 3, label: "₹1501 - ₹3000", link: "/shop?price=1501-3000" },
  { id: 4, label: "₹3001 - ₹5000", link: "/shop?price=3001-5000" },
  { id: 5, label: "₹5001 - ₹10,000", link: "/shop?price=5001-10000" },
  { id: 6, label: "Above ₹10,000", link: "/shop?price=above-10000" }
];

export default function ShopByPrice() {
  return (
    <section className="bg-white py-16 md:py-28 relative z-10">
      
      {/* INJECTED CSS FOR THE "LIQUID GLASS" GLARE EFFECT */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes glass-sweep {
          0% { transform: translateX(-150%) skewX(-15deg); }
          100% { transform: translateX(200%) skewX(-15deg); }
        }
        .group:hover .animate-glass-sweep {
          animation: glass-sweep 1.5s cubic-bezier(0.16, 1, 0.3, 1) infinite;
        }
      `}} />

      {/* --- HEADER --- */}
      <div className="max-w-[1400px] mx-auto px-4 md:px-12 lg:px-16 mb-8 md:mb-12">
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2">
          Shop By Price
        </h2>
        <div className="w-16 h-[1px] bg-[#0A0A0A]/20" />
      </div>

      <div className="max-w-[1400px] mx-auto px-4 md:px-12 lg:px-16 w-full">
        
        {/* 
          FIX APPLIED: Changed to a standard CSS Grid for all screens. 
          Mobile: grid-cols-2 (shows all 6 tiles in 3 rows). 
          Desktop: grid-cols-6 (shows all 6 tiles in 1 row).
        */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6 md:gap-8 w-full">
          
          {priceBuckets.map((bucket, index) => (
            <motion.div 
              key={bucket.id} 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
              // Taller, larger tiles that fill their grid cells perfectly
              className="w-full [perspective:1200px] h-[130px] sm:h-[160px] md:h-[180px]"
            >
              <Link href={bucket.link} className="group block relative w-full h-full focus:outline-none">
                
                {/* 3D FLIP CONTAINER */}
                <div className="w-full h-full relative transition-transform duration-[1000ms] ease-[cubic-bezier(0.16,1,0.3,1)] [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
                  
                  {/* ==========================================
                      FRONT FACE: ALABASTER & LIQUID GLASS
                  =========================================== */}
                  <div className="absolute inset-0 w-full h-full rounded-[20px] md:rounded-[24px] [backface-visibility:hidden] bg-gradient-to-br from-white to-[#F9F9F9] border border-[#0A0A0A]/5 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.08)] group-hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.15)] transition-shadow duration-700 flex items-center justify-center p-4 overflow-hidden">
                    
                    {/* The Sweeping Glass Glare Layer */}
                    <div className="absolute inset-0 w-[50%] h-full bg-gradient-to-r from-transparent via-white/80 to-transparent -translate-x-[150%] skew-x-[-15deg] animate-glass-sweep z-10 pointer-events-none" />
                    
                    {/* Typography */}
                    <span className="text-[#0A0A0A] text-[11px] sm:text-xs md:text-sm font-bold tracking-[0.1em] text-center leading-relaxed relative z-20">
                      {bucket.label}
                    </span>
                  </div>

                  {/* ==========================================
                      BACK FACE: ONYX & SILVER
                  =========================================== */}
                  {/* Pre-rotated 180deg so it faces forward on hover */}
                  <div className="absolute inset-0 w-full h-full rounded-[20px] md:rounded-[24px] [backface-visibility:hidden] [transform:rotateY(180deg)] bg-[#0A0A0A] border border-[#222] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.3)] flex flex-col items-center justify-center gap-2 md:gap-3 p-4 overflow-hidden">
                    
                    {/* Typography */}
                    <span className="text-white text-[9px] md:text-[11px] font-bold uppercase tracking-[0.3em] text-center relative z-20 group-hover:scale-105 transition-transform duration-700 delay-300">
                      Shop Now
                    </span>
                    
                    {/* Animated Arrow */}
                    <ArrowRight size={16} className="text-white/80 relative z-20 -translate-x-2 group-hover:translate-x-0 transition-transform duration-500 delay-300 w-4 h-4 md:w-5 md:h-5" strokeWidth={1.5} />
                  </div>

                </div>

              </Link>
            </motion.div>
          ))}

        </div>
      </div>
    </section>
  );
}