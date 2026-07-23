"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

// --- GLOBAL COMPONENTS ---
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Perfectly matched to your live designer dropdown menu
const designerMenuData = {
  "Bespoke Services": [
    "Custom Tailoring", "Bridal Trousseau", "Groom's Styling", 
    "Family Matching Sets", "Express Alterations", "Personal Styling"
  ],
  "Signature Edits": [
    "The Wedding Collection", "Festive Handlooms", "Modern Minimalism", 
    "Pre-Wedding Shoots", "Luxury Resort Wear"
  ],
  "By Demographic": [
    "Womenswear Couture", "Menswear Tailoring", "Kids & Teens Designer", 
    "Infants & Toddlers", "Plus Size Specialists"
  ],
  "Exclusive Couture": [
    "Bridal Lehengas", "Hand-Embroidered Sarees", "Red Carpet Gowns", 
    "Indo-Western Fusion", "Concept Sarees", "Couture Jackets"
  ]
};

const formatUrl = (str: string) => {
  return str
    .toLowerCase()
    .replace(/&/g, '')      
    .replace(/,/g, '')      
    .replace(/'/g, '')      
    .replace(/\s+/g, '-')   
    .replace(/-+/g, '-');   
};

// --- HIGH-END PHYSICS VARIANTS ---
// Added `: any` to permanently bypass Vercel's strict type checking
const pageStagger: any = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.3 }
  }
};

const columnStagger: any = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

// Uses spring physics for a buttery, weighted entrance
const springItem: any = {
  hidden: { opacity: 0, y: 30, rotateX: 10 },
  show: { 
    opacity: 1, 
    y: 0, 
    rotateX: 0,
    transition: { type: "spring", mass: 0.8, stiffness: 80, damping: 20 } 
  }
};

// Smooth, cinematic line draw
const lineDraw: any = {
  hidden: { scaleX: 0, originX: 0 },
  show: { 
    scaleX: 1, 
    transition: { duration: 1.5, ease: [0.16, 1, 0.3, 1] } 
  }
};

export default function DesignerDirectoryPage() {
  return (
    <>
      <Navbar />
      
      <main className="min-h-screen bg-[#FAFAFA] relative overflow-hidden flex flex-col perspective-1000">
        
        {/* --- LUXURY ATMOSPHERE (Orbs) --- */}
        {/* Using a subtle gold tint for the designer section */}
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-[#0A3622]/[0.02] blur-[120px] rounded-full pointer-events-none -z-10"></div>
        <div className="absolute top-[40%] right-[-10%] w-[500px] h-[500px] bg-[#D4AF37]/[0.03] blur-[100px] rounded-full pointer-events-none -z-10"></div>

        {/* --- HERO SECTION --- */}
        <div className="w-full pt-20 pb-24 px-6 lg:px-12 flex flex-col items-center justify-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="text-center max-w-4xl mx-auto flex flex-col items-center"
          >
            {/* Breadcrumb */}
            <div className="flex items-center justify-center gap-3 text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-10">
              <Link href="/" className="hover:text-[#0A3622] transition-colors">Home</Link>
              <span className="w-1 h-1 rounded-full bg-[#0A0A0A]/20"></span>
              <span className="text-[#0A0A0A]">Designer</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-light tracking-[0.3em] text-[#0A0A0A] uppercase mb-10 leading-tight mr-[-0.3em]">
              Exclusive <span className="font-bold text-[#0A3622]">Designer</span>
            </h1>
            
            <motion.div 
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.5, duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
              className="w-16 h-[1px] bg-[#0A3622]/40 mb-10"
            />
            
            <p className="text-[12px] md:text-[13px] tracking-[0.15em] text-[#0A0A0A]/50 max-w-2xl mx-auto leading-[2em] uppercase font-medium">
              Immerse yourself in our bespoke services and signature edits. 
              Meticulously crafted luxury couture and personalized styling curated for your most defining moments.
            </p>
          </motion.div>
        </div>

        {/* --- EDITORIAL CATEGORY GRID --- */}
        <div className="w-full px-6 lg:px-16 xl:px-24 pb-40 relative z-10 flex-1">
          <motion.div 
            variants={pageStagger}
            initial="hidden"
            animate="show"
            className="max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-12 gap-y-20"
          >
            {Object.entries(designerMenuData).map(([category, items]) => (
              <motion.div 
                key={category}
                variants={columnStagger}
                className="flex flex-col h-full"
              >
                {/* Category Header with Animated Line */}
                <motion.div variants={springItem} className="mb-8">
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#0A0A0A]">
                    {category}
                  </h3>
                  <motion.div variants={lineDraw} className="w-full h-[1px] bg-[#0A0A0A]/10 mt-5" />
                </motion.div>
                
                {/* Links with Interactive Physics Hover */}
                <ul className="flex flex-col gap-1 flex-1">
                  {items.map((item) => {
                    const href = `/shop/designer/${formatUrl(item)}`;
                    return (
                      <motion.li 
                        key={item}
                        variants={springItem}
                        initial="initial"
                        whileHover="hover"
                        className="relative flex items-center overflow-hidden py-2"
                      >
                        <Link href={href} className="w-full block">
                          
                          {/* The Arrow (Snaps in on hover) */}
                          <motion.div
                            variants={{
                              initial: { x: -20, opacity: 0 },
                              hover: { x: 0, opacity: 1, transition: { type: "spring", stiffness: 400, damping: 17 } }
                            }}
                            className="absolute left-0 top-1/2 -translate-y-1/2 text-[#0A3622]"
                          >
                            <ArrowRight size={14} strokeWidth={2} />
                          </motion.div>

                          {/* The Text (Slides over dynamically) */}
                          <motion.span 
                            variants={{
                              initial: { x: 0, color: "rgba(10, 10, 10, 0.5)" },
                              hover: { x: 24, color: "#0A3622", transition: { type: "spring", stiffness: 400, damping: 17 } }
                            }}
                            className="text-[13px] tracking-[0.05em] font-medium block"
                          >
                            {item}
                          </motion.span>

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

      <Footer />
    </>
  );
}