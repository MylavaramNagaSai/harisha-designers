"use client";

import { useState, useEffect } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { motion } from "framer-motion";
import { ArrowRight, ShoppingBag } from "lucide-react";
import Link from "next/link";

// 1. IMPORT FIREBASE 
// Adjust this path to wherever your Firebase initialization file is located!
import { db } from "@/lib/firebase"; 
import { collection, getDocs, query, limit, where } from "firebase/firestore";

// Define the TypeScript interface for your product (Optional but recommended)
interface Product {
  id: string;
  brand?: string;
  name: string;
  price: string | number;
  image: string;
}

export default function WomensTrending() {
  const [emblaRef] = useEmblaCarousel({ align: "start", dragFree: true });
  
  // 2. SETUP STATE FOR FIREBASE DATA
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // 3. FETCH DATA FROM FIREBASE ON MOUNT
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // Change "products" to whatever your collection is named in Firebase!
        // We limit to 8 to keep the trending section fast and curated.
        const productsRef = collection(db, "products");
        
        // Optional: If you want ONLY women's products, you could use a where clause like this:
        // const q = query(productsRef, where("category", "==", "Women"), limit(8));
        
        const q = query(productsRef, limit(8)); 
        const querySnapshot = await getDocs(q);
        
        const fetchedProducts = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];

        setProducts(fetchedProducts);
      } catch (error) {
        console.error("Error fetching products from Firebase:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <section className="py-24 border-b border-[#0A0A0A]/10 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Section Header */}
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-3xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2">
              Trending Now
            </h2>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
              Women's Exclusive
            </p>
          </div>
          <Link href="/women" className="hidden md:flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] group">
            View All <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Swipeable Carousel */}
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex gap-6 touch-pan-y cursor-grab active:cursor-grabbing">
            
            {/* 4. HANDLE LOADING STATE WITH SKELETONS */}
            {loading ? (
              // Display 4 empty pulsing skeletons while Firebase loads
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex-[0_0_80%] md:flex-[0_0_40%] lg:flex-[0_0_25%] min-w-0">
                  <div className="relative aspect-[3/4] bg-gray-200 animate-pulse mb-4 rounded-sm" />
                  <div className="h-3 bg-gray-200 animate-pulse w-1/3 mb-2 rounded-sm" />
                  <div className="h-4 bg-gray-200 animate-pulse w-3/4 mb-2 rounded-sm" />
                  <div className="h-3 bg-gray-200 animate-pulse w-1/4 rounded-sm" />
                </div>
              ))
            ) : (
              /* 5. RENDER REAL FIREBASE DATA */
              products.map((product) => (
                <div key={product.id} className="flex-[0_0_80%] md:flex-[0_0_40%] lg:flex-[0_0_25%] min-w-0 group relative">
                  
                  {/* Image & Quick Add */}
                  <div className="relative aspect-[3/4] bg-gray-100 overflow-hidden mb-4 rounded-sm">
                    <img 
                      // Fallback image just in case the admin panel uploaded a broken link
                      src={product.image || "https://placehold.co/600x800/eeeeee/cccccc?text=No+Image"} 
                      alt={product.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                    />
                    
                    {/* Hover Quick Add Button */}
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      whileHover={{ opacity: 1, y: 0 }}
                      className="absolute inset-x-0 bottom-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    >
                      <button className="w-full bg-white/95 backdrop-blur-sm text-[#0A0A0A] py-3 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A0A0A] hover:text-white transition-colors flex items-center justify-center gap-2 shadow-lg">
                        <ShoppingBag size={14} /> Quick Add
                      </button>
                    </motion.div>
                  </div>

                  {/* Details */}
                  <div className="flex flex-col gap-1 px-1">
                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                      {product.brand || "Harisha Designers"}
                    </span>
                    <h3 className="text-sm font-medium text-[#0A0A0A] truncate">
                      {product.name}
                    </h3>
                    <span className="text-xs font-light text-[#0A0A0A]">
                      {/* Ensures price displays properly whether it's stored as a string or number */}
                      {typeof product.price === 'number' ? `₹${product.price.toLocaleString('en-IN')}` : product.price}
                    </span>
                  </div>

                </div>
              ))
            )}

          </div>
        </div>

      </div>
    </section>
  );
}