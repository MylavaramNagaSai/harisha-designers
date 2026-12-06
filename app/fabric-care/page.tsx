"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { Droplets, Wind, Sun, Shield, Sparkles, Feather, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function FabricCarePage() {
  
  const fabricGuides = [
    {
      material: "Pure Peace Silk",
      icon: <Feather size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />,
      instructions: [
        "Strictly professional dry clean only.",
        "Store in breathable, unbleached cotton garment bags.",
        "Keep away from direct sunlight to prevent color fading.",
        "Never spray perfume directly onto the fabric."
      ]
    },
    {
      material: "Handloom Cotton",
      icon: <Droplets size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />,
      instructions: [
        "Gentle hand wash in cold water using a mild, pH-neutral detergent.",
        "Do not wring or twist. Press out excess water gently.",
        "Dry flat in the shade to preserve the integrity of natural dyes.",
        "Iron on reverse while the fabric is still slightly damp."
      ]
    },
    {
      material: "Zardozi & Embellishments",
      icon: <Sparkles size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />,
      instructions: [
        "Absolutely no machine washing or wet cleaning.",
        "Store flat in a dark, dry place, wrapped in acid-free tissue paper.",
        "Do not iron directly over heavy embroidery or beadwork.",
        "Air out in a shaded area after wearing to remove moisture."
      ]
    },
    {
      material: "Cashmere & Fine Wool",
      icon: <Wind size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />,
      instructions: [
        "Fold carefully; never hang, as the garment will lose its structural silhouette.",
        "Store with cedar blocks or lavender sachets for natural moth protection.",
        "Brush gently with a natural bristle garment brush to remove dust.",
        "Air out for 24 hours between wears to allow fibers to recover."
      ]
    }
  ];

  const coreRules = [
    { label: "Breathability", desc: "Always avoid plastic dry-cleaning bags. Garments need to breathe.", icon: <Wind size={16} /> },
    { label: "Restoration", desc: "Address spills immediately by blotting, never rubbing.", icon: <Shield size={16} /> },
    { label: "Environment", desc: "Maintain a cool, dry, and dark wardrobe environment.", icon: <Sun size={16} /> },
  ];

  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-4xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            Garment Preservation
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            The Art of <br /> Care.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            A Harisha Designers garment is an investment in artisanal heritage. With meticulous care, our bespoke tailoring and handwoven textiles are designed to transcend seasons and become enduring heirloom pieces.
          </p>
        </motion.div>
      </section>

      {/* Core Rules Section */}
      <section className="py-12 px-6 lg:px-12 max-w-[1400px] mx-auto bg-white border-b border-[#0A0A0A]/5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-[#0A0A0A]/10">
          {coreRules.map((rule, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="flex items-center gap-4 pt-6 md:pt-0 md:px-8 first:md:pl-0"
            >
              <div className="w-10 h-10 rounded-full bg-[#FAF8F5] border border-[#0A0A0A]/10 flex items-center justify-center flex-shrink-0 text-[#0A0A0A]">
                {rule.icon}
              </div>
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-1">{rule.label}</h4>
                <p className="text-[11px] text-[#0A0A0A]/60 tracking-wide">{rule.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Fabric Specific Guides Grid */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="flex items-center justify-between mb-16 border-b border-[#0A0A0A]/10 pb-4">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
            Material Specific Protocols
          </h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {fabricGuides.map((guide, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="bg-white border border-[#0A0A0A]/5 p-8 lg:p-12 hover:border-[#0A0A0A]/20 transition-colors group"
            >
              <div className="flex items-center gap-4 mb-8 pb-6 border-b border-[#0A0A0A]/5">
                <div className="w-12 h-12 bg-[#FAF8F5] rounded-full flex items-center justify-center border border-[#0A0A0A]/5 group-hover:bg-[#0A0A0A] group-hover:text-white transition-all duration-500">
                  <div className="group-hover:invert transition-all duration-500">
                    {guide.icon}
                  </div>
                </div>
                <h3 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">
                  {guide.material}
                </h3>
              </div>
              
              <ul className="flex flex-col gap-4">
                {guide.instructions.map((instruction, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="text-[#0A0A0A]/30 text-[10px] mt-0.5 font-bold">0{i + 1}</span>
                    <p className="text-xs text-[#0A0A0A]/70 leading-relaxed tracking-wide">
                      {instruction}
                    </p>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Spa / Restoration CTA */}
      <section className="py-32 px-6 lg:px-12 max-w-[1400px] mx-auto text-center flex flex-col items-center border-t border-[#0A0A0A]/5">
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-6">
          Atelier Restoration Services
        </h2>
        <p className="text-xs text-[#0A0A0A]/60 max-w-lg mx-auto leading-relaxed mb-10">
          For extensive cleaning, intricate embroidery repair, or seasonal wardrobe maintenance, our master artisans offer a complimentary restoration assessment for all Harisha Designers bespoke pieces.
        </p>
        <Link 
          href="/support" 
          className="px-10 py-5 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-xl flex items-center gap-3"
        >
          Contact Client Care <ArrowRight size={14} />
        </Link>
      </section>

    </main>
  );
}