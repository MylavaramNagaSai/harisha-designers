"use client";

import useEmblaCarousel from "embla-carousel-react";
import { motion } from "framer-motion";
import { ArrowRight, ShoppingBag } from "lucide-react";
import Link from "next/link";

const products = [
  { id: 1, brand: "Harisha Designers", name: "Embroidered Silk Lehenga", price: "₹24,999", image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop" },
  { id: 2, brand: "Biba", name: "Printed Anarkali Suit", price: "₹4,599", image: "https://images.unsplash.com/photo-1583391733958-d20ed3221375?q=80&w=800&auto=format&fit=crop" },
  { id: 3, brand: "Harisha Designers", name: "Velvet Cocktail Gown", price: "₹18,500", image: "https://images.unsplash.com/photo-1566160980061-0b5c16550731?q=80&w=800&auto=format&fit=crop" },
  { id: 4, brand: "FabIndia", name: "Cotton Block Print Kurta", price: "₹2,199", image: "https://images.unsplash.com/photo-1605763240000-7e93b172d754?q=80&w=800&auto=format&fit=crop" },
  { id: 5, brand: "Harisha Designers", name: "Bridal Banarasi Saree", price: "₹32,000", image: "https://images.unsplash.com/photo-1610115024466-9ef014264629?q=80&w=800&auto=format&fit=crop" }
];

export default function WomensTrending() {
  const [emblaRef] = useEmblaCarousel({ align: "start", dragFree: true });

  return (
    <section className="py-24 border-b border-[#0A0A0A]/10 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Section Header */}
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-3xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2">Trending Now</h2>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Women's Exclusive</p>
          </div>
          <Link href="/women" className="hidden md:flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] group">
            View All <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Swipeable Carousel */}
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex gap-6 touch-pan-y cursor-grab active:cursor-grabbing">
            {products.map((product) => (
              <div key={product.id} className="flex-[0_0_80%] md:flex-[0_0_40%] lg:flex-[0_0_25%] min-w-0 group relative">
                
                {/* Image & Quick Add */}
                <div className="relative aspect-[3/4] bg-gray-100 overflow-hidden mb-4">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
                  
                  {/* Hover Quick Add Button */}
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    whileHover={{ opacity: 1, y: 0 }}
                    className="absolute inset-x-0 bottom-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  >
                    <button className="w-full bg-white/95 backdrop-blur-sm text-[#0A0A0A] py-3 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A0A0A] hover:text-white transition-colors flex items-center justify-center gap-2 shadow-lg">
                      <ShoppingBag size={14} /> Quick Add
                    </button>
                  </motion.div>
                </div>

                {/* Details */}
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">{product.brand}</span>
                  <h3 className="text-sm font-medium text-[#0A0A0A] truncate">{product.name}</h3>
                  <span className="text-xs font-light text-[#0A0A0A]">{product.price}</span>
                </div>

              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}