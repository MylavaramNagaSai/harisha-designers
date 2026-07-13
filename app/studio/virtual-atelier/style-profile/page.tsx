"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Navbar from "@/components/Navbar";
import { useRef } from "react";

const timelineData = [
  {
    year: "1550 - 1650",
    era: "The Renaissance & Baroque",
    title: "Structural Opulence",
    description: "An era defined by rigid architecture. Silhouettes were sculpted with heavy brocades, ruffs, and corsetry. Clothing was not merely worn; it was built to display power, status, and divine authority through stiff, elaborate forms.",
  },
  {
    year: "1700 - 1780",
    era: "The Rococo Period",
    title: "The Age of Ornamentation",
    description: "The rigidity of the Baroque softened into the playfulness of Rococo. Think pastel silks, intricate floral embroidery, and the dramatic paniers. Fashion became an art of extreme detail, light, and ethereal movement.",
  },
  {
    year: "1837 - 1901",
    era: "The Victorian Era",
    title: "Tailored Restraint",
    description: "Characterized by high necklines, floor-length skirts, and defined waists. This was the era where tailoring became a technical science, using structure and padding to achieve a very specific, idealized form of elegance.",
  },
  {
    year: "1920 - 1940",
    era: "The Jazz Age & Art Deco",
    title: "Liberation of Form",
    description: "A radical departure from constraints. Hemlines rose, corsets vanished, and the dropped-waist silhouette emerged. Fashion began to reflect the rapid modernization of society and the pursuit of freedom.",
  },
  {
    year: "1947 - 1960",
    era: "The Golden Age",
    title: "The New Look",
    description: "Post-war fashion returned to hyper-femininity. With cinched waists and voluminous, full skirts, designers redefined the silhouette to celebrate luxury, abundance, and the return of soft, romantic curves.",
  },
  {
    year: "1970 - 1990",
    era: "Modernism & Power",
    title: "The Rise of Ready-to-Wear",
    description: "Fashion entered the mainstream. From the bohemian flow of the 70s to the sharp, shoulder-padded power suits of the 80s, clothing became an expression of individual identity and professional status.",
  },
  {
    year: "2000 - PRESENT",
    era: "The Digital Eclectic",
    title: "Individualism & Fusion",
    description: "A borderless era. We fuse historical craftsmanship with digital innovation. Style is no longer defined by a single silhouette, but by personal curation, sustainability, and the seamless blend of comfort and couture.",
  }
];

export default function StyleProfilePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  return (
    <main className="min-h-screen bg-[#FAFAFA] font-sans selection:bg-[#0A0A0A] selection:text-[#FAFAFA]">
      <Navbar />

      {/* 1. HERO SECTION */}
      <section className="pt-40 pb-24 px-6 lg:px-12 max-w-[1200px] mx-auto text-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.8 }}
        >
          <div className="flex items-center justify-center gap-2 text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-8">
            <span>Studio</span>
            <span>/</span>
            <span>Virtual Atelier</span>
            <span>/</span>
            <span className="text-[#0A0A0A]">Style History</span>
          </div>
          <h1 className="text-4xl md:text-7xl font-light tracking-[0.05em] text-[#0A0A0A] uppercase mb-8">
            500 Years of Silhouette
          </h1>
          <p className="text-sm font-medium text-[#0A0A0A]/60 max-w-xl mx-auto leading-relaxed">
            History is a mirror of our desires. Explore the evolution of style, from the structural rigidities of the past to the limitless, fluid expressions of today.
          </p>
        </motion.div>
      </section>

      {/* 2. TIMELINE SECTION */}
      <section ref={containerRef} className="px-6 lg:px-12 max-w-[1000px] mx-auto relative pb-32">
        
        {/* Central Timeline Line */}
        <div className="absolute left-[20px] md:left-1/2 top-0 bottom-0 w-[1px] bg-[#0A0A0A]/10 ml-[-0.5px]" />

        <div className="flex flex-col gap-24">
          {timelineData.map((era, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: 0.1 * index }}
              className={`flex flex-col md:flex-row gap-8 ${index % 2 === 0 ? "md:flex-row-reverse" : ""}`}
            >
              {/* Timeline Dot */}
              <div className="absolute left-[20px] md:left-1/2 w-3 h-3 bg-[#0A0A0A] rounded-full mt-2 ml-[-6px]" />

              <div className="md:w-1/2 pl-12 md:pl-0">
                <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A3622] block mb-2">
                  {era.year}
                </span>
                <h3 className="text-xl md:text-2xl font-light tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">
                  {era.title}
                </h3>
                <p className="text-xs md:text-sm font-medium text-[#0A0A0A]/60 leading-loose">
                  {era.description}
                </p>
              </div>
              
              <div className="md:w-1/2" />
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. REFLECTION SECTION */}
      <section className="py-24 px-6 lg:px-12 max-w-[800px] mx-auto text-center border-t border-[#0A0A0A]/10">
        <h2 className="text-2xl font-light tracking-[0.2em] text-[#0A0A0A] uppercase mb-8">
          Defining Your Profile
        </h2>
        <p className="text-sm font-medium text-[#0A0A0A]/60 leading-relaxed mb-12">
          Your personal style profile is a culmination of this history—an eclectic blend of eras, adapted to your modern life. Which era speaks to your current aesthetic?
        </p>
        <button className="px-10 py-5 bg-[#0A0A0A] text-[#FAFAFA] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm shadow-xl">
          Discover Your Style DNA
        </button>
      </section>

    </main>
  );
}