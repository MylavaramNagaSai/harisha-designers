"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { auth, db } from "@/lib/firebase";
import { collection, query, getDocs, orderBy } from "firebase/firestore";
import { Loader2, Package, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- FETCH ORDERS FROM FIREBASE ---
  useEffect(() => {
    const fetchOrders = async () => {
      // Ensure auth is loaded before fetching
      auth.onAuthStateChanged(async (user) => {
        if (!user) {
          setIsLoading(false);
          return;
        }
        
        try {
          const q = query(
            collection(db, "users", user.uid, "orders"),
            orderBy("createdAt", "desc")
          );
          const snapshot = await getDocs(q);
          
          const fetchedOrders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setOrders(fetchedOrders);
        } catch (error) {
          console.error("Error fetching orders:", error);
        } finally {
          setIsLoading(false);
        }
      });
    };

    fetchOrders();
  }, []);

  // Helper to format the ugly ISO date into a clean format
  const formatDate = (isoString: string) => {
    if (!isoString) return "Recent";
    const date = new Date(isoString);
    return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center min-h-[40vh]">
        <Loader2 className="animate-spin text-[#0A0A0A]/20" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      
      {/* Header */}
      <header className="mb-10 border-b border-[#0A0A0A]/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-2xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase">
            Order History
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">
            Track, return, or view past purchases
          </p>
        </div>
      </header>

      {/* Dynamic Content Area */}
      {orders.length === 0 ? (
        
        // --- EMPTY STATE ---
        <div className="flex flex-col items-center justify-center py-24 text-center bg-[#FAFAFA] border border-[#0A0A0A]/5">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm border border-[#0A0A0A]/5 mb-6">
            <Package size={24} className="text-[#0A0A0A]/40" strokeWidth={1.5} />
          </div>
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-2">
            No Orders Yet
          </h3>
          <p className="text-[11px] text-[#0A0A0A]/50 max-w-sm mb-8 tracking-wide leading-relaxed">
            Your bespoke creations and luxury accessory purchases will appear here once your order is confirmed.
          </p>
          <Link 
            href="/shop" 
            className="px-8 py-4 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-lg flex items-center gap-3"
          >
            Explore Collections <ArrowRight size={14} />
          </Link>
        </div>

      ) : (
        
        // --- POPULATED ORDERS STATE ---
        <div className="flex flex-col gap-6">
          {orders.map((order) => (
            <div 
              key={order.id} 
              className="border border-[#0A0A0A]/10 p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white hover:border-[#0A0A0A]/30 transition-colors"
            >
              
              {/* Order Info */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
                    Order #{order.id.slice(0, 8).toUpperCase()}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-[#0A0A0A]/20"></span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                    {formatDate(order.createdAt)}
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${order.status === 'Delivered' ? 'bg-green-600' : 'bg-[#0A3622]'}`}></span>
                  <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/70">
                    {order.status || "Processing"}
                  </span>
                </div>
              </div>

              {/* Order Total & Action */}
              <div className="flex items-center justify-between md:justify-end gap-8 md:gap-12 border-t md:border-t-0 border-[#0A0A0A]/5 pt-4 md:pt-0 mt-2 md:mt-0">
                <div className="flex flex-col gap-1 md:text-right">
                  <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Total</span>
                  <span className="text-sm font-medium tracking-widest text-[#0A0A0A]">
                    ₹{(order.totalAmount || 0).toLocaleString("en-IN")}
                  </span>
                </div>
                
                {/* THIS IS THE NEW REDIRECT LINK TO THE TRACKING PAGE */}
                <Link 
                  href={`/account/orders/${order.id}`}
                  className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A] pb-0.5 hover:text-[#0A0A0A]/50 hover:border-[#0A0A0A]/50 transition-all"
                >
                  View Details <ArrowRight size={12} />
                </Link>
              </div>

            </div>
          ))}
        </div>
      )}

    </motion.div>
  );
}