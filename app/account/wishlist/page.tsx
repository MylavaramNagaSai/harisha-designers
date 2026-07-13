"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { auth, db } from "@/lib/firebase";
import { collection, query, getDocs, deleteDoc, doc } from "firebase/firestore";
import { Loader2, Trash2, ShoppingBag, HeartOff } from "lucide-react";
import Link from "next/link";

export default function WishlistPage() {
  const [wishlistItems, setWishlistItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- FETCH WISHLIST FROM FIREBASE ---
  useEffect(() => {
    const fetchWishlist = async () => {
      if (!auth.currentUser) return;
      try {
        // We will store wishlist items inside: users -> [userId] -> wishlist -> [items]
        const q = query(collection(db, "users", auth.currentUser.uid, "wishlist"));
        const snapshot = await getDocs(q);
        
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setWishlistItems(items);
      } catch (error) {
        console.error("Error fetching wishlist:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWishlist();
  }, []);

  // --- REMOVE FROM WISHLIST LOGIC ---
  const removeFromWishlist = async (itemId: string) => {
    if (!auth.currentUser) return;
    try {
      await deleteDoc(doc(db, "users", auth.currentUser.uid, "wishlist", itemId));
      // Update UI instantly
      setWishlistItems(prev => prev.filter(item => item.id !== itemId));
    } catch (error) {
      console.error("Error removing item:", error);
    }
  };

  if (isLoading) {
    return <div className="h-full flex items-center justify-center min-h-[40vh]"><Loader2 className="animate-spin text-[#0A0A0A]/20" /></div>;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      
      {/* Header */}
      <header className="mb-10 border-b border-[#0A0A0A]/10 pb-6">
        <h1 className="text-2xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase">
          My Wishlist
        </h1>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">
          {wishlistItems.length} {wishlistItems.length === 1 ? 'Item' : 'Items'} Saved
        </p>
      </header>

      {/* Dynamic Content area */}
      {wishlistItems.length === 0 ? (
        // --- EMPTY STATE ---
        <div className="flex flex-col items-center justify-center py-20 text-center bg-[#FAFAFA] border border-[#0A0A0A]/5">
          <HeartOff size={32} className="text-[#0A0A0A]/20 mb-6" strokeWidth={1} />
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-2">
            Your wishlist is empty
          </h3>
          <p className="text-[11px] text-[#0A0A0A]/50 max-w-sm mb-8 tracking-wide">
            Curate your favorite pieces. Items added to your wishlist from the storefront will appear here.
          </p>
          <Link href="/accessories" className="px-8 py-4 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-lg">
            Discover Collections
          </Link>
        </div>
      ) : (
        // --- POPULATED GRID STATE ---
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {wishlistItems.map((item) => (
            <div key={item.id} className="group flex flex-col border border-[#0A0A0A]/5 bg-[#FAFAFA] overflow-hidden relative shadow-sm hover:shadow-xl transition-shadow duration-500">
              
              {/* Product Image & Hover Action Overlay */}
              <div className="aspect-[3/4] bg-[#0A0A0A]/[0.02] relative overflow-hidden">
                {item.image ? (
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/30">Image Not Available</div>
                )}
                
                {/* Frosted Glass Hover Overlay */}
                <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4 backdrop-blur-[2px]">
                  
                  <button onClick={() => removeFromWishlist(item.id)} className="w-12 h-12 bg-white flex items-center justify-center rounded-full hover:bg-red-50 hover:text-red-600 transition-colors shadow-lg" title="Remove">
                    <Trash2 size={16} strokeWidth={1.5} />
                  </button>
                  
                  <button className="w-12 h-12 bg-[#0A0A0A] text-white flex items-center justify-center rounded-full hover:bg-[#1A1A1A] transition-colors shadow-lg" title="Move to Bag">
                    <ShoppingBag size={16} strokeWidth={1.5} />
                  </button>

                </div>
              </div>

              {/* Product Info */}
              <div className="p-5 flex flex-col gap-1.5 bg-white">
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">{item.brand || "Harisha Designers"}</span>
                <h4 className="text-xs font-medium tracking-widest text-[#0A0A0A] truncate uppercase">{item.title || "Couture Piece"}</h4>
                <span className="text-sm font-light text-[#0A0A0A] mt-2 tracking-wide">₹{item.price || "0"}</span>
              </div>

            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}