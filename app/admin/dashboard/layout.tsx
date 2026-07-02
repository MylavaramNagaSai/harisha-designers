"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Loader2, ShoppingBag, Users, Package, Scissors, Archive } from "lucide-react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import Link from "next/link";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) setIsLoading(false);
      else router.push("/admin/login");
    });
    return () => unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/admin/login");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
        <Loader2 className="animate-spin text-[#0A0A0A]/40" size={32} />
      </div>
    );
  }

  // THE CONSOLIDATED MENU LIST
  // Make sure to add 'Package' to your lucide-react imports at the top!
// import { LayoutDashboard, LogOut, Loader2, ShoppingBag, Users, Package } from "lucide-react";

  // 1. Add Scissors to your lucide-react imports at the top:
// import { LayoutDashboard, LogOut, Loader2, ShoppingBag, Users, Package, Scissors } from "lucide-react";

// 2. Update your menuItems array:
  const menuItems = [
    { name: "Overview", path: "/admin/dashboard", icon: <LayoutDashboard size={16} strokeWidth={1.5} /> },
    { name: "Orders", path: "/admin/dashboard/orders", icon: <Package size={16} strokeWidth={1.5} /> },
    { name: "Products", path: "/admin/dashboard/products", icon: <ShoppingBag size={16} strokeWidth={1.5} /> },
    { name: "Warehouse", path: "/admin/dashboard/warehouse", icon: <Archive size={16} strokeWidth={1.5} /> },
    // NEW CUSTOM DESIGN TAB
    { name: "Custom Design", path: "/admin/dashboard/custom", icon: <Scissors size={16} strokeWidth={1.5} /> },
    { name: "Collabs", path: "/admin/dashboard/collabs", icon: <Users size={16} strokeWidth={1.5} /> },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#0A0A0A] flex selection:bg-[#0A0A0A] selection:text-[#FAFAFA]">
      
      {/* Persistent Sidebar */}
      <aside className="w-64 border-r border-[#0A0A0A]/10 hidden lg:flex flex-col justify-between py-12 px-10 sticky top-0 h-screen bg-[#FAFAFA] z-20">
        <div>
          <div className="mb-16">
            <h1 className="text-xs font-light tracking-[0.3em] text-[#0A0A0A] uppercase whitespace-nowrap">Harisha</h1>
            <h1 className="text-xs font-light tracking-[0.3em] text-[#0A0A0A] uppercase whitespace-nowrap mb-6">Designers</h1>
            <div className="w-8 h-[1px] bg-[#0A0A0A]/20"></div>
          </div>
          
          <nav className="flex flex-col gap-8">
            {menuItems.map((item) => {
              // Exact match for overview, prefix match for others to keep them highlighted inside sub-folders
              const isActive = item.path === "/admin/dashboard" 
                ? pathname === item.path 
                : pathname?.startsWith(item.path);
                
              return (
                <Link 
                  key={item.name} 
                  href={item.path} 
                  className={`flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-all duration-500 w-full ${isActive ? 'text-[#0A0A0A] translate-x-2' : 'text-[#0A0A0A]/40 hover:text-[#0A0A0A] hover:translate-x-1'}`}
                >
                  <span className={`transition-transform duration-500 ${isActive ? 'scale-110' : 'scale-100'}`}>
                    {item.icon}
                  </span>
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
        
        <button onClick={handleLogout} className="group flex items-center gap-4 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-all duration-300 w-fit">
          <LogOut size={14} strokeWidth={1.5} className="group-hover:-translate-x-1 transition-transform duration-300" />
          Terminate Session
        </button>
      </aside>
      
      {/* Dynamic Content Area */}
      <main className="flex-1 p-6 sm:p-12 lg:p-20 relative h-screen overflow-y-auto">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gray-200/20 blur-[120px] rounded-full pointer-events-none -z-10 -translate-y-1/2 translate-x-1/3" />
        {children}
      </main>
      
    </div>
  );
}