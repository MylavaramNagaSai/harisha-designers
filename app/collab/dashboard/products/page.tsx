"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Sparkles, Shirt, Baby, PenTool, Diamond, Loader2 } from "lucide-react";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";

// Define ALL possible modules in your system
const ALL_MODULES = [
  { id: "module_women", title: "WOMEN", desc: "MANAGE WESTERN, INDIAN & LINGERIE", icon: Sparkles, path: "/collab/dashboard/women" },
  { id: "module_men", title: "MEN", desc: "MANAGE FESTIVE, TAILORING & LOUNGE", icon: Shirt, path: "/collab/dashboard/men" },
  { id: "module_kids", title: "KIDS", desc: "MANAGE BOYS, GIRLS & INFANTS", icon: Baby, path: "/collab/dashboard/kids" },
  { id: "module_designer", title: "DESIGNER", desc: "MANAGE COUTURE & BESPOKE SERVICES", icon: PenTool, path: "/collab/dashboard/designer" },
  { id: "module_accessories", title: "ACCESSORIES", desc: "MANAGE JEWELRY, HANDBAGS & EXTRAS", icon: Diamond, path: "/collab/dashboard/accessories" },
];

export default function CollabProductsHub() {
  const [visibleModules, setVisibleModules] = useState<typeof ALL_MODULES>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLivePermissions = async () => {
      // 1. Get the current user's document ID from their browser session
      const collabId = localStorage.getItem("collab_session");
      
      if (!collabId) {
        setIsLoading(false);
        return;
      }

      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        // 2. Fetch their LIVE data directly from Firebase
        const docRef = doc(db, "collab_applications", collabId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          const userPermissions = data.permissions || [];
          
          // 3. Filter modules so they ONLY see what is in their array!
          const filtered = ALL_MODULES.filter(module => userPermissions.includes(module.id));
          setVisibleModules(filtered);
        }
      } catch (error) {
        console.error("Error fetching live permissions:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLivePermissions();
  }, []);

  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center text-[#0A0A0A]/40 pb-32">
        <Loader2 className="animate-spin mb-4" size={32} />
        <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Verifying Access...</span>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto pb-20">
      <header className="mb-12 border-b border-[#0A0A0A]/10 pb-8">
        <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] uppercase mb-4 text-[#0A0A0A]">
          Upload Hub
        </h2>
        <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
          Select an authorized department to upload new inventory.
        </p>
      </header>

      {/* Restricted Access Warning */}
      {visibleModules.length === 0 ? (
         <div className="text-center py-32 border border-dashed border-[#0A0A0A]/20 bg-white/50 rounded-sm">
           <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-500 mb-2">No Upload Permissions Assigned</p>
           <p className="text-[10px] uppercase tracking-widest text-[#0A0A0A]/50">Please contact Harisha Designers admin to request category access.</p>
         </div>
      ) : (
        /* Perfectly matched Admin-style Grid */
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {visibleModules.map((module) => {
            const Icon = module.icon;
            return (
              <Link 
                key={module.id} 
                href={module.path}
                className="bg-white border border-[#0A0A0A]/10 p-8 lg:p-10 flex items-center justify-between hover:border-[#0A0A0A]/30 hover:shadow-md transition-all duration-500 group rounded-sm"
              >
                <div className="flex items-center gap-8">
                  {/* Enlarged perfectly-round icon container */}
                  <div className="w-16 h-16 rounded-full border border-[#0A0A0A]/10 flex items-center justify-center text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] group-hover:border-[#0A0A0A]/20 transition-all duration-500 shrink-0 bg-[#FAF8F5] group-hover:bg-white">
                    <Icon size={20} strokeWidth={1.5} />
                  </div>
                  
                  {/* Typography */}
                  <div className="flex flex-col gap-2">
                    <h3 className="text-sm font-bold tracking-[0.2em] uppercase text-[#0A0A0A]">
                      {module.title}
                    </h3>
                    <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                      {module.desc}
                    </p>
                  </div>
                </div>
                
                {/* Thin, sliding arrow */}
                <ArrowRight 
                  size={20} 
                  strokeWidth={1.5} 
                  className="text-[#0A0A0A]/20 group-hover:text-[#0A0A0A] transition-all duration-500 transform group-hover:translate-x-2 shrink-0" 
                />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}