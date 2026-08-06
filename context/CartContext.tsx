"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, onSnapshot, setDoc } from "firebase/firestore";

// --- TYPES & INTERFACES ---
export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  size?: string;
  shade?: string;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, newQuantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  cartTotal: number;
  cartCount: number;
  isLoading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 1. LISTEN TO AUTH & FIRESTORE SYNC
  useEffect(() => {
    let unsubscribeAuth: () => void = () => {};

    const setupAuth = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const auth = firebaseModule.auth;
        const db = firebaseModule.db;

        unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
          setUser(currentUser);
          
          if (currentUser) {
            const cartRef = doc(db, "carts", currentUser.uid);
            
            onSnapshot(cartRef, (docSnap) => {
              if (docSnap.exists()) {
                setCartItems(docSnap.data().items || []);
              } else {
                setCartItems([]);
              }
              setIsLoading(false);
            });
          } else {
            setCartItems([]);
            setIsLoading(false);
          }
        });
      } catch (error) {
        console.error("Auth sync error:", error);
        setIsLoading(false);
      }
    };

    setupAuth();

    return () => {
      if (unsubscribeAuth) unsubscribeAuth();
    };
  }, []);

  // 2. HELPER: SAVE TO CLOUD (WITH UNDEFINED SCRUBBER)
  const syncToCloud = async (newItems: CartItem[]) => {
    setCartItems(newItems); // Optimistic UI update for instant feedback
    
    if (user) {
      const sanitizedItems = newItems.map(item => ({
        id: item.id || "unknown",
        productId: item.productId || "unknown",
        name: item.name || "Unknown Item",
        price: item.price || 0,
        image: item.image || "",
        size: item.size || "Standard",
        shade: item.shade || "Standard",
        quantity: item.quantity || 1
      }));

      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        const cartRef = doc(db, "carts", user.uid);
        await setDoc(cartRef, { items: sanitizedItems }, { merge: true });
      } catch (error) {
        console.error("Sync to cloud error:", error);
      }
    } else {
      localStorage.setItem("guest_cart", JSON.stringify(newItems));
    }
  };

  // 3. ADD TO CART
  const addToCart = async (newItem: CartItem) => {
    const existingItemIndex = cartItems.findIndex(
      (item) => item.productId === newItem.productId && item.size === newItem.size && item.shade === newItem.shade
    );

    let updatedCart = [...cartItems];

    if (existingItemIndex >= 0) {
      updatedCart[existingItemIndex].quantity += newItem.quantity;
    } else {
      updatedCart.push(newItem);
    }

    await syncToCloud(updatedCart);
  };

  // 4. REMOVE FROM CART
  const removeFromCart = async (itemId: string) => {
    const updatedCart = cartItems.filter((item) => item.id !== itemId);
    await syncToCloud(updatedCart);
  };

  // 5. UPDATE QUANTITY
  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    const updatedCart = cartItems.map((item) => 
      item.id === itemId ? { ...item, quantity: newQuantity } : item
    );
    await syncToCloud(updatedCart);
  };

  // 6. CLEAR ENTIRE CART
  const clearCart = async () => {
    await syncToCloud([]);
  };

  // CALCULATIONS
  const cartTotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider 
      value={{ 
        cartItems, 
        addToCart, 
        removeFromCart, 
        updateQuantity, 
        clearCart,
        cartTotal,
        cartCount,
        isLoading
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Custom hook to use the cart easily in any component
export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}