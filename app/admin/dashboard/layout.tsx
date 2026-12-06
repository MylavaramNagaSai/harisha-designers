"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, LogOut, Loader2, ShoppingBag, 
  Users, Package, Scissors, IndianRupee, Archive, Store, PenTool, User, Megaphone, Calendar, Activity, Send, Ticket, Menu, X, Wallet 
} from "lucide-react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import Link from "next/link";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  
  const [isLoading, setIsLoading] = useState(true);
  const [approvedCollabs, setApprovedCollabs] = useState<any[]>([]);
  const [isCollabsLoading, setIsCollabsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Auto-close menu when navigating on mobile
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // --- THE FIX: BULLETPROOF ADMIN-ONLY AUTHENTICATION ---
  useEffect(() => {
    let unsubscribeAuth: () => void = () => {};

    const initAuth = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const auth = firebaseModule.auth;

        // 1. Force Next.js to WAIT until Firebase fully reads browser storage
        if (typeof auth.authStateReady === 'function') {
          await auth.authStateReady();
        }

        // 2. Strictly allow verified System Admin sessions only
        unsubscribeAuth = onAuthStateChanged(auth, (user) => {
          const isAdminSession = firebaseModule.isAdminUser
            ? firebaseModule.isAdminUser(user)
            : user?.email?.trim().toLowerCase() === "support@harishadesigners.com";

          if (user && isAdminSession) {
            setIsLoading(false); // Verified Admin token found, show dashboard!
          } else {
            router.push("/admin/login"); // Not logged in as Admin, kick them to login
          }
        });
      } catch (error) {
        console.error("Error initializing Firebase Auth:", error);
        router.push("/admin/login");
      }
    };

    initAuth();

    return () => {
      if (unsubscribeAuth) unsubscribeAuth();
    };
  }, [router]);

  // --- COLLABS LISTENER ---
  useEffect(() => {
    if (isLoading) return; 

    let unsubscribeSnapshot: () => void = () => {};

    const initCollabsListener = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        const q = query(collection(db, "collab_applications"), where("status", "==", "approved"));
        
        unsubscribeSnapshot = onSnapshot(q, (snapshot: any) => {
          const collabsData = snapshot.docs.map((doc: any) => ({
            id: doc.id,
            brandName: doc.data().brandName, 
          }));
          setApprovedCollabs(collabsData);
          setIsCollabsLoading(false);
        });
      } catch (error) {
        console.error("Error fetching collabs listener:", error);
        setIsCollabsLoading(false);
      }
    };

    initCollabsListener();

    return () => {
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, [isLoading]);

  // --- THE FIX: BULLETPROOF SECURE LOGOUT LOGIC ---
  const handleLogout = async () => {
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const auth = firebaseModule.auth;
      
      // 1. Destroy Firebase session
      await signOut(auth);
      
      // 2. Annihilate local browser storage to kill ghost sessions
      localStorage.clear();
      sessionStorage.clear();
      document.cookie.split(";").forEach((c) => {
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });
      
      // 3. Wipe the Next.js router cache
      router.refresh(); 
      
      // 4. Safely redirect
      router.push("/admin/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // --- THE WAITING ROOM ---
  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-[#FAF8F5] flex flex-col items-center justify-center gap-4">
        <Loader2 size={24} className="animate-spin text-[#0A0A0A]/40" />
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">
          Verifying Secure Session...
        </span>
      </div>
    );
  }

  const menuItems = [
    { name: "Overview", path: "/admin/dashboard", icon: <LayoutDashboard size={16} strokeWidth={1.5} /> },
    { name: "Users", path: "/admin/dashboard/users", icon: <User size={16} strokeWidth={1.5} /> },
    { name: "Orders", path: "/admin/dashboard/orders", icon: <Package size={16} strokeWidth={1.5} /> },
    { name: "Collabs", path: "/admin/dashboard/collabs", icon: <Users size={16} strokeWidth={1.5} /> },
    { name: "Products", path: "/admin/dashboard/products", icon: <ShoppingBag size={16} strokeWidth={1.5} /> },
    { name: "Broadcast", path: "/admin/dashboard/broadcast", icon: <Send size={16} strokeWidth={1.5} /> },
    { name: "Warehouse", path: "/admin/dashboard/warehouse", icon: <Archive size={16} strokeWidth={1.5} /> },
    { name: "Live Stats", path: "/admin/dashboard/live-stats", icon: <Activity size={16} strokeWidth={1.5} /> },
    { name: "Accounting", path: "/admin/dashboard/accounting", icon: <Wallet size={16} strokeWidth={1.5} /> },
    { name: "Issue Coupons", path: "/admin/dashboard/issue-coupons", icon: <Ticket size={16} strokeWidth={1.5} /> },
    { name: "Custom Design", path: "/admin/dashboard/custom", icon: <Scissors size={16} strokeWidth={1.5} /> },
    { name: "Custom Orders", path: "/admin/dashboard/custom-orders", icon: <PenTool size={16} strokeWidth={1.5} /> },
    { name: "Consultations", path: "/admin/dashboard/consultations", icon: <Calendar size={16} strokeWidth={1.5} /> },
    { name: "Live Updates - 1", path: "/admin/dashboard/marquee", icon: <Megaphone size={16} strokeWidth={1.5} /> }, 
    { name: "Live Updates - 2", path: "/admin/dashboard/live-updates-2", icon: <Megaphone size={16} strokeWidth={1.5} /> },
    { name: "Pending Collections", path: "/admin/dashboard/pending-collections", icon: <IndianRupee size={16} strokeWidth={1.5} /> }, 
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0A0A0A] flex selection:bg-[#0A0A0A] selection:text-[#FAF8F5] w-full">
      
      {/* --- MOBILE TOP NAVIGATION BAR --- */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#0A0A0A]/10 z-30 flex items-center justify-between px-6 shadow-sm">
        <div className="flex flex-col">
          <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 block mb-0.5">Admin Portal</span>
          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A] truncate">Harisha Designers</span>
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

      {/* --- PERFECTED FIXED SIDEBAR --- */}
      <aside className={`fixed top-0 left-0 w-64 h-screen border-r border-[#0A0A0A]/10 bg-[#FAF8F5] z-50 flex flex-col py-8 lg:py-12 transition-transform duration-300 ease-out ${isMobileMenuOpen ? "translate-x-0 shadow-[20px_0_40px_rgba(0,0,0,0.1)]" : "-translate-x-full lg:translate-x-0"}`}>
        
        <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden absolute top-5 right-5 p-2 text-[#0A0A0A]/40 hover:text-[#0A0A0A] hover:bg-[#0A0A0A]/5 rounded-full transition-colors">
          <X size={18} strokeWidth={1.5} />
        </button>

        <div className="mb-8 lg:mb-12 flex-shrink-0 px-8 lg:px-10 mt-2 lg:mt-0">
          <h1 className="text-xs font-light tracking-[0.3em] text-[#0A0A0A] uppercase whitespace-nowrap">Harisha</h1>
          <h1 className="text-xs font-light tracking-[0.3em] text-[#0A0A0A] uppercase whitespace-nowrap mb-6">Designers</h1>
          <div className="w-8 h-[1px] bg-[#0A0A0A]/20"></div>
        </div>
        
        {/* Scrollable Inner Nav Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col pr-2">
          <nav className="flex flex-col gap-8 px-8 lg:px-10">
            {menuItems.map((item) => {
              const isActive = item.path === "/admin/dashboard" 
                ? pathname === item.path 
                : pathname === item.path || pathname?.startsWith(`${item.path}/`);
                
              return (
                <Link 
                  key={item.name} 
                  href={item.path} 
                  className={`group flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-all duration-500 w-full outline-none ${isActive ? 'text-[#0A0A0A] translate-x-2' : 'text-[#0A0A0A]/40 hover:text-[#0A0A0A] hover:translate-x-1'}`}
                >
                  <span className={`flex-shrink-0 transition-transform duration-500 ${isActive ? 'scale-110' : 'scale-100'}`}>
                    {item.icon}
                  </span>
                  <span className="whitespace-nowrap mt-[2px]">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-12 mb-4 px-8 lg:px-10">
            <span className="text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/30 block mb-8">
              Active Partners
            </span>
            <div className="flex flex-col gap-8">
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
                      className={`group flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-all duration-500 w-full outline-none ${isActive ? 'text-[#0A0A0A] translate-x-2' : 'text-[#0A0A0A]/40 hover:text-[#0A0A0A] hover:translate-x-1'}`}
                    >
                      <span className={`flex-shrink-0 transition-transform duration-500 ${isActive ? 'scale-110' : 'scale-100'}`}>
                        <Store size={14} strokeWidth={1.5} />
                      </span>
                      <span className="truncate mt-[2px]">{partner.brandName}</span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </div>
        
        <div className="pt-8 mt-4 border-t border-[#0A0A0A]/10 flex-shrink-0 px-8 lg:px-10">
          <button onClick={handleLogout} className="group flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-all duration-300 w-full outline-none">
            <span className="flex-shrink-0 group-hover:-translate-x-1 transition-transform duration-300">
              <LogOut size={16} strokeWidth={1.5} />
            </span>
            <span className="whitespace-nowrap mt-[2px]">Terminate Session</span>
          </button>
        </div>

      </aside>
      
      <main className="flex-1 w-full lg:ml-64 lg:w-[calc(100%-256px)] min-h-screen p-6 pt-24 lg:pt-20 sm:p-12 lg:p-20 relative overflow-x-hidden">
        <div className="fixed top-0 right-0 w-[800px] h-[800px] bg-gray-200/20 blur-[120px] rounded-full pointer-events-none -z-10 -translate-y-1/2 translate-x-1/3" />
        {children}
      </main>
      
    </div>
  );
}