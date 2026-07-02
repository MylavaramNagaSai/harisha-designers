"use client";

import { motion } from "framer-motion";
import Link from "next/link";

// The data structured identically to your other directories
const accessoriesData = {
  "Women: Head & Neck": [
    "Matha Patti & Maang Tikka", "Bridal Hair Accessories", "Nath (Nose Rings)", 
    "Statement Earrings & Jhumkas", "Bridal Chokers & Polki", "Designer Mangalsutras"
  ],
  "Women: Hands to Toe": [
    "Bangles Kadas & Chooda", "Hathphool & Rings", "Waist Belts (Kamarbandh)", 
    "Payal (Anklets) & Toe Rings", "Embellished Bridal Heels", "Designer Flats & Juttis"
  ],
  "Men: Royal Accessories": [
    "Safas & Turbans", "Kalgi (Turban Brooches)", "Groom Pearl Malas", 
    "Lapel Pins & Brooches", "Cufflinks & Signet Rings", "Traditional Mojaris"
  ],
  "Handbags & Extras": [
    "Embroidered Potlis", "Bespoke Clutches", "Luxury Shawls & Stoles", 
    "Silk Pocket Squares", "Atelier Fragrances", "Garment Care Kits"
  ]
};

// Ensures URLs are clean and match your Catch-All routes perfectly
const formatUrl = (str: string) => {
  return str.toLowerCase().replace(/&/g, 'and').replace(/[':(),]/g, '').replace(/\s+/g, '-');
};

export default function AccessoriesDirectory() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="pb-20"
    >
      {/* Header Area */}
      <header className="mb-16 border-b border-[#0A0A0A]/10 pb-8">
        <h2 className="text-3xl md:text-4xl font-light tracking-[0.25em] uppercase mb-4 text-[#0A0A0A]">
          Accessories Directory
        </h2>
        <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
          Select a sub-category to add or manage inventory.
        </p>
      </header>

      {/* 4-Column Grid matching the Women Directory screenshot exactly */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-12 gap-y-16">
        
        {Object.entries(accessoriesData).map(([category, items]) => (
          <div key={category} className="flex flex-col">
            
            {/* Column Header with bottom border */}
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 border-b border-[#0A0A0A]/10 pb-4">
              {category}
            </h3>
            
            {/* Vertical List of Links */}
            <ul className="flex flex-col gap-5">
              {items.map((item) => {
                // Generates the correct admin routing path
                const href = `/admin/dashboard/products/accessories/${formatUrl(category)}/${formatUrl(item)}`;
                
                return (
                  <li key={item}>
                    <Link 
                      href={href} 
                      className="text-xs font-medium text-[#0A0A0A]/60 hover:text-[#0A0A0A] transition-colors inline-block"
                    >
                      {item}
                    </Link>
                  </li>
                );
              })}
            </ul>

          </div>
        ))}

      </div>
    </motion.div>
  );
}