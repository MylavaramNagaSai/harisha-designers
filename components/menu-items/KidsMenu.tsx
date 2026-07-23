"use client";

import { motion } from "framer-motion";
import Link from "next/link"; 

const kidsMenuData = {
  "Girls Clothing": [
    "Dresses & Frocks", "Tops & T-Shirts", "Clothing Sets", "Party Wear", 
    "Skirts & Shorts", "Jeans & Trousers", "Jackets & Sweaters", "Nightwear & Loungewear"
  ],
  "Boys Clothing": [
    "T-Shirts & Polos", "Casual Shirts", "Jeans & Trousers", "Shorts", 
    "Clothing Sets", "Jackets & Sweaters", "Track Pants", "Nightwear & Loungewear"
  ],
  "Festive & Traditional": [
    "Lehenga Choli", "Kurta Sets", "Ethnic Dresses", "Sherwanis & Suits", 
    "Dhotis", "Ethnic Bottoms", "Dupattas"
  ],
  "Infants & Toddlers": [
    "Bodysuits & Onesies", "Rompers & Sleepsuits", "Clothing Sets", 
    "Infant Dresses", "Winter Wear", "Innerwear"
  ]
};

// Safely formats strings for URLs (Strips '&' to match database exactly)
const formatUrl = (str: string) => {
  return str
    .toLowerCase()
    .replace(/&/g, '')      
    .replace(/,/g, '')      
    .replace(/\s+/g, '-')   
    .replace(/-+/g, '-');   
};

export default function KidsMenu() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      // Unified styling: 1100px width, white bg, standard shadow, z-50
      className="absolute top-[100%] left-1/2 -translate-x-1/2 w-[1100px] bg-white shadow-[0_20px_40px_rgba(0,0,0,0.08)] border border-[#0A0A0A]/5 rounded-sm p-12 flex justify-between gap-10 cursor-default z-50"
    >
      {Object.entries(kidsMenuData).map(([category, items]) => (
        // flex-1 to automatically balance column widths
        <div key={category} className="flex flex-col flex-1">
          
          {/* CATEGORY HEADERS: Uppercase with wide tracking for the premium look */}
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 border-b border-[#0A0A0A]/10 pb-3 whitespace-nowrap">
            {category}
          </h3>
          
          <ul className="flex flex-col gap-4">
            {items.map((item) => {
              
              // FIXED ROUTING: Points directly to the universal shop engine
              const href = `/shop/kids/${formatUrl(item)}`;
              
              return (
                <li key={item}>
                  {/* CLOTHING ITEMS: Normal casing (no 'uppercase' class) for readability, sized to 13px */}
                  <Link 
                    href={href} 
                    className="text-[13px] tracking-wide font-medium text-[#0A0A0A]/70 hover:text-[#0A3622] hover:font-bold hover:translate-x-1 transition-all inline-block"
                  >
                    {item}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </motion.div>
  );
}