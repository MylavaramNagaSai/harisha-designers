"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";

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
  // Optional: Add other fields if you use them, like brand or timestamp
}

export default function RecentlyUpdated() {
  // 2. SETUP STATE FOR FIREBASE DATA
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // 3. FETCH DATA FROM FIREBASE ON MOUNT
  useEffect(() => {
    const fetchRecentProducts = async () => {
      try {
        // Change "products" to your actual Firestore collection name
        const productsRef = collection(db, "products");
        
        // QUERY LOGIC: 
        // 1. orderBy("updatedAt", "desc") gets the newest items first.
        // 2. limit(4) ensures we only pull exactly what fits in this row.
        const q = query(
          productsRef, 
          orderBy("updatedAt", "desc"), // IMPORTANT: Your DB must have an 'updatedAt' field!
          limit(4)
        ); 
        
        const querySnapshot = await getDocs(q);
        
        const fetchedProducts = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];

        setProducts(fetchedProducts);
      } catch (error) {
        console.error("Error fetching recent products from Firebase:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentProducts();
  }, []);

  return (
    <section className="py-24 bg-gray-50 border-b border-[#0A0A0A]/10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* HEADER */}
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-2xl md:text-3xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2">
              Just Landed
            </h2>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
              New Arrivals
            </p>
          </div>
          <Link href="/new" className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] hover:opacity-50 transition-opacity">
            View All
          </Link>
        </div>

        {/* PRODUCT GRID */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* 4. SKELETON LOADING STATE */}
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col">
                <div className="w-full aspect-[3/4] bg-gray-200 animate-pulse mb-4 rounded-sm" />
                <div className="h-3 bg-gray-200 animate-pulse w-3/4 mb-2 rounded-sm" />
                <div className="h-3 bg-gray-200 animate-pulse w-1/4 rounded-sm" />
              </div>
            ))
          ) : (
            
            /* 5. RENDER REAL FIREBASE DATA */
            products.map((product) => (
              <div key={product.id} className="group cursor-pointer focus:outline-none">
                
                <div className="relative aspect-[3/4] bg-gray-200 overflow-hidden mb-4 rounded-sm">
                  <img 
                    src={product.image || "https://placehold.co/600x800/eeeeee/cccccc?text=No+Image"} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                  />
                  
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    whileHover={{ opacity: 1 }}
                    className="absolute inset-0 bg-black/10 flex items-end p-4 transition-opacity duration-300"
                  >
                    <button className="w-full bg-white text-[#0A0A0A] py-3 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A0A0A] hover:text-white transition-colors flex items-center justify-center gap-2">
                      <ShoppingBag size={14} /> Quick Add
                    </button>
                  </motion.div>
                </div>
                
                <h3 className="text-xs font-medium text-[#0A0A0A] uppercase tracking-[0.1em] truncate">
                  {product.name}
                </h3>
                
                <p className="text-xs text-[#0A0A0A]/60 mt-1">
                  {typeof product.price === 'number' ? `₹${product.price.toLocaleString('en-IN')}` : product.price}
                </p>
                
              </div>
            ))
          )}
          
        </div>
      </div>
    </section>
  );
}