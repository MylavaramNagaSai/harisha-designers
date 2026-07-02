"use client";

import Link from "next/link";

export default function DesignerShowcase() {
  return (
    <section className="py-24 border-b border-[#0A0A0A]/10 bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-4">Couture Edit</h2>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Exclusive Designer Pieces</p>
        </div>
        
        {/* Asymmetrical Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-auto lg:h-[700px]">
          <Link href="/designer/bridal" className="lg:col-span-2 relative group overflow-hidden h-[400px] lg:h-full block">
            <img src="https://images.unsplash.com/photo-1550639524-a6f58345a278?q=80&w=1200&auto=format&fit=crop" alt="Bridal Couture" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-10 left-10">
              <span className="text-white text-3xl font-light tracking-[0.1em] uppercase block mb-2">Bridal Masterpieces</span>
              <span className="text-white text-[10px] font-bold uppercase tracking-[0.2em]">Discover Lookbook</span>
            </div>
          </Link>
          <Link href="/designer/festive" className="relative group overflow-hidden h-[400px] lg:h-full block">
            <img src="https://images.unsplash.com/photo-1610115024466-9ef014264629?q=80&w=800&auto=format&fit=crop" alt="Festive Couture" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-500" />
            <div className="absolute bottom-10 left-8">
              <span className="text-white text-xl font-light tracking-[0.1em] uppercase block mb-2">Festive Glamour</span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}