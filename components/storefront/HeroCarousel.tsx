"use client";

import React, { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const slides = [
  {
    id: 1,
    title: "The Wedding Collection",
    subtitle: "Curated Bridal Elegance",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=3000&auto=format&fit=crop", 
    link: "/designer/signature-edits/the-wedding-collection",
    align: "center",
    position: "object-top" // <--- NEW: Forces the crop to keep the top of the image (the head) visible
  },
  {
    id: 2,
    title: "Royal Accessories",
    subtitle: "Handcrafted Heritage",
    image: "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=3000&auto=format&fit=crop",
    link: "/accessories/men-royal-accessories",
    align: "left",
    position: "object-center" // <--- NEW: Centers the crop (great for still life/objects)
  },
  {
    id: 3,
    title: "Bespoke Menswear",
    subtitle: "The New Standard of Tailoring",
    image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?q=80&w=3000&auto=format&fit=crop",
    link: "/men",
    align: "right",
    position: "object-top" // <--- NEW: Keeps the model's head/shoulders in frame
  }
];

export default function HeroCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, duration: 40 }, [Autoplay({ delay: 6000, stopOnInteraction: false })]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
  }, [emblaApi, onSelect]);

  return (
    <div className="relative w-full h-[85vh] md:h-[90vh] overflow-hidden bg-[#0A0A0A]">
      
      <div className="w-full h-full" ref={emblaRef}>
        <div className="flex w-full h-full touch-pan-y">
          
          {slides.map((slide, index) => {
            const isActive = index === selectedIndex;
            
            return (
              <div key={slide.id} className="relative flex-[0_0_100%] min-w-0 w-full h-full">
                
                <motion.div 
                  initial={false}
                  animate={{ scale: isActive ? 1.05 : 1 }}
                  transition={{ duration: 7, ease: "linear" }}
                  className="absolute inset-0 w-full h-full"
                >
                  {/* NEW: We dynamically inject the slide.position class here! */}
                  <img src={slide.image} alt={slide.title} className={`w-full h-full object-cover ${slide.position}`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/80 via-[#0A0A0A]/30 to-transparent" />
                </motion.div>

                <div className="absolute inset-0 flex items-center w-full max-w-7xl mx-auto px-6 md:px-16 lg:px-32">
                  <div className={`w-full flex flex-col ${slide.align === 'center' ? 'items-center text-center' : slide.align === 'right' ? 'items-end text-right' : 'items-start text-left'}`}>
                    
                    <AnimatePresence mode="wait">
                      {isActive && (
                        <motion.div
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.2 }}
                          className="flex flex-col gap-6"
                        >
                          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10px] md:text-xs font-bold uppercase tracking-[0.4em] text-white/70">
                            {slide.subtitle}
                          </motion.span>
                          
                          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-6xl lg:text-7xl font-light tracking-[0.1em] uppercase text-white max-w-3xl leading-[1.1]">
                            {slide.title}
                          </motion.h1>
                          
                          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`pt-4 ${slide.align === 'center' ? 'flex justify-center' : slide.align === 'right' ? 'flex justify-end' : 'flex justify-start'}`}>
                            <Link href={slide.link}>
                              <button className="bg-white text-[#0A0A0A] px-8 py-4 text-[10px] font-bold uppercase tracking-[0.25em] hover:bg-[#0A0A0A] hover:text-white hover:border-white border border-transparent transition-all duration-300 flex items-center gap-3 group">
                                Explore Now <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                              </button>
                            </Link>
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </div>

      <div className="absolute bottom-12 right-6 md:right-16 lg:right-32 flex gap-4 z-20">
        <button onClick={scrollPrev} className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-[#0A0A0A] transition-colors">
          <ChevronLeft size={18} strokeWidth={1.5} />
        </button>
        <button onClick={scrollNext} className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-[#0A0A0A] transition-colors">
          <ChevronRight size={18} strokeWidth={1.5} />
        </button>
      </div>

      <div className="absolute bottom-12 left-6 md:left-16 lg:left-32 flex gap-3 z-20 items-center">
        {slides.map((_, index) => (
          <div key={index} className="relative w-16 h-[2px] bg-white/20 overflow-hidden">
            {index === selectedIndex && (
              <motion.div 
                layoutId="activeIndicator"
                className="absolute inset-0 bg-white"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                transition={{ duration: 6, ease: "linear" }}
              />
            )}
          </div>
        ))}
      </div>

    </div>
  );
}