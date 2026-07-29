"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ArrowLeft } from "lucide-react";

const slides = [
  {
    id: 1,
    category: "WOMEN",
    title: "The Wedding",
    titleLine2: "Collection",
    subtitle: "Curated Bridal Elegance",
    description: "Hand-embroidered lehengas and tailored silhouettes, customized entirely to your unique vision and measurements.",
    features: ["Zardosi Handwork", "Custom Measurements", "Bridal Consultation"],
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=3000&auto=format&fit=crop", 
    link: "/women",
    align: "right", 
    position: "object-top" 
  },
  {
    id: 2,
    category: "MEN",
    title: "Bespoke",
    titleLine2: "Menswear",
    subtitle: "Sharp & Sartorial",
    description: "Elevate your wardrobe with our premium tailoring services, blending traditional textiles with sharp, modern fits.",
    features: ["Savile Row Techniques", "Premium Suiting", "Personalized Fit"],
    image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?q=80&w=3000&auto=format&fit=crop",
    link: "/men",
    align: "left", 
    position: "object-top" 
  },
  {
    id: 3,
    category: "KIDS",
    title: "Little",
    titleLine2: "Royals",
    subtitle: "Miniature Elegance",
    description: "Discover our enchanting collection of festive wear and comfortable everyday luxury crafted specially for the little ones.",
    features: ["Soft Breathable Fabrics", "Festive Ready", "Handcrafted Details"],
    image: "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?q=80&w=3000&auto=format&fit=crop",
    link: "/kids",
    align: "right", 
    position: "object-center"
  },
  {
    id: 4,
    category: "DESIGNER",
    title: "Custom",
    titleLine2: "Tailoring",
    subtitle: "Your Vision, Realized",
    description: "Experience the ultimate luxury of made-to-measure. Work directly with our master craftsmen to create your dream ensemble.",
    features: ["1-on-1 Design Sessions", "Fabric Sourcing", "Couture Finish"],
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=3000&auto=format&fit=crop",
    link: "/designer",
    align: "left", 
    position: "object-center"
  },
  {
    id: 5,
    category: "STUDIO",
    title: "The",
    titleLine2: "Atelier",
    subtitle: "Behind The Seams",
    description: "Step into our world of craftsmanship. Book a personal consultation to explore our archives and newest collections.",
    features: ["Archive Access", "Exclusive Previews", "Master Artisans"],
    image: "https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?q=80&w=3000&auto=format&fit=crop",
    link: "/studio",
    align: "right", 
    position: "object-center"
  },
  {
    id: 6,
    category: "ACCESSORIES",
    title: "Royal",
    titleLine2: "Accessories",
    subtitle: "Handcrafted Heritage",
    description: "Explore our masterfully crafted collection of Kundan, Polki, and Temple jewelry designed to complete your modern bridal look.",
    features: ["22K Gold Plating", "Semi-Precious Stones", "Heritage Motifs"],
    image: "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=3000&auto=format&fit=crop",
    link: "/accessories",
    align: "left", 
    position: "object-center"
  }
];

const transitionSettings = { duration: 0.8, ease: [0.25, 1, 0.5, 1] };
const AUTO_PLAY_INTERVAL = 6000; 

