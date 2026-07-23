"use client";

import { motion } from "framer-motion";
import Link from "next/link"; 

const designerMenuData = {
  "Bespoke Services": [
    "Custom Tailoring", "Bridal Trousseau", "Groom's Styling", 
    "Family Matching Sets", "Express Alterations", "Personal Styling"
  ],
  "Signature Edits": [
    "The Wedding Collection", "Festive Handlooms", "Modern Minimalism", 
    "Pre-Wedding Shoots", "Luxury Resort Wear"
  ],
  "By Demographic": [
    "Womenswear Couture", "Menswear Tailoring", "Kids & Teens Designer", 
    "Infants & Toddlers", "Plus Size Specialists"
  ],
  "Exclusive Couture": [
    "Bridal Lehengas", "Hand-Embroidered Sarees", "Red Carpet Gowns", 
    "Indo-Western Fusion", "Concept Sarees", "Couture Jackets"
  ]
};

// Safely formats your menu elements to match Firestore category naming patterns
const formatUrl = (str: string) => {
  return str
    .toLowerCase()
    .replace(/&/g, '')      // Strips out '&' completely to align with database formatting
    .replace(/'/g, '')      // Removes single quotes safely
    .replace(/,/g, '')      // Strips punctuation
    .replace(/\s+/g, '-')   // Changes spacing gaps to clean hyphens
    .replace(/-+/g, '-');   // Merges duplicate remaining dashes
};

export default function DesignerMenu() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      // Standardized across your core header categories: 1100px width backdrop layout
      className="absolute top-[100%] left-1/2 -translate-x-1/2 w-[1100px] bg-white shadow-[0_20px_40px_rgba(0,0,0,0.08)] border border-[#0A0A0A]/5 rounded-sm p-12 flex justify-between gap-10 cursor-default z-50"
    >
      {Object.entries(designerMenuData).map(([category, items]) => (
        // flex-1 distributes grid tracks cleanly across the horizontal window 
        <div key={category} className="flex flex-col flex-1">
          
          {/* CATEGORY HEADERS: Uppercase with wide tracking for the premium look */}
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 border-b border-[#0A0A0A]/10 pb-3 whitespace-nowrap">
            {category}
          </h3>
          
          <ul className="flex flex-col gap-4">
            {items.map((item) => {
              // --- FIXED ROUTING PATHWAY ---
              // Correctly points your categories into the dynamic `/shop/` collection interface
              const href = `/shop/designer/${formatUrl(item)}`;
              
              return (
                <li key={item}>
                  {/* DESIGNER SERVICES: Normal casing (no 'uppercase' class) for readability, sized to 13px */}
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