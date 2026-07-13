"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Loader2, Box, LayoutDashboard, Package, PackagePlus } from "lucide-react";
import Link from "next/link";

export default function CollabDashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  
  const [isLoading, setIsLoading] = useState(true);
  const [brandName, setBrandName] = useState("");

  // Authentication Check for Collaborators
  useEffect(() => {
    const session = localStorage.getItem("collab_session");
    const storedBrand = localStorage.getItem("collab_name");
    
    if (!session) {
      router.push("/collab/login");
    } else {
      setBrandName(storedBrand || "Atelier Partner");
      setIsLoading(false);
    }
  }, [router]);

  const handleLogout = () => {
    // CRITICAL: Clear ALL session data, including access permissions!
    localStorage.removeItem("collab_session");
    localStorage.removeItem("collab_name");
    localStorage.removeItem("collab_permissions"); 
    router.push("/collab/login");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
        <div className="flex flex-col items-center gap-4 text-[#0A0A0A]/40">
          <Loader2 className="animate-spin" size={32} strokeWidth={1.5} />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Verifying Access...</span>
        </div>
      </div>
    );
  }

  // Navigation Links - Now including the Upload Hub!
  const menuItems = [
    { name: "Overview", path: "/collab/dashboard", icon: <LayoutDashboard size={16} strokeWidth={1.5} /> },
    { name: "Orders", path: "/collab/dashboard/orders", icon: <Package size={16} strokeWidth={1.5} /> },
    { name: "Inventory", path: "/collab/dashboard/inventory", icon: <Box size={16} strokeWidth={1.5} /> },
    { name: "Warehouse", path: "/collab/dashboard/products", icon: <PackagePlus size={16} strokeWidth={1.5} /> },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#0A0A0A] flex selection:bg-[#0A0A0A] selection:text-[#FAFAFA]">
      
      {/* Persistent Sidebar - Matching Admin Layout */}
      <aside className="w-64 border-r border-[#0A0A0A]/10 hidden lg:flex flex-col py-12 px-10 sticky top-0 h-screen bg-[#FAFAFA] z-20 flex-shrink-0">
        
        {/* Logo Section */}
        <div className="mb-12 flex-shrink-0">
          <h1 className="text-xs font-light tracking-[0.3em] text-[#0A0A0A] uppercase whitespace-nowrap">Harisha</h1>
          <h1 className="text-xs font-light tracking-[0.3em] text-[#0A0A0A] uppercase whitespace-nowrap mb-6">Designers</h1>
          <div className="w-8 h-[1px] bg-[#0A0A0A]/20 mb-6"></div>
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 block mb-1">Collab Portal</span>
          <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A] truncate">{brandName}</span>
        </div>
        
        {/* Navigation Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 flex flex-col">
          <nav className="flex flex-col gap-8">
            {menuItems.map((item) => {
              // Exact match for the dashboard home, inclusive match for sub-routes
              const isActive = item.path === "/collab/dashboard" 
                ? pathname === item.path 
                : pathname.includes(item.path);
                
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
        
        {/* Logout Section */}
        <div className="pt-8 mt-4 border-t border-[#0A0A0A]/10 flex-shrink-0">
          <button onClick={handleLogout} className="group flex items-center gap-4 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-all duration-300 w-fit">
            <LogOut size={14} strokeWidth={1.5} className="group-hover:-translate-x-1 transition-transform duration-300" />
            Secure Logout
          </button>
        </div>
      </aside>
      
      {/* Dynamic Content Area */}
      <main className="flex-1 p-6 sm:p-12 lg:p-20 relative h-screen overflow-y-auto custom-scrollbar">
        {/* Subtle Background Glow */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-[#0A3622]/5 blur-[120px] rounded-full pointer-events-none -z-10 -translate-y-1/2 translate-x-1/3" />
        {children}
      </main>
      
    </div>
  );
}