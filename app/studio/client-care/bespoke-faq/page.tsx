"use client";

import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";

export default function StudioPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1600px] mx-auto flex flex-col items-center justify-center text-center min-h-[70vh]">
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.8 }}
          className="flex flex-col items-center gap-6"
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A3622]">
            Harisha Designers Studio
          </span>
          <h1 className="text-4xl md:text-5xl font-light tracking-[0.1em] uppercase text-[#0A0A0A]">
            Page Under Construction
          </h1>
          <p className="text-sm font-medium text-[#0A0A0A]/60 max-w-md leading-relaxed mt-4">
            We are currently crafting a bespoke digital experience for this section. Please check back shortly.
          </p>
        </motion.div>
      </section>
    </main>
  );
}
