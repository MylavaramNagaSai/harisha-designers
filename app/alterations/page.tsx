"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { Scissors, Ruler, PenTool, Sparkles, MoveRight, Layers } from "lucide-react";
import Link from "next/link";

export default function AlterationsPage() {
  
  const alterationServices = [
    {
      title: "Silhouette Sculpting",
      desc: "Master-level tapering, taking in, or letting out of seams to ensure the garment traces your natural architecture perfectly.",
      icon: <Ruler size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    },
    {
      title: "Structural Adjustments",
      desc: "Re-pitching shoulders, adjusting armholes, and modifying lapel rolls to correct drape and enhance mobility.",
      icon: <Layers size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    },
    {
      title: "Hemming & Proportions",
      desc: "Precise length adjustments for trousers, gowns, and sleeves, finished with invisible hand-felled stitching.",
      icon: <Scissors size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    },
    {
      title: "Embellishment Restoration",
      desc: "Careful removal, repositioning, and restoration of intricate Zardozi, beadwork, and lace during the resizing process.",
      icon: <Sparkles size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    }
  ];

  const processSteps = [
    { step: "01", name: "The Assessment", detail: "A private consultation to analyze the current drape and discuss your desired silhouette." },
    { step: "02", name: "The Pinning", detail: "Our master tailors sculpt the garment directly on your body using structural basting pins." },
    { step: "03", name: "The Execution", detail: "The garment is carefully deconstructed and re-sewn using the original heritage techniques." },
    { step: "04", name: "The Final Fitting", detail: "A secondary review to ensure absolute perfection before the garment returns to your wardrobe." }
  ];

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-4xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            Sartorial Precision
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            The Perfect <br /> Fit.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            True luxury leaves no room for compromise. Our in-house bespoke alteration services ensure that whether it is a piece from our archival collection or a recent acquisition, your garment will be meticulously tailored to honor your exact measurements.
          </p>
        </motion.div>
      </section>

      {/* Services Grid */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="flex items-center justify-between mb-16 border-b border-[#0A0A0A]/10 pb-4">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
            Alteration Capabilities
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-6">
          {alterationServices.map((service, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="flex flex-col relative group"
            >
              <div className="w-12 h-12 bg-white border border-[#0A0A0A]/10 rounded-full flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 group-hover:bg-[#0A0A0A] group-hover:text-white transition-all duration-500">
                <div className="group-hover:invert transition-all duration-500">
                  {service.icon}
                </div>
              </div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A] mb-4">
                {service.title}
              </h3>
              <p className="text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide">
                {service.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* The Process */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto bg-white border-y border-[#0A0A0A]/5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
          
          <div className="flex flex-col gap-8">
            <h2 className="text-3xl font-light tracking-[0.1em] text-[#0A0A0A] uppercase leading-snug">
              The Protocol <br /> of Precision.
            </h2>
            <p className="text-sm text-[#0A0A0A]/60 leading-relaxed">
              Alterations at Harisha Designers are treated with the exact same rigor as a new bespoke commission. We do not use industrial shortcuts; every modified seam is hand-finished to seamlessly blend with the original architecture of the piece.
            </p>
            <p className="text-sm text-[#0A0A0A]/60 leading-relaxed">
              Complimentary alteration assessments are included within 14 days of receiving any Harisha Designers ready-to-wear or bespoke garment.
            </p>
          </div>

          <div className="flex flex-col gap-8">
            {processSteps.map((step, idx) => (
              <div key={idx} className="flex gap-6 border-b border-[#0A0A0A]/10 pb-6 last:border-0 last:pb-0">
                <div className="text-2xl font-light text-[#0A0A0A]/20 pt-1">{step.step}</div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-[#0A0A0A] mb-2">{step.name}</h4>
                  <p className="text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide">{step.detail}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Booking CTA */}
      <section className="py-32 px-6 lg:px-12 max-w-[1400px] mx-auto text-center flex flex-col items-center">
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-6">
          Require an Adjustment?
        </h2>
        <p className="text-xs text-[#0A0A0A]/60 max-w-lg mx-auto leading-relaxed mb-10">
          Book an in-studio fitting appointment or schedule a virtual styling session to discuss the required modifications with our atelier team.
        </p>
        <Link 
          href="/appointments" 
          className="px-10 py-5 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-xl flex items-center gap-3"
        >
          Book a Fitting <MoveRight size={14} />
        </Link>
      </section>

    </main>
  );
}