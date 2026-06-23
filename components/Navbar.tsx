"use client";

import { useState, useEffect, useRef } from "react";
import { Search } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import WomenMenu from "./menu-items/WomenMenu";
import MenMenu from "./menu-items/MenMenu";
import KidsMenu from "./menu-items/KidsMenu";
import DesignerMenu from "./menu-items/DesignerMenu";
import StudioMenu from "./menu-items/StudioMenu";

export default function Navbar() {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  
  // Ref to detect clicks outside the navbar
  const navRef = useRef<HTMLElement>(null);

  // Premium UX: Close the dropdown if the user clicks anywhere outside of it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setActiveMenu(null); // Close the menu
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Helper function to handle the click toggle logic
  const handleToggle = (menuName: string) => {
    // If clicking the currently open menu, close it. Otherwise, open the new one.
    setActiveMenu(activeMenu === menuName ? null : menuName);
  };

  return (
    <nav 
      ref={navRef}
      className="fixed top-0 left-0 w-full z-50 flex items-center justify-between px-12 py-6 bg-white/80 backdrop-blur-md border-b border-[#0A0A0A]/5 transition-all"
    >
      
      {/* 1. Logo & Slogan (Clickable to Home) */}
      <a href="/" className="flex flex-col items-start z-10 hover:opacity-70 transition-opacity duration-300">
        <span className="text-xl font-bold tracking-widest text-[#0A0A0A] uppercase">
          Harisha Designers
        </span>
        <span className="text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/80 mt-1.5">
          We design your dreams
        </span>
      </a>

      {/* 2. Centered Navigation Links (Now Click-to-Toggle) */}
      <div className="hidden lg:flex items-center gap-8 xl:gap-10 absolute left-1/2 -translate-x-1/2 w-max h-full">
        
        {/* Home Link (Standard Link) */}
        <div className="h-full flex items-center py-4">
          <a href="/" className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] hover:text-[#0A0A0A]/60 transition-colors">
            Home
          </a>
        </div>

        {/* Women Dropdown Toggle */}
        <div className="relative h-full flex items-center py-4">
          <button 
            onClick={() => handleToggle("Women")}
            className={`text-[11px] font-bold uppercase tracking-[0.2em] transition-colors ${activeMenu === "Women" ? "text-[#0A0A0A]" : "text-[#0A0A0A]/60 hover:text-[#0A0A0A]"}`}
          >
            Women
          </button>
          <AnimatePresence>
            {activeMenu === "Women" && <WomenMenu />}
          </AnimatePresence>
        </div>

        {/* Men Dropdown Toggle */}
        <div className="relative h-full flex items-center py-4">
          <button 
            onClick={() => handleToggle("Men")}
            className={`text-[11px] font-bold uppercase tracking-[0.2em] transition-colors ${activeMenu === "Men" ? "text-[#0A0A0A]" : "text-[#0A0A0A]/60 hover:text-[#0A0A0A]"}`}
          >
            Men
          </button>
          <AnimatePresence>
            {activeMenu === "Men" && <MenMenu />}
          </AnimatePresence>
        </div>

        {/* Kids Dropdown Toggle */}
        <div className="relative h-full flex items-center py-4">
          <button 
            onClick={() => handleToggle("Kids")}
            className={`text-[11px] font-bold uppercase tracking-[0.2em] transition-colors ${activeMenu === "Kids" ? "text-[#0A0A0A]" : "text-[#0A0A0A]/60 hover:text-[#0A0A0A]"}`}
          >
            Kids
          </button>
          <AnimatePresence>
            {activeMenu === "Kids" && <KidsMenu />}
          </AnimatePresence>
        </div>

        {/* Designer Dropdown Toggle */}
        <div className="relative h-full flex items-center py-4">
          <button 
            onClick={() => handleToggle("Designer")}
            className={`text-[11px] font-bold uppercase tracking-[0.2em] transition-colors ${activeMenu === "Designer" ? "text-[#0A0A0A]" : "text-[#0A0A0A]/60 hover:text-[#0A0A0A]"}`}
          >
            Designer
          </button>
          <AnimatePresence>
            {activeMenu === "Designer" && <DesignerMenu />}
          </AnimatePresence>
        </div>

        {/* Studio Dropdown Toggle */}
        <div className="relative h-full flex items-center py-4">
          <button 
            onClick={() => handleToggle("Studio")}
            className={`text-[11px] font-bold uppercase tracking-[0.2em] transition-colors ${activeMenu === "Studio" ? "text-[#0A0A0A]" : "text-[#0A0A0A]/60 hover:text-[#0A0A0A]"}`}
          >
            Studio
          </button>
          <AnimatePresence>
            {activeMenu === "Studio" && <StudioMenu />}
          </AnimatePresence>
        </div>
        
        {/* Special Highlighted Consultation Link (Standard Link) */}
        <div className="h-full flex items-center py-4 ml-4">
          <a href="/book-consult" className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] hover:text-[#0A0A0A]/60 transition-colors flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0A0A0A] animate-pulse" />
            Book Consult
          </a>
        </div>
      </div>

      {/* 3. Right Side Utility Actions */}
      <div className="flex items-center gap-6 z-10">
        <div className="relative flex items-center mr-2 group">
          <Search size={12} strokeWidth={2.5} className="absolute left-3 text-[#0A0A0A]/60 group-focus-within:text-[#0A0A0A] transition-colors" />
          <input 
            type="text" 
            placeholder="Search" 
            className="w-32 lg:w-44 bg-[#0A0A0A]/[0.05] hover:bg-[#0A0A0A]/[0.08] text-[10px] uppercase tracking-[0.15em] text-[#0A0A0A] placeholder-[#0A0A0A]/60 py-2.5 pl-8 pr-4 rounded-full outline-none focus:bg-[#0A0A0A]/[0.1] transition-all"
          />
        </div>

        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] cursor-pointer hover:text-[#0A0A0A]/60 transition-colors">Bag (0)</span>
        <div className="w-[1px] h-3 bg-[#0A0A0A]/30 mx-1"></div>
        <a href="/login" className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] cursor-pointer hover:text-[#0A0A0A]/60 transition-colors">Login</a>
        <a href="/signup" className="text-[10px] font-bold uppercase tracking-[0.2em] px-5 py-2.5 border-2 border-[#0A0A0A] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FAFAFA] transition-colors duration-300 rounded-sm cursor-pointer inline-block">
          Sign Up
        </a>
      </div>

    </nav>
  );
}