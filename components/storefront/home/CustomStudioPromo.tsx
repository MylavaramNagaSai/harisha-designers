"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Scissors } from "lucide-react";

export default function CustomStudioPromo() {
  return (
    <section className="py-32 bg-[#0A0A0A] text-white relative overflow-hidden flex items-center justify-center">
      
      {/* Background Graphic */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
        <Scissors size={400} strokeWidth={0.5} />
      </div>

      <div className="max-w-4xl mx-auto px-6 text-center relative z-10 flex flex-col items-center">
        <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-white/40 mb-6">By Appointment Only</span>
        
        <h2 className="text-4xl md:text-6xl font-light tracking-[0.2em] uppercase mb-8 leading-tight">
          The Custom <br className="md:hidden" /> Studio
        </h2>
        
        <p className="text-sm md:text-base font-light text-white/60 max-w-xl mx-auto mb-12 leading-relaxed">
          Experience the pinnacle of Indian couture. Work directly with our master artisans to design, tailor, and perfect a garment that is distinctly yours.
        </p>
        
        <Link href="/book-consult">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white text-[#0A0A0A] px-10 py-5 text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-white/90 transition-colors"
          >
            Book A Consultation
          </motion.button>
        </Link>
      </div>
    </section>
  );
}