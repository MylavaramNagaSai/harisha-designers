"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { doc, onSnapshot, getDoc, updateDoc, arrayRemove, setDoc } from "firebase/firestore";
import { Loader2, ShoppingBag, HeartOff, X } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

export default function WishlistPage() {
  const { addToCart } = useCart();
  const [wishlistItems, setWishlistItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- BULLETPROOF REAL-TIME SYNC & DYNAMIC IMPORT ---
  useEffect(() => {
    let unsubscribeAuth: () => void = () => {};
    let unsubscribeSnapshot: () => void = () => {};

    const initAuthAndFetch = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const auth = firebaseModule.auth;
        const db = firebaseModule.db;

        unsubscribeAuth = auth.onAuthStateChanged((user: any) => {
          // Clean up any existing snapshot listener if the user state changes
          if (unsubscribeSnapshot) unsubscribeSnapshot();

          if (user) {
            const userDocRef = doc(db, "users", user.uid);
            
            unsubscribeSnapshot = onSnapshot(userDocRef, async (docSnap: any) => {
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
            }, (error: any) => {
              console.error("Error syncing wishlist:", error);
              setIsLoading(false);
            });

          } else {
            setWishlistItems([]);
            setIsLoading(false);
          }
        });
      } catch (error) {
        console.error("Error initializing Firebase:", error);
        setIsLoading(false);
      }
    };

    initAuthAndFetch();

    return () => {
      if (unsubscribeAuth) unsubscribeAuth();
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, []);

  // --- REMOVE FROM WISHLIST LOGIC ---
  const removeFromWishlist = async (item: any) => {
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const auth = firebaseModule.auth;
      const db = firebaseModule.db;

      if (!auth.currentUser) return;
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

  // --- MOVE TO BAG LOGIC (Synced via CartContext -> carts/{uid}) ---
  const moveToBag = async (item: any) => {
    try {
      const productId = item.productId || item.id;
      await addToCart({
        id: `${productId}-Standard-Standard`,
        productId,
        name: item.title || item.productTitle || item.name || "Curated Piece",
        price: Number(item.price || item.pricing?.offerPrice || 0),
        image: item.image || item.productImage || (item.images && item.images[0]) || "",
        size: "Standard",
        shade: "Standard",
        quantity: 1
      });
      await removeFromWishlist(item);
    } catch (error) {
      console.error("Error moving item to bag:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="h-[50vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-[#0A0A0A]/30 w-8 h-8 md:w-10 md:h-10" />
        <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Syncing Wishlist...</span>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5 }}
      className="pb-24 lg:pb-12"
    >
      
      {/* ULTRA-CLEAN FLUID HEADER */}
      <header className="mb-6 md:mb-8 flex flex-col md:flex-row md:justify-between md:items-end border-b border-[#0A0A0A]/10 pb-4 md:pb-6 gap-2">
        <div>
          <h1 className="text-xl md:text-2xl lg:text-3xl font-light tracking-[0.15em] md:tracking-[0.2em] text-[#0A0A0A] uppercase mb-1 md:mb-1.5">
            My Wishlist
          </h1>
          <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            {wishlistItems.length} {wishlistItems.length === 1 ? 'Piece' : 'Pieces'} Saved
          </p>
        </div>
      </header>

      {/* CONTENT AREA */}
      <AnimatePresence mode="wait">
        {wishlistItems.length === 0 ? (
          // --- LUXURY EMPTY STATE (Mobile Optimized) ---
          <motion.div 
            key="empty"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-16 md:py-24 lg:py-32 text-center bg-[#FAF8F5] border border-dashed border-[#0A0A0A]/10 rounded-sm px-4"
          >
            <HeartOff size={28} className="text-[#0A0A0A]/20 mb-4 md:mb-6 md:w-8 md:h-8" strokeWidth={1.5} />
            <h3 className="text-[11px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-2 md:mb-3">
              Your wishlist is empty
            </h3>
            <p className="text-[9px] md:text-[10px] font-medium text-[#0A0A0A]/40 max-w-xs mb-6 md:mb-8 tracking-widest uppercase leading-relaxed">
              Curate your favorite pieces. Items added to your wishlist will appear here.
            </p>
            <Link href="/collections" className="w-full sm:w-auto px-8 py-3.5 md:py-4 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm shadow-md">
              Discover Collections
            </Link>
          </motion.div>
        ) : (
          // --- MODERN EDITORIAL GRID STATE ---
          <motion.div 
            key="grid"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="grid grid-cols-2 md:grid-cols-3 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:gap-x-8 lg:gap-y-12"
          >
            {wishlistItems.map((item) => (
              <div key={item.id} className="group flex flex-col relative">
                
                {/* Product Image & Hover Action Overlay */}
                <div className="relative aspect-[3/4] bg-[#FAF8F5] overflow-hidden rounded-sm mb-3 md:mb-4 border border-[#0A0A0A]/5">
                  {item.image || item.productImage || (item.images && item.images[0]) ? (
                    <img 
                      src={item.image || item.productImage || item.images[0]} 
                      alt={item.title || item.productTitle || item.name || "Product Image"} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/30">
                      Image Not Available
                    </div>
                  )}
                  
                  {/* Top-Right Remove Button (Always visible on mobile, hover on desktop) */}
                  <button 
                    onClick={(e) => { e.preventDefault(); removeFromWishlist(item); }}
                    className="absolute top-2 right-2 md:top-3 md:right-3 w-6 h-6 md:w-8 md:h-8 bg-white/90 backdrop-blur-sm flex items-center justify-center rounded-full text-[#0A0A0A] hover:bg-red-50 hover:text-red-600 transition-all opacity-100 lg:opacity-0 lg:group-hover:opacity-100 shadow-sm z-10" 
                    title="Remove from Wishlist"
                  >
                    <X size={12} strokeWidth={2} className="md:w-3.5 md:h-3.5" />
                  </button>
                  
                  {/* Bottom Slide-up Add to Bag Button (Desktop Only) */}
                  <button 
                    onClick={(e) => { e.preventDefault(); moveToBag(item); }}
                    className="hidden lg:flex absolute bottom-0 left-0 w-full bg-white/95 backdrop-blur-md text-[#0A0A0A] py-3.5 text-[9px] font-bold uppercase tracking-[0.2em] translate-y-full group-hover:translate-y-0 transition-transform duration-300 items-center justify-center gap-2 hover:bg-[#0A0A0A] hover:text-white z-10" 
                    title="Move to Bag"
                  >
                    <ShoppingBag size={12} strokeWidth={2} /> Move to Bag
                  </button>
                </div>

                {/* Minimalist Product Info (Unboxed) */}
                <Link href={`/product/${item.productId || item.id}`} className="flex flex-col gap-0.5 md:gap-1 cursor-pointer min-w-0">
                  <span className="text-[7px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 truncate">
                    {item.brandName || item.brand || "Harisha Designers"}
                  </span>
                  <h4 className="text-[10px] md:text-xs font-medium tracking-wide text-[#0A0A0A] truncate uppercase leading-snug pr-2">
                    {item.title || item.productTitle || item.name || "Untitled Product"}
                  </h4>
                  <span className="text-xs md:text-sm font-light text-[#0A0A0A] mt-0.5 md:mt-1 tracking-widest">
                    ₹{Number(item.price || item.pricing?.offerPrice || 0).toLocaleString('en-IN')}
                  </span>
                </Link>

                {/* Mobile Add to Bag Button (Visible only on mobile/tablet) */}
                <button 
                  onClick={(e) => { e.preventDefault(); moveToBag(item); }}
                  className="lg:hidden mt-3 w-full bg-[#FAF8F5] border border-[#0A0A0A]/10 text-[#0A0A0A] py-2.5 text-[8px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-1.5 rounded-sm active:bg-[#0A0A0A] active:text-white transition-colors"
                >
                  <ShoppingBag size={10} /> Move to Bag
                </button>

              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}