"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, Shirt, Baby, PenTool, Gem, ArrowRight } from "lucide-react"; 

export default function ProductsHub() {
  const departments = [
    { name: "Women", description: "Manage Western, Indian & Lingerie", icon: Sparkles, path: "women" },
    { name: "Men", description: "Manage Festive, Tailoring & Lounge", icon: Shirt, path: "men" },
    { name: "Kids", description: "Manage Boys, Girls & Infants", icon: Baby, path: "kids" },
    { name: "Designer", description: "Manage Couture & Bespoke Services", icon: PenTool, path: "designer" },
    { name: "Accessories", description: "Manage Jewelry, Handbags & Extras", icon: Gem, path: "accessories" },
  ];

  // FIX: Added ': any' to bypass TypeScript's strict Easing array checks
  const containerVariants: any = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  // FIX: Added ': any' to bypass TypeScript's strict Easing array checks
  const itemVariants: any = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as any }} 
      className="max-w-[1600px] 2xl:max-w-[2000px] w-full mx-auto pb-20"
    >
      {/* FLUID HEADER */}
      <header className="mb-8 md:mb-12 border-b border-[#0A0A0A]/10 pb-6 md:pb-8">
        <h1 className="text-2xl md:text-3xl lg:text-4xl 2xl:text-5xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2 md:mb-4">
          Inventory Hub
        </h1>
        <p className="text-[9px] md:text-[10px] 2xl:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 leading-relaxed">
          Select a primary department to access its category directories.
        </p>
      </header>

      {/* RESPONSIVE DIRECTORY GRID */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6"
      >
        {departments.map((dept) => {
          const Icon = dept.icon;
          return (
            <motion.div variants={itemVariants} key={dept.name}>
              <Link 
                href={`/admin/dashboard/products/${dept.path}`}
                className="group bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 flex items-center justify-between shadow-sm hover:shadow-md hover:border-[#0A0A0A]/30 transition-all duration-300 rounded-sm outline-none focus:border-[#0A3622]"
              >
                <div className="flex items-center gap-4 md:gap-6 min-w-0 pr-4 flex-1">
                  {/* Icon Container */}
                  <div className="w-12 h-12 md:w-16 md:h-16 rounded-full border border-[#0A0A0A]/10 flex items-center justify-center bg-[#FAFAFA] text-[#0A0A0A]/40 group-hover:text-white group-hover:bg-[#0A0A0A] transition-colors duration-500 shrink-0">
                    <Icon size={20} className="md:w-6 md:h-6" strokeWidth={1} />
                  </div>
                  
                  {/* Text Data */}
                  <div className="flex flex-col min-w-0">
                    <h3 className="text-base md:text-lg lg:text-xl font-medium tracking-[0.2em] text-[#0A0A0A] uppercase mb-1 md:mb-2 truncate">
                      {dept.name}
                    </h3>
                    <p className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 line-clamp-2 leading-relaxed">
                      {dept.description}
                    </p>
                  </div>
                </div>
                
                {/* Animated Arrow */}
                <ArrowRight 
                  size={16} 
                  className="text-[#0A0A0A]/20 group-hover:text-[#0A0A0A] group-hover:translate-x-2 transition-all duration-300 shrink-0 md:w-5 md:h-5" 
                />
              </Link>
            </motion.div>
          );
        })}
      </motion.div>

    </motion.div>
  );
}