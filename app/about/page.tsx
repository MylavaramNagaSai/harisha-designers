"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { ArrowRight, Star, Hexagon, CircleDot } from "lucide-react";
import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-4xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            The Harisha Legacy
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            We Design <br /> Your Dreams.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            Born from a profound respect for artisanal heritage and a relentless pursuit of modern elegance, Harisha Designers is more than a fashion house—it is a sanctuary for bespoke creation and uncompromising luxury.
          </p>
        </motion.div>
      </section>

      {/* The Vision & Philosophy */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
          
          <div className="flex flex-col gap-12">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-4">
              Our Philosophy
            </h2>
            <div className="flex flex-col gap-8">
              <div className="flex gap-6">
                <Star size={20} strokeWidth={1} className="text-[#0A0A0A] flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A] mb-3">Quiet Luxury</h3>
                  <p className="text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide">
                    We believe true elegance whispers; it never shouts. Our silhouettes are defined by architectural precision, immaculate tailoring, and the world's most exceptional fabrics, designed for the discerning individual.
                  </p>
                </div>
              </div>
              <div className="flex gap-6">
                <Hexagon size={20} strokeWidth={1} className="text-[#0A0A0A] flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A] mb-3">The Synthesis of Eras</h3>
                  <p className="text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide">
                    Harisha Designers exists at the intersection of antiquity and the avant-garde. We take ancient Indian weaving and embroidery techniques and apply them to fiercely contemporary, global silhouettes.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="aspect-[4/5] bg-[#0A0A0A] relative overflow-hidden flex items-center justify-center p-12 text-center group">
             {/* A placeholder for a beautiful brand aesthetic image */}
             <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 mix-blend-overlay"></div>
             <div className="relative z-10 flex flex-col items-center">
               <CircleDot size={32} strokeWidth={1} className="text-[#FAF8F5]/40 mb-8 group-hover:rotate-90 transition-transform duration-1000" />
               <h3 className="text-2xl font-light tracking-widest text-[#FAF8F5] uppercase leading-snug">
                 "Fashion is transient. <br /> Style is eternal. <br /> Craft is divine."
               </h3>
             </div>
          </div>

        </div>
      </section>

      {/* The Founder / The Architect */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto bg-white border-y border-[#0A0A0A]/5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-0 items-center">
          
          <div className="lg:col-span-5 aspect-[3/4] bg-[#FAF8F5] border border-[#0A0A0A]/10 relative overflow-hidden flex items-center justify-center">
             <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/30 absolute">
               Portrait of the Founder
             </span>
             {/* Placeholder for Founder Image */}
          </div>

          <div className="lg:col-span-7 lg:pl-20 xl:pl-32 flex flex-col gap-8">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 mb-2 block">
              The Architect
            </span>
            <h2 className="text-3xl font-light tracking-[0.1em] text-[#0A0A0A] uppercase leading-snug">
              Mylavaram Naga Sai
            </h2>
            <p className="text-sm text-[#0A0A0A]/60 leading-relaxed">
              Founded on the principle that every individual deserves to wear their dreams, Mylavaram Naga Sai established Harisha Designers to disrupt the fast-fashion landscape. By combining a rigorous technical background with a profound appreciation for sartorial arts, the brand was built from the ground up as a fully integrated digital and physical atelier.
            </p>
            <p className="text-sm text-[#0A0A0A]/60 leading-relaxed">
              "We are not just making clothes. We are engineering confidence. Whether it is the bespoke code running our seamless client portal or the hand-felled seams on a bespoke jacket, the standard is absolute perfection."
            </p>
            
            <div className="mt-6">
              <img src="/signature-placeholder.png" alt="Signature" className="h-12 opacity-80" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mt-4">
                Founder & Creative Director
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Cross-Link to Collections */}
      <section className="py-32 px-6 lg:px-12 max-w-[1400px] mx-auto text-center flex flex-col items-center">
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-6">
          Discover Our Universe
        </h2>
        <p className="text-xs text-[#0A0A0A]/60 max-w-lg mx-auto leading-relaxed mb-10">
          Explore our latest ready-to-wear collections, premium accessories, and bespoke archives.
        </p>
        <Link 
          href="/accessories" 
          className="px-10 py-5 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-xl flex items-center gap-3"
        >
          Explore Collections <ArrowRight size={14} />
        </Link>
      </section>

    </main>
  );
}