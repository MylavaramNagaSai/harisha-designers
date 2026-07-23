"use client";

import { motion } from "framer-motion";
import Link from "next/link"; 

// Curated premium placeholder data for the Studio section
const studioMenuData = {
  "The Process": [
    "Sketch to Reality", "Fabric Sourcing", "Hand Embroidery", "The Fitting Room"
  ],
  "Virtual Atelier": [
    "Book Consultation", "Stylist Chat", "Digital Measurements", "Style Profile"
  ],
  "Lookbooks": [
    "Spring/Summer '26", "Bridal Archive", "Editorial Campaigns", "Runway Highlights"
  ],
  "Client Care": [
    "Garment Care Guide", "Alterations Policy", "Bespoke FAQ", "Contact Atelier"
  ]
};

// Formats the text into valid URL routes
const formatUrl = (str: string) => {
  return str.toLowerCase().replace(/&/g, 'and').replace(/'/g, '').replace(/,/g, '').replace(/\s+/g, '-');
};

export default function StudioMenu() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      // Unified styling: 1100px width, white bg, standard shadow, z-50
      className="absolute top-[100%] left-1/2 -translate-x-1/2 w-[1100px] bg-white shadow-[0_20px_40px_rgba(0,0,0,0.08)] border border-[#0A0A0A]/5 rounded-sm p-12 flex justify-between gap-10 cursor-default z-50"
    >
      {Object.entries(studioMenuData).map(([category, items]) => (
        // flex-1 automatically balances column widths
        <div key={category} className="flex flex-col flex-1">
          
          {/* CATEGORY HEADERS: Uppercase with wide tracking, locked to a single line */}
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 border-b border-[#0A0A0A]/10 pb-3 whitespace-nowrap">
            {category}
          </h3>
          
          <ul className="flex flex-col gap-4">
            {items.map((item) => {
              // Points to the /studio/ routes
              const href = `/studio/${formatUrl(category)}/${formatUrl(item)}`;
              
              return (
                <li key={item}>
                  {/* MENU ITEMS: Normal casing for readability, sized to 13px with hover effects */}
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