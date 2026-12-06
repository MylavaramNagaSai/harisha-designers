"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { ArrowRight, Gem, Scissors, Clock, Sparkles } from "lucide-react";
import Link from "next/link";

export default function BridalArchivePage() {
  
  // Fictional Product Data for the Bridal Archive
  const collectionItems = [
    { name: "Zardozi Heirloom Lehenga", material: "Raw Silk / Antique Gold Zari", price: "₹ 4,50,000" },
    { name: "Pearl-Encrusted Overlay Gown", material: "French Tulle / Hand-Sewn Pearls", price: "₹ 3,25,000" },
    { name: "The Architectural Sherwani", material: "Woven Brocade / Zari Threading", price: "₹ 2,10,000" },
    { name: "Draped Silk Saree", material: "Pure Banarasi Silk / Scalloped Edge", price: "₹ 1,85,000" },
    { name: "Embroidered Tulle Veil", material: "Weightless Net / Floral Motif", price: "₹ 45,000" },
    { name: "Structured Ivory Tuxedo", material: "Italian Wool / Silk Lapel", price: "₹ 1,50,000" }
  ];

  const bespokeFeatures = [
    { title: "Generational Craft", desc: "Each piece is hand-embroidered by master artisans, often taking over 400 hours to complete.", icon: <Sparkles size={20} strokeWidth={1.5} /> },
    { title: "Sartorial Architecture", desc: "Drafted entirely from scratch to honor your precise measurements and silhouette.", icon: <Scissors size={20} strokeWidth={1.5} /> },
    { title: "The Private Vault", desc: "Access to our private archive of vintage lace, heritage zari, and ethically sourced gems.", icon: <Gem size={20} strokeWidth={1.5} /> }
  ];

  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-4xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            The Trousseau
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            Bridal <br /> Archive.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            A wedding garment is the ultimate expression of personal style and heritage. The Bridal Archive houses our most exquisite, labor-intensive couture pieces, available for immediate acquisition or as the foundation for a bespoke commission.
          </p>
        </motion.div>
      </section>

      {/* Bespoke Features */}
      <section className="py-16 px-6 lg:px-12 max-w-[1400px] mx-auto bg-white border-b border-[#0A0A0A]/5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-8 divide-y md:divide-y-0 md:divide-x divide-[#0A0A0A]/10">
          {bespokeFeatures.map((feature, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="flex flex-col items-center text-center pt-8 md:pt-0 px-6 first:pt-0"
            >
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-6 text-[#0A0A0A]">
                {feature.icon}
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#0A0A0A] mb-3">
                {feature.title}
              </h3>
              <p className="text-[11px] text-[#0A0A0A]/60 leading-relaxed tracking-wide">
                {feature.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Shoppable Grid */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="flex items-center justify-between mb-16 border-b border-[#0A0A0A]/10 pb-4">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
            Archival Masterpieces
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
              {/* Image Placeholder */}
              <div className="aspect-[3/4] bg-white border border-[#0A0A0A]/10 relative overflow-hidden mb-6 flex items-center justify-center shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                <div className="absolute inset-0 bg-[#0A0A0A]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/20">
                  Couture Imagery
                </span>
                
                {/* Quick Add Button (Hover Reveal) */}
                <button className="absolute bottom-6 left-1/2 -translate-x-1/2 translate-y-10 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 px-6 py-3 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] w-[80%] shadow-xl">
                  View Details
                </button>
              </div>
              
              <div className="flex flex-col gap-1 text-center">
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

      {/* Consultation CTA */}
      <section className="py-32 px-6 lg:px-12 max-w-[1400px] mx-auto text-center flex flex-col items-center border-t border-[#0A0A0A]/5">
        <div className="w-12 h-12 bg-white border border-[#0A0A0A]/10 rounded-full flex items-center justify-center text-[#0A0A0A] mb-6 shadow-sm">
          <Clock size={18} strokeWidth={1.5} />
        </div>
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-6">
          Begin Your Journey
        </h2>
        <p className="text-xs text-[#0A0A0A]/60 max-w-lg mx-auto leading-relaxed mb-10">
          Due to the meticulous nature of our atelier, we highly recommend securing your bridal consultation at least six to eight months prior to your celebration.
        </p>
        <Link 
          href="/book-consult" 
          className="px-10 py-5 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-xl flex items-center gap-3"
        >
          Book a Bridal Consultation <ArrowRight size={14} />
        </Link>
      </section>

    </main>
  );
}