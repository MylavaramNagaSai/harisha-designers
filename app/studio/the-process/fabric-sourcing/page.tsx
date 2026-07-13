"use client";

import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";
import { Feather, Gem, Leaf, MapPin, ArrowRight } from "lucide-react";
import Link from "next/link";

const fabricPillars = [
  {
    title: "Heritage Silks & Handlooms",
    description: "Sourced directly from the master weavers of Varanasi and Kanchipuram, our silks represent centuries of royal weaving traditions. Every yard is a testament to heirloom quality, featuring rich textures and flawless drapes.",
    icon: <Feather size={18} className="text-[#0A3622]" />,
    origin: "Varanasi & Kanchipuram, India"
  },
  {
    title: "Couture Embellishments",
    description: "From authentic metallic Zari threads to precision-cut crystals, pearls, and raw uncut stones. We source only the finest embellishments to ensure your bespoke pieces catch the light flawlessly without losing their luster over time.",
    icon: <Gem size={18} className="text-[#0A3622]" />,
    origin: "Rajasthan & Global Artisans"
  },
  {
    title: "Sustainable Cottons & Linens",
    description: "Breathable, organic, and ethically farmed. Our everyday luxury fabrics are carefully selected to provide maximum comfort while leaving a minimal environmental footprint. Perfect for luxury resort wear and modern minimalism.",
    icon: <Leaf size={18} className="text-[#0A3622]" />,
    origin: "Gujarat & Southern India"
  },
  {
    title: "Ethical Procurement",
    description: "We bypass middlemen to work directly with weaving clusters. This ensures fair, premium wages for the traditional artisans and guarantees the absolute authenticity and purity of every single fabric we cut.",
    icon: <MapPin size={18} className="text-[#0A3622]" />,
    origin: "Direct-to-Artisan Network"
  }
];

export default function FabricSourcingPage() {
  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />
      
      {/* HEADER */}
      <section className="pt-32 pb-12 px-6 lg:px-12 max-w-[1200px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="flex flex-col gap-4">
          <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            <span>Studio</span>
            <span>/</span>
            <span>The Process</span>
            <span>/</span>
            <span className="text-[#0A0A0A]">Fabric Sourcing</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-light tracking-[0.1em] uppercase text-[#0A0A0A]">
            Fabric Sourcing
          </h1>
          <p className="text-sm font-medium text-[#0A0A0A]/60 max-w-2xl leading-relaxed mt-2">
            The foundation of every masterpiece is the canvas it is built upon. Discover how Harisha Designers procures the world&apos;s finest, most authentic materials to craft your bespoke garments.
          </p>
        </motion.div>
      </section>

      {/* CORE PILLARS GRID */}
      <section className="py-20 px-6 lg:px-12 max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-16">
          {fabricPillars.map((pillar, index) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              key={index} 
              className="flex flex-col gap-6 group"
            >
              <div className="flex items-center justify-between border-b border-[#0A0A0A]/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#0A3622]/5 rounded-sm">
                    {pillar.icon}
                  </div>
                  <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">{pillar.title}</h2>
                </div>
              </div>
              <p className="text-sm font-medium text-[#0A0A0A]/70 leading-relaxed min-h-[80px]">
                {pillar.description}
              </p>
              <div className="mt-auto pt-4">
                <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 block mb-1">Primary Origin</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]">{pillar.origin}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* TEXTURAL MOODBOARD (Placeholders for real fabric close-ups later) */}
      <section className="py-20 px-6 lg:px-12 max-w-[1200px] mx-auto border-t border-[#0A0A0A]/10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
          <div>
            <h3 className="text-xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2">The Atelier Archive</h3>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Raw Materials & Textures</p>
          </div>
          <Link href="/studio/the-process/sketch-to-reality" className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A3622] hover:text-[#0A0A0A] transition-colors group">
            Start Your Bespoke Journey <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 h-[600px]">
          {/* Box 1 (Tall) */}
          <div className="col-span-2 md:col-span-1 row-span-2 bg-[#EFEBE4] relative group overflow-hidden border border-[#0A0A0A]/5 flex items-center justify-center p-6 text-center hover:bg-[#E6E0D6] transition-colors">
            <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/30 group-hover:text-[#0A0A0A]/60 transition-colors">Raw Silk Texture<br/>[Upload Image Later]</span>
          </div>
          {/* Box 2 (Wide Top) */}
          <div className="col-span-2 md:col-span-2 bg-[#F5F5F5] relative group overflow-hidden border border-[#0A0A0A]/5 flex items-center justify-center p-6 text-center hover:bg-[#EBEBEB] transition-colors">
             <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/30 group-hover:text-[#0A0A0A]/60 transition-colors">Zardozi Embroidery Close-up<br/>[Upload Image Later]</span>
          </div>
          {/* Box 3 (Square Right) */}
          <div className="col-span-2 md:col-span-1 bg-[#E8EDE9] relative group overflow-hidden border border-[#0A0A0A]/5 flex items-center justify-center p-6 text-center hover:bg-[#DFE6E1] transition-colors">
             <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/30 group-hover:text-[#0A0A0A]/60 transition-colors">Organic Cotton<br/>[Upload Image Later]</span>
          </div>
          {/* Box 4 (Wide Bottom) */}
          <div className="col-span-2 md:col-span-3 bg-[#1A1A1A] relative group overflow-hidden border border-[#0A0A0A]/5 flex items-center justify-center p-6 text-center hover:bg-[#0A0A0A] transition-colors">
             <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#FAFAFA]/30 group-hover:text-[#FAFAFA]/60 transition-colors">Velvet & Dark Textures<br/>[Upload Image Later]</span>
          </div>
        </div>
      </section>

    </main>
  );
}