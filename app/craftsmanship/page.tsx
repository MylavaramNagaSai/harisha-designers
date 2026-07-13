"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { Scissors, Ruler, PenTool, Sparkles, MoveRight, Feather } from "lucide-react";
import Link from "next/link";

export default function CraftsmanshipPage() {
  
  const processSteps = [
    {
      number: "01",
      title: "The Consultation",
      description: "Every bespoke journey begins in our studio. We discuss your vision, analyze your silhouette, and select from our private archive of heritage textiles.",
      icon: <PenTool size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    },
    {
      number: "02",
      title: "The Draft",
      description: "A unique paper pattern is drafted entirely from scratch. Over 30 precise measurements are translated into a blueprint of sartorial architecture.",
      icon: <Ruler size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    },
    {
      number: "03",
      title: "The Basting",
      description: "The garment is temporarily hand-stitched together in a 'baste' for your first fitting, allowing our master tailors to sculpt the fabric directly to your body.",
      icon: <Scissors size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    },
    {
      number: "04",
      title: "The Final Polish",
      description: "After adjustments, the garment is fully constructed. Buttonholes are hand-sewn, linings are hand-felled, and intricate embroideries are finalized.",
      icon: <Sparkles size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    }
  ];

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-4xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            The Atelier
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            Sartorial <br /> Excellence.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            At Harisha Designers, we reject the homogenization of fast fashion. We believe in the slow, meticulous art of creation—where every stitch is intentional, every fabric tells a story, and every garment is a masterpiece of human touch.
          </p>
        </motion.div>
      </section>

      {/* The Bespoke Process */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="flex items-center justify-between mb-16 border-b border-[#0A0A0A]/10 pb-4">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
            The Bespoke Process
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-6">
          {processSteps.map((step, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="flex flex-col relative group"
            >
              <div className="text-[64px] leading-none font-extralight text-[#0A0A0A]/5 mb-6 group-hover:text-[#0A0A0A]/10 transition-colors">
                {step.number}
              </div>
              <div className="w-12 h-12 bg-white border border-[#0A0A0A]/10 rounded-full flex items-center justify-center mb-6 shadow-sm absolute top-4 left-6 group-hover:scale-110 transition-transform duration-500">
                {step.icon}
              </div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A] mb-4">
                {step.title}
              </h3>
              <p className="text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Materials & Heritage (Split Editorial) */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto bg-white border-y border-[#0A0A0A]/5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          
          <div className="aspect-[4/5] lg:aspect-square bg-[#FAFAFA] border border-[#0A0A0A]/10 relative overflow-hidden flex items-center justify-center group">
             <div className="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors duration-700"></div>
             {/* Placeholder for fabric macro shot */}
             <Feather size={32} className="text-[#0A0A0A]/20" strokeWidth={1} />
             <span className="absolute bottom-6 left-6 text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
               Zardozi Embroidery Detail
             </span>
          </div>

          <div className="flex flex-col gap-8">
            <h2 className="text-3xl font-light tracking-[0.1em] text-[#0A0A0A] uppercase leading-snug">
              Generational <br /> Heritage.
            </h2>
            <p className="text-sm text-[#0A0A0A]/60 leading-relaxed">
              Our materials are sourced from the finest weavers across India. We champion pure handloom cottons, ethical peace silks, and intricate zari threads that have been spun using techniques passed down through generations.
            </p>
            <p className="text-sm text-[#0A0A0A]/60 leading-relaxed">
              Embellishments are never applied by machine. Our master embroiderers utilize the ancient art of Zardozi and Aari work, spending hundreds of hours hand-stitching beads, sequins, and metallic threads into breathtaking motifs.
            </p>
            
            <div className="grid grid-cols-2 gap-6 mt-4 pt-8 border-t border-[#0A0A0A]/10">
              <div className="flex flex-col gap-2">
                <span className="text-2xl font-light tracking-widest text-[#0A0A0A]">200+</span>
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Hours per Couture Piece</span>
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-2xl font-light tracking-widest text-[#0A0A0A]">100%</span>
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Hand-finished Details</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* CTA */}
      <section className="py-32 px-6 lg:px-12 max-w-[1400px] mx-auto text-center flex flex-col items-center">
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-6">
          Experience the Craft
        </h2>
        <p className="text-xs text-[#0A0A0A]/60 max-w-lg mx-auto leading-relaxed mb-10">
          We invite you to our studio to witness the artistry firsthand and begin the creation of your own bespoke garment.
        </p>
        <Link 
          href="/book-consult" 
          className="px-10 py-5 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-xl flex items-center gap-3"
        >
          Book a Consultation <MoveRight size={14} />
        </Link>
      </section>

    </main>
  );
}