export default function HeroCarousel() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1); 
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const nextSlide = () => {
    setDirection(1);
    setCurrent(prev => (prev === slides.length - 1 ? 0 : prev + 1));
  };
  
  const prevSlide = () => {
    setDirection(-1);
    setCurrent(prev => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      nextSlide();
    }, AUTO_PLAY_INTERVAL); 
    
    return () => clearInterval(timer);
  }, [current, isAutoPlaying]);

  return (
    <section 
      // FIX 1: pt-4 on mobile to snap tight to the marquee. pt-8 on desktop.
      className="bg-[#FAFAFA] pt-4 lg:pt-8 pb-24 lg:pb-28 px-4 md:px-12 lg:px-24 selection:bg-[#0A0A0A] selection:text-white relative overflow-hidden z-10"
      onMouseEnter={() => setIsAutoPlaying(false)} 
      onMouseLeave={() => setIsAutoPlaying(true)} 
    >
      
      {/* ==================== DYNAMIC SLIDE CONTAINER ==================== */}
      <div className="max-w-[1500px] mx-auto w-full relative z-10">
        
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: direction > 0 ? 60 : -60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -60 : 60, transition: { duration: 0.4 } }}
            transition={{ duration: 0.8, ease: [0.25, 1, 0.5, 1] }}
            // FIX 2: Removed mobile vertical centering. Uses lg:items-center only for desktop.
            className="flex flex-col lg:grid lg:grid-cols-12 gap-6 lg:gap-16 lg:items-center w-full"
          >
            
            {/* TEXT COLUMN */}
            <div className={`w-full lg:col-span-6 flex flex-col z-20 
              ${slides[current].align === 'left' ? 'lg:order-2 lg:pl-12' : 'lg:order-1 lg:pr-12'}
              order-1 /* On mobile, text is ALWAYS on top */
            `}>
              <div className="flex flex-col gap-4 lg:gap-5">
                
                <div className="overflow-hidden">
                  <motion.span 
                    initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%", opacity: 0, transition: { duration: 0.3 } }} 
                    transition={{ ...transitionSettings, delay: 0.1 } as any}
                    className="block text-[9px] font-bold uppercase tracking-[0.4em] text-[#0A0A0A]/40"
                  >
                    {slides[current].subtitle}
                  </motion.span>
                </div>

                <h1 className="text-4xl md:text-5xl lg:text-6xl font-light tracking-[0.05em] text-[#0A0A0A] leading-[1.05] uppercase">
                  <div className="overflow-hidden pb-1">
                    <motion.span 
                      initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%", opacity: 0, transition: { duration: 0.3 } }} 
                      transition={{ ...transitionSettings, delay: 0.15 } as any}
                      className="block"
                    >
                      {slides[current].title}
                    </motion.span>
                  </div>
                  <div className="overflow-hidden pb-1 text-[#0A0A0A]/40">
                    <motion.span 
                      initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%", opacity: 0, transition: { duration: 0.3 } }} 
                      transition={{ ...transitionSettings, delay: 0.2 } as any}
                      className="block"
                    >
                      {slides[current].titleLine2}
                    </motion.span>
                  </div>
                </h1>

                <div className="overflow-hidden mt-1 lg:mt-2">
                  <motion.p 
                    initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%", opacity: 0, transition: { duration: 0.3 } }} 
                    transition={{ ...transitionSettings, delay: 0.25 } as any}
                    className="text-xs md:text-sm lg:text-base font-medium text-[#0A0A0A]/60 leading-relaxed max-w-[480px]"
                  >
                    {slides[current].description}
                  </motion.p>
                </div>

                <motion.div 
                  initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.3 } }} 
                  transition={{ ...transitionSettings, delay: 0.3 } as any}
                  className="hidden sm:flex flex-wrap gap-2 mt-2"
                >
                  {slides[current].features.map((feature, idx) => (
                    <span key={idx} className="px-3 py-1.5 border border-[#0A0A0A]/10 text-[8px] lg:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 rounded-sm">
                      {feature}
                    </span>
                  ))}
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.3 } }} 
                  transition={{ ...transitionSettings, delay: 0.35 } as any}
                >
                  <Link 
                    href={slides[current].link}
                    className="mt-2 lg:mt-6 flex items-center justify-between w-fit gap-6 text-[10px] lg:text-[11px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A] hover:text-[#0A0A0A]/50 transition-colors duration-300 group"
                  >
                    View {slides[current].category} 
                    <ArrowRight size={14} className="group-hover:translate-x-2 transition-transform duration-300" strokeWidth={1.5} />
                  </Link>
                </motion.div>
              </div>
            </div>

            {/* IMAGE COLUMN */}
            <div className={`w-full lg:col-span-6 flex items-center justify-center relative z-10
              ${slides[current].align === 'left' ? 'lg:order-1' : 'lg:order-2'}
              order-2 /* On mobile, image is ALWAYS on bottom */
            `}>
              
              {/* FIX 3: Restored elegant editorial sizing (max-w-600px). Refined mobile height to fit perfectly. */}
              <div className="w-full max-w-[500px] lg:max-w-[600px] h-[360px] sm:h-[450px] lg:h-[65vh] lg:max-h-[650px] relative mx-auto">
                <motion.div
                  initial={{ scale: 0.95, opacity: 0, borderRadius: "60px" }}
                  animate={{ scale: 1, opacity: 1, borderRadius: "24px" }}
                  exit={{ scale: 0.98, opacity: 0, borderRadius: "40px", transition: { duration: 0.5 } }}
                  transition={transitionSettings as any}
                  className="absolute inset-0 w-full h-full overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.1)] border border-[#0A0A0A]/5 bg-[#0A0A0A]/5"
                >
                  <motion.img 
                    initial={{ scale: 1.15 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.5, ease: [0.25, 1, 0.5, 1] } as any}
                    src={slides[current].image} 
                    alt={slides[current].title}
                    className={`w-full h-full object-cover ${slides[current].position}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/10 to-transparent" />
                </motion.div>
              </div>
              
            </div>

          </motion.div>
        </AnimatePresence>
      </div>

      {/* ==================== PINNED NAVIGATION CONTROLS ==================== */}
      <div className="absolute bottom-6 left-4 right-4 lg:left-24 lg:right-24 flex justify-between items-end z-50 pointer-events-none">
        
        <div className="flex items-center gap-2 sm:gap-4 pointer-events-auto bg-white/80 backdrop-blur-md px-4 py-2.5 lg:bg-transparent lg:backdrop-blur-none lg:p-0 rounded-full lg:rounded-none shadow-sm lg:shadow-none">
          <span className="text-[10px] font-bold tracking-[0.3em] text-[#0A0A0A]">
            0{current + 1}
          </span>
          <div className="w-16 sm:w-20 md:w-32 h-[1px] bg-[#0A0A0A]/20 relative overflow-hidden">
            <motion.div 
              key={current + (isAutoPlaying ? "-play" : "-pause")}
              initial={{ width: isAutoPlaying ? "0%" : "100%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 6, ease: "linear" }}
              className="absolute top-0 left-0 h-full bg-[#0A0A0A]"
            />
          </div>
          <span className="text-[10px] font-bold tracking-[0.3em] text-[#0A0A0A]/40">
            0{slides.length}
          </span>
        </div>

        <div className="flex gap-2 sm:gap-4 pointer-events-auto">
          <button 
            onClick={() => { prevSlide(); setIsAutoPlaying(false); }} 
            className="group w-10 h-10 lg:w-12 lg:h-12 flex items-center justify-center rounded-full border border-[#0A0A0A]/20 bg-white/80 lg:bg-transparent backdrop-blur-md lg:backdrop-blur-none text-[#0A0A0A] hover:border-[#0A0A0A] transition-all duration-300 relative overflow-hidden shadow-sm lg:shadow-none"
          >
            <ArrowLeft size={16} strokeWidth={1.5} className="relative z-10 group-hover:-translate-x-1 transition-transform duration-300" />
          </button>
          <button 
            onClick={() => { nextSlide(); setIsAutoPlaying(false); }} 
            className="group w-10 h-10 lg:w-12 lg:h-12 flex items-center justify-center rounded-full border border-[#0A0A0A]/20 bg-white/80 lg:bg-transparent backdrop-blur-md lg:backdrop-blur-none text-[#0A0A0A] hover:border-[#0A0A0A] transition-all duration-300 relative overflow-hidden shadow-sm lg:shadow-none"
          >
            <ArrowRight size={16} strokeWidth={1.5} className="relative z-10 group-hover:translate-x-1 transition-transform duration-300" />
          </button>
        </div>
      </div>

    </section>
  );
}