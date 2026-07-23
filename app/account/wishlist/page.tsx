"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { auth, db } from "@/lib/firebase";
import { doc, onSnapshot, getDoc, updateDoc, arrayRemove, setDoc } from "firebase/firestore";
import { Loader2, ShoppingBag, HeartOff, X } from "lucide-react";
import Link from "next/link";

export default function WishlistPage() {
  const [wishlistItems, setWishlistItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- BULLETPROOF REAL-TIME SYNC ---
  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user) {
        const userDocRef = doc(db, "users", user.uid);
        
        const unsubscribeSnapshot = onSnapshot(userDocRef, async (docSnap) => {
          if (docSnap.exists()) {
            const userData = docSnap.data();
            const wishlistData = userData.wishlist || [];

            if (wishlistData.length === 0) {
              setWishlistItems([]);
              setIsLoading(false);
              return;
            }

            if (typeof wishlistData[0] === 'string') {
              try {
                const productPromises = wishlistData.map((id: string) => getDoc(doc(db, "products", id)));
                const productSnaps = await Promise.all(productPromises);
                const items = productSnaps.filter(p => p.exists()).map(p => ({ id: p.id, ...p.data() }));
                setWishlistItems(items);
              } catch (error) {
                console.error("Error fetching full product details:", error);
              }
            } else {
              setWishlistItems(wishlistData);
            }
          } else {
            setWishlistItems([]);
          }
          setIsLoading(false);
        }, (error) => {
          console.error("Error syncing wishlist:", error);
          setIsLoading(false);
        });

        return () => unsubscribeSnapshot();
      } else {
        setWishlistItems([]);
        setIsLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // --- REMOVE FROM WISHLIST LOGIC ---
  const removeFromWishlist = async (item: any) => {
    if (!auth.currentUser) return;
    try {
      const userDocRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(userDocRef, {
        wishlist: arrayRemove(item.id)
      });
      await updateDoc(userDocRef, {
        wishlist: arrayRemove(item)
      });
    } catch (error) {
      console.error("Error removing item:", error);
    }
  };

  // --- MOVE TO BAG LOGIC ---
  const moveToBag = async (item: any) => {
    if (!auth.currentUser) return;
    try {
      await setDoc(doc(db, "users", auth.currentUser.uid, "cart", item.id), {
        ...item,
        quantity: 1, 
        addedAt: new Date().toISOString()
      });
      await removeFromWishlist(item);
    } catch (error) {
      console.error("Error moving item to bag:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="animate-spin text-[#0A0A0A]/40 w-8 h-8 mb-4" />
        <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Syncing Wishlist...</span>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      
      {/* ULTRA-CLEAN HEADER */}
      <header className="mb-8 flex justify-between items-end border-b border-[#0A0A0A]/10 pb-6">
        <div>
          <h1 className="text-2xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-1.5">
            My Wishlist
          </h1>
          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            {wishlistItems.length} {wishlistItems.length === 1 ? 'Piece' : 'Pieces'} Saved
          </p>
        </div>
      </header>

      {/* CONTENT AREA */}
      <AnimatePresence mode="wait">
        {wishlistItems.length === 0 ? (
          // --- LUXURY EMPTY STATE ---
          <motion.div 
            key="empty"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-32 text-center"
          >
            <HeartOff size={32} className="text-[#0A0A0A]/20 mb-6" strokeWidth={1} />
            <h3 className="text-sm font-light uppercase tracking-[0.2em] text-[#0A0A0A] mb-3">
              Your wishlist is empty
            </h3>
            <p className="text-[10px] font-medium text-[#0A0A0A]/40 max-w-sm mb-8 tracking-widest uppercase leading-relaxed">
              Curate your favorite pieces. Items added to your wishlist will appear here.
            </p>
            <Link href="/collections" className="px-10 py-4 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm shadow-md">
              Discover Collections
            </Link>
          </motion.div>
        ) : (
          // --- MODERN EDITORIAL GRID STATE ---
          <motion.div 
            key="grid"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12"
          >
            {wishlistItems.map((item) => (
              <div key={item.id} className="group flex flex-col relative">
                
                {/* Product Image & Hover Action Overlay */}
                <div className="relative aspect-[3/4] bg-[#FAFAFA] overflow-hidden rounded-sm mb-4">
                  {item.image || item.productImage || (item.images && item.images[0]) ? (
                    <img 
                      src={item.image || item.productImage || item.images[0]} 
                      alt={item.title || item.productTitle || item.name || "Product Image"} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/30">
                      Image Not Available
                    </div>
                  )}
                  
                  {/* Subtle Top-Right Remove Button */}
                  <button 
                    onClick={(e) => { e.preventDefault(); removeFromWishlist(item); }}
                    className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm flex items-center justify-center rounded-full text-[#0A0A0A] hover:bg-red-50 hover:text-red-600 transition-all opacity-0 group-hover:opacity-100 shadow-sm z-10" 
                    title="Remove from Wishlist"
                  >
                    <X size={14} strokeWidth={2} />
                  </button>
                  
                  {/* Bottom Slide-up Add to Bag Button */}
                  <button 
                    onClick={(e) => { e.preventDefault(); moveToBag(item); }}
                    className="absolute bottom-0 left-0 w-full bg-white/95 backdrop-blur-md text-[#0A0A0A] py-3.5 text-[9px] font-bold uppercase tracking-[0.2em] translate-y-full group-hover:translate-y-0 transition-transform duration-300 flex items-center justify-center gap-2 hover:bg-[#0A0A0A] hover:text-white z-10" 
                    title="Move to Bag"
                  >
                    <ShoppingBag size={12} strokeWidth={2} /> Move to Bag
                  </button>
                </div>

                {/* Minimalist Product Info (Unboxed) */}
                <Link href={`/product/${item.productId || item.id}`} className="flex flex-col gap-1 cursor-pointer">
                  <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                    {item.brandName || item.brand || "Harisha Designers"}
                  </span>
                  <h4 className="text-xs font-medium tracking-wide text-[#0A0A0A] truncate uppercase leading-snug">
                    {/* The fix is right here: Checking title, productTitle, and name */}
                    {item.title || item.productTitle || item.name || "Untitled Product"}
                  </h4>
                  <span className="text-sm font-light text-[#0A0A0A] mt-1 tracking-widest">
                    ₹{Number(item.price || item.pricing?.offerPrice || 0).toLocaleString('en-IN')}
                  </span>
                </Link>

              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}