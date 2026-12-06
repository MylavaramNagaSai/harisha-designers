"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { ArrowRight, Scissors, Ruler, UserCheck } from "lucide-react";

export default function TheFittingRoomPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F5] font-sans selection:bg-[#0A0A0A] selection:text-[#FAF8F5]">
      <Navbar />

      {/* 1. EDITORIAL HERO SECTION */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1200px] mx-auto text-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex flex-col items-center"
        >
          <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-8">
            <span>Studio</span>
            <span>/</span>
            <span>The Process</span>
            <span>/</span>
            <span className="text-[#0A0A0A]">The Fitting Room</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-8">
            Our Approach to Fit
          </h1>
          <div className="w-[1px] h-12 bg-[#0A0A0A]/20 mb-8" />
          <p className="text-sm md:text-base font-medium text-[#0A0A0A]/60 max-w-2xl leading-relaxed">
            At Harisha Designers, we believe that true luxury is not just in the embroidery or the fabric, but in how a garment honors the body. The Fitting Room is where raw measurements transform into a second skin.
          </p>
        </motion.div>
      </section>

      {/* 2. HERO IMAGE PLACEHOLDER */}
      <section className="w-full px-6 lg:px-12 max-w-[1600px] mx-auto mb-32">
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="w-full aspect-[21/9] md:aspect-[21/7] bg-[#EFEBE4] border border-[#0A0A0A]/5 flex items-center justify-center relative overflow-hidden"
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/30">
            [ Immersive Atelier Fitting Session Image ]
          </span>
        </motion.div>
      </section>

      {/* 3. OUR CORE THEMES */}
      <section className="px-6 lg:px-12 max-w-[1400px] mx-auto mb-32">
        <div className="text-center mb-16">
          <h2 className="text-2xl font-light tracking-[0.2em] text-[#0A0A0A] uppercase">
            The Pillars of Tailoring
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-16 lg:gap-24 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-center"
          >
            <div className="mb-6 text-[#0A3622]">
              <Ruler size={32} strokeWidth={1} />
            </div>
            <h3 className="text-lg font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-4">
              Architectural Precision
            </h3>
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#0A0A0A]/50 leading-loose">
              Every curve, slope, and angle is meticulously recorded. We treat garment construction like architecture, ensuring the structural foundation is absolutely flawless before any embellishment is added.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col items-center"
          >
            <div className="mb-6 text-[#0A3622]">
              <Scissors size={32} strokeWidth={1} />
            </div>
            <h3 className="text-lg font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-4">
              Fluid Movement
            </h3>
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#0A0A0A]/50 leading-loose">
              A bespoke piece must breathe with the wearer. Our pattern-making approach accounts for the natural drape of silk, the bias of the fabric, and the kinetic movement of the human form.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col items-center"
          >
            <div className="mb-6 text-[#0A3622]">
              <UserCheck size={32} strokeWidth={1} />
            </div>
            <h3 className="text-lg font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-4">
              Uncompromising Comfort
            </h3>
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#0A0A0A]/50 leading-loose">
              Heavy couture should never feel like a burden. Through intelligent weight distribution and premium inner linings, we ensure that you remain effortlessly comfortable during your most important moments.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 4. THE STEP-BY-STEP PROCESS */}
      <section className="px-6 lg:px-12 max-w-[1000px] mx-auto mb-32 border-t border-[#0A0A0A]/10 pt-24">
        <h2 className="text-2xl font-light tracking-[0.2em] text-[#0A0A0A] uppercase text-center mb-16">
          The Fitting Journey
        </h2>

        <div className="flex flex-col gap-12">
          {[
            {
              step: "01",
              title: "The Initial Consultation",
              desc: "We begin with a conversation to understand your vision, aesthetic preferences, and the specific event requirements. Fabric swatches and preliminary sketches are discussed."
            },
            {
              step: "02",
              title: "Metric Collection",
              desc: "A comprehensive measuring session where our master tailors record over 30 distinct points of measure to map your exact silhouette."
            },
            {
              step: "03",
              title: "The Calico Toile",
              desc: "Before cutting into luxury fabrics, a prototype (the toile) is crafted in raw cotton. You try this on to perfect the structural fit and make any design adjustments."
            },
            {
              step: "04",
              title: "The Final Masterpiece",
              desc: "The final garment is constructed with all embroidery and detailing. A final fitting ensures millimeter perfection before the piece is handed over to you."
            }
          ].map((item, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex flex-col md:flex-row md:items-start gap-4 md:gap-12 pb-12 border-b border-[#0A0A0A]/5 last:border-0 last:pb-0"
            >
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/30 w-12 pt-1">
                {item.step}
              </span>
              <div className="flex-1">
                <h4 className="text-sm font-bold tracking-[0.15em] text-[#0A0A0A] uppercase mb-3">
                  {item.title}
                </h4>
                <p className="text-sm font-medium text-[#0A0A0A]/60 leading-relaxed max-w-2xl">
                  {item.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. CALL TO ACTION */}
      <section className="py-24 px-6 lg:px-12 max-w-[1000px] mx-auto text-center bg-[#FDFDFB] border border-[#0A0A0A]/5 mb-20 rounded-sm">
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-6">
          Begin Your Journey
        </h2>
        <p className="text-sm font-medium text-[#0A0A0A]/60 leading-relaxed mb-12 max-w-xl mx-auto">
          Step into our atelier and experience tailoring as it was meant to be. Secure your appointment for a comprehensive measurement and styling session.
        </p>
        <Link href="/book-consult" className="px-10 py-5 inline-flex items-center justify-center gap-4 bg-[#0A0A0A] text-[#FAF8F5] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm shadow-xl">
          Book a Fitting <ArrowRight size={14} />
        </Link>
      </section>

    </main>
  );
}