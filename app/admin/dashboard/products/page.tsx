"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, Shirt, Baby, PenTool, Gem } from "lucide-react"; // <-- Added Gem icon

export default function ProductsHub() {
  const departments = [
    { name: "Women", description: "Manage Western, Indian & Lingerie", icon: <Sparkles size={24} strokeWidth={1} />, path: "women" },
    { name: "Men", description: "Manage Festive, Tailoring & Lounge", icon: <Shirt size={24} strokeWidth={1} />, path: "men" },
    { name: "Kids", description: "Manage Boys, Girls & Infants", icon: <Baby size={24} strokeWidth={1} />, path: "kids" },
    { name: "Designer", description: "Manage Couture & Bespoke Services", icon: <PenTool size={24} strokeWidth={1} />, path: "designer" },
    // <-- Added Accessories Department
    { name: "Accessories", description: "Manage Jewelry, Handbags & Extras", icon: <Gem size={24} strokeWidth={1} />, path: "accessories" },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
      <header className="mb-16 border-b border-[#0A0A0A]/10 pb-8">
        <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] uppercase mb-4 text-[#0A0A0A]">
          Inventory Hub
        </h2>
        <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
          Select a primary department to access its category directories.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {departments.map((dept) => (
          <Link 
            key={dept.name} 
            href={`/admin/dashboard/products/${dept.path}`}
            className="group bg-white/50 border border-[#0A0A0A]/10 p-10 flex items-center justify-between hover:border-[#0A0A0A]/40 hover:shadow-[0_20px_40px_rgba(0,0,0,0.04)] transition-all duration-500"
          >
            <div className="flex items-center gap-8">
              <div className="w-16 h-16 rounded-full bg-[#0A0A0A]/[0.02] border border-[#0A0A0A]/10 flex items-center justify-center text-[#0A0A0A]/60 group-hover:bg-[#0A0A0A] group-hover:text-white transition-colors duration-500">
                {dept.icon}
              </div>
              <div>
                <h3 className="text-xl font-light tracking-[0.2em] text-[#0A0A0A] uppercase mb-2">
                  {dept.name}
                </h3>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                  {dept.description}
                </p>
              </div>
            </div>
            <span className="text-[#0A0A0A]/20 group-hover:text-[#0A0A0A] group-hover:translate-x-2 transition-all duration-500">
              →
            </span>
          </Link>
        ))}
      </div>
    </motion.div>
  );
}