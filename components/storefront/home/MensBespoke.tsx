"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

// 1. IMPORT FIREBASE 
// Adjust this path to wherever your Firebase initialization file is located!
import { db } from "@/lib/firebase"; 
import { collection, getDocs, query, limit } from "firebase/firestore";

// Define the TypeScript interface for your category/offering data
interface Offering {
  id: string;
  title: string;
  image: string;
  link: string;
}

export default function AtelierSection() {
  // 2. SETUP STATE FOR FIREBASE DATA
  const [offerings, setOfferings] = useState<Offering[]>([]);
  const [loading, setLoading] = useState(true);

  // 3. FETCH DATA FROM FIREBASE ON MOUNT
  useEffect(() => {
    const fetchOfferings = async () => {
      try {
        // Change "mens_offerings" to whatever your collection is named in Firebase!
        // We limit to 6 to perfectly fill the 6-column grid on desktop.
        const offeringsRef = collection(db, "mens_offerings");
        const q = query(offeringsRef, limit(6)); 
        const querySnapshot = await getDocs(q);
        
        const fetchedOfferings = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Offering[];

        setOfferings(fetchedOfferings);
      } catch (error) {
        console.error("Error fetching offerings from Firebase:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOfferings();
  }, []);

  return (
    <section className="bg-white py-20">
      
      {/* BASIC HEADER */}
      <div className="max-w-[1200px] mx-auto px-6 text-center mb-12">
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.1em] text-[#0A0A0A] uppercase">
          Men's Offerings
        </h2>
        <div className="w-12 h-[1px] bg-[#0A0A0A]/20 mx-auto mt-4" />
      </div>

      {/* SIMPLE, SMALL TILE GRID */}
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
          
          {/* 4. SKELETON LOADING STATE */}
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center">
                {/* Image placeholder */}
                <div className="w-full aspect-[3/4] bg-gray-200 animate-pulse rounded-sm mb-4" />
                {/* Title placeholder */}
                <div className="h-3 bg-gray-200 animate-pulse w-2/3 rounded-sm" />
              </div>
            ))
          ) : (
            /* 5. RENDER REAL FIREBASE DATA */
            offerings.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                {/* Fallback link just in case one is missing in the database */}
                <Link href={item.link || "#"} className="flex flex-col items-center group">
                  
                  {/* SMALL CONSISTENT IMAGE CONTAINER */}
                  <div className="w-full aspect-[3/4] bg-[#FAFAFA] overflow-hidden rounded-sm mb-4 relative">
                    <img 
                      // Fallback image to prevent broken UI
                      src={item.image || "https://placehold.co/600x800/eeeeee/cccccc?text=No+Image"} 
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>

                  {/* JUST THE TITLE */}
                  <span className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] text-center">
                    {item.title}
                  </span>

                </Link>
              </motion.div>
            ))
          )}

        </div>
      </div>

    </section>
  );
}