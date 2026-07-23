"use client";

import { motion } from "framer-motion";
import Link from "next/link"; 

const womenMenuData = {
  "Indian & Fusion Wear": [
    "Kurtas & Suits", "Kurtis, Tunics & Tops", "Sarees", "Ethnic Wear",
    "Leggings & Churidars", "Skirts & Palazzos", "Lehenga Cholis",
    "Dupattas & Shawls", "Jackets"
  ],
  "Western Wear": [
    "Dresses", "Tops", "Jeans", "Trousers & Capris", "Shorts & Skirts",
    "Co-ords", "Playsuits & Jumpsuits", "Sweaters & Sweatshirts", "Blazers & Coats"
  ],
  "Lingerie & Lounge": [
    "Bras & Briefs", "Shapewear", "Sleepwear & Loungewear", 
    "Swimwear", "Camisoles & Thermals"
  ],
  "Special Collections": [
    "Maternity Wear", "Plus Size", "Sports & Active Clothing"
  ]
};

const formatUrl = (str: string) => {
  return str
    .toLowerCase()
    .replace(/&/g, '')      
    .replace(/,/g, '')      
    .replace(/\s+/g, '-')   
    .replace(/-+/g, '-');   
};

export default function WomenMenu() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="absolute top-[100%] left-1/2 -translate-x-1/2 w-[1100px] bg-white shadow-[0_20px_40px_rgba(0,0,0,0.08)] border border-[#0A0A0A]/5 rounded-sm p-12 flex justify-between gap-10 cursor-default z-50"
    >
      {Object.entries(womenMenuData).map(([category, items]) => (
        <div key={category} className="flex flex-col flex-1">
          
          {/* CATEGORY HEADERS: Uppercase with wide tracking for the premium look */}
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 border-b border-[#0A0A0A]/10 pb-3 whitespace-nowrap">
            {category}
          </h3>
          
          <ul className="flex flex-col gap-4">
            {items.map((item) => {
              
              const href = `/shop/women/${formatUrl(item)}`;
              
              return (
                <li key={item}>
                  {/* CLOTHING ITEMS: Normal casing (no 'uppercase' class) for readability */}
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