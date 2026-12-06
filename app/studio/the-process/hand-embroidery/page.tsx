"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { Scissors, Gem, Clock, Star, ArrowRight } from "lucide-react";

const techniques = [
  {
    id: "zardozi",
    title: "Zardozi: The Royal Gold",
    description: "An imperial craft dating back to the Mughal era, Zardozi involves the meticulous sewing of metallic threads, raw pearls, and precision-cut crystals onto rich fabrics like silk and velvet. Every piece catches the light to create an unparalleled, regal luminescence.",
    imageText: "Zardozi Embroidery Close-up",
    reverse: false,
  },
  {
    id: "aari",
    title: "Aari: Precision & Grace",
    description: "Using a specialized hooked needle, our artisans create incredibly fine, concentric rings of chain stitches. This technique allows for breathtakingly detailed floral and geometric motifs, resulting in garments that are both visually intricate and remarkably lightweight.",
    imageText: "Aari Hook Needle Crafting",
    reverse: true,
  },
  {
    id: "chikankari",
    title: "Chikankari: The Shadow Work",
    description: "Originating from Lucknow, this delicate, shadow-work embroidery is the epitome of subtle elegance. Requiring immense patience, the white-on-white thread work is perfect for ethereal summer silhouettes and timeless bridal veils.",
    imageText: "Delicate Chikankari Details",
    reverse: false,
  },
  {
    id: "gota-patti",
    title: "Gota Patti: The Luminous Appliqué",
    description: "A celebrated Rajasthani tradition where ribbons of woven gold and silver are intricately folded, cut, and stitched onto georgette and silk. It provides a heavy, opulent bridal look without the physical weight of solid metal embroidery.",
    imageText: "Gota Patti Reflective Work",
    reverse: true,
  }
];

const stats = [
  { icon: <Clock size={24} />, value: "300+", label: "Hours Per Garment" },
  { icon: <Scissors size={24} />, value: "50+", label: "Master Artisans" },
  { icon: <Gem size={24} />, value: "10k+", label: "Crystals Hand-Placed" },
  { icon: <Star size={24} />, value: "100%", label: "Authentic Materials" },
];

export default function HandEmbroideryPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F5] font-sans selection:bg-[#0A0A0A] selection:text-white">
      <Navbar />

      {/* 1. HERO SECTION */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.8 }}
          className="flex flex-col items-center text-center"
        >
          <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-6">
            <span>Studio</span>
            <span>/</span>
            <span>The Process</span>
            <span>/</span>
            <span className="text-[#0A0A0A]">Hand Embroidery</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-8">
            The Art of Embroidery
          </h1>
          <div className="w-[1px] h-16 bg-[#0A0A0A]/20 mb-8" />
          <p className="text-sm md:text-base font-medium text-[#0A0A0A]/70 max-w-2xl leading-relaxed">
            Preserving centuries-old craftsmanship through meticulous needlework and visionary design. At Harisha Designers, we do not merely embellish fabrics; we weave legacy into every silhouette.
          </p>
        </motion.div>
      </section>

      {/* 2. FULL WIDTH HERO IMAGE PLACEHOLDER */}
      <section className="w-full px-6 lg:px-12 max-w-[1600px] mx-auto mb-32">
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="w-full aspect-[21/9] bg-[#EFEBE4] border border-[#0A0A0A]/5 flex items-center justify-center relative overflow-hidden group"
        >
          <div className="absolute inset-0 bg-[#0A0A0A]/[0.02] group-hover:bg-[#0A0A0A]/0 transition-colors duration-700" />
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/30">
            [ Immersive Atelier Workshop Image ]
          </span>
        </motion.div>
      </section>

      {/* 3. THE TECHNIQUES (Alternating Grid) */}
      <section className="px-6 lg:px-12 max-w-[1400px] mx-auto mb-32 flex flex-col gap-32">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-light tracking-[0.2em] text-[#0A0A0A] uppercase">
            Signature Techniques
          </h2>
          <div className="w-8 h-[1px] bg-[#0A0A0A]/20 mx-auto mt-6" />
        </div>

        {techniques.map((tech, index) => (
          <motion.div 
            key={tech.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className={`flex flex-col gap-12 lg:gap-20 items-center ${tech.reverse ? 'lg:flex-row-reverse' : 'lg:flex-row'}`}
          >
            {/* Image Block */}
            <div className="w-full lg:w-1/2 aspect-[4/5] bg-[#FAF8F5] border border-[#0A0A0A]/10 flex items-center justify-center relative overflow-hidden">
              <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/30 text-center px-4">
                [ {tech.imageText} ]
              </span>
            </div>

            {/* Text Block */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-4">
                0{index + 1}
              </span>
              <h3 className="text-3xl font-light tracking-[0.1em] text-[#0A0A0A] uppercase mb-6">
                {tech.title.split(':')[0]}
                <span className="block text-lg mt-2 text-[#0A3622] tracking-widest">{tech.title.split(':')[1]}</span>
              </h3>
              <p className="text-sm font-medium text-[#0A0A0A]/70 leading-loose max-w-lg">
                {tech.description}
              </p>
            </div>
          </motion.div>
        ))}
      </section>

      {/* 4. BY THE NUMBERS (Stats) */}
      <section className="bg-[#0A0A0A] py-24 text-[#FAF8F5] px-6 lg:px-12">
        <div className="max-w-[1400px] mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 md:gap-6 text-center">
            {stats.map((stat, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="text-[#FAF8F5]/40 mb-2">
                  {stat.icon}
                </div>
                <h4 className="text-4xl md:text-5xl font-light tracking-wider">
                  {stat.value}
                </h4>
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#FAF8F5]/60">
                  {stat.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CALL TO ACTION */}
      <section className="py-32 px-6 lg:px-12 max-w-[1000px] mx-auto text-center">
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-6">
          Experience the Craft
        </h2>
        <p className="text-sm font-medium text-[#0A0A0A]/60 leading-relaxed mb-12 max-w-xl mx-auto">
          Every custom piece begins with a conversation. Let us bring your vision to life through the unparalleled artistry of Harisha Designers.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <Link href="/book-consult" className="px-10 py-4 bg-[#0A0A0A] text-[#FAF8F5] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors w-full sm:w-auto">
            Book a Consultation
          </Link>
          <Link href="/studio/the-process/sketch-to-reality" className="px-10 py-4 bg-transparent border border-[#0A0A0A] text-[#0A0A0A] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A0A0A]/5 transition-colors flex items-center justify-center gap-3 w-full sm:w-auto">
            Sketch to Reality <ArrowRight size={14} />
          </Link>
        </div>
      </section>

    </main>
  );
}