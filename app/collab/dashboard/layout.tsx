"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Loader2, Box, LayoutDashboard, Package, PackagePlus, Scissors, Truck, Menu, X } from "lucide-react";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";

export default function CollabDashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  
  const [isLoading, setIsLoading] = useState(true);
  const [brandName, setBrandName] = useState("");
  const [permissions, setPermissions] = useState<string[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Auto-close mobile menu when navigating
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const collabId = localStorage.getItem("collab_session");
    const storedBrand = localStorage.getItem("collab_name");
    
    if (!collabId) {
      router.push("/collab/login");
      return;
    }

    setBrandName(storedBrand || "Atelier Partner");

    const fetchLivePermissions = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        const docRef = doc(db, "collab_applications", collabId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          const activePermissions = data.permissions || [];
          setPermissions(activePermissions);
          localStorage.setItem("collab_permissions", JSON.stringify(activePermissions));
        } else {
          handleLogout();
        }
      } catch (error) {
        console.error("Error fetching live permissions:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLivePermissions();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const handleLogout = () => {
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

  const menuItems = [
    { name: "Overview", path: "/collab/dashboard", icon: <LayoutDashboard size={16} strokeWidth={1.5} /> },
    { name: "Orders", path: "/collab/dashboard/orders", icon: <Package size={16} strokeWidth={1.5} /> },
    { 
      name: "Order Fulfillment", 
      path: "/collab/dashboard/fulfillment", 
      icon: <Truck size={16} strokeWidth={1.5} />,
      requiredModule: "module_orders" 
    },
    { name: "Inventory", path: "/collab/dashboard/inventory", icon: <Box size={16} strokeWidth={1.5} /> },
    { name: "Warehouse", path: "/collab/dashboard/products", icon: <PackagePlus size={16} strokeWidth={1.5} /> },
    { 
      name: "Custom Design", 
      path: "/collab/dashboard/custom", 
      icon: <Scissors size={16} strokeWidth={1.5} />,
      requiredModule: "module_custom"
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#0A0A0A] flex selection:bg-[#0A0A0A] selection:text-[#FAFAFA] w-full">
      
      {/* --- MOBILE TOP NAVIGATION BAR --- */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#FAFAFA]/95 backdrop-blur-md border-b border-[#0A0A0A]/10 z-30 flex items-center justify-between px-6">
        <div className="flex flex-col">
          <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 block mb-0.5">Collab Portal</span>
          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A] truncate">{brandName}</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 -mr-2 text-[#0A0A0A] hover:bg-[#0A0A0A]/5 rounded-sm transition-colors">
          <Menu size={20} strokeWidth={1.5} />
        </button>
      </div>

      {/* --- MOBILE OVERLAY DIMMER --- */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-[#0A0A0A]/20 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* --- PERFECTED RESPONSIVE SIDEBAR --- */}
      <aside className={`fixed top-0 left-0 w-64 h-screen border-r border-[#0A0A0A]/10 bg-[#FAFAFA] z-50 flex flex-col pt-12 pb-8 px-6 lg:px-10 transition-transform duration-300 ease-out ${isMobileMenuOpen ? "translate-x-0 shadow-[20px_0_40px_rgba(0,0,0,0.1)]" : "-translate-x-full lg:translate-x-0"}`}>
        
        {/* Mobile Close Button */}
        <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden absolute top-5 right-5 p-2 text-[#0A0A0A]/40 hover:text-[#0A0A0A] hover:bg-[#0A0A0A]/5 rounded-full transition-colors">
          <X size={18} strokeWidth={1.5} />
        </button>

        {/* Brand Header */}
        <div className="mb-12 flex-shrink-0 mt-2 lg:mt-0">
          <h1 className="text-xs font-light tracking-[0.3em] text-[#0A0A0A] uppercase whitespace-nowrap">Harisha</h1>
          <h1 className="text-xs font-light tracking-[0.3em] text-[#0A0A0A] uppercase whitespace-nowrap mb-6">Designers</h1>
          <div className="w-8 h-[1px] bg-[#0A0A0A]/20 mb-6"></div>
          <span className="text-[8px] lg:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 block mb-1">Collab Portal</span>
          <span className="text-[10px] lg:text-[11px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A] truncate block">{brandName}</span>
        </div>
        
        {/* Uniform Navigation Links */}
        <div className="flex-1 overflow-y-auto hide-scrollbar flex flex-col">
          <nav className="flex flex-col gap-6 lg:gap-8">
            {menuItems.map((item) => {
              if (item.requiredModule && !permissions.includes(item.requiredModule)) {
                return null;
              }
              const isActive = item.path === "/collab/dashboard" 
                ? pathname === item.path 
                : pathname.includes(item.path);
                
              return (
                <Link 
                  key={item.name} 
                  href={item.path} 
                  className={`group flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-all duration-300 w-full outline-none ${isActive ? 'text-[#0A0A0A] translate-x-2' : 'text-[#0A0A0A]/40 hover:text-[#0A0A0A] hover:translate-x-1'}`}
                >
                  <span className={`flex-shrink-0 transition-transform duration-300 ${isActive ? 'scale-110' : 'scale-100'}`}>
                    {item.icon}
                  </span>
                  <span className="whitespace-nowrap mt-[2px]">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
        
        {/* Aligned Logout Button */}
        <div className="pt-8 mt-4 border-t border-[#0A0A0A]/10 flex-shrink-0">
          <button onClick={handleLogout} className="group flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-all duration-300 w-full outline-none">
            <span className="flex-shrink-0 group-hover:-translate-x-1 transition-transform duration-300">
              <LogOut size={16} strokeWidth={1.5} />
            </span>
            <span className="whitespace-nowrap mt-[2px]">Secure Logout</span>
          </button>
        </div>
      </aside>
      
      {/* --- MAIN CONTENT AREA --- */}
      <main className="flex-1 w-full lg:ml-64 lg:w-[calc(100%-256px)] min-h-screen p-6 pt-24 lg:pt-20 sm:p-12 lg:p-20 relative overflow-x-hidden">
        <div className="fixed top-0 right-0 w-[800px] h-[800px] bg-[#0A3622]/5 blur-[120px] rounded-full pointer-events-none -z-10 -translate-y-1/2 translate-x-1/3" />
        {children}
      </main>
      
    </div>
  );
}