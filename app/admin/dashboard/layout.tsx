"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, LogOut, Loader2, ShoppingBag, 
  Users, Package, Scissors, Archive, Store, PenTool, User, Megaphone, Calendar, Activity, Send, Ticket 
} from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import Link from "next/link";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  
  // Auth & Data States
  const [isLoading, setIsLoading] = useState(true);
  const [approvedCollabs, setApprovedCollabs] = useState<any[]>([]);
  const [isCollabsLoading, setIsCollabsLoading] = useState(true);

  // 1. Authentication Check
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) setIsLoading(false);
      else router.push("/admin/login");
    });
    return () => unsubscribe();
  }, [router]);

  // 2. Real-time Approved Collaborators Listener
  useEffect(() => {
    if (isLoading) return; 

    const q = query(collection(db, "collab_applications"), where("status", "==", "approved"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const collabsData = snapshot.docs.map(doc => ({
        id: doc.id,
        brandName: doc.data().brandName, 
      }));
      setApprovedCollabs(collabsData);
      setIsCollabsLoading(false);
    });

    return () => unsubscribe();
  }, [isLoading]);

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

  // --- MENU ITEMS ARRAY ---
  const menuItems = [
    { name: "Overview", path: "/admin/dashboard", icon: <LayoutDashboard size={16} strokeWidth={1.5} /> },
    { name: "Users", path: "/admin/dashboard/users", icon: <User size={16} strokeWidth={1.5} /> },
    { name: "Orders", path: "/admin/dashboard/orders", icon: <Package size={16} strokeWidth={1.5} /> },
    { name: "Collabs", path: "/admin/dashboard/collabs", icon: <Users size={16} strokeWidth={1.5} /> },
    { name: "Products", path: "/admin/dashboard/products", icon: <ShoppingBag size={16} strokeWidth={1.5} /> },
    { name: "Broadcast", path: "/admin/dashboard/broadcast", icon: <Send size={16} strokeWidth={1.5} /> },
    { name: "Warehouse", path: "/admin/dashboard/warehouse", icon: <Archive size={16} strokeWidth={1.5} /> },
    { name: "Live Stats", path: "/admin/dashboard/live-stats", icon: <Activity size={16} strokeWidth={1.5} /> },
    { name: "Issue Coupons", path: "/admin/dashboard/issue-coupons", icon: <Ticket size={16} strokeWidth={1.5} /> },
    { name: "Custom Design", path: "/admin/dashboard/custom", icon: <Scissors size={16} strokeWidth={1.5} /> },
    { name: "Custom Orders", path: "/admin/dashboard/custom-orders", icon: <PenTool size={16} strokeWidth={1.5} /> },
    { name: "Consultations", path: "/admin/dashboard/consultations", icon: <Calendar size={16} strokeWidth={1.5} /> },
    { name: "Live Updates - 1", path: "/admin/dashboard/marquee", icon: <Megaphone size={16} strokeWidth={1.5} /> }, 
    { name: "Live Updates - 2", path: "/admin/dashboard/live-updates-2", icon: <Megaphone size={16} strokeWidth={1.5} /> }, 
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#0A0A0A] flex selection:bg-[#0A0A0A] selection:text-[#FAFAFA]">
      
      {/* Persistent Sidebar */}
      <aside className="w-64 border-r border-[#0A0A0A]/10 hidden lg:flex flex-col py-12 sticky top-0 h-screen bg-[#FAFAFA] z-20 flex-shrink-0">
        
        {/* Logo Section */}
        <div className="mb-12 flex-shrink-0 px-10">
          <h1 className="text-xs font-light tracking-[0.3em] text-[#0A0A0A] uppercase whitespace-nowrap">Harisha</h1>
          <h1 className="text-xs font-light tracking-[0.3em] text-[#0A0A0A] uppercase whitespace-nowrap mb-6">Designers</h1>
          <div className="w-8 h-[1px] bg-[#0A0A0A]/20"></div>
        </div>
        
        {/* Scrollable Navigation Area */}
        <div className="flex-1 overflow-y-auto pr-1 flex flex-col custom-scrollbar">
          <nav className="flex flex-col gap-8 px-10">
            {menuItems.map((item) => {
              const isActive = item.path === "/admin/dashboard" 
                ? pathname === item.path 
                : pathname === item.path || pathname?.startsWith(`${item.path}/`);
                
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

          {/* DYNAMIC COLLABORATORS SECTION */}
          <div className="mt-12 mb-4 px-10">
            <span className="text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/30 block mb-6">
              Active Partners
            </span>
            <div className="flex flex-col gap-6">
              {isCollabsLoading ? (
                <Loader2 size={14} className="animate-spin text-[#0A0A0A]/30" />
              ) : approvedCollabs.length === 0 ? (
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/20">No active partners</span>
              ) : (
                approvedCollabs.map((partner) => {
                  const partnerPath = `/admin/dashboard/collab/${partner.id}`;
                  const isActive = pathname === partnerPath;
                  
                  return (
                    <Link 
                      key={partner.id} 
                      href={partnerPath}
                      className={`flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-all duration-500 w-full ${isActive ? 'text-[#0A0A0A] translate-x-2' : 'text-[#0A0A0A]/40 hover:text-[#0A0A0A] hover:translate-x-1'}`}
                    >
                      <span className={`transition-transform duration-500 flex-shrink-0 ${isActive ? 'scale-110' : 'scale-100'}`}>
                        <Store size={14} strokeWidth={1.5} />
                      </span>
                      <span className="truncate">{partner.brandName}</span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </div>
        
        {/* Logout Section */}
        <div className="pt-8 mt-4 border-t border-[#0A0A0A]/10 flex-shrink-0 px-10">
          <button onClick={handleLogout} className="group flex items-center gap-4 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-all duration-300 w-fit">
            <LogOut size={14} strokeWidth={1.5} className="group-hover:-translate-x-1 transition-transform duration-300" />
            Terminate Session
          </button>
        </div>

      </aside>
      
      {/* Dynamic Content Area */}
      <main className="flex-1 p-6 sm:p-12 lg:p-20 relative h-screen overflow-y-auto">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gray-200/20 blur-[120px] rounded-full pointer-events-none -z-10 -translate-y-1/2 translate-x-1/3" />
        {children}
      </main>
      
    </div>
  );
}