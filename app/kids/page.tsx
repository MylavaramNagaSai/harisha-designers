"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

// --- GLOBAL COMPONENTS ---
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Perfectly matched to your live dropdown menu
const kidsMenuData = {
  "Girls Clothing": [
    "Dresses & Frocks", "Tops & T-Shirts", "Clothing Sets", "Party Wear",
    "Skirts & Shorts", "Jeans & Trousers", "Jackets & Sweaters", "Nightwear & Loungewear"
  ],
  "Boys Clothing": [
    "T-Shirts & Polos", "Casual Shirts", "Jeans & Trousers", "Shorts",
    "Clothing Sets", "Jackets & Sweaters", "Track Pants", "Nightwear & Loungewear"
  ],
  "Festive & Traditional": [
    "Lehenga Choli", "Kurta Sets", "Ethnic Dresses", "Sherwanis & Suits",
    "Dhotis", "Ethnic Bottoms", "Dupattas"
  ],
  "Infants & Toddlers": [
    "Bodysuits & Onesies", "Rompers & Sleepsuits", "Clothing Sets", 
    "Infant Dresses", "Winter Wear", "Innerwear"
  ]
};

const formatUrl = (str: string) => {
  return str
    .toLowerCase()
    .replace(/&/g, '')      
    .replace(/,/g, '')      
    .replace(/\s+/g, '-')   
    .replace(/-+/g, '-');   
};

// --- HIGH-END PHYSICS VARIANTS ---
const pageStagger: any = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 }
  }
};

const columnStagger: any = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const springItem: any = {
  hidden: { opacity: 0, y: 15, rotateX: 5 },
  show: { 
    opacity: 1, 
    y: 0, 
    rotateX: 0,
    transition: { type: "spring", mass: 0.8, stiffness: 80, damping: 20 } 
  }
};

const lineDraw: any = {
  hidden: { scaleX: 0, opacity: 0 }, 
  show: { 
    scaleX: 1,
    opacity: 1,
    transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] } 
  }
};

export default function KidsDirectoryPage() {
  return (
    <>
      <Navbar />
      
      <main className="min-h-screen bg-[#FAFAFA] relative overflow-hidden flex flex-col perspective-1000">
        
        {/* --- LUXURY ATMOSPHERE (Orbs) --- */}
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-[#0A3622]/[0.02] blur-[120px] rounded-full pointer-events-none -z-10"></div>
        <div className="absolute top-[40%] right-[-10%] w-[500px] h-[500px] bg-[#E0A96D]/[0.02] blur-[100px] rounded-full pointer-events-none -z-10"></div>

        {/* --- HERO SECTION --- */}
        <div className="w-full pt-6 sm:pt-12 lg:pt-16 pb-12 sm:pb-24 px-4 sm:px-6 lg:px-12 flex flex-col items-center justify-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30, filter: "blur(5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="text-center max-w-4xl mx-auto flex flex-col items-center w-full"
          >
            {/* Breadcrumb */}
            <div className="flex items-center justify-center gap-2 sm:gap-3 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-6 sm:mb-10">
              <Link href="/" className="hover:text-[#0A3622] transition-colors">Home</Link>
              <span className="w-1 h-1 rounded-full bg-[#0A0A0A]/20"></span>
              <span className="text-[#0A0A0A]">Kids</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light tracking-[0.2em] sm:tracking-[0.3em] text-[#0A0A0A] uppercase mb-6 sm:mb-10 leading-tight mr-[-0.2em] sm:mr-[-0.3em]">
              Kids & Teens <span className="font-bold text-[#0A3622] block sm:inline mt-2 sm:mt-0">Couture</span>
            </h1>
            
            <motion.div 
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.4, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-12 sm:w-16 h-[1px] bg-[#0A3622]/40 mb-6 sm:mb-10"
            />
            
            <p className="text-[11px] sm:text-[13px] tracking-[0.15em] text-[#0A0A0A]/50 max-w-[90%] sm:max-w-2xl mx-auto leading-[2em] uppercase font-medium">
              Delicate, premium silhouettes for the next generation. 
              Meticulously handcrafted traditional edits and contemporary masterpieces, tailored with complete comfort in mind.
            </p>
          </motion.div>
        </div>

        {/* --- EDITORIAL CATEGORY GRID --- */}
        <div className="w-full px-4 sm:px-6 lg:px-16 xl:px-24 pb-32 sm:pb-40 relative z-10 flex-1">
          <motion.div 
            variants={pageStagger}
            initial="hidden"
            animate="show"
            /* Single Column on Mobile (grid-cols-1) */
            className="max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 sm:gap-x-12 gap-y-16 sm:gap-y-20"
          >
            {Object.entries(kidsMenuData).map(([category, items]) => (
              <motion.div 
                key={category}
                variants={columnStagger}
                className="flex flex-col h-full"
              >
                {/* Header centers on mobile, left-aligns on desktop */}
                <motion.div variants={springItem} className="mb-4 sm:mb-8 flex flex-col items-center md:items-start">
                  <div className="min-h-[2.5rem] sm:min-h-[3rem] flex items-end justify-center md:justify-start pb-1 w-full">
                    <h3 className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.15em] sm:tracking-[0.25em] text-[#0A0A0A] leading-snug text-center md:text-left w-full">
                      {category}
                    </h3>
                  </div>
                  {/* Animates from center on mobile, from left on desktop */}
                  <motion.div variants={lineDraw} className="w-full h-[1px] bg-[#0A0A0A]/10 mt-2 sm:mt-4 origin-center md:origin-left" />
                </motion.div>
                
                {/* List takes w-full, forcing all items flush to the left edge perfectly */}
                <ul className="flex flex-col gap-2.5 sm:gap-3 flex-1 pt-1 w-full">
                  {items.map((item) => {
                    const href = `/shop/kids/${formatUrl(item)}`;
                    return (
                      <motion.li 
                        key={item}
                        variants={springItem}
                        className="relative flex items-center overflow-hidden py-1 sm:py-1.5 group w-full"
                      >
                        <Link href={href} className="w-full block text-left">
                          
                          {/* Desktop Arrow: Slides in from left */}
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 text-[#0A3622] hidden sm:flex items-center opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 ease-out">
                            <ArrowRight size={14} strokeWidth={2} />
                          </div>

                          <span className="text-xs sm:text-[13px] tracking-[0.05em] font-medium block leading-snug text-[#0A0A0A]/80 sm:group-hover:translate-x-6 group-hover:text-[#0A3622] transition-all duration-300 ease-out">
                            {item}
                          </span>

                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </main>

     
    </>
  );
}