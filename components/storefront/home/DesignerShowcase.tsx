"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

// 1. IMPORT FIREBASE 
// Adjust this path to wherever your Firebase initialization file is located!
import { db } from "@/lib/firebase"; 
import { collection, getDocs, query, limit } from "firebase/firestore";

// Define the TypeScript interface for your designer collections
interface DesignerCollection {
  id: string;
  title: string;
  subtitle?: string; // Optional, usually for the larger feature card
  image: string;
  link: string;
}

export default function DesignerShowcase() {
  // 2. SETUP STATE FOR FIREBASE DATA
  const [collectionsData, setCollectionsData] = useState<DesignerCollection[]>([]);
  const [loading, setLoading] = useState(true);

  // 3. FETCH DATA FROM FIREBASE ON MOUNT
  useEffect(() => {
    const fetchCollections = async () => {
      try {
        // Change "designer_collections" to your actual Firestore collection name!
        const collectionsRef = collection(db, "designer_collections");
        
        // We limit to exactly 2 items to perfectly fit this asymmetrical grid design
        const q = query(collectionsRef, limit(2)); 
        const querySnapshot = await getDocs(q);
        
        const fetchedCollections = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as DesignerCollection[];

        setCollectionsData(fetchedCollections);
      } catch (error) {
        console.error("Error fetching designer collections from Firebase:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCollections();
  }, []);

  return (
    <section className="py-24 border-b border-[#0A0A0A]/10 bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* SECTION HEADER */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-4">
            Couture Edit
          </h2>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Exclusive Designer Pieces
          </p>
        </div>
        
        {/* ASYMMETRICAL GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-auto lg:h-[700px]">
          
          {/* 4. ASYMMETRICAL SKELETON LOADING STATE */}
          {loading ? (
            <>
              {/* Large Skeleton (Spans 2 columns) */}
              <div className="lg:col-span-2 w-full h-[400px] lg:h-full bg-gray-200 animate-pulse rounded-sm" />
              {/* Small Skeleton (Spans 1 column) */}
              <div className="w-full h-[400px] lg:h-full bg-gray-200 animate-pulse rounded-sm" />
            </>
          ) : (
            
            /* 5. RENDER REAL FIREBASE DATA */
            collectionsData.map((item, index) => {
              // We check the index. If it's the first item (index 0), it gets the massive 2-column layout. 
              // If it's the second item (index 1), it gets the standard 1-column layout.
              const isLarge = index === 0;

              return (
                <Link 
                  key={item.id} 
                  href={item.link || "#"} 
                  className={`relative group overflow-hidden h-[400px] lg:h-full block ${isLarge ? 'lg:col-span-2' : ''}`}
                >
                  <img 
                    src={item.image || "https://placehold.co/1200x800/eeeeee/cccccc?text=No+Image"} 
                    alt={item.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                  />
                  
                  {/* Dynamic Gradient based on size */}
                  <div className={`absolute inset-0 transition-colors duration-500 ${isLarge ? 'bg-gradient-to-t from-black/60 to-transparent' : 'bg-black/20 group-hover:bg-black/40'}`} />
                  
                  {/* Dynamic Typography based on size */}
                  <div className={`absolute ${isLarge ? 'bottom-10 left-10' : 'bottom-10 left-8'}`}>
                    <span className={`text-white font-light tracking-[0.1em] uppercase block mb-2 ${isLarge ? 'text-3xl' : 'text-xl'}`}>
                      {item.title}
                    </span>
                    
                    {/* Only show the subtitle/action text if it's the large feature card and the subtitle exists */}
                    {isLarge && (item.subtitle || "Discover Lookbook") && (
                      <span className="text-white text-[10px] font-bold uppercase tracking-[0.2em]">
                        {item.subtitle || "Discover Lookbook"}
                      </span>
                    )}
                  </div>
                  
                </Link>
              );
            })
          )}

        </div>
      </div>
    </section>
  );
}