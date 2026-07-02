"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ArrowRight, ShoppingBag } from "lucide-react";
import Link from "next/link";

const kidsProducts = [
  { id: 1, name: "Festive Kurta Set", price: "₹2,499", image: "https://images.unsplash.com/photo-1519241047957-be31d7379a5d?q=80&w=800&auto=format&fit=crop" },
  { id: 2, name: "Embroidered Lehenga", price: "₹3,999", image: "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?q=80&w=800&auto=format&fit=crop" },
  { id: 3, name: "Cotton Romper", price: "₹1,299", image: "https://images.unsplash.com/photo-1522771930-78848d9293e8?q=80&w=800&auto=format&fit=crop" },
  { id: 4, name: "Mini Sherwani", price: "₹4,500", image: "https://images.unsplash.com/photo-1605763240000-7e93b172d754?q=80&w=800&auto=format&fit=crop" },
];

export default function KidsArrivals() {
  const [emblaRef] = useEmblaCarousel({ align: "start", dragFree: true });

  return (
    <section className="py-24 border-b border-[#0A0A0A]/10 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-3xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2">Little Royals</h2>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Kids Collection</p>
          </div>
          <Link href="/kids" className="hidden md:flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] group">
            View All <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex gap-6 touch-pan-y cursor-grab active:cursor-grabbing">
            {kidsProducts.map((product) => (
              <div key={product.id} className="flex-[0_0_80%] md:flex-[0_0_40%] lg:flex-[0_0_25%] min-w-0 group relative">
                <div className="relative aspect-[3/4] bg-gray-100 overflow-hidden mb-4">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
                  <div className="absolute inset-x-0 bottom-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button className="w-full bg-white/95 text-[#0A0A0A] py-3 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A0A0A] hover:text-white transition-colors flex items-center justify-center gap-2 shadow-lg">
                      <ShoppingBag size={14} /> Quick Add
                    </button>
                  </div>
                </div>
                <h3 className="text-sm font-medium text-[#0A0A0A] truncate">{product.name}</h3>
                <span className="text-xs font-light text-[#0A0A0A]">{product.price}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}