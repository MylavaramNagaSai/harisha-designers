"use client";

import { motion } from "framer-motion";

const accessoriesMenuData = {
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

const formatUrl = (str: string) => {
  return str.toLowerCase().replace(/&/g, 'and').replace(/'/g, '').replace(/,/g, '').replace(/\s+/g, '-');
};

export default function AccessoriesMenu() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      // INCREASED WIDTH to 1150px so the columns have more breathing room
      className="absolute top-[100%] left-1/2 -translate-x-1/2 w-[1150px] bg-white shadow-[0_20px_40px_rgba(0,0,0,0.08)] border border-[#0A0A0A]/5 rounded-sm p-12 flex justify-between gap-10 cursor-default"
    >
      {Object.entries(accessoriesMenuData).map(([category, items]) => (
        <div key={category} className="flex flex-col w-1/4">
          {/* ADDED whitespace-nowrap TO PREVENT LINE BREAKING */}
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 border-b border-[#0A0A0A]/10 pb-3 whitespace-nowrap">
            {category}
          </h3>
          <ul className="flex flex-col gap-4">
            {items.map((item) => {
              const href = `/accessories/${formatUrl(category)}/${formatUrl(item)}`;
              return (
                <li key={item}>
                  <a href={href} className="text-sm font-medium text-[#0A0A0A]/80 hover:text-[#0A0A0A] hover:translate-x-1 transition-all inline-block">
                    {item}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </motion.div>
  );
}