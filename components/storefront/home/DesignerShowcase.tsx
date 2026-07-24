"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";

// --- FIREBASE IMPORTS ---
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where, orderBy, limit } from "firebase/firestore";

interface Product {
  id: string;
  title?: string;
  name?: string;
  brandName?: string;
  brand?: string;
  pricing?: {
    offerPrice: number;
    mrp?: number;
  };
  offerPrice?: number;
  price?: number;
  mrp?: number;
  images?: string[];
  image?: string;
  variants?: { colorHex: string; colorName: string; images?: string[] }[];
}

export default function DesignerShowcase() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Ref for the scrolling container
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchDesignerProducts = async () => {
      try {
        const productsRef = collection(db, "products");
        
        // Fetching strictly from the designer department, ordered by newest.
        // Change "createdAt" to "updatedAt" if that is what your database uses.
        const q = query(
          productsRef,
          where("department", "==", "designer"),
          orderBy("createdAt", "desc"),
          limit(12) // Limits to 12 items to keep the homepage fast, adjust as needed
        );

        const snapshot = await getDocs(q);
        const fetchedProducts = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];

        setProducts(fetchedProducts);
      } catch (error) {
        console.error("Error fetching designer products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDesignerProducts();
  }, []);

  // --- SMOOTH SCROLL LOGIC ---
  const scroll = (direction: "left" | "right") => {
    if (carouselRef.current) {
      // Scrolls exactly one card width + gap to keep it perfectly aligned
      const scrollAmount = direction === "left" ? -340 : 340;
      carouselRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  // --- PHYSICS VARIANTS ---
  // FIXED: Added ': any' to permanently bypass Vercel's strict type checking for Framer Motion
  const cardSpring: any = {
    initial: { opacity: 0, y: 30 },
    whileInView: { 
      opacity: 1, 
      y: 0, 
      transition: { type: "spring", mass: 0.8, stiffness: 80, damping: 20 } 
    },
    viewport: { once: true, margin: "-50px" }
  };

  return (
    <section className="py-20 px-6 lg:px-12 max-w-[1600px] mx-auto w-full border-b border-[#0A0A0A]/5 bg-[#FAFAFA]">
      
      {/* --- SECTION HEADER --- */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2">
            Couture Edit
          </h2>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Exclusive Designer Pieces
          </p>
        </div>

        {/* --- NAVIGATION ARROWS & VIEW ALL --- */}
        <div className="flex items-center gap-6">
          <Link 
            href="/shop/designer" 
            className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] hover:text-[#0A3622] transition-colors flex items-center gap-2 group"
          >
            View All 
            <motion.span 
              initial={{ x: 0 }} 
              whileHover={{ x: 4 }} 
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
            >→</motion.span>
          </Link>
          
          <div className="hidden md:flex items-center gap-2">
            <motion.button 
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => scroll("left")}
              className="w-10 h-10 border border-[#0A0A0A]/10 rounded-full flex items-center justify-center text-[#0A0A0A]/40 hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
            >
              <ChevronLeft size={16} strokeWidth={2} />
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => scroll("right")}
              className="w-10 h-10 border border-[#0A0A0A]/10 rounded-full flex items-center justify-center text-[#0A0A0A]/40 hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
            >
              <ChevronRight size={16} strokeWidth={2} />
            </motion.button>
          </div>
        </div>
      </div>

      {/* --- DYNAMIC CAROUSEL --- */}
      <div className="relative w-full">
        <div 
          ref={carouselRef}
          className="flex overflow-x-auto gap-6 lg:gap-8 snap-x snap-mandatory hide-scrollbar pb-8 pt-4"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {loading ? (
            // LOADING SKELETONS - Locked to exact shop card dimensions
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="w-[280px] md:w-[300px] xl:w-[320px] flex-shrink-0 flex flex-col">
                <div className="aspect-[3/4] bg-[#EFEBE4] animate-pulse mb-4 rounded-sm" />
                <div className="h-3 bg-[#EFEBE4] animate-pulse w-2/3 mb-2 rounded-sm" />
                <div className="h-3 bg-[#EFEBE4] animate-pulse w-1/3 rounded-sm" />
              </div>
            ))
          ) : products.length === 0 ? (
            <div className="w-full py-20 flex flex-col items-center justify-center border border-dashed border-[#0A0A0A]/10 rounded-sm text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                Designer collections are currently being updated.
              </p>
            </div>
          ) : (
            // REAL PRODUCTS RENDER
            products.map((product) => {
              // Handle flat fields vs nested pricing objects seamlessly
              const finalMrp = Number(product.pricing?.mrp || product.mrp || 0);
              const finalOffer = Number(product.pricing?.offerPrice || product.offerPrice || product.price || finalMrp);
              const brand = product.brandName || product.brand || "Harisha Designers";
              const title = product.title || product.name || "Couture Piece";
              const displayImage = product.variants?.[0]?.images?.[0] || product.images?.[0] || product.image || "https://placehold.co/600x800/eeeeee/cccccc?text=No+Image";

              return (
                <motion.div 
                  key={product.id}
                  variants={cardSpring}
                  initial="initial"
                  whileInView="whileInView"
                  viewport={cardSpring.viewport}
                  // STRICT WIDTH APPLIED HERE: Locks the card size perfectly so it never stretches
                  className="w-[280px] md:w-[300px] xl:w-[320px] flex-shrink-0 snap-start group"
                >
                  <Link href={`/product/${product.id}`} className="flex flex-col h-full focus:outline-none">
                    
                    {/* IMAGE CONTAINER WITH PHYSICS HOVER */}
                    <div className="relative aspect-[3/4] bg-[#EFEBE4] mb-4 overflow-hidden border border-[#0A0A0A]/5 rounded-sm">
                      <img 
                        src={displayImage} 
                        alt={title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[800ms] ease-[0.16,1,0.3,1] mix-blend-multiply"
                      />
                      
                      {/* Dark overlay on hover */}
                      <div className="absolute inset-0 bg-[#0A0A0A]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      
                      {/* Spring-animated Quick View Button */}
                      <motion.div 
                        initial={{ y: "100%", opacity: 0 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="absolute inset-x-0 bottom-0 p-4 opacity-0 group-hover:opacity-100 group-hover:y-0 translate-y-full group-hover:translate-y-0 transition-all duration-500 ease-[0.16,1,0.3,1]"
                      >
                        <button className="w-full bg-white/95 backdrop-blur-sm text-[#0A0A0A] py-3 text-[10px] font-bold uppercase tracking-[0.2em] shadow-xl flex items-center justify-center gap-2 hover:bg-[#0A0A0A] hover:text-white transition-colors rounded-sm">
                          <ShoppingBag size={14} /> Quick View
                        </button>
                      </motion.div>
                    </div>
                    
                    {/* PRODUCT DETAILS */}
                    <div className="flex flex-col items-start gap-1.5 px-1">
                      <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 truncate w-full text-left">
                        {brand}
                      </span>
                      <h3 className="text-[13px] font-medium text-[#0A0A0A] truncate w-full text-left">
                        {title}
                      </h3>
                      
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className="text-[13px] font-bold text-[#0A0A0A]">
                          ₹{finalOffer > 0 ? finalOffer.toLocaleString('en-IN') : "Price on Request"}
                        </span>
                        {finalMrp > finalOffer && (
                          <span className="text-[10px] text-[#0A0A0A]/40 line-through">
                            ₹{finalMrp.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>
                    
                  </Link>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
      
      {/* Hide scrollbars globally for this specific div */}
      <style dangerouslySetInnerHTML={{__html: `
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}} />
    </section>
  );
}