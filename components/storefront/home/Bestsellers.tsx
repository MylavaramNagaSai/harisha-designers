"use client";

import { useState, useEffect } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ShoppingBag } from "lucide-react";

// 1. IMPORT FIREBASE 
// Adjust this path to wherever your Firebase initialization file is located!
import { db } from "@/lib/firebase"; 
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";

// Define the TypeScript interface for your product
interface Product {
  id: string;
  name: string;
  price: string | number;
  image: string;
  salesCount?: number; 
}

export default function Bestsellers() {
  const [emblaRef] = useEmblaCarousel({ align: "start", dragFree: true });

  // 2. SETUP STATE FOR FIREBASE DATA
  const [bestsellers, setBestsellers] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // 3. FETCH DATA FROM FIREBASE ON MOUNT
  useEffect(() => {
    const fetchBestsellers = async () => {
      try {
        // Target your products collection
        const productsRef = collection(db, "products");
        
        // SMART QUERY: 
        // We order by "salesCount" descending (highest sales first), and limit to the top 8.
        const q = query(
          productsRef, 
          orderBy("salesCount", "desc"), 
          limit(8)
        ); 
        
        const querySnapshot = await getDocs(q);
        
        const fetchedProducts = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];

        setBestsellers(fetchedProducts);
      } catch (error) {
        console.error("Error fetching bestsellers from Firebase:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBestsellers();
  }, []);

  return (
    <section className="py-24 border-b border-[#0A0A0A]/10 bg-[#FAFAFA] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        
        <h2 className="text-3xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-12 text-center">
          Current Bestsellers
        </h2>
        
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex gap-6 touch-pan-y cursor-grab active:cursor-grabbing">
            
            {/* 4. SKELETON LOADING STATE */}
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex-[0_0_80%] md:flex-[0_0_40%] lg:flex-[0_0_25%] min-w-0">
                  <div className="relative aspect-[3/4] bg-white border border-[#0A0A0A]/5 p-2 mb-4">
                    <div className="w-full h-full bg-gray-200 animate-pulse" />
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-3 bg-gray-200 animate-pulse w-3/4 rounded-sm" />
                    <div className="h-3 bg-gray-200 animate-pulse w-1/3 rounded-sm" />
                  </div>
                </div>
              ))
            ) : (
              
              /* 5. RENDER REAL FIREBASE DATA */
              bestsellers.map((product) => (
                <div key={product.id} className="flex-[0_0_80%] md:flex-[0_0_40%] lg:flex-[0_0_25%] min-w-0 group relative">
                  
                  {/* PRODUCT CARD */}
                  <div className="relative aspect-[3/4] bg-white border border-[#0A0A0A]/5 overflow-hidden mb-4 p-2 shadow-sm group-hover:shadow-md transition-shadow duration-500">
                    <img 
                      src={product.image || "https://placehold.co/600x800/eeeeee/cccccc?text=No+Image"} 
                      alt={product.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                    />
                    
                    {/* QUICK ADD BUTTON */}
                    <div className="absolute inset-x-2 bottom-2 p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button className="w-full bg-[#0A0A0A] text-white py-3 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-black transition-colors flex items-center justify-center gap-2">
                        <ShoppingBag size={14} /> Quick Add
                      </button>
                    </div>
                  </div>
                  
                  {/* TYPOGRAPHY */}
                  <h3 className="text-xs font-medium text-[#0A0A0A] truncate uppercase tracking-[0.1em] text-center">
                    {product.name}
                  </h3>
                  <p className="text-xs text-[#0A0A0A]/60 mt-1 text-center font-semibold">
                    {typeof product.price === 'number' ? `₹${product.price.toLocaleString('en-IN')}` : product.price}
                  </p>
                  
                </div>
              ))
            )}
            
          </div>
        </div>
        
      </div>
    </section>
  );
}