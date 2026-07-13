"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

// 1. IMPORT FIREBASE 
// Adjust this path to wherever your Firebase initialization file is located!
import { db } from "@/lib/firebase"; 
import { collection, getDocs, query, limit } from "firebase/firestore";

// Define the TypeScript interface for your accessory categories
interface Accessory {
  id: string;
  title: string;
  image: string; // The database should store the image URL here
  link: string;
}

export default function AccessoriesVault() {
  // 2. SETUP STATE FOR FIREBASE DATA
  const [accessories, setAccessories] = useState<Accessory[]>([]);
  const [loading, setLoading] = useState(true);

  // 3. FETCH DATA FROM FIREBASE ON MOUNT
  useEffect(() => {
    const fetchAccessories = async () => {
      try {
        // Change "accessories_categories" to your actual Firestore collection name!
        const accessoriesRef = collection(db, "accessories_categories");
        
        // Limit to exactly 3 to perfectly fill the 3-column grid design
        const q = query(accessoriesRef, limit(3)); 
        const querySnapshot = await getDocs(q);
        
        const fetchedAccessories = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Accessory[];

        setAccessories(fetchedAccessories);
      } catch (error) {
        console.error("Error fetching accessories from Firebase:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAccessories();
  }, []);

  return (
    <section className="py-24 border-b border-[#0A0A0A]/10 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* HEADER & SHOP ALL BUTTON */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
          <div className="text-center md:text-left">
            <h2 className="text-3xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2">
              The Vault
            </h2>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
              Jewelry & Extras
            </p>
          </div>
          <Link 
            href="/accessories" 
            className="px-8 py-3 border border-[#0A0A0A] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A0A0A] hover:text-white transition-colors"
          >
            Shop All Accessories
          </Link>
        </div>

        {/* 3-COLUMN GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* 4. SKELETON LOADING STATE */}
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="relative overflow-hidden aspect-square bg-gray-100 animate-pulse flex items-center justify-center">
                {/* A pulsing box to represent where the text label will appear */}
                <div className="w-48 h-12 bg-gray-200/50 border border-gray-300 rounded-sm" />
              </div>
            ))
          ) : (
            
            /* 5. RENDER REAL FIREBASE DATA */
            accessories.map((item) => (
              <Link key={item.id} href={item.link || "#"} className="group block relative overflow-hidden aspect-square">
                
                {/* Image (With fallback just in case) */}
                <img 
                  // Note: If your DB uses 'img' instead of 'image', change this to item.img
                  src={item.image || "https://placehold.co/800x800/eeeeee/cccccc?text=No+Image"} 
                  alt={item.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                />
                
                {/* Hover Overlay & Text Box */}
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/50 transition-colors duration-500 flex items-center justify-center">
                  <span className="text-white text-base md:text-lg font-light tracking-[0.2em] uppercase border border-white/50 px-6 py-3 backdrop-blur-sm group-hover:border-white transition-colors text-center">
                    {item.title}
                  </span>
                </div>
                
              </Link>
            ))
          )}

        </div>
      </div>
    </section>
  );
}