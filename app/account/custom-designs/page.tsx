"use client";

import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { Loader2, Calendar, Palette, ArrowRight, User, Phone } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

interface BespokeRequest {
  id: string;
  projectTitle: string;
  targetDate: string;
  status: string;
  designerName: string;
  designerMobile: string;
  createdAt: any;
}

export default function ClientCustomDesignsPage() {
  const [requests, setRequests] = useState<BespokeRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe: any = () => {};

    const initAuthAndFetch = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const auth = firebaseModule.auth;
        const db = firebaseModule.db;

        unsubscribe = onAuthStateChanged(auth, async (user) => {
          if (user) {
            try {
              // Fetch only requests belonging to this specific user
              const q = query(collection(db, "bespoke_requests"), where("userId", "==", user.uid));
              const snapshot = await getDocs(q);
              const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BespokeRequest[];
              
              // Sort client-side to avoid needing a complex Firebase composite index
              data.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
              setRequests(data);
            } catch (error) {
              console.error("Error fetching custom designs:", error);
            }
          }
          setLoading(false);
        });
      } catch (error) {
        console.error("Error initializing Firebase auth listener:", error);
        setLoading(false);
      }
    };

    initAuthAndFetch();

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="h-[50vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-[#0A0A0A]/30 w-8 h-8 md:w-10 md:h-10" />
        <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Loading Atelier...</span>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5 }}
      className="pb-24 lg:pb-12"
    >
      
      {/* FLUID HEADER */}
      <header className="mb-6 md:mb-10 border-b border-[#0A0A0A]/10 pb-5 md:pb-6">
        <h1 className="text-xl md:text-3xl lg:text-4xl font-light tracking-[0.15em] md:tracking-[0.2em] text-[#0A0A0A] uppercase">
          My Custom Designs
        </h1>
        <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2 md:mt-3 leading-relaxed">
          Track your bespoke atelier requests and designer assignments
        </p>
      </header>

      <div className="flex flex-col gap-6 md:gap-8">
        {requests.length === 0 ? (
          
          // --- LUXURY EMPTY STATE ---
          <div className="py-16 md:py-24 flex flex-col items-center justify-center text-center bg-[#FAFAFA] border border-[#0A0A0A]/10 border-dashed rounded-sm px-4">
            <div className="w-14 h-14 md:w-16 md:h-16 bg-white rounded-full flex items-center justify-center shadow-sm border border-[#0A0A0A]/5 mb-5 md:mb-6 shrink-0">
              <Palette size={24} className="text-[#0A0A0A]/30 md:w-7 md:h-7" strokeWidth={1.5} />
            </div>
            <h3 className="text-[11px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-1.5 md:mb-2">
              No Bespoke Requests
            </h3>
            <p className="text-[9px] md:text-[10px] font-medium text-[#0A0A0A]/50 max-w-sm mb-6 md:mb-8 tracking-widest uppercase leading-relaxed">
              You currently have no active custom design projects. Reach out to our atelier to commission your unique masterpiece.
            </p>
            <Link 
              href="/account/support" 
              className="w-full sm:w-auto px-8 py-3.5 md:py-4 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-md rounded-sm flex justify-center items-center gap-2"
            >
              Contact Atelier <ArrowRight size={14} className="md:w-4 md:h-4" />
            </Link>
          </div>

        ) : (
          
          // --- POPULATED REQUESTS STATE ---
          requests.map(req => (
            <div 
              key={req.id} 
              className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 flex flex-col gap-5 md:gap-6 rounded-sm shadow-sm hover:border-[#0A0A0A]/30 transition-colors"
            >
              
              {/* Top: Title & Status */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4 border-b border-[#0A0A0A]/10 pb-5 md:pb-6">
                <div className="flex flex-col gap-1.5 md:gap-2">
                  <h3 className="font-bold text-[#0A0A0A] text-sm md:text-base lg:text-lg uppercase tracking-widest">{req.projectTitle}</h3>
                  <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 flex items-center gap-1.5">
                    <Calendar size={12} className="md:w-3.5 md:h-3.5" /> Target Date: <span className="text-[#0A0A0A]">{req.targetDate}</span>
                  </span>
                </div>
                
                <span className={`px-3 py-1.5 md:px-4 md:py-2 text-[8px] md:text-[9px] font-bold uppercase tracking-widest border w-fit rounded-sm ${
                  req.status.includes("Approved") || req.status.includes("Completed") 
                    ? "border-[#0A3622]/20 text-[#0A3622] bg-[#0A3622]/5" 
                    : "border-[#0A0A0A]/10 text-[#0A0A0A]/60 bg-[#FAFAFA]"
                }`}>
                  {req.status}
                </span>
              </div>
              
              {/* Bottom: Designer Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <div className="flex flex-col gap-1.5 md:gap-2">
                  <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1.5">
                    <User size={12} className="md:w-3.5 md:h-3.5" /> Assigned Designer
                  </p>
                  <p className="text-[10px] md:text-xs font-bold text-[#0A0A0A] uppercase tracking-widest pl-5 md:pl-6">{req.designerName || "Pending Assignment"}</p>
                </div>
                <div className="flex flex-col gap-1.5 md:gap-2">
                  <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1.5">
                    <Phone size={12} className="md:w-3.5 md:h-3.5" /> Contact Information
                  </p>
                  <p className="text-[10px] md:text-xs font-bold text-[#0A0A0A] uppercase tracking-widest pl-5 md:pl-6">{req.designerMobile || "Pending Assignment"}</p>
                </div>
              </div>

            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}