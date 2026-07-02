"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function MensBespoke() {
  return (
    <section className="py-24 border-b border-[#0A0A0A]/10 bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-4">The Atelier</h2>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Menswear & Tailoring</p>
        </div>

        {/* Masonry-Style Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-auto md:h-[600px]">
          
          {/* Large Left Block */}
          <Link href="/men" className="relative group overflow-hidden h-[400px] md:h-full block">
            <img src="https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=1200&auto=format&fit=crop" alt="Bespoke Suit" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-500" />
            <div className="absolute bottom-8 left-8">
              <span className="text-white text-2xl font-light tracking-[0.1em] uppercase block mb-2">Suits & Tuxedos</span>
              <span className="text-white/80 text-[10px] font-bold uppercase tracking-[0.2em] border-b border-white/30 pb-1">Explore Collection</span>
            </div>
          </Link>

          {/* Right Stacked Blocks */}
          <div className="flex flex-col gap-4 h-full">
            <Link href="/men/traditional" className="relative group overflow-hidden h-[300px] md:h-1/2 block">
              <img src="https://images.unsplash.com/photo-1617137968427-85924c800a22?q=80&w=800&auto=format&fit=crop" alt="Traditional Wear" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/30 transition-colors duration-500" />
              <div className="absolute bottom-6 left-6">
                <span className="text-white text-lg font-light tracking-[0.1em] uppercase block mb-1">Sherwanis & Kurtas</span>
              </div>
            </Link>
            
            <Link href="/accessories/men" className="relative group overflow-hidden h-[300px] md:h-1/2 block bg-[#0A0A0A]">
              <img src="https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=800&auto=format&fit=crop" alt="Accessories" className="w-full h-full object-cover opacity-60 group-hover:opacity-40 group-hover:scale-105 transition-all duration-700 grayscale" />
              <div className="absolute bottom-6 left-6">
                <span className="text-white text-lg font-light tracking-[0.1em] uppercase block mb-1">Royal Accessories</span>
              </div>
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}