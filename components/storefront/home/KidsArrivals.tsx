"use client";

import { useState, useEffect } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowRight, ShoppingBag } from "lucide-react";
import Link from "next/link";

// 1. IMPORT FIREBASE 
// Adjust this path to wherever your Firebase initialization file is located!
import { db } from "@/lib/firebase"; 
import { collection, getDocs, query, limit } from "firebase/firestore";

// Define the TypeScript interface for your product
interface Product {
  id: string;
  name: string;
  price: string | number;
  image: string;
}

export default function KidsArrivals() {
  const [emblaRef] = useEmblaCarousel({ align: "start", dragFree: true });

  // 2. SETUP STATE FOR FIREBASE DATA
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // 3. FETCH DATA FROM FIREBASE ON MOUNT
  useEffect(() => {
    const fetchKidsProducts = async () => {
      try {
        // NOTE: Change "kids_products" to your actual Firestore collection name!
        // (If you use one master "products" collection, you can add a where() clause here).
        const productsRef = collection(db, "kids_products");
        
        // Fetch up to 8 products for a healthy carousel length
        const q = query(productsRef, limit(8)); 
        const querySnapshot = await getDocs(q);
        
        const fetchedProducts = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];

        setProducts(fetchedProducts);
      } catch (error) {
        console.error("Error fetching kids products from Firebase:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchKidsProducts();
  }, []);

  return (
    <section className="py-24 border-b border-[#0A0A0A]/10 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* SECTION HEADER */}
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-3xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2">
              Little Royals
            </h2>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
              Kids Collection
            </p>
          </div>
          <Link href="/kids" className="hidden md:flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] group">
            View All <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* SWIPEABLE CAROUSEL */}
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex gap-6 touch-pan-y cursor-grab active:cursor-grabbing">
            
            {/* 4. SKELETON LOADING STATE */}
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex-[0_0_80%] md:flex-[0_0_40%] lg:flex-[0_0_25%] min-w-0">
                  <div className="relative aspect-[3/4] bg-gray-200 animate-pulse mb-4 rounded-sm" />
                  <div className="h-3 bg-gray-200 animate-pulse w-3/4 mb-2 rounded-sm" />
                  <div className="h-3 bg-gray-200 animate-pulse w-1/4 rounded-sm" />
                </div>
              ))
            ) : (
              
              /* 5. RENDER REAL FIREBASE DATA */
              products.map((product) => (
                <div key={product.id} className="flex-[0_0_80%] md:flex-[0_0_40%] lg:flex-[0_0_25%] min-w-0 group relative">
                  
                  {/* IMAGE & QUICK ADD */}
                  <div className="relative aspect-[3/4] bg-gray-100 overflow-hidden mb-4 rounded-sm">
                    <img 
                      src={product.image || "https://placehold.co/600x800/eeeeee/cccccc?text=No+Image"} 
                      alt={product.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                    />
                    
                    <div className="absolute inset-x-0 bottom-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button className="w-full bg-white/95 text-[#0A0A0A] py-3 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A0A0A] hover:text-white transition-colors flex items-center justify-center gap-2 shadow-lg">
                        <ShoppingBag size={14} /> Quick Add
                      </button>
                    </div>
                  </div>
                  
                  {/* TYPOGRAPHY DETAILS */}
                  <h3 className="text-sm font-medium text-[#0A0A0A] truncate">
                    {product.name}
                  </h3>
                  <span className="text-xs font-light text-[#0A0A0A]">
                    {/* Formats the price correctly whether stored as a string or number */}
                    {typeof product.price === 'number' ? `₹${product.price.toLocaleString('en-IN')}` : product.price}
                  </span>
                  
                </div>
              ))
            )}

          </div>
        </div>

      </div>
    </section>
  );
}