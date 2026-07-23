"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { auth, db } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore"; 
import { Loader2, ArrowLeft, Package, Truck, MapPin, Receipt, Calendar, AlertTriangle, CheckCircle2, Clock, X, ExternalLink } from "lucide-react";

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params ? (Object.values(params)[0] as string) : null;

  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!orderId) {
      setIsLoading(false);
      return;
    }

    let unsubscribeDoc: () => void;

    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (!user) {
        setIsLoading(false);
        return;
      }

      const orderRef = doc(db, "users", user.uid, "orders", orderId);
      
      unsubscribeDoc = onSnapshot(orderRef, (docSnap) => {
        if (docSnap.exists()) {
          setOrder({ id: docSnap.id, ...docSnap.data() });
        }
        setIsLoading(false);
      }, (error) => {
        console.error("Error fetching live order:", error);
        setIsLoading(false);
      });
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, [orderId]);

  if (isLoading) {
    return (
      <div className="h-full min-h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#0A3622] w-8 h-8" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="h-full min-h-[60vh] flex flex-col items-center justify-center">
        <h1 className="text-2xl font-light tracking-[0.2em] text-[#0F1C16] uppercase mb-4">Order Not Found</h1>
        <button onClick={() => router.back()} className="text-[10px] font-bold uppercase tracking-[0.2em] border-b border-[#0A3622] text-[#0A3622]">Back to Orders</button>
      </div>
    );
  }

  const formatExpectedDate = (isoString: string) => {
    if (!isoString) return "Calculating...";
    return new Date(isoString).toLocaleDateString('en-IN', { weekday: 'long', month: 'short', day: 'numeric' });
  };

  const currentStatus = (order.status || "").trim().toLowerCase();
  const isReturnFlow = ["return requested", "return approved", "return rejected", "replaced"].includes(currentStatus);
  
  const stepsToShow = isReturnFlow 
    ? (currentStatus === "return rejected" ? ["Delivered", "Return Requested", "Return Rejected"] : ["Delivered", "Return Requested", "Return Approved", "Replaced"])
    : ["Confirmed", "Processing", "Dispatched", "Delivered"];

  let currentStepIndex = stepsToShow.findIndex(s => s.toLowerCase() === currentStatus);
  if (currentStepIndex === -1) currentStepIndex = 0;

  const displayItems = order.items || [{
    productId: order.productId,
    title: order.productTitle,
    brandName: order.brandName || "Harisha Designers",
    price: order.totalAmount - (order.shippingCost || 0),
    quantity: 1,
    size: order.size || "Standard",
    color: order.color || "Standard",
    image: order.image
  }];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex-1 flex flex-col w-full max-w-[1000px] pb-20">
      
      {/* Header & Back Button */}
      <div className="flex flex-col gap-2 border-b border-[#0A0A0A]/10 pb-6 mb-8">
        <button onClick={() => router.back()} className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 hover:text-[#0A3622] transition-colors w-max mb-2">
          <ArrowLeft size={12} /> Back to Orders
        </button>
        <h1 className="text-2xl lg:text-3xl font-light tracking-[0.1em] text-[#0F1C16] uppercase">
          Order Details
        </h1>
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mt-1">
          ID: {order.id.toUpperCase()}
        </p>
      </div>

      {/* 1. LIVE TRACKING STATUS (Full Width) */}
      <div className="bg-white p-6 md:p-8 border border-[#0A0A0A]/10 mb-8 flex flex-col overflow-hidden shadow-sm">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-12">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] flex items-center gap-2">
              <Truck size={14} className="text-[#0A3622]" /> Live Tracking Status
            </h2>
            <div className="flex items-center gap-2 bg-[#FAFAFA] px-4 py-2 border border-[#0A0A0A]/5 rounded-sm">
                <Calendar size={12} className="text-[#0A3622]" />
                <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]">
                    {isReturnFlow ? "Updated:" : "Expected:"} <span className="text-[#0A3622]">{formatExpectedDate(order.returnDetails?.processedAt || order.expectedDelivery)}</span>
                </span>
            </div>
        </div>

        <div className="relative flex justify-between items-center w-full px-2 md:px-12">
          <div className="absolute top-1/2 left-4 right-4 h-[1px] bg-[#0A0A0A]/10 -translate-y-1/2 z-0"></div>
          
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${(currentStepIndex / (stepsToShow.length - 1)) * 100}%` }}
            transition={{ duration: 1, ease: "easeInOut" }}
            className={`absolute top-1/2 left-4 h-[1.5px] -translate-y-1/2 z-0 ${currentStatus === 'return rejected' ? 'bg-red-500' : 'bg-[#0A0A0A]'}`}
            style={{ maxWidth: 'calc(100% - 2rem)' }}
          />
          
          {stepsToShow.map((step, index) => {
            const isActive = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;
            const isRejectedStep = step === "Return Rejected";
            const isDeliveredStep = step === "Delivered" || step === "Replaced";

            return (
              <div key={step} className="relative z-10 flex flex-col items-center gap-3 bg-white px-3">
                <div className="relative flex items-center justify-center">
                  {isCurrent && !isDeliveredStep && !isRejectedStep && (
                    <motion.div 
                      animate={{ scale: [1, 2, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      className={`absolute w-3 h-3 rounded-full ${isRejectedStep ? 'bg-red-500' : 'bg-[#0A3622]'}`}
                    />
                  )}
                  <div className={`relative z-10 w-3.5 h-3.5 rounded-full border-[1.5px] transition-colors duration-500 ${
                    isActive 
                      ? (isRejectedStep ? 'bg-red-500 border-red-500' : 'bg-[#0A0A0A] border-[#0A0A0A]') 
                      : 'bg-white border-[#0A0A0A]/20'
                  }`} />
                </div>
                <span className={`text-[9px] uppercase tracking-[0.1em] font-bold ${
                  isActive ? (isRejectedStep ? 'text-red-500' : 'text-[#0A0A0A]') : 'text-[#0A0A0A]/30'
                }`}>
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. SPACIOUS ITEM DETAILS (Full Width) */}
      <div className="bg-white p-6 md:p-10 border border-[#0A0A0A]/10 mb-8 shadow-sm">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-8 flex items-center gap-2">
          <Package size={14} className="text-[#0A3622]" /> Item Details ({displayItems.length})
        </h2>
        
        <div className="flex flex-col gap-10">
          {displayItems.map((item: any, idx: number) => (
            <div key={idx} className="flex flex-col md:flex-row gap-8 border-b border-[#0A0A0A]/5 pb-10 last:border-0 last:pb-0">
              {/* Image */}
              <div className="w-full md:w-40 aspect-[3/4] bg-[#FAFAFA] border border-[#0A0A0A]/5 flex-shrink-0 rounded-sm overflow-hidden">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
              </div>
              
              {/* Info */}
              <div className="flex flex-col flex-1 justify-center">
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-6">
                  <div>
                    <span className="block text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A3622]/60 mb-2">
                      Sold by {item.brandName || "Harisha Designers"}
                    </span>
                    <h3 className="text-base md:text-lg font-medium text-[#0F1C16] uppercase tracking-wide leading-snug mb-2">
                      {item.title}
                    </h3>
                    <span className="text-[9px] text-[#0A0A0A]/40 uppercase tracking-widest">
                      ID: {item.productId}
                    </span>
                  </div>
                  <div className="text-left md:text-right">
                    <span className="text-xl font-light text-[#0A0A0A]">₹{Number(item.price).toLocaleString('en-IN')}</span>
                  </div>
                </div>
                
                {/* Clean Horizontal Specs Row */}
                <div className="flex flex-wrap items-center gap-8 border-t border-b border-[#0A0A0A]/5 py-4 mb-6">
                  <div className="flex flex-col gap-1">
                    <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Size</span>
                    <span className="text-xs font-bold text-[#0A0A0A] uppercase tracking-wider">{item.size}</span>
                  </div>
                  {item.color && item.color !== "Standard" && (
                    <div className="flex flex-col gap-1">
                      <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Shade</span>
                      <span className="text-xs font-bold text-[#0A0A0A] uppercase tracking-wider">{item.color}</span>
                    </div>
                  )}
                  <div className="flex flex-col gap-1">
                    <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Quantity</span>
                    <span className="text-xs font-bold text-[#0A0A0A] uppercase tracking-wider">{item.quantity || 1}</span>
                  </div>
                </div>

                <Link 
                  href={`/product/${item.productId}`} 
                  className="w-max px-6 py-3 border border-[#0A3622]/20 text-[#0A3622] hover:bg-[#0A3622] hover:text-white transition-all text-[9px] font-bold uppercase tracking-[0.2em] rounded-sm flex items-center gap-2"
                >
                  View Product <ExternalLink size={12} />
                </Link>
              </div>
            </div>
          ))}
        </div>
        
        <div className="flex justify-between items-end pt-8 mt-4 border-t border-[#0A0A0A]/10">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Total Amount Paid</span>
          <span className="text-2xl md:text-3xl font-light tracking-wide text-[#0A0A0A]">
            ₹{(order.totalAmount || 0).toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* 3. ORDER META DATA GRID (3 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Shipping */}
        <div className="bg-white p-6 border border-[#0A0A0A]/10 shadow-sm flex flex-col h-full">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-5 flex items-center gap-2 border-b border-[#0A0A0A]/5 pb-3">
            <MapPin size={14} className="text-[#0A3622]" /> Shipping
          </h2>
          <div className="text-[10px] leading-relaxed tracking-wider text-[#0A0A0A]/80 uppercase flex-1">
            <span className="font-bold text-[#0A0A0A] block mb-2">{order.deliveryAddress?.fullName}</span>
            {order.deliveryAddress?.houseNumber}, {order.deliveryAddress?.street} <br/>
            {order.deliveryAddress?.district}, {order.deliveryAddress?.state} <br/>
            {order.deliveryAddress?.pincode}
          </div>
        </div>

        {/* Logistics or Return Protocol */}
        {isReturnFlow ? (
          <div className="bg-white p-6 border border-[#0A0A0A]/10 shadow-sm flex flex-col h-full">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-5 flex items-center gap-2 border-b border-[#0A0A0A]/5 pb-3">
              <AlertTriangle size={14} className="text-[#F2A900]" /> Returns
            </h2>
            <div className="flex flex-col gap-3 flex-1">
              <div>
                <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Reason</span>
                <span className="text-[10px] font-bold text-[#0A0A0A] uppercase tracking-wide">{order.returnDetails?.reason || "Not Specified"}</span>
              </div>
              <div className={`mt-auto p-3 border flex items-center gap-2 ${
                currentStatus === 'return approved' ? 'bg-[#0A3622]/5 border-[#0A3622]/20 text-[#0A3622]' :
                currentStatus === 'return rejected' ? 'bg-red-500/5 border-red-500/20 text-red-600' :
                'bg-[#F2A900]/5 border-[#F2A900]/20 text-[#F2A900]'
              }`}>
                {currentStatus === 'return approved' ? <CheckCircle2 size={14} /> : currentStatus === 'return rejected' ? <X size={14} /> : <Clock size={14} />}
                <span className="text-[9px] font-bold uppercase tracking-[0.15em]">
                  {currentStatus === 'return requested' ? 'Under Review' : 
                   currentStatus === 'return approved' ? 'Approved' : 'Rejected'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white p-6 border border-[#0A0A0A]/10 shadow-sm flex flex-col h-full">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-5 flex items-center gap-2 border-b border-[#0A0A0A]/5 pb-3">
              <Clock size={14} className="text-[#0A3622]" /> Logistics
            </h2>
            <div className="flex flex-col gap-4 flex-1">
              <div>
                <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Courier</span>
                <span className="text-[10px] tracking-widest text-[#0A0A0A] uppercase font-bold">Delhivery Surface</span>
              </div>
              <div>
                <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Tracking (AWB)</span>
                <span className="text-[10px] tracking-widest text-[#0A3622] uppercase font-bold break-all">{order.awb || "PENDING"}</span>
              </div>
            </div>
          </div>
        )}

        {/* Payment */}
        <div className="bg-white p-6 border border-[#0A0A0A]/10 shadow-sm flex flex-col h-full">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-5 flex items-center gap-2 border-b border-[#0A0A0A]/5 pb-3">
            <Receipt size={14} className="text-[#0A3622]" /> Payment
          </h2>
          <div className="flex flex-col flex-1">
            <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-2">Transaction ID (TXN)</span>
            <span className="text-[9px] tracking-widest text-[#0A0A0A] uppercase font-mono bg-[#FAFAFA] p-2 border border-[#0A0A0A]/10 break-all rounded-sm">
              {order.razorpayPaymentId || "N/A"}
            </span>
          </div>
        </div>

      </div>

    </motion.div>
  );
}