"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { collection, query, getDocs, orderBy } from "firebase/firestore";
import { Loader2, Package, ArrowRight, ChevronRight, Clock, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import Link from "next/link";

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- FETCH ORDERS FROM FIREBASE ---
  useEffect(() => {
    let unsubscribeAuth: () => void = () => {};

    const initAuthAndFetch = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const auth = firebaseModule.auth;
        const db = firebaseModule.db;

        unsubscribeAuth = auth.onAuthStateChanged(async (user: any) => {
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
      } catch (error) {
        console.error("Error initializing Firebase:", error);
        setIsLoading(false);
      }
    };

    initAuthAndFetch();

    return () => {
      if (unsubscribeAuth) unsubscribeAuth();
    };
  }, []);

  // --- DYNAMIC STATUS STYLING ---
  const getStatusColor = (status: string) => {
    const s = (status || "").toLowerCase();
    if (s.includes("delivered")) return "text-green-700 bg-green-50 border-green-200";
    if (s.includes("cancel") || s.includes("reject")) return "text-red-600 bg-red-50 border-red-200";
    if (s.includes("return")) return "text-orange-600 bg-orange-50 border-orange-200";
    return "text-[#0A3622] bg-[#0A3622]/10 border-[#0A3622]/20"; // Confirmed, Processing, Dispatched
  };

  const getStatusIcon = (status: string) => {
    const s = (status || "").toLowerCase();
    if (s.includes("delivered")) return <CheckCircle2 size={12} className="md:w-3.5 md:h-3.5" />;
    if (s.includes("cancel") || s.includes("reject")) return <XCircle size={12} className="md:w-3.5 md:h-3.5" />;
    if (s.includes("return")) return <RefreshCw size={12} className="md:w-3.5 md:h-3.5" />;
    return <Clock size={12} className="md:w-3.5 md:h-3.5" />;
  };

  // --- DATE FORMATTER ---
  const formatDate = (isoString: string) => {
    if (!isoString) return "Recent";
    const date = new Date(isoString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  if (isLoading) {
    return (
      <div className="h-[50vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-[#0A0A0A]/30 w-8 h-8 md:w-10 md:h-10" />
        <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Fetching History...</span>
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
          Order History
        </h1>
        <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2 md:mt-3 leading-relaxed">
          Track, return, or view past purchases
        </p>
      </header>

      {/* DYNAMIC CONTENT AREA */}
      {orders.length === 0 ? (
        
        // --- LUXURY EMPTY STATE ---
        <div className="flex flex-col items-center justify-center py-16 md:py-24 text-center bg-[#FAFAFA] border border-[#0A0A0A]/10 border-dashed rounded-sm px-4">
          <div className="w-14 h-14 md:w-16 md:h-16 bg-white rounded-full flex items-center justify-center shadow-sm border border-[#0A0A0A]/5 mb-5 md:mb-6 shrink-0">
            <Package size={24} className="text-[#0A0A0A]/30 md:w-7 md:h-7" strokeWidth={1.5} />
          </div>
          <h3 className="text-[11px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-1.5 md:mb-2">
            No Orders Yet
          </h3>
          <p className="text-[9px] md:text-[10px] font-medium text-[#0A0A0A]/50 max-w-sm mb-6 md:mb-8 tracking-widest uppercase leading-relaxed">
            Your bespoke creations and luxury accessory purchases will appear here once your order is confirmed.
          </p>
          <Link 
            href="/collections" 
            className="w-full sm:w-auto px-8 py-3.5 md:py-4 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-md rounded-sm flex justify-center items-center gap-2"
          >
            Explore Collections <ArrowRight size={14} className="md:w-4 md:h-4" />
          </Link>
        </div>

      ) : (
        
        // --- POPULATED ORDERS STATE WITH IMAGES ---
        <div className="flex flex-col gap-6 md:gap-8">
          {orders.map((order) => {
            const status = order.status || "Processing";
            const itemCount = order.items?.length || 1;
            
            // Extract the first item's image to represent the order visually
            const firstItem = order.items?.[0] || order;
            const orderImage = firstItem.image || firstItem.images?.[0] || order.image || "https://placehold.co/300x400?text=No+Image";

            return (
              <div 
                key={order.id} 
                className="bg-white border border-[#0A0A0A]/10 p-4 md:p-6 lg:p-8 flex flex-col md:flex-row gap-5 md:gap-8 rounded-sm shadow-sm hover:border-[#0A0A0A]/30 transition-colors group"
              >
                
                {/* Visual Anchor: Product Image (Full width on mobile, thumbnail on desktop) */}
                <div className="w-full md:w-28 lg:w-36 aspect-[4/5] md:aspect-[3/4] bg-[#FAFAFA] border border-[#0A0A0A]/5 shrink-0 rounded-sm overflow-hidden">
                  <img 
                    src={orderImage} 
                    alt="Order Item" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                  />
                </div>

                {/* Order Details & Actions */}
                <div className="flex flex-col flex-1 min-w-0 justify-between">
                  
                  {/* Top Details section */}
                  <div className="flex flex-col gap-3 md:gap-4 mb-4 md:mb-0">
                    <div className="flex flex-wrap items-center gap-2 md:gap-3">
                      <span className="text-[10px] md:text-xs font-bold text-[#0A0A0A] uppercase tracking-[0.15em] truncate">
                        ORDER #{order.id.slice(0, 8).toUpperCase()}
                      </span>
                      <span className="hidden sm:inline text-[#0A0A0A]/20">•</span>
                      <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 whitespace-nowrap">
                        {formatDate(order.createdAt)}
                      </span>
                    </div>
                    
                    {/* Dynamic Status Badge */}
                    <div className={`w-fit inline-flex items-center gap-1.5 px-2.5 py-1 md:py-1.5 rounded-sm border text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] ${getStatusColor(status)}`}>
                      {getStatusIcon(status)}
                      {status}
                    </div>

                    <div className="flex items-center gap-4 text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/60">
                      <span className="flex items-center gap-1.5"><Package size={12} className="md:w-3.5 md:h-3.5" /> {itemCount} {itemCount === 1 ? 'Item' : 'Items'}</span>
                    </div>
                  </div>

                  {/* Bottom Price & Action section */}
                  <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 sm:gap-6 pt-4 sm:pt-0 border-t border-[#0A0A0A]/5 sm:border-none w-full mt-auto">
                    <div className="flex flex-row sm:flex-col justify-between sm:justify-start items-center sm:items-end min-w-0 w-full sm:w-auto">
                      <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 sm:mb-0.5 md:mb-1">Total</span>
                      <span className="text-sm md:text-base font-medium tracking-widest text-[#0A0A0A] truncate">
                        ₹{(order.totalAmount || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                    
                    {/* Touch-Friendly Action Button */}
                    <Link 
                      href={`/account/orders/${order.id}`}
                      className="flex items-center justify-center gap-1.5 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] bg-[#FAFAFA] hover:bg-[#0A0A0A] hover:text-white border border-[#0A0A0A]/10 px-4 py-3.5 md:py-2.5 transition-colors rounded-sm group-hover:border-[#0A0A0A] w-full sm:w-auto"
                    >
                      View Details <ChevronRight size={12} className="md:w-3.5 md:h-3.5" />
                    </Link>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

    </motion.div>
  );
}