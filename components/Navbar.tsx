"use client";

import { useState, useEffect, useRef } from "react";
import { Search } from "lucide-react";
import { AnimatePresence } from "framer-motion";

// --- FIREBASE IMPORTS ---
import { auth, db } from "@/lib/firebase"; // <-- Added db import
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore"; // <-- Added Firestore imports

// --- MENU IMPORTS ---
import WomenMenu from "./menu-items/WomenMenu";
import MenMenu from "./menu-items/MenMenu";
import KidsMenu from "./menu-items/KidsMenu";
import DesignerMenu from "./menu-items/DesignerMenu";
import StudioMenu from "./menu-items/StudioMenu";
import AccessoriesMenu from "./menu-items/AccessoriesMenu";

// --- HELPER: GET SINGLE INITIAL ---
const getInitials = (name?: string | null, email?: string | null) => {
  if (name && name.trim().length > 0) {
    return name.trim().charAt(0).toUpperCase(); // Strictly first letter only
  }
  if (email && email.trim().length > 0) {
    return email.trim().charAt(0).toUpperCase();
  }
  return "U"; // Fallback
};

export default function Navbar() {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  
  // --- AUTHENTICATION STATES ---
  const [user, setUser] = useState<User | null>(null);
  const [clientName, setClientName] = useState<string>("Client"); // Stores DB Name
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isProfileOpen, setIsProfileOpen] = useState(false); // Controls Click Toggle
  
  const navRef = useRef<HTMLElement>(null);

  // Firebase Auth & Firestore Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        try {
          // Fetch the actual name you typed during signup from Firestore Database
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));
          if (userDoc.exists() && userDoc.data().fullName) {
            setClientName(userDoc.data().fullName);
          } else if (currentUser.displayName) {
            setClientName(currentUser.displayName);
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
        }
      } else {
        setClientName("Client");
      }
      
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Premium UX: Close dropdowns if clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
        setIsProfileOpen(false); // Close profile menu too
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleToggle = (menuName: string) => {
    setActiveMenu(activeMenu === menuName ? null : menuName);
    setIsProfileOpen(false); // Close profile menu if opening a nav link
  };

  return (
    <nav 
      ref={navRef}
      className="fixed top-0 left-0 w-full z-50 flex items-center justify-between px-12 py-6 bg-white/80 backdrop-blur-md border-b border-[#0A0A0A]/5 transition-all"
    >
      
      {/* 1. Logo & Slogan */}
      <a href="/" className="flex flex-col items-start z-10 hover:opacity-70 transition-opacity duration-300">
        <span className="text-xl font-bold tracking-widest text-[#0A0A0A] uppercase">
          Harisha Designers
        </span>
        <span className="text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/80 mt-1.5">
          We design your dreams
        </span>
      </a>

      {/* 2. Centered Navigation Links */}
      <div className="hidden lg:flex items-center gap-8 xl:gap-10 absolute left-1/2 -translate-x-1/2 w-max h-full">
        
        <div className="h-full flex items-center py-4">
          <a href="/" className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] hover:text-[#0A0A0A]/60 transition-colors">
            Home
          </a>
        </div>

        <div className="relative h-full flex items-center py-4">
          <button 
            type="button"
            onClick={() => handleToggle("Women")}
            className={`text-[11px] font-bold uppercase tracking-[0.2em] transition-colors ${activeMenu === "Women" ? "text-[#0A0A0A]" : "text-[#0A0A0A]/60 hover:text-[#0A0A0A]"}`}
          >
            Women
          </button>
          <AnimatePresence>{activeMenu === "Women" && <WomenMenu />}</AnimatePresence>
        </div>

        <div className="relative h-full flex items-center py-4">
          <button 
            type="button"
            onClick={() => handleToggle("Men")}
            className={`text-[11px] font-bold uppercase tracking-[0.2em] transition-colors ${activeMenu === "Men" ? "text-[#0A0A0A]" : "text-[#0A0A0A]/60 hover:text-[#0A0A0A]"}`}
          >
            Men
          </button>
          <AnimatePresence>{activeMenu === "Men" && <MenMenu />}</AnimatePresence>
        </div>

        <div className="relative h-full flex items-center py-4">
          <button 
            type="button"
            onClick={() => handleToggle("Kids")}
            className={`text-[11px] font-bold uppercase tracking-[0.2em] transition-colors ${activeMenu === "Kids" ? "text-[#0A0A0A]" : "text-[#0A0A0A]/60 hover:text-[#0A0A0A]"}`}
          >
            Kids
          </button>
          <AnimatePresence>{activeMenu === "Kids" && <KidsMenu />}</AnimatePresence>
        </div>

        <div className="relative h-full flex items-center py-4">
          <button 
            type="button"
            onClick={() => handleToggle("Designer")}
            className={`text-[11px] font-bold uppercase tracking-[0.2em] transition-colors ${activeMenu === "Designer" ? "text-[#0A0A0A]" : "text-[#0A0A0A]/60 hover:text-[#0A0A0A]"}`}
          >
            Designer
          </button>
          <AnimatePresence>{activeMenu === "Designer" && <DesignerMenu />}</AnimatePresence>
        </div>

        <div className="relative h-full flex items-center py-4">
          <button 
            type="button"
            onClick={() => handleToggle("Studio")}
            className={`text-[11px] font-bold uppercase tracking-[0.2em] transition-colors ${activeMenu === "Studio" ? "text-[#0A0A0A]" : "text-[#0A0A0A]/60 hover:text-[#0A0A0A]"}`}
          >
            Studio
          </button>
          <AnimatePresence>{activeMenu === "Studio" && <StudioMenu />}</AnimatePresence>
        </div>

        <div className="relative h-full flex items-center py-4">
          <button 
            type="button"
            onClick={() => handleToggle("Accessories")}
            className={`text-[11px] font-bold uppercase tracking-[0.2em] transition-colors ${activeMenu === "Accessories" ? "text-[#0A0A0A]" : "text-[#0A0A0A]/60 hover:text-[#0A0A0A]"}`}
          >
            Accessories
          </button>
          <AnimatePresence>{activeMenu === "Accessories" && <AccessoriesMenu />}</AnimatePresence>
        </div>
        
        <div className="h-full flex items-center py-4 ml-4">
          <a href="/book-consult" className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] hover:text-[#0A0A0A]/60 transition-colors flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0A0A0A] animate-pulse" />
            Book Consult
          </a>
        </div>
      </div>

      {/* 3. Right Side Utility & Auth Actions */}
      <div className="flex items-center gap-5 z-10">
        
        {/* Search Input */}
        <div className="relative flex items-center mr-2 group">
          <Search size={12} strokeWidth={2.5} className="absolute left-3 text-[#0A0A0A]/60 group-focus-within:text-[#0A0A0A] transition-colors" />
          <input 
            type="text" 
            placeholder="Search" 
            className="w-32 lg:w-44 bg-[#0A0A0A]/[0.05] hover:bg-[#0A0A0A]/[0.08] text-[10px] uppercase tracking-[0.15em] text-[#0A0A0A] placeholder-[#0A0A0A]/60 py-2.5 pl-8 pr-4 rounded-full outline-none focus:bg-[#0A0A0A]/[0.1] transition-all"
          />
        </div>

        {/* Bag */}
        <a href="/bag" className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] cursor-pointer hover:text-[#0A0A0A]/60 transition-colors">
          Bag (0)
        </a>
        
        <div className="w-[1px] h-3 bg-[#0A0A0A]/30 mx-1"></div>

        {/* Dynamic Auth Section */}
        {isAuthLoading ? (
          <div className="w-16 h-4 bg-[#0A0A0A]/5 animate-pulse rounded-sm"></div>
        ) : user ? (
          // LOGGED IN: Profile DP & Premium Larger Dropdown
          <div className="relative ml-1">
            
            {/* Clickable Profile Bubble */}
            <div 
              onClick={() => {
                setIsProfileOpen(!isProfileOpen);
                setActiveMenu(null);
              }}
              className="w-9 h-9 rounded-full bg-[#0A0A0A] flex items-center justify-center shadow-md hover:scale-105 transition-transform duration-300 cursor-pointer"
            >
              <span className="text-[#FAFAFA] text-[11px] font-bold uppercase tracking-wider">
                {getInitials(clientName, user.email)}
              </span>
            </div>

            {/* Expansive Luxury Dropdown Menu (Click to toggle) */}
            <div 
              className={`absolute right-0 top-14 w-72 bg-white border border-[#0A0A0A]/10 shadow-[0_30px_60px_rgba(0,0,0,0.08)] transition-all duration-300 ease-out z-50 ${isProfileOpen ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-2 pointer-events-none"}`}
            >
              
              {/* User Header (Shows Actual Database Name) */}
              <div className="p-6 border-b border-[#0A0A0A]/5">
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#0A0A0A] truncate">
                  {clientName}
                </p>
                <p className="text-[10px] text-[#0A0A0A]/40 truncate mt-1.5 tracking-widest lowercase">
                  {user.email}
                </p>
              </div>
              
              {/* Clean Menu Items (Spacious Padding) */}
              <div className="flex flex-col py-3">
                <a href="/account" className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 hover:text-[#0A0A0A] hover:bg-[#FAFAFA] transition-colors">
                  My Account
                </a>
                <a href="/measurements" className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 hover:text-[#0A0A0A] hover:bg-[#FAFAFA] transition-colors">
                  My Measurements
                </a>
                <a href="/wishlist" className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 hover:text-[#0A0A0A] hover:bg-[#FAFAFA] transition-colors">
                  Wishlist
                </a>
                <a href="/orders" className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 hover:text-[#0A0A0A] hover:bg-[#FAFAFA] transition-colors">
                  Order History
                </a>
                <a href="/addresses" className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 hover:text-[#0A0A0A] hover:bg-[#FAFAFA] transition-colors">
                  Address Book
                </a>
                <a href="/returns" className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 hover:text-[#0A0A0A] hover:bg-[#FAFAFA] transition-colors">
                  Returns
                </a>
                <a href="/support" className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 hover:text-[#0A0A0A] hover:bg-[#FAFAFA] transition-colors">
                  Client Care
                </a>
                
                {/* Elegant Divider before Sign Out */}
                <div className="h-[1px] bg-[#0A0A0A]/5 my-2"></div>
                
                <button 
                  onClick={() => {
                    signOut(auth);
                    setIsProfileOpen(false);
                  }}
                  className="px-6 py-3.5 text-left text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 hover:text-[#0A0A0A] hover:bg-[#FAFAFA] transition-colors"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        ) : (
          // NOT LOGGED IN: Login & Signup Buttons
          <>
            <a href="/login" className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] cursor-pointer hover:text-[#0A0A0A]/60 transition-colors">
              Login
            </a>
            <a href="/signup" className="text-[10px] font-bold uppercase tracking-[0.2em] px-5 py-2.5 border-2 border-[#0A0A0A] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FAFAFA] transition-colors duration-300 rounded-sm cursor-pointer inline-block">
              Sign Up
            </a>
          </>
        )}

      </div>
    </nav>
  );
}