"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

export interface WishlistItem {
  id: string;
  title: string;
  price: number;
  image: string;
  brandName?: string;
}

interface WishlistContextType {
  wishlist: WishlistItem[];
  addToWishlist: (item: WishlistItem) => void;
  removeFromWishlist: (id: string) => void;
  isInWishlist: (id: string) => boolean;
  wishlistCount: number;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  // 1. Fetch Wishlist on Load
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      const localWishlistString = localStorage.getItem("harisha_wishlist");
      const localWishlist: WishlistItem[] = localWishlistString ? JSON.parse(localWishlistString) : [];

      if (currentUser) {
        try {
          const firebaseModule = await import("@/lib/firebase") as any;
          const db = firebaseModule.db;

          const userRef = doc(db, "users", currentUser.uid);
          const docSnap = await getDoc(userRef);

          if (docSnap.exists() && docSnap.data().wishlist) {
            const cloudWishlist: WishlistItem[] = docSnap.data().wishlist;
            
            // Merge local and cloud wishlists
            const mergedWishlist = [...cloudWishlist];
            localWishlist.forEach(localItem => {
              if (!mergedWishlist.find(w => w.id === localItem.id)) {
                mergedWishlist.push(localItem);
              }
            });

            setWishlist(mergedWishlist);
            localStorage.removeItem("harisha_wishlist");
          } else {
            setWishlist(localWishlist);
          }
        } catch (error) {
          console.error("Error fetching wishlist:", error);
          setWishlist(localWishlist);
        }
      } else {
        setWishlist(localWishlist);
      }
      setIsLoaded(true);
    });

    return () => unsubscribe();
  }, []);

  // 2. Auto-save Wishlist changes
  useEffect(() => {
    if (!isLoaded) return;
    const saveWishlist = async () => {
      if (user) {
        try {
          const firebaseModule = await import("@/lib/firebase") as any;
          const db = firebaseModule.db;

          const userRef = doc(db, "users", user.uid);
          await setDoc(userRef, { wishlist: wishlist }, { merge: true });
        } catch (error) {
          console.error("Error saving wishlist:", error);
        }
      } else {
        localStorage.setItem("harisha_wishlist", JSON.stringify(wishlist));
      }
    };
    saveWishlist();
  }, [wishlist, isLoaded, user]);

  const addToWishlist = (newItem: WishlistItem) => {
    setWishlist((prev) => {
      if (prev.find(item => item.id === newItem.id)) return prev;
      return [...prev, newItem];
    });
  };

  const removeFromWishlist = (id: string) => {
    setWishlist((prev) => prev.filter((item) => item.id !== id));
  };

  const isInWishlist = (id: string) => {
    return wishlist.some(item => item.id === id);
  };

  const wishlistCount = wishlist.length;

  return (
    <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, isInWishlist, wishlistCount }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}