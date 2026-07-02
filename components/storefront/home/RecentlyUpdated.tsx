"use client";

import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";

const recentProducts = [
  { id: 1, name: "Ivory Silk Saree", price: "₹18,000", image: "https://images.unsplash.com/photo-1583391733958-d20ed3221375?q=80&w=800&auto=format&fit=crop" },
  { id: 2, name: "Onyx Cufflinks", price: "₹3,500", image: "https://images.unsplash.com/photo-1589417859898-3d84a7e93731?q=80&w=800&auto=format&fit=crop" },
  { id: 3, name: "Pastel Anarkali", price: "₹12,999", image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop" },
  { id: 4, name: "Leather Mojaris", price: "₹4,200", image: "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=800&auto=format&fit=crop" }
];

export default function RecentlyUpdated() {
  return (
    <section className="py-24 bg-gray-50 border-b border-[#0A0A0A]/10">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-2xl md:text-3xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2">Just Landed</h2>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">New Arrivals</p>
          </div>
          <Link href="/new" className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] hover:opacity-50 transition-opacity">View All</Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {recentProducts.map((product) => (
            <div key={product.id} className="group cursor-pointer">
              <div className="relative aspect-[3/4] bg-gray-200 overflow-hidden mb-4">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <motion.div 
                  initial={{ opacity: 0 }} whileHover={{ opacity: 1 }}
                  className="absolute inset-0 bg-black/10 flex items-end p-4 transition-opacity duration-300"
                >
                  <button className="w-full bg-white text-[#0A0A0A] py-3 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A0A0A] hover:text-white transition-colors flex items-center justify-center gap-2">
                    <ShoppingBag size={14} /> Quick Add
                  </button>
                </motion.div>
              </div>
              <h3 className="text-xs font-medium text-[#0A0A0A] uppercase tracking-[0.1em]">{product.name}</h3>
              <p className="text-xs text-[#0A0A0A]/60 mt-1">{product.price}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}