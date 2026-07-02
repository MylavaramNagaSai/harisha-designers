"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ShoppingBag } from "lucide-react";

const bestsellers = [
  { id: 1, name: "Signature Black Tuxedo", price: "₹22,000", image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=800&auto=format&fit=crop" },
  { id: 2, name: "Kundan Matha Patti", price: "₹5,500", image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop" },
  { id: 3, name: "Red Bridal Lehenga", price: "₹45,000", image: "https://images.unsplash.com/photo-1550639524-a6f58345a278?q=80&w=800&auto=format&fit=crop" },
  { id: 4, name: "Hand-Embroidered Juttis", price: "₹2,800", image: "https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=800&auto=format&fit=crop" },
];

export default function Bestsellers() {
  const [emblaRef] = useEmblaCarousel({ align: "start", dragFree: true });

  return (
    <section className="py-24 border-b border-[#0A0A0A]/10 bg-[#FAFAFA] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-3xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-12 text-center">Current Bestsellers</h2>
        
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex gap-6 touch-pan-y cursor-grab active:cursor-grabbing">
            {bestsellers.map((product) => (
              <div key={product.id} className="flex-[0_0_80%] md:flex-[0_0_40%] lg:flex-[0_0_25%] min-w-0 group relative">
                <div className="relative aspect-[3/4] bg-white border border-[#0A0A0A]/5 overflow-hidden mb-4 p-2">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
                  <div className="absolute inset-x-2 bottom-2 p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button className="w-full bg-[#0A0A0A] text-white py-3 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-black transition-colors flex items-center justify-center gap-2">
                      <ShoppingBag size={14} /> Quick Add
                    </button>
                  </div>
                </div>
                <h3 className="text-xs font-medium text-[#0A0A0A] truncate uppercase tracking-[0.1em] text-center">{product.name}</h3>
                <p className="text-xs text-[#0A0A0A]/60 mt-1 text-center">{product.price}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}