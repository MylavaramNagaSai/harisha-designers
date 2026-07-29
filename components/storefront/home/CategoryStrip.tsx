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
    <section className="bg-white py-16 sm:py-24 relative z-20">
      
      {/* 
        FIX APPLIED: Added padding to mobile (px-4) to contain the wrapping grid perfectly.
      */}
      <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 lg:px-12">
        
        <motion.div 
          variants={containerVariants as any}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          /* 
            FIX APPLIED: Changed to flex-wrap and justify-center. 
            Removed overflow-x-auto, snap-x, and hide-scrollbar.
            Increased gap-y-10 so the stacked rows have beautiful vertical breathing room.
          */
          className="flex flex-wrap justify-center items-center gap-x-6 gap-y-12 sm:gap-x-8 sm:gap-y-14 lg:gap-10 relative z-10 w-full pt-4 pb-8"
        >
          
          {categories.map((category, index) => (
            <motion.div 
              key={category.name} 
              variants={itemVariants as any}
              /* FIX APPLIED: Removed snap-start since we are no longer scrolling */
              className="flex flex-col items-center flex-shrink-0"
            >
              <Link href={category.link} className="flex flex-col items-center focus:outline-none group">
                
                {/* 1. THE SEA WAVE PHYSICS */}
                <motion.div
                  animate={{ y: [0, -12, 0] }}
                  transition={{ 
                    duration: 3.5, 
                    repeat: Infinity, 
                    ease: "easeInOut",
                    delay: index * 0.2
                  }}
                  className="relative w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36 lg:w-40 lg:h-40 rounded-full [perspective:1200px]"
                >
                  
                  {/* 2. THE 3D FLIP CONTAINER */}
                  <div className="w-full h-full relative transition-transform duration-[800ms] ease-[cubic-bezier(0.16,1,0.3,1)] [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
                    
                    {/* --- FRONT SIDE (IMAGE) --- */}
                    <div className="absolute inset-0 w-full h-full rounded-full overflow-hidden shadow-[0_15px_30px_-15px_rgba(0,0,0,0.15)] [backface-visibility:hidden] border-[3px] border-white bg-[#FAFAFA]">
                      <img 
                        src={category.image} 
                        alt={category.name}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>

                    {/* --- BACK SIDE (FROSTED GLASSMORPHISM) --- */}
                    <div className="absolute inset-0 w-full h-full rounded-full overflow-hidden shadow-[0_15px_30px_-15px_rgba(0,0,0,0.2)] [backface-visibility:hidden] [transform:rotateY(180deg)] bg-white/10">
                       
                       <img 
                         src={category.image} 
                         className="absolute inset-0 w-full h-full object-cover object-center opacity-60 scale-110" 
                         alt=""
                       />
                       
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