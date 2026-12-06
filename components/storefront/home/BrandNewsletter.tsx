"use client";

import { ArrowRight } from "lucide-react";

export default function BrandNewsletter() {
  return (
    <section className="py-24 bg-white border-t border-[#0A0A0A]/10">
      <div className="max-w-3xl mx-auto px-6 text-center">
        
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-4">Join The Insider List</h2>
        <p className="text-xs font-medium text-[#0A0A0A]/50 mb-10 tracking-wide">
          Subscribe to receive updates on new collections, exclusive access to sales, and editorial lookbooks.
        </p>

        <form className="flex flex-col md:flex-row gap-4 justify-center" onSubmit={(e) => e.preventDefault()}>
          <input 
            type="email" 
            placeholder="Email Address" 
            required
            className="w-full md:w-96 bg-[#FAF8F5] border border-[#0A0A0A]/10 px-6 py-4 text-sm outline-none focus:border-[#0A0A0A] transition-colors"
          />
          <button 
            type="submit" 
            className="bg-[#0A0A0A] text-white px-8 py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A0A0A]/90 transition-colors flex items-center justify-center gap-2"
          >
            Subscribe <ArrowRight size={14} />
          </button>
        </form>

      </div>
    </section>
  );
}