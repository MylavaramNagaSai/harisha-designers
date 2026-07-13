"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { ArrowRight, Sun, Leaf, Feather } from "lucide-react";
import Link from "next/link";

export default function SpringSummerPage() {
  
  // Fictional Product Data for the S/S '26 Collection
  const collectionItems = [
    { name: "Botanical Silk Gown", material: "Hand-Painted Crepe", price: "₹ 85,000" },
    { name: "Tailored Linen Suit", material: "Breathable Italian Flax", price: "₹ 1,10,000" },
    { name: "Organza Overlay Blouse", material: "Sheer Silk Organza", price: "₹ 42,000" },
    { name: "Sorbet Pleated Skirt", material: "Sun-Bleached Cotton", price: "₹ 38,000" },
    { name: "Woven Raffia Tote", material: "Artisanal Heritage Weave", price: "₹ 25,000" },
    { name: "Breeze Poplin Shirt", material: "Crisp Egyptian Cotton", price: "₹ 22,000" }
  ];

  const seasonalThemes = [
    { title: "Weightless Drape", desc: "Silhouettes crafted from feather-light silks and fine cottons, designed to capture the spring breeze.", icon: <Feather size={20} strokeWidth={1.5} /> },
    { title: "Botanical Motifs", desc: "Hand-painted florals and subtle organic textures inspired by the blooming landscapes of Andhra.", icon: <Leaf size={20} strokeWidth={1.5} /> },
    { title: "Sun-Kissed Palettes", desc: "A transition from winter darks to vibrant sorbets, crisp whites, and warm terracotta tones.", icon: <Sun size={20} strokeWidth={1.5} /> }
  ];

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-4xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            The New Season
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            Spring/Summer <br /> 2026.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            An exploration of light and movement. The Spring/Summer '26 collection strips away the heavy layers of winter, revealing fluid silhouettes, sheer overlays, and masterful hand-painted textiles that breathe with you.
          </p>
        </motion.div>
      </section>

      {/* Seasonal Themes */}
      <section className="py-16 px-6 lg:px-12 max-w-[1400px] mx-auto bg-white border-b border-[#0A0A0A]/5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-8 divide-y md:divide-y-0 md:divide-x divide-[#0A0A0A]/10">
          {seasonalThemes.map((theme, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="flex flex-col items-center text-center pt-8 md:pt-0 px-6 first:pt-0"
            >
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-6 text-[#0A0A0A]">
                {theme.icon}
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#0A0A0A] mb-3">
                {theme.title}
              </h3>
              <p className="text-[11px] text-[#0A0A0A]/60 leading-relaxed tracking-wide">
                {theme.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Shoppable Grid */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="flex items-center justify-between mb-16 border-b border-[#0A0A0A]/10 pb-4">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
            The Runway Edit
          </h2>
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            {collectionItems.length} Looks
          </span>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-12">
          {collectionItems.map((item, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (idx % 3) * 0.1, duration: 0.5 }}
              className="group cursor-pointer flex flex-col"
            >
              {/* Image Placeholder - Slightly lighter background for S/S feel */}
              <div className="aspect-[3/4] bg-[#F4F4F4] border border-[#0A0A0A]/5 relative overflow-hidden mb-6 flex items-center justify-center shadow-sm">
                <div className="absolute inset-0 bg-white/30 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/20">
                  S/S '26 Lookbook
                </span>
                
                {/* Quick Add Button (Hover Reveal) */}
                <button className="absolute bottom-6 left-1/2 -translate-x-1/2 translate-y-10 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 px-6 py-3 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] w-[80%] shadow-xl">
                  View Details
                </button>
              </div>
              
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-bold tracking-widest text-[#0A0A0A] uppercase group-hover:text-[#0A0A0A]/60 transition-colors">
                  {item.name}
                </h3>
                <span className="text-[10px] text-[#0A0A0A]/50 uppercase tracking-[0.1em]">{item.material}</span>
                <span className="text-xs font-medium text-[#0A0A0A] mt-2">{item.price}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Styling CTA */}
      <section className="py-32 px-6 lg:px-12 max-w-[1400px] mx-auto text-center flex flex-col items-center border-t border-[#0A0A0A]/5">
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-6">
          Refresh Your Wardrobe
        </h2>
        <p className="text-xs text-[#0A0A0A]/60 max-w-lg mx-auto leading-relaxed mb-10">
          Book a private styling consultation to explore the Spring/Summer '26 collection and curate your looks for the warmer months ahead.
        </p>
        <Link 
          href="/virtual-styling" 
          className="px-10 py-5 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-xl flex items-center gap-3"
        >
          Book a Styling Session <ArrowRight size={14} />
        </Link>
      </section>

    </main>
  );
}