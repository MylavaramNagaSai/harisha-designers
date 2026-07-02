"use client";

import Link from "next/link";

export default function AccessoriesVault() {
  return (
    <section className="py-24 border-b border-[#0A0A0A]/10 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
          <div>
            <h2 className="text-3xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2">The Vault</h2>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Jewelry & Extras</p>
          </div>
          <Link href="/accessories" className="px-8 py-3 border border-[#0A0A0A] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A0A0A] hover:text-white transition-colors">
            Shop All Accessories
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: "Statement Jewelry", img: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop", link: "/accessories/jewelry" },
            { title: "Bespoke Potlis", img: "https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=800&auto=format&fit=crop", link: "/accessories/handbags" },
            { title: "Royal Safas", img: "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=800&auto=format&fit=crop", link: "/accessories/men" }
          ].map((item, idx) => (
            <Link key={idx} href={item.link} className="group block relative overflow-hidden aspect-square">
              <img src={item.img} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/50 transition-colors duration-500 flex items-center justify-center">
                <span className="text-white text-lg font-light tracking-[0.2em] uppercase border border-white/50 px-6 py-3 backdrop-blur-sm group-hover:border-white transition-colors">
                  {item.title}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}