"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const categories = [
  {
    name: "WOMEN",
    link: "/women",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800&auto=format&fit=crop", 
  },
  {
    name: "MEN",
    link: "/men",
    image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?q=80&w=800&auto=format&fit=crop", 
  },
  {
    name: "KIDS",
    link: "/kids",
    image: "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?q=80&w=800&auto=format&fit=crop",
  },
  {
    name: "DESIGNER",
    link: "/designer",
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop",
  },
  {
    name: "ACCESSORIES",
    link: "/accessories",
    image: "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=800&auto=format&fit=crop",
  },
  {
    name: "CUSTOM STUDIO",
    link: "/studio",
    image: "https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?q=80&w=800&auto=format&fit=crop",
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.8 },
  show: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: "spring", stiffness: 100, damping: 15 }
  }
};

export default function CategoryCircles() {
  return (
    <section className="bg-white py-24 relative z-20">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 lg:px-12">
        
        <motion.div 
          // --- BUILD FIX: Cast containerVariants to 'any' ---
          variants={containerVariants as any}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          // Perfectly centered, consistent gap sizing
          className="flex flex-nowrap justify-start lg:justify-center items-center gap-5 sm:gap-6 md:gap-8 lg:gap-10 relative z-10 w-full overflow-x-auto pt-8 pb-12 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          {categories.map((category, index) => (
            <motion.div 
              key={category.name} 
              // --- BUILD FIX: Cast itemVariants to 'any' ---
              variants={itemVariants as any}
              className="flex flex-col items-center flex-shrink-0"
            >
              <Link href={category.link} className="flex flex-col items-center focus:outline-none group">
                
                {/* 1. THE SEA WAVE PHYSICS */}
                <motion.div
                  animate={{ y: [0, -12, 0] }} // Reduced amplitude so it stays elegant with the smaller size
                  transition={{ 
                    duration: 3.5, 
                    repeat: Infinity, 
                    ease: "easeInOut",
                    delay: index * 0.2 // Perfect rolling wave delay
                  }}
                  // REDUCED, CONSISTENT SIZES (max w-40 / 160px)
                  className="relative w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36 lg:w-40 lg:h-40 rounded-full [perspective:1200px]"
                >
                  
                  {/* 2. THE 3D FLIP CONTAINER */}
                  <div className="w-full h-full relative transition-transform duration-[800ms] ease-[cubic-bezier(0.16,1,0.3,1)] [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
                    
                    {/* --- FRONT SIDE (IMAGE) --- */}
                    <div className="absolute inset-0 w-full h-full rounded-full overflow-hidden shadow-[0_15px_30px_-15px_rgba(0,0,0,0.15)] [backface-visibility:hidden] border-[3px] border-white bg-[#FAFAFA]">
                      <img 
                        src={category.image} 
                        alt={category.name}
                        // Removed object-top to guarantee perfect center-cropping consistency across all images
                        className="w-full h-full object-cover object-center"
                      />
                    </div>

                    {/* --- BACK SIDE (FROSTED GLASSMORPHISM) --- */}
                    <div className="absolute inset-0 w-full h-full rounded-full overflow-hidden shadow-[0_15px_30px_-15px_rgba(0,0,0,0.2)] [backface-visibility:hidden] [transform:rotateY(180deg)] bg-white/10">
                       
                       {/* The Background Image for the glass to blur */}
                       <img 
                         src={category.image} 
                         className="absolute inset-0 w-full h-full object-cover object-center opacity-60 scale-110" 
                         alt=""
                       />
                       
                       {/* The Frosted White Glass Overlay */}
                       <div className="absolute inset-0 bg-white/50 backdrop-blur-md border-[3px] border-white flex flex-col items-center justify-center gap-2">
                         <span className="text-[#0A0A0A] text-[9px] md:text-[11px] font-bold uppercase tracking-[0.3em] text-center leading-tight">
                           Shop<br/>Now
                         </span>
                         <ArrowRight size={16} className="text-[#0A0A0A]" strokeWidth={2} />
                       </div>

                    </div>

                  </div>
                  
                </motion.div>

                {/* Animated Text Label */}
                <span className="mt-8 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.4em] text-[#0A0A0A]/60 group-hover:text-[#0A0A0A] transition-colors duration-500 text-center">
                  {category.name}
                </span>

              </Link>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}