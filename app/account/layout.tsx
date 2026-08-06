export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';


"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { Loader2, Menu, ChevronDown, LogOut } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Route Protection: Kick out unauthenticated users
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.push("/login");
      } else {
        setIsLoading(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  // Auto-close mobile menu when navigating
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // --- BANK-LEVEL SECURE LOGOUT ---
  const handleSecureLogout = async () => {
    try {
      // 1. Terminate Firebase Authentication Session
      await signOut(auth);

      // 2. Annihilate all browser-side saved data
      localStorage.clear();
      sessionStorage.clear();
      
      // 3. Clear all accessible cookies
      document.cookie.split(";").forEach((c) => {
        document.cookie = c
          .replace(/^ +/, "")
          .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });

      // 4. Force a hard navigation to wipe React memory and destroy the back-button state
      window.location.replace("/login");
      
    } catch (error) {
      console.error("Secure logout failed:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <Loader2 size={24} className="animate-spin text-[#0A0A0A]" />
      </div>
    );
  }

  const menuItems = [
    { name: "My Account", path: "/account" },  
    { name: "Returns", path: "/account/returns" },
    { name: "Wishlist", path: "/account/wishlist" },
    { name: "My Coupons", path: "/account/coupons" },
    { name: "My Reviews", path: "/account/reviews" },
    { name: "Client Care", path: "/account/support" },
    { name: "Address Book", path: "/account/addresses" },
    { name: "Order History", path: "/account/orders" },
    { name: "Custom Designs", path: "/account/custom-designs" },
  ];

  // Dynamically find the name of the active page for the mobile dropdown header
  const activeMenuName = menuItems.find(item => item.path === pathname)?.name || "Client Portal";

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />
      
      {/* 
        FIXED SPACING: 
        Removed the excessive pt-28/pt-32 padding. 
        Using pt-6 md:pt-10 because the Navbar component already has a built-in height spacer!
      */}
      <div className="pt-6 md:pt-10 pb-28 px-4 sm:px-6 lg:px-12 max-w-[1400px] mx-auto flex flex-col lg:flex-row gap-6 lg:gap-12 xl:gap-16">
        
        {/* Left Sidebar Menu */}
        <aside className="w-full lg:w-64 flex-shrink-0 flex flex-col gap-2 md:gap-4">
          
          {/* Desktop Title */}
          <h2 className="hidden lg:block text-sm font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-6 mb-2">
            Client Portal
          </h2>

          {/* Mobile Dropdown Trigger */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden flex items-center justify-between w-full bg-white border border-[#0A0A0A]/10 px-5 py-4 shadow-sm rounded-sm z-20 relative"
          >
            <div className="flex items-center gap-3">
              <Menu size={16} className="text-[#0A0A0A]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
                {activeMenuName}
              </span>
            </div>
            <ChevronDown size={16} className={`text-[#0A0A0A]/40 transition-transform duration-300 ${isMobileMenuOpen ? "rotate-180" : ""}`} />
          </button>

          {/* Mobile Dropdown Content */}
          <AnimatePresence>
            {isMobileMenuOpen && (
              <motion.nav
                initial={{ height: 0, opacity: 0, y: -10 }}
                animate={{ height: "auto", opacity: 1, y: 0 }}
                exit={{ height: 0, opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="lg:hidden flex flex-col bg-white border border-[#0A0A0A]/10 shadow-lg rounded-sm overflow-hidden z-10 relative -mt-2"
              >
                <div className="flex flex-col py-2 divide-y divide-[#0A0A0A]/5">
                  {menuItems.map((item) => {
                    const isActive = pathname === item.path;
                    return (
                      <Link 
                        key={item.name} 
                        href={item.path}
                        className={`px-5 py-3.5 text-[9px] font-bold uppercase tracking-[0.2em] transition-colors duration-300 ${isActive ? "bg-[#0A0A0A]/5 text-[#0A0A0A]" : "text-[#0A0A0A]/50 hover:text-[#0A0A0A] hover:bg-[#FAFAFA]"}`}
                      >
                        {item.name}
                      </Link>
                    );
                  })}
                  <button 
                    onClick={handleSecureLogout}
                    className="px-5 py-3.5 text-left text-[9px] font-bold uppercase tracking-[0.2em] text-red-600/80 hover:text-red-600 hover:bg-red-50 transition-colors duration-300 flex items-center gap-2"
                  >
                    <LogOut size={12} /> Sign Out
                  </button>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>

          {/* Desktop Nav (Hidden on Mobile) */}
          <nav className="hidden lg:flex flex-col gap-1.5">
            {menuItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link 
                  key={item.name} 
                  href={item.path}
                  className={`px-4 py-3 text-[10px] font-bold uppercase tracking-[0.2em] transition-colors duration-300 rounded-sm ${isActive ? "bg-[#0A0A0A] text-[#FAFAFA]" : "text-[#0A0A0A]/50 hover:text-[#0A0A0A] hover:bg-black/5"}`}
                >
                  {item.name}
                </Link>
              );
            })}
            <button 
              onClick={handleSecureLogout}
              className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-[0.2em] text-red-600/60 hover:text-red-600 hover:bg-red-50 transition-colors duration-300 mt-6 rounded-sm flex items-center gap-2"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </nav>
        </aside>

        {/* Right Content Area (Dynamically changes based on the page) */}
        <section className="flex-1 min-h-[60vh] bg-white border border-[#0A0A0A]/5 shadow-sm p-5 sm:p-8 md:p-10 relative overflow-hidden rounded-sm">
          {children}
        </section>
        
      </div>
    </main>
  );
}