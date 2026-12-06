"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { useWishlist } from "@/app/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { Heart, Trash2, ShoppingBag } from "lucide-react";

export default function WishlistPage() {
  // Added 'as any' to safely bypass strict typing on context hooks
  const { wishlist, removeFromWishlist } = useWishlist() as any;
  const { addToCart } = useCart() as any;

  const handleMoveToBag = (item: any) => {
    // FIXED: Changed 'title' to 'name' and added 'productId' to match your Cart definition
    addToCart({
      id: item.id,
      productId: item.id,
      name: item.name || item.title || "Curated Piece",
      price: item.price,
      image: item.image,
      size: "Standard", 
      shade: "Default",
      quantity: 1,
    });
    
    // Remove it from the wishlist after adding to bag
    removeFromWishlist(item.id);
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5] font-sans selection:bg-[#0A0A0A] selection:text-[#FAF8F5]">
      <Navbar />

      <section className="pt-16 pb-12 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-3xl md:text-4xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-4">
            Curated Wishlist
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            {wishlist?.length || 0} {(wishlist?.length || 0) === 1 ? 'Item' : 'Items'} Saved For Later
          </p>
        </motion.div>
      </section>

      <section className="py-16 px-6 lg:px-12 max-w-[1400px] mx-auto min-h-[50vh]">
        {!wishlist || wishlist.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-20 gap-6">
            <div className="w-20 h-20 rounded-full bg-[#EFEBE4] flex items-center justify-center text-[#0A0A0A]/20">
              <Heart size={32} strokeWidth={1} />
            </div>
            <h2 className="text-xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase">Your Wishlist is Empty</h2>
            <p className="text-[11px] font-medium text-[#0A0A0A]/50 max-w-md mx-auto leading-relaxed">
              Explore our collections and tap the heart icon to save your favorite silhouettes for later.
            </p>
            <Link href="/" className="mt-4 px-10 py-4 bg-[#0A0A0A] text-[#FAF8F5] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm shadow-xl">
              Discover Collections
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {wishlist.map((item: any, idx: number) => (
              <motion.div 
                key={item.id} 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ delay: idx * 0.05 }}
                className="group flex flex-col"
              >
                <div className="relative aspect-[4/5] bg-[#EFEBE4] mb-4 overflow-hidden border border-[#0A0A0A]/5 rounded-sm">
                  <Link href={`/product/${item.id}`}>
                    {item.image ? (
                      <img src={item.image} alt={item.name || item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-in-out" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#0A0A0A]/20 text-[10px] uppercase tracking-widest font-bold">No Image</div>
                    )}
                  </Link>
                  
                  {/* Remove from Wishlist Quick Button */}
                  <button 
                    onClick={() => removeFromWishlist(item.id)}
                    className="absolute top-4 right-4 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white transition-colors shadow-sm"
                    title="Remove from Wishlist"
                  >
                    <Trash2 size={12} strokeWidth={2} />
                  </button>
                </div>

                <div className="flex flex-col gap-1.5 px-1">
                  <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 truncate">
                    {item.brandName || "Harisha Designers"}
                  </span>
                  <Link href={`/product/${item.id}`}>
                    <h3 className="text-sm font-medium text-[#0A0A0A] truncate hover:text-[#0A3622] transition-colors">
                      {item.name || item.title}
                    </h3>
                  </Link>
                  <span className="text-sm font-bold text-[#0A3622] mb-3">
                    ₹{Number(item.price).toLocaleString('en-IN')}
                  </span>
                  
                  {/* The Move to Bag Button */}
                  <button 
                    onClick={() => handleMoveToBag(item)}
                    className="w-full py-3 flex items-center justify-center gap-2 border border-[#0A0A0A] text-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A0A0A] hover:text-white transition-colors rounded-sm"
                  >
                    <ShoppingBag size={12} /> Move to Bag
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}