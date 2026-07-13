"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

export interface CartItem {
  id: string;
  title: string;
  price: number;
  image: string;
  size: string;
  shade: string;
  quantity: number;
  brandName?: string;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string, size: string, shade: string) => void;
  updateQuantity: (id: string, size: string, shade: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  // 1. ENGINE START: Check Auth State & Fetch Corresponding Cart
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      const localCartString = localStorage.getItem("harisha_cart");
      const localCart: CartItem[] = localCartString ? JSON.parse(localCartString) : [];

      if (currentUser) {
        // --- LOGGED IN: Fetch from Cloud ---
        try {
          const userRef = doc(db, "users", currentUser.uid);
          const docSnap = await getDoc(userRef);

          if (docSnap.exists() && docSnap.data().cart) {
            const cloudCart: CartItem[] = docSnap.data().cart;
            
            // Merge Local Guest Cart with Cloud Cart
            const mergedCart = [...cloudCart];
            localCart.forEach(localItem => {
              const existingItem = mergedCart.find(
                c => c.id === localItem.id && c.size === localItem.size && c.shade === localItem.shade
              );
              if (existingItem) {
                existingItem.quantity += localItem.quantity;
              } else {
                mergedCart.push(localItem);
              }
            });

            setCart(mergedCart);
            // Clear local storage so we don't merge it twice
            localStorage.removeItem("harisha_cart"); 
          } else {
            // User has no cloud cart yet, push their local cart up to the cloud
            setCart(localCart);
          }
        } catch (error) {
          console.error("Error fetching cloud cart:", error);
          setCart(localCart); // Fallback to local if cloud fails
        }
      } else {
        // --- GUEST: Fetch from Local Storage ---
        setCart(localCart);
      }
      
      setIsLoaded(true);
    });

    return () => unsubscribe();
  }, []);

  // 2. AUTO-SAVE: Push to Cloud (if logged in) or Local Storage (if guest)
  useEffect(() => {
    if (!isLoaded) return;

    const saveCart = async () => {
      if (user) {
        // Save to Firebase Cloud
        try {
          const userRef = doc(db, "users", user.uid);
          await setDoc(userRef, { cart: cart }, { merge: true });
        } catch (error) {
          console.error("Error saving cart to cloud:", error);
        }
      } else {
        // Save to Browser Local Storage
        localStorage.setItem("harisha_cart", JSON.stringify(cart));
      }
    };

    saveCart();
  }, [cart, isLoaded, user]);

  // --- CART MUTATION FUNCTIONS ---
  
  const addToCart = (newItem: CartItem) => {
    setCart((prev) => {
      const existingItemIndex = prev.findIndex(
        (item) => item.id === newItem.id && item.size === newItem.size && item.shade === newItem.shade
      );

      if (existingItemIndex >= 0) {
        const updatedCart = [...prev];
        updatedCart[existingItemIndex].quantity += newItem.quantity;
        return updatedCart;
      }
      return [...prev, newItem];
    });
  };

  const removeFromCart = (id: string, size: string, shade: string) => {
    setCart((prev) => prev.filter(
      (item) => !(item.id === id && item.size === size && item.shade === shade)
    ));
  };

  const updateQuantity = (id: string, size: string, shade: string, quantity: number) => {
    if (quantity < 1) return;
    setCart((prev) => prev.map((item) => 
      (item.id === id && item.size === size && item.shade === shade)
        ? { ...item, quantity }
        : item
    ));
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}