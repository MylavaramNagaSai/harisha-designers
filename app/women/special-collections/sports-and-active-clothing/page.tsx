"use client";

import Navbar from "@/components/Navbar";
import ComingSoon from "@/components/ComingSoon";

export default function SportsAndActiveClothingPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      
      <div className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="flex flex-col justify-center border-b border-[#0A0A0A]/10 pb-12 mb-12">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4">
            Collection / Special Collections
          </span>
          <h1 className="text-4xl lg:text-5xl font-light tracking-tight text-[#0A0A0A] uppercase">
            Sports & Active Clothing
          </h1>
        </div>

        {/* Animated Handcrafting Placeholder */}
        <ComingSoon />
        
      </div>
    </main>
  );
}
