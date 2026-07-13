"use client";

import { useEffect, useState } from "react";
import { db, auth } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { Loader2, Calendar } from "lucide-react";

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
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // Fetch only requests belonging to this specific user
          const q = query(collection(db, "bespoke_requests"), where("userId", "==", user.uid));
          const snapshot = await getDocs(q);
          const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BespokeRequest[];
          
          // Sort client-side to avoid needing a complex Firebase composite index
          data.sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
          setRequests(data);
        } catch (error) {
          console.error("Error fetching custom designs:", error);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-[#0A0A0A]" /></div>;
  }

  return (
    <div className="bg-white p-10 md:p-14 shadow-sm border border-[#0A0A0A]/5">
      <header className="mb-10 border-b border-[#0A0A0A]/10 pb-6">
        <h1 className="text-xl font-light tracking-[0.2em] uppercase text-[#0A0A0A]">
          My Custom Designs
        </h1>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">
          Track your bespoke atelier requests and designer assignments.
        </p>
      </header>

      <div className="flex flex-col gap-6">
        {requests.length === 0 ? (
          <div className="text-xs text-[#0A0A0A]/50 uppercase tracking-widest p-12 text-center border border-dashed border-[#0A0A0A]/20 bg-[#FAFAFA]">
            You have no active bespoke requests.
          </div>
        ) : (
          requests.map(req => (
            <div key={req.id} className="p-6 md:p-8 border border-[#0A0A0A]/10 bg-[#FAFAFA] flex flex-col gap-6 transition-colors hover:border-[#0A0A0A]/30">
              
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-[#0A0A0A]/10 pb-6">
                <div>
                  <h3 className="font-medium text-[#0A0A0A] text-lg">{req.projectTitle}</h3>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 flex items-center gap-2 mt-2">
                    <Calendar size={12}/> Target Date: {req.targetDate}
                  </span>
                </div>
                <span className={`px-4 py-2 text-[9px] font-bold uppercase tracking-widest border w-fit ${
                  req.status.includes("Approved") ? "border-[#0A3622] text-[#0A3622] bg-[#0A3622]/5" : "border-[#0A0A0A]/20 text-[#0A0A0A]/60 bg-white"
                }`}>
                  {req.status}
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-1">
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Assigned Designer</p>
                  <p className="text-sm font-medium text-[#0A0A0A]">{req.designerName}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Contact Information</p>
                  <p className="text-sm font-medium text-[#0A0A0A]">{req.designerMobile}</p>
                </div>
              </div>

            </div>
          ))
        )}
      </div>
    </div>
  );
}