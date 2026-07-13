"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { Loader2 } from "lucide-react";
import Link from "next/link";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);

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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <Loader2 size={24} className="animate-spin text-[#0A0A0A]" />
      </div>
    );
  }

  // ADDED: "Custom Designs" to the menu array!
  const menuItems = [
    { name: "My Account", path: "/account" },
    { name: "Wishlist", path: "/account/wishlist" },
    { name: "My Coupons", path: "/account/coupons" },
    { name: "Order History", path: "/account/orders" },
    { name: "Custom Designs", path: "/account/custom-designs" },
    { name: "Address Book", path: "/account/addresses" },
    { name: "Returns", path: "/account/returns" },
    { name: "Client Care", path: "/account/support" },
  ];

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />
      
      <div className="pt-32 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto flex flex-col lg:flex-row gap-12 xl:gap-24">
        
        {/* Left Sidebar Menu */}
        <aside className="w-full lg:w-64 flex-shrink-0">
          <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-6 mb-6">
            Client Portal
          </h2>
          <nav className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-4 lg:pb-0 hide-scrollbar">
            {menuItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link 
                  key={item.name} 
                  href={item.path}
                  className={`px-4 py-3 text-[10px] font-bold uppercase tracking-[0.2em] whitespace-nowrap transition-colors duration-300 ${isActive ? "bg-[#0A0A0A] text-[#FAFAFA]" : "text-[#0A0A0A]/50 hover:text-[#0A0A0A] hover:bg-black/5"}`}
                >
                  {item.name}
                </Link>
              );
            })}
            <button 
              onClick={() => signOut(auth)}
              className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-[0.2em] text-red-600/60 hover:text-red-600 hover:bg-red-50 transition-colors duration-300 mt-auto lg:mt-8"
            >
              Sign Out
            </button>
          </nav>
        </aside>

        {/* Right Content Area (Dynamically changes based on the page) */}
        <section className="flex-1 min-h-[60vh] bg-white border border-[#0A0A0A]/5 shadow-[0_20px_40px_rgba(0,0,0,0.02)] p-8 md:p-12 relative overflow-hidden">
          {children}
        </section>
        
      </div>
    </main>
  );
}