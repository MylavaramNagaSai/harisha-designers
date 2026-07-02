"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const categories = [
  { name: "Women", href: "/women", image: "https://images.unsplash.com/photo-1603344797033-f0f4f587ab60?q=80&w=800&auto=format&fit=crop" },
  { name: "Men", href: "/men", image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=800&auto=format&fit=crop" },
  { name: "Kids", href: "/kids", image: "https://images.unsplash.com/photo-1519241047957-be31d7379a5d?q=80&w=800&auto=format&fit=crop" },
  { name: "Designer", href: "/designer", image: "https://images.unsplash.com/photo-1550639524-a6f58345a278?q=80&w=800&auto=format&fit=crop" },
  { name: "Accessories", href: "/accessories", image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop" },
  { name: "Custom Studio", href: "/studio", image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop" },
];

export default function CategoryStrip() {
  return (
    <section className="py-12 bg-white border-b border-[#0A0A0A]/10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Horizontal scroll container for mobile, flex wrap for desktop */}
        <div className="flex overflow-x-auto hide-scrollbar gap-8 md:gap-12 justify-start lg:justify-center items-center pb-4">
          {categories.map((cat, index) => (
            <Link key={cat.name} href={cat.href} className="group flex flex-col items-center gap-4 flex-shrink-0">
              
              {/* Circular Image Wrapper */}
              <div className="w-20 h-20 md:w-28 md:h-28 rounded-full overflow-hidden border border-[#0A0A0A]/5 bg-[#FAFAFA]">
                <motion.img 
                  whileHover={{ scale: 1.1 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  src={cat.image} 
                  alt={cat.name} 
                  className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 transition-all duration-500"
                />
              </div>

              {/* Text with Hover Underline */}
              <div className="relative overflow-hidden pb-1">
                <span className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/70 group-hover:text-[#0A0A0A] transition-colors">
                  {cat.name}
                </span>
                <motion.div 
                  className="absolute bottom-0 left-0 w-full h-[1px] bg-[#0A0A0A]"
                  initial={{ x: "-100%" }}
                  whileHover={{ x: 0 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                />
              </div>

            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}