"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { ArrowRight, Leaf, Recycle, Droplets, HeartHandshake, Wind } from "lucide-react";
import Link from "next/link";

export default function SustainabilityPage() {
  
  const pillars = [
    {
      title: "Ethical Sourcing",
      description: "We trace 100% of our raw materials to their origins, partnering exclusively with certified organic farms and cruelty-free silk producers across India.",
      icon: <Leaf size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    },
    {
      title: "Zero-Waste Atelier",
      description: "Our bespoke pattern-cutting techniques ensure minimal fabric waste. Offcuts are upcycled into structural linings or donated to local textile academies.",
      icon: <Recycle size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    },
    {
      title: "Water Conservation",
      description: "We utilize advanced closed-loop dyeing processes that recycle 85% of water used, drastically reducing the chemical footprint of our vibrant color palettes.",
      icon: <Droplets size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    },
    {
      title: "Artisan Empowerment",
      description: "We guarantee fair, living wages to our master weavers and embroiderers, preserving generational heritage through sustainable economic growth.",
      icon: <HeartHandshake size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    }
  ];

  const goals = [
    { year: "2026", metric: "100%", description: "Elimination of all single-use virgin plastics in our global supply chain and boutique packaging." },
    { year: "2028", metric: "Net Zero", description: "Achieving complete carbon neutrality across our flagship studios and logistics network." },
    { year: "2030", metric: "Circular", description: "Launching a global take-back program to repair, recycle, or upcycle past Harisha Designers pieces." },
  ];

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-4xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            Environmental & Social Responsibility
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            Conscious <br /> Craftsmanship.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            True luxury does not cost the earth. At Harisha Designers, we believe the elegance of a garment is defined not just by its silhouette, but by the integrity of its creation. We are dedicated to forging a sustainable future for high fashion.
          </p>
        </motion.div>
      </section>

      {/* Core Pillars Grid */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="flex items-center justify-between mb-16 border-b border-[#0A0A0A]/10 pb-4">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
            Our Sustainability Pillars
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16">
          {pillars.map((pillar, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="flex flex-col sm:flex-row gap-6 md:gap-8 group"
            >
              <div className="w-16 h-16 bg-white border border-[#0A0A0A]/10 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-[#0A0A0A] group-hover:text-white transition-colors duration-500 shadow-sm">
                <div className="group-hover:invert transition-all duration-500">
                  {pillar.icon}
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">
                  {pillar.title}
                </h3>
                <p className="text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide">
                  {pillar.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* The Handloom Focus (Editorial Section) */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto bg-white border-y border-[#0A0A0A]/5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          
          <div className="order-2 lg:order-1 flex flex-col gap-8">
            <h2 className="text-3xl font-light tracking-[0.1em] text-[#0A0A0A] uppercase leading-snug">
              Preserving the <br /> Loom Heritage.
            </h2>
            <p className="text-sm text-[#0A0A0A]/60 leading-relaxed">
              Industrial fast fashion has threatened the livelihood of traditional weavers for decades. Harisha Designers stands in direct opposition to this trend. By heavily integrating organic handloom textiles into our couture and ready-to-wear lines, we provide sustainable, year-round demand for rural artisan clusters.
            </p>
            <p className="text-sm text-[#0A0A0A]/60 leading-relaxed">
              Every handloom piece carries the unique fingerprint of its maker—an imperceptible variation in the weave that elevates it from a mere garment to a piece of wearable art.
            </p>
            <Link href="/collections/handloom-edit" className="mt-4 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A] pb-0.5 hover:text-[#0A0A0A]/50 w-max transition-colors">
              Explore The Handloom Edit
            </Link>
          </div>

          <div className="order-1 lg:order-2 aspect-[4/5] lg:aspect-square bg-[#FAFAFA] border border-[#0A0A0A]/10 relative overflow-hidden flex items-center justify-center">
             <div className="absolute inset-0 bg-black/5 mix-blend-multiply"></div>
             {/* Placeholder for a beautiful editorial shot of a weaver or fabric texture */}
             <Wind size={32} className="text-[#0A0A0A]/20" strokeWidth={1} />
             <span className="absolute bottom-6 left-6 text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
               Artisanal Loom / Andhra Pradesh
             </span>
          </div>

        </div>
      </section>

      {/* Future Metrics / ESG Goals */}
      <section className="py-32 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-4">
            The Roadmap to 2030
          </h2>
          <p className="text-xs text-[#0A0A0A]/50 max-w-md mx-auto leading-relaxed">
            Sustainability is an ongoing journey. We are holding ourselves accountable with measurable, public milestones.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6 divide-y md:divide-y-0 md:divide-x divide-[#0A0A0A]/10">
          {goals.map((goal, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="flex flex-col items-center text-center pt-10 md:pt-0 px-6"
            >
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-6">
                Target {goal.year}
              </span>
              <h3 className="text-4xl font-light tracking-widest text-[#0A0A0A] mb-6">
                {goal.metric}
              </h3>
              <p className="text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide">
                {goal.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* IR Cross-link CTA */}
      <section className="pb-32 px-6 lg:px-12 max-w-[1400px] mx-auto text-center flex flex-col items-center">
        <Link 
          href="/investors" 
          className="px-10 py-5 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-xl flex items-center gap-3"
        >
          Read the 2026 ESG Report <ArrowRight size={14} />
        </Link>
      </section>

    </main>
  );
}