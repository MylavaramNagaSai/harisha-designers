"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { Loader2, ArrowLeft, Package, Truck, MapPin, Receipt, Calendar, AlertTriangle, CheckCircle2, Clock, X } from "lucide-react";

export default function OrderDetailsPage() {
  const params = useParams();
  const orderId = params ? (Object.values(params)[0] as string) : null;

  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!orderId) {
      setIsLoading(false);
      return;
    }

    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        setIsLoading(false);
        return;
      }

      try {
        const orderRef = doc(db, "users", user.uid, "orders", orderId);
        const orderSnap = await getDoc(orderRef);

        if (orderSnap.exists()) {
          setOrder({ id: orderSnap.id, ...orderSnap.data() });
        }
      } catch (error) {
        console.error("Error fetching order:", error);
      } finally {
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, [orderId]);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center min-h-[40vh]">
        <Loader2 className="animate-spin text-[#0A0A0A]/20" />
      </div>
    );
  }

  if (!order) return null;

  const formatExpectedDate = (isoString: string) => {
    if (!isoString) return "Calculating...";
    return new Date(isoString).toLocaleDateString('en-IN', { weekday: 'long', month: 'short', day: 'numeric' });
  };

  // --- DYNAMIC TIMELINE LOGIC ---
  const isReturnFlow = ["Return Requested", "Return Approved", "Return Rejected", "Replaced"].includes(order.status);
  
  const stepsToShow = isReturnFlow 
    ? (order.status === "Return Rejected" ? ["Delivered", "Return Requested", "Return Rejected"] : ["Delivered", "Return Requested", "Return Approved", "Replaced"])
    : ["Confirmed", "Processing", "Dispatched", "Delivered"];

  // Find where we are currently at in the timeline
  const currentStepIndex = stepsToShow.indexOf(order.status) !== -1 ? stepsToShow.indexOf(order.status) : 0;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative pb-20">
      
      {/* Header */}
      <header className="mb-10 border-b border-[#0A0A0A]/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <Link href="/account/orders" className="inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors mb-4">
            <ArrowLeft size={12} /> Back to Orders
          </Link>
          <h1 className="text-2xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase">Order Details</h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">ID: {order.id.toUpperCase()}</p>
        </div>
      </header>

      {/* LIVE TRACKING BAR WITH GLOWING DOTS */}
      <div className="bg-white p-6 md:p-8 border border-[#0A0A0A]/10 mb-8 flex flex-col overflow-hidden">
        <div className="flex justify-between items-center mb-12">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] flex items-center gap-2">
              <Truck size={14} /> Live Tracking Status
            </h2>
            <div className="text-right flex items-center gap-2 bg-[#FAFAFA] px-3 py-1.5 border border-[#0A0A0A]/5">
                <Calendar size={12} className="text-[#0A3622]" />
                <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]">
                    {isReturnFlow ? "Updated:" : "Expected:"} <span className="text-[#0A3622]">{formatExpectedDate(order.returnDetails?.processedAt || order.expectedDelivery)}</span>
                </span>
            </div>
        </div>

        <div className="relative flex justify-between items-center w-full max-w-3xl mx-auto px-2 md:px-8">
          {/* Background Line */}
          <div className="absolute top-1/2 left-0 w-full h-[1px] bg-[#0A0A0A]/10 -translate-y-1/2 z-0"></div>
          
          {/* Active Line Progress */}
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${(currentStepIndex / (stepsToShow.length - 1)) * 100}%` }}
            transition={{ duration: 1, ease: "easeInOut" }}
            className={`absolute top-1/2 left-0 h-[1.5px] -translate-y-1/2 z-0 ${order.status === 'Return Rejected' ? 'bg-red-500' : 'bg-[#0A0A0A]'}`}
          />
          
          {stepsToShow.map((step, index) => {
            const isActive = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;
            const isRejectedStep = step === "Return Rejected";

            return (
              <div key={step} className="relative z-10 flex flex-col items-center gap-3 bg-white px-2">
                <div className="relative flex items-center justify-center">
                  {/* GLOWING ANIMATION FOR CURRENT STEP */}
                  {isCurrent && (
                    <motion.div 
                      animate={{ scale: [1, 2, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      className={`absolute w-3 h-3 rounded-full ${isRejectedStep ? 'bg-red-500' : 'bg-[#0A3622]'}`}
                    />
                  )}
                  {/* Core Dot */}
                  <div className={`relative z-10 w-3 h-3 rounded-full border-[1.5px] transition-colors duration-500 ${
                    isActive 
                      ? (isRejectedStep ? 'bg-red-500 border-red-500' : 'bg-[#0A0A0A] border-[#0A0A0A]') 
                      : 'bg-white border-[#0A0A0A]/20'
                  }`} />
                </div>
                <span className={`text-[8px] md:text-[9px] uppercase tracking-[0.1em] font-bold ${
                  isActive 
                    ? (isRejectedStep ? 'text-red-500' : 'text-[#0A0A0A]') 
                    : 'text-[#0A0A0A]/30'
                }`}>
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* LEFT COLUMN */}
        <div className="flex flex-col gap-8">
          
          <div className="bg-white p-6 md:p-8 border border-[#0A0A0A]/10 relative">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 flex items-center gap-2">
              <Package size={14} /> Item Details
            </h2>
            <div className="flex gap-6 border-b border-[#0A0A0A]/5 pb-6 mb-6">
              <div className="w-20 md:w-24 aspect-[3/4] bg-[#FAFAFA] border border-[#0A0A0A]/5 flex-shrink-0">
                <img src={order.image} alt={order.productTitle} className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col justify-center">
                <h3 className="text-sm font-medium text-[#0A0A0A] uppercase tracking-wide mb-2">{order.productTitle}</h3>
                <span className="text-[10px] text-[#0A0A0A]/60 uppercase tracking-widest mb-1">Size: {order.size}</span>
                <span className="text-[10px] text-[#0A0A0A]/60 uppercase tracking-widest mb-3">Product ID: {order.productId}</span>
              </div>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Total Paid</span>
              <span className="text-lg md:text-xl font-medium tracking-widest text-[#0A0A0A]">₹{(order.totalAmount || 0).toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* DYNAMIC RETURN STATUS BOX */}
          {isReturnFlow && (
            <div className="bg-white p-6 md:p-8 border border-[#0A0A0A]/10">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 flex items-center gap-2">
                <AlertTriangle size={14} /> Replacement Protocol
              </h2>
              <div className="flex flex-col gap-5">
                <div>
                  <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Reason Provided</span>
                  <span className="text-xs font-medium text-[#0A0A0A] uppercase tracking-wide">{order.returnDetails?.reason || "Not Specified"}</span>
                </div>
                <div className={`p-4 border flex items-center gap-3 ${
                  order.status === 'Return Approved' ? 'bg-[#0A3622]/10 border-[#0A3622]/20 text-[#0A3622]' :
                  order.status === 'Return Rejected' ? 'bg-red-500/10 border-red-500/20 text-red-600' :
                  'bg-[#F2A900]/10 border-[#F2A900]/20 text-[#F2A900]'
                }`}>
                  {order.status === 'Return Approved' ? <CheckCircle2 size={16} /> : order.status === 'Return Rejected' ? <X size={16} /> : <Clock size={16} />}
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                    {order.status === 'Return Requested' ? 'Under Review by Atelier' : 
                     order.status === 'Return Approved' ? 'Approved - Awaiting Dispatch' : 
                     'Request Rejected - Policy Violation'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {!isReturnFlow && (
            <div className="bg-white p-6 md:p-8 border border-[#0A0A0A]/10">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 flex items-center gap-2"><Clock size={14} /> Logistics</h2>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Courier</span>
                  <span className="text-xs tracking-widest text-[#0A0A0A] uppercase font-medium">Delhivery Surface</span>
                </div>
                <div>
                  <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Tracking (AWB)</span>
                  <span className="text-xs tracking-widest text-[#0A0A0A] uppercase font-medium">{order.awb}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN */}
        <div className="flex flex-col gap-8">
          <div className="bg-white p-6 md:p-8 border border-[#0A0A0A]/10">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 flex items-center gap-2"><MapPin size={14} /> Shipping Destination</h2>
            <div className="text-xs leading-relaxed tracking-wider text-[#0A0A0A]/80 uppercase">
              <span className="font-bold text-[#0A0A0A] block mb-2">{order.deliveryAddress?.fullName}</span>
              {order.deliveryAddress?.street} <br/>{order.deliveryAddress?.district}, {order.deliveryAddress?.state} <br/>{order.deliveryAddress?.pincode}
            </div>
          </div>
          <div className="bg-white p-6 md:p-8 border border-[#0A0A0A]/10">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 flex items-center gap-2"><Receipt size={14} /> Payment Records</h2>
            <div className="flex flex-col gap-5">
              <div>
                <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Transaction ID (TXN)</span>
                <span className="text-[10px] tracking-widest text-[#0A0A0A] uppercase font-medium bg-[#FAFAFA] p-1.5 border border-[#0A0A0A]/5 inline-block mt-1 break-all">
                  {order.razorpayPaymentId}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}