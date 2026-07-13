"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { db } from "@/lib/firebase";
import { collectionGroup, getDocs, doc, updateDoc, query } from "firebase/firestore";
import { Loader2, CheckCircle2, Clock, Archive, AlertTriangle, Image as ImageIcon, X, Check, Eye, Package, XCircle } from "lucide-react";

// --- SMART DATE HELPER (Fixes the toMillis Error) ---
const getTime = (dateVal: any) => {
  if (!dateVal) return 0;
  if (typeof dateVal.toMillis === 'function') return dateVal.toMillis();
  return new Date(dateVal).getTime();
};

// --- INTERACTIVE ITEM DISPLAY COMPONENT ---
function OrderedItemDisplay({ item }: { item: any }) {
  const getAllImages = () => {
    let imgs: string[] = [];
    if (item.image && typeof item.image === 'string') imgs.push(item.image);
    if (item.productImage && typeof item.productImage === 'string') imgs.push(item.productImage);
    if (item.images && Array.isArray(item.images)) imgs = [...imgs, ...item.images];
    
    if (item.variants && Array.isArray(item.variants)) {
      item.variants.forEach((v: any) => {
        if (v.images && Array.isArray(v.images)) {
          imgs = [...imgs, ...v.images];
        }
      });
    }
    return Array.from(new Set(imgs)).filter(Boolean);
  };

  const allImages = getAllImages();
  const [mainImage, setMainImage] = useState<string | null>(allImages.length > 0 ? allImages[0] : null);

  const title = item.title || item.productTitle || "Untitled Product";
  const brand = item.brandName || item.brand || "Harisha Designers";
  const size = item.size || "STD";
  const quantity = item.quantity || 1;
  const price = item.price || item.pricing?.offerPrice || 0;
  const color = item.color || item.colorName || (item.variants && item.variants.length > 0 ? item.variants[0].colorName : "Standard");

  return (
    <div className="flex flex-col lg:flex-row gap-8 p-8 border border-[#0A0A0A]/10 bg-white shadow-sm mb-8 last:mb-0">
      
      {/* LEFT: Massive Image Gallery */}
      <div className="w-full lg:w-1/2 flex flex-col gap-4">
        <div className="w-full aspect-[3/4] bg-[#FAFAFA] border border-[#0A0A0A]/10 flex items-center justify-center overflow-hidden">
          {mainImage ? (
            <img src={mainImage} alt={title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
          ) : (
            <div className="flex flex-col items-center gap-4 text-[#0A0A0A]/20">
              <ImageIcon size={64} strokeWidth={1} />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">No Assets Found</span>
            </div>
          )}
        </div>
        
        {allImages.length > 1 && (
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
            {allImages.map((img, idx) => (
              <button 
                key={idx} 
                onClick={() => setMainImage(img)} 
                className={`shrink-0 w-20 h-24 sm:w-24 sm:h-32 border-2 transition-all ${
                  mainImage === img ? 'border-[#0A0A0A]' : 'border-transparent opacity-50 hover:opacity-100'
                }`}
              >
                <img src={img} className="w-full h-full object-cover" alt={`${title} variant ${idx}`} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* RIGHT: Deep Details */}
      <div className="w-full lg:w-1/2 flex flex-col">
        <div className="border-b border-[#0A0A0A]/10 pb-6 mb-6">
          <h3 className="text-2xl sm:text-3xl font-light tracking-[0.1em] text-[#0A0A0A] uppercase mb-2 leading-tight">
            {title}
          </h3>
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 bg-[#0A0A0A]/5 px-3 py-1.5 rounded-sm inline-block">
            {brand}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-y-8 gap-x-6">
          <div>
            <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-2">Variant / Color</span>
            <span className="text-sm font-bold tracking-widest text-[#0A0A0A] uppercase">{color}</span>
          </div>
          <div>
            <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-2">Selected Size</span>
            <span className="text-sm font-bold tracking-widest text-[#0A0A0A] uppercase">{size}</span>
          </div>
          <div>
            <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-2">Quantity Ordered</span>
            <span className="text-sm font-bold tracking-widest text-[#0A0A0A] uppercase">{quantity} Units</span>
          </div>
          <div>
            <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-2">Unit Price</span>
            <span className="text-sm font-bold tracking-widest text-[#0A0A0A] uppercase">₹{Number(price).toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="mt-auto pt-8 border-t border-[#0A0A0A]/10 flex justify-between items-end">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Item Subtotal</span>
          <span className="text-3xl sm:text-4xl font-light tracking-wider text-[#0A0A0A]">
            ₹{Number(price * quantity).toLocaleString('en-IN')}
          </span>
        </div>
      </div>
    </div>
  );
}


// --- INDIVIDUAL ORDER CARD COMPONENT (WITH LUXURY SIZING) ---
function OrderCard({ 
  order, 
  onDispatch, 
  onProcessReturn,
  onMarkDelivered,
  activeTab,
  collabName
}: { 
  order: any, 
  onDispatch: (id: string, uid: string, awb: string, date: string) => void,
  onProcessReturn: (id: string, uid: string, action: "APPROVE" | "REJECT") => void,
  onMarkDelivered: (id: string, uid: string) => void,
  activeTab: string,
  collabName: string
}) {
  const [awbInput, setAwbInput] = useState(order.awb && order.awb !== "PENDING" ? order.awb : "");
  const [dateInput, setDateInput] = useState(order.expectedDelivery ? new Date(order.expectedDelivery).toISOString().split('T')[0] : "");
  const [isUpdating, setIsUpdating] = useState(false);
  const [showEvidence, setShowEvidence] = useState(false);
  const [expandedImage, setExpandedImage] = useState<string | null>(null);
  
  const [showProducts, setShowProducts] = useState(false);

  // --- CRITICAL B2B LOGIC: Only count items owned by THIS specific collab ---
  const myItems = order.items ? order.items.filter((i: any) => i.brandName === collabName) : [order];
  const itemsString = `${myItems.length} ITEM(S) TO FULFILL`;

  const handleUpdate = async () => {
    if (!awbInput || !dateInput) {
      alert("Please enter both an AWB number and an Expected Delivery Date.");
      return;
    }
    setIsUpdating(true);
    await onDispatch(order.id, order.userId, awbInput, dateInput);
    setIsUpdating(false);
  }

  const isDispatched = order.status === "Dispatched" || order.status === "dispatched";
  const isDelivered = order.status === "Delivered" || order.status === "delivered";
  const isReturnRequested = order.status === "Return Requested" || order.status === "return_requested";
  const isReturnApproved = order.status === "Return Approved" || order.status === "return_approved";
  const isReturnRejected = order.status === "Return Rejected" || order.status === "return_rejected";

  return (
    <>
      <div className="bg-white border border-[#0A0A0A]/10 shadow-sm flex flex-col mb-6 transition-all hover:shadow-[0_4px_20px_rgba(10,10,10,0.03)]">
        
        {/* Card Header */}
        <div className="flex justify-between items-start p-6 border-b border-[#0A0A0A]/5 bg-[#FAFAFA]/50">
          <div>
            <div className="flex items-center gap-4 mb-2">
              <h4 className="text-sm font-medium tracking-widest text-[#0A0A0A] uppercase">
                {order.id}
              </h4>
              <button 
                onClick={() => setShowProducts(true)}
                className="flex items-center gap-2 px-3 py-1.5 bg-[#0A0A0A] border border-[#0A0A0A] text-white text-[8px] font-bold uppercase tracking-widest hover:bg-[#1A1A1A] transition-colors rounded-sm shadow-sm"
              >
                <Eye size={12} strokeWidth={2} /> View Products
              </button>
            </div>
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">
              PLACED: {new Date(getTime(order.createdAt)).toLocaleDateString('en-IN')} • {itemsString}
            </p>
          </div>

          {/* Dynamic Status Badges */}
          <div className="shrink-0">
            {isReturnRejected && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50/50 border border-red-100 text-red-600 rounded-sm">
                <XCircle size={12} strokeWidth={2.5} />
                <span className="text-[8px] font-bold uppercase tracking-[0.15em]">RETURN REJECTED</span>
              </div>
            )}
            {isDelivered && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0A3622]/5 border border-[#0A3622]/10 text-[#0A3622] rounded-sm">
                <CheckCircle2 size={12} strokeWidth={2.5} />
                <span className="text-[8px] font-bold uppercase tracking-[0.15em]">DELIVERED</span>
              </div>
            )}
            {isReturnApproved && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0A3622]/5 border border-[#0A3622]/10 text-[#0A3622] rounded-sm">
                <CheckCircle2 size={12} strokeWidth={2.5} />
                <span className="text-[8px] font-bold uppercase tracking-[0.15em]">RETURN APPROVED</span>
              </div>
            )}
            {isReturnRequested && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F2A900]/5 border border-[#F2A900]/20 text-[#F2A900] rounded-sm">
                <AlertTriangle size={12} strokeWidth={2.5} />
                <span className="text-[8px] font-bold uppercase tracking-[0.15em]">RETURN REQUESTED</span>
              </div>
            )}
            {(!isReturnRejected && !isDelivered && !isReturnApproved && !isReturnRequested) && (
               <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 text-gray-600 rounded-sm">
                 <Clock size={12} strokeWidth={2.5} />
                 <span className="text-[8px] font-bold uppercase tracking-[0.15em]">{order.status || 'PENDING'}</span>
               </div>
            )}
          </div>
        </div>

        {/* Card Body Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3">
          
          <div className="p-6 border-b lg:border-b-0 lg:border-r border-[#0A0A0A]/5 flex flex-col justify-center">
            <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-2">Customer Details</span>
            <span className="text-xs font-bold tracking-[0.1em] text-[#0A0A0A] uppercase mb-1">{order.deliveryAddress?.fullName || order.customerName}</span>
            <span className="text-[10px] tracking-wider text-[#0A0A0A]/60">+91 {order.deliveryAddress?.mobileNumber || order.customerPhone}</span>
          </div>

          <div className="p-6 border-b lg:border-b-0 lg:border-r border-[#0A0A0A]/5 flex flex-col justify-center">
            <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-2">Delivery Address</span>
            <span className="text-[11px] tracking-wide text-[#0A0A0A] uppercase leading-relaxed mb-1 truncate">
              {order.deliveryAddress?.houseNumber || order.shippingAddress?.addressLine1}, {order.deliveryAddress?.street}
            </span>
            <span className="text-[11px] tracking-wide text-[#0A0A0A] uppercase">
              {order.deliveryAddress?.district || order.shippingAddress?.city}, {order.deliveryAddress?.pincode || order.shippingAddress?.pincode}
            </span>
          </div>

          <div className="p-6 bg-[#0F1C16]/[0.02] flex items-center justify-center">
            
            {activeTab === "CURRENT" && (
              <div className="w-full flex flex-col gap-4">
                <div className="w-full bg-white border border-[#0A0A0A]/10 p-5 flex gap-4 shadow-sm">
                  <div className="w-1/2">
                    <label className="block text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-2">Manual AWB / Tracking</label>
                    <input 
                      type="text" 
                      value={awbInput}
                      onChange={(e) => setAwbInput(e.target.value)}
                      className="w-full border-b border-[#0A0A0A]/20 pb-2 text-[11px] font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] transition-colors bg-transparent uppercase"
                    />
                  </div>
                  <div className="w-1/2">
                    <label className="block text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-2">Expected Date</label>
                    <input 
                      type="date" 
                      value={dateInput}
                      onChange={(e) => setDateInput(e.target.value)}
                      className="w-full border-b border-[#0A0A0A]/20 pb-2 text-[11px] font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] transition-colors bg-transparent uppercase"
                    />
                  </div>
                </div>
                <button 
                  onClick={handleUpdate}
                  disabled={isUpdating}
                  className="w-full bg-[#0A0A0A] text-white py-3.5 text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A3622] transition-colors disabled:opacity-50 rounded-sm shadow-md"
                >
                  {isUpdating ? "Transmitting..." : "Dispatch Protocol"}
                </button>
              </div>
            )}

            {activeTab === "DISPATCHED" && !isDelivered && (
              <div className="w-full flex flex-col gap-4">
                <div className="w-full bg-white/50 border border-[#0A0A0A]/10 p-5 flex gap-4">
                  <div className="w-1/2">
                    <label className="block text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 mb-2">Tracking AWB</label>
                    <input type="text" disabled value={order.awb || order.trackingAWB} className="w-full border-b border-[#0A0A0A]/10 pb-2 text-[11px] text-[#0A0A0A]/60 bg-transparent uppercase" />
                  </div>
                  <div className="w-1/2">
                    <label className="block text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 mb-2">Expected Delivery</label>
                    <input type="text" disabled value={order.expectedDelivery ? new Date(order.expectedDelivery).toLocaleDateString() : 'N/A'} className="w-full border-b border-[#0A0A0A]/10 pb-2 text-[11px] text-[#0A0A0A]/60 bg-transparent uppercase" />
                  </div>
                </div>
                <button 
                  onClick={() => onMarkDelivered(order.id, order.userId)}
                  className="w-full bg-[#0A3622] text-white py-3.5 text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#062115] transition-colors flex items-center justify-center gap-2 rounded-sm shadow-md"
                >
                  <CheckCircle2 size={14} /> Mark as Delivered
                </button>
              </div>
            )}

            {activeTab === "DISPATCHED" && isDelivered && (
              <div className="w-full h-full min-h-[60px] border border-[#0A0A0A]/5 bg-white/50 flex items-center justify-center py-4">
                 <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]">Package Delivered Successfully</span>
              </div>
            )}

            {activeTab === "RETURNS" && isReturnRequested && (
              <div className="w-full flex flex-col gap-4">
                <div className="w-full bg-white border border-[#0A0A0A]/10 p-5 shadow-sm">
                  <div className="flex justify-between items-end">
                    <div>
                      <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#F2A900] mb-2">Replacement Reason</span>
                      <span className="block text-xs font-bold text-[#0A0A0A] uppercase tracking-wide">
                        {order.returnDetails?.reason || "Reason Not Specified"}
                      </span>
                    </div>
                    <button 
                      onClick={() => setShowEvidence(true)}
                      className="flex items-center gap-2 text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] hover:text-[#0A3622] transition-colors pb-0.5"
                    >
                      <Eye size={14} /> Review
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-1">
                  <button 
                    onClick={() => onProcessReturn(order.id, order.userId, "REJECT")}
                    className="w-full bg-white border border-[#0A0A0A]/10 text-[#0A0A0A] py-3.5 text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors flex items-center justify-center gap-2 rounded-sm"
                  >
                    <X size={14} /> Reject
                  </button>
                  <button 
                    onClick={() => onProcessReturn(order.id, order.userId, "APPROVE")}
                    className="w-full bg-[#0A0A0A] text-white py-3.5 text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A3622] transition-colors flex items-center justify-center gap-2 rounded-sm shadow-md"
                  >
                    <Check size={14} /> Approve
                  </button>
                </div>
              </div>
            )}

            {activeTab === "APPROVED_RETURNS" && (
              <div className="w-full h-full bg-white border border-[#0A0A0A]/10 py-6 px-4 flex flex-col items-center justify-center text-center shadow-sm">
                <CheckCircle2 size={16} className="text-[#0A3622] mb-3" />
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-1.5">Replacement Approved</span>
                <span className="text-[10px] text-[#0A0A0A]/50 uppercase tracking-widest">Awaiting warehouse receipt of original item.</span>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* --- MASSIVE PRODUCT VIEWER MODAL --- */}
      <AnimatePresence>
        {showProducts && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-[#0A0A0A]/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#FAFAFA] w-full max-w-5xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden border border-white/10 rounded-sm"
            >
              <div className="bg-[#0A0A0A] text-white px-8 py-6 flex justify-between items-center shrink-0">
                <div>
                  <h2 className="text-sm font-light tracking-[0.2em] uppercase flex items-center gap-3">
                    <Package size={16} /> Required Fulfillment Items
                  </h2>
                  <p className="text-[9px] font-bold tracking-[0.2em] text-white/50 mt-1 uppercase">Order ID: {order.id}</p>
                </div>
                <button onClick={() => setShowProducts(false)} className="text-white/50 hover:text-white transition-colors bg-white/5 p-2 rounded-full">
                  <X size={20} />
                </button>
              </div>

              <div className="overflow-y-auto custom-scrollbar p-6 md:p-8 flex flex-col bg-[#FAFAFA]">
                {myItems.map((item: any, idx: number) => (
                  <OrderedItemDisplay key={idx} item={item} />
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- EVIDENCE VIEWER MODAL --- */}
      <AnimatePresence>
        {showEvidence && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0A0A]/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#FDFDFB] w-full max-w-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden relative border border-white/10 rounded-sm"
            >
              <div className="bg-[#0A0A0A] text-white p-6 flex justify-between items-center shrink-0">
                <div>
                  <h2 className="text-sm font-light tracking-[0.2em] uppercase flex items-center gap-2">
                    <Eye size={16} /> Evidence Review
                  </h2>
                  <p className="text-[8px] font-bold tracking-[0.2em] text-white/50 mt-1 uppercase">Order ID: {order.id}</p>
                </div>
                <button onClick={() => setShowEvidence(false)} className="text-white/50 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 md:p-8 overflow-y-auto flex flex-col gap-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-8 border-b border-[#0A0A0A]/10">
                  <div>
                    <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-2">Stated Reason</span>
                    <span className="text-sm font-medium text-[#0A0A0A] uppercase tracking-wide">
                      {order.returnDetails?.reason || "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-2">Customer Message</span>
                    <span className="text-xs text-[#0A0A0A]/80 uppercase tracking-wide leading-relaxed">
                      {order.returnDetails?.message || "No additional comments provided."}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-6">
                    <ImageIcon size={14} className="text-[#0A0A0A]" />
                    <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
                      Photography ({order.returnDetails?.imageCount || 0})
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {order.returnDetails?.images && order.returnDetails.images.length > 0 ? (
                      order.returnDetails.images.map((imgStr: string, i: number) => (
                        <div 
                          key={i} 
                          onClick={() => setExpandedImage(imgStr)}
                          className="aspect-square bg-[#FAFAFA] border border-[#0A0A0A]/10 overflow-hidden cursor-zoom-in hover:border-[#0A3622] hover:shadow-lg transition-all relative group rounded-sm"
                        >
                          <img src={imgStr} alt={`Evidence ${i+1}`} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-[#0A0A0A]/0 group-hover:bg-[#0A0A0A]/20 transition-colors flex items-center justify-center">
                             <Eye className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" size={24} />
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-full py-10 border border-dashed border-[#0A0A0A]/20 flex flex-col items-center justify-center text-[#0A0A0A]/30 bg-white">
                        <ImageIcon size={24} className="mb-2" />
                        <span className="text-[8px] font-bold uppercase tracking-[0.2em]">No Evidence Uploaded</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-[#0A0A0A]/10 bg-[#FAFAFA] shrink-0 grid grid-cols-2 gap-4">
                <button
                  onClick={() => {
                    onProcessReturn(order.id, order.userId, "REJECT");
                    setShowEvidence(false);
                  }}
                  className="w-full bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors flex items-center justify-center gap-2 shadow-sm rounded-sm"
                >
                  <X size={14} /> Reject Replacement
                </button>
                <button
                  onClick={() => {
                    onProcessReturn(order.id, order.userId, "APPROVE");
                    setShowEvidence(false);
                  }}
                  className="w-full bg-[#0A0A0A] text-white py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A3622] transition-colors flex items-center justify-center gap-2 shadow-xl rounded-sm"
                >
                  <Check size={14} /> Approve Replacement
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- FULL SCREEN LIGHTBOX FOR IMAGES --- */}
      <AnimatePresence>
        {expandedImage && (
          <div 
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-[#0A0A0A]/95 backdrop-blur-md cursor-zoom-out"
            onClick={() => setExpandedImage(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full h-full max-w-6xl max-h-[90vh] flex flex-col items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full flex justify-end mb-4">
                <button 
                  onClick={() => setExpandedImage(null)} 
                  className="text-white/50 hover:text-white transition-colors bg-[#0A0A0A]/50 p-2 rounded-full backdrop-blur-sm"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="w-full h-full overflow-hidden flex items-center justify-center">
                <img 
                  src={expandedImage} 
                  alt="Expanded Image" 
                  className="max-w-full max-h-full object-contain shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-sm" 
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

// --- MAIN COLLAB PAGE DASHBOARD ---
export default function CollabOrdersDashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"CURRENT" | "DISPATCHED" | "RETURNS" | "APPROVED_RETURNS">("CURRENT");
  const [collabName, setCollabName] = useState("");

  const fetchOrders = async () => {
    try {
      const storedBrand = localStorage.getItem("collab_name");
      if (!storedBrand) {
        setLoading(false);
        return;
      }
      setCollabName(storedBrand);

      const ordersQuery = query(collectionGroup(db, "orders"));
      const querySnapshot = await getDocs(ordersQuery);
      
      const allOrders = querySnapshot.docs.map(docSnap => ({
        id: docSnap.id,
        userId: docSnap.ref.parent.parent?.id, 
        ...docSnap.data()
      }));

      // B2B LOGIC: Filter orders for this specific Collaborator
      const myOrders = allOrders.filter(order => {
        if (order.items && Array.isArray(order.items)) {
          return order.items.some((item: any) => item.brandName === storedBrand);
        }
        return order.brandName === storedBrand || order.brand === storedBrand;
      });

      // --- CRITICAL DATE FIX: Use the smart getTime helper ---
      myOrders.sort((a, b) => getTime(b.createdAt) - getTime(a.createdAt));
      setOrders(myOrders);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleManualDispatch = async (orderId: string, userId: string, awb: string, dateStr: string) => {
    try {
      const orderRef = doc(db, "users", userId, "orders", orderId);
      const isoDate = new Date(dateStr).toISOString();

      await updateDoc(orderRef, {
        awb: awb,
        expectedDelivery: isoDate,
        status: "Dispatched" 
      });

      // --- AUTOMATICALLY ROUTE TO DISPATCHED TAB AFTER UPDATE ---
      await fetchOrders();
      setActiveTab("DISPATCHED");
      
    } catch (error) {
      console.error("Error updating order:", error);
      alert("Failed to execute dispatch update.");
    }
  };

  const handleMarkDelivered = async (orderId: string, userId: string) => {
    try {
      const orderRef = doc(db, "users", userId, "orders", orderId);
      await updateDoc(orderRef, { status: "Delivered" });
      fetchOrders();
    } catch (error) {
      console.error("Error marking as delivered:", error);
      alert("Failed to update status.");
    }
  };

  const handleProcessReturn = async (orderId: string, userId: string, action: "APPROVE" | "REJECT") => {
    try {
      const orderRef = doc(db, "users", userId, "orders", orderId);
      const newStatus = action === "APPROVE" ? "Return Approved" : "Return Rejected";

      await updateDoc(orderRef, {
        status: newStatus,
        "returnDetails.processedAt": new Date().toISOString(),
        "returnDetails.status": action
      });

      fetchOrders();
    } catch (error) {
      console.error("Error processing return:", error);
      alert("Failed to process return protocol.");
    }
  };

  // Filter Logic mapped to UI Tabs
  const filteredOrders = orders.filter(order => {
    switch (activeTab) {
      case "CURRENT":
        return order.status === "Confirmed" || order.status === "Processing" || order.status === "Return Rejected" || order.status === "pending" || !order.status;
      case "DISPATCHED":
        return order.status === "Dispatched" || order.status === "dispatched" || order.status === "Delivered" || order.status === "delivered";
      case "RETURNS":
        return order.status === "Return Requested" || order.status === "return_requested";
      case "APPROVED_RETURNS":
        return order.status === "Return Approved" || order.status === "return_approved";
      default:
        return false;
    }
  });

  const pendingCount = orders.filter(o => o.status === "Confirmed" || o.status === "Processing" || o.status === "Return Rejected" || o.status === "pending" || !o.status).length;
  const dispatchedCount = orders.filter(o => o.status === "Dispatched" || o.status === "dispatched" || o.status === "Delivered" || o.status === "delivered").length;

  if (loading) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center text-[#0A0A0A]/40 pb-32">
        <Loader2 size={32} className="animate-spin mb-4" />
        <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Syncing Vendor Logistics...</span>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} 
      className="max-w-[1400px] w-full"
    >
      {/* 1. PAGE HEADER */}
      <header className="mb-12 flex justify-between items-end">
        <div>
          <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] uppercase mb-4 text-[#0A0A0A]">
            Order Operations
          </h2>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Manage Live Orders & Logistics for {collabName}
          </p>
        </div>
        <div className="flex gap-12 text-right">
          <div className="flex flex-col items-end">
            <span className="text-3xl font-light text-[#0A0A0A] mb-1">{pendingCount}</span>
            <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Pending Dispatch</span>
          </div>
          <div className="flex flex-col items-end border-l border-[#0A0A0A]/10 pl-12">
            <span className="text-3xl font-light text-[#0A0A0A] mb-1">{dispatchedCount}</span>
            <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Total Dispatched</span>
          </div>
        </div>
      </header>

      {/* 2. NAVIGATION TABS */}
      <div className="flex gap-8 border-b border-[#0A0A0A]/10 mb-8 overflow-x-auto no-scrollbar">
        {[
          { id: "CURRENT", label: "CURRENT ORDERS" },
          { id: "DISPATCHED", label: "DISPATCHED ORDERS" },
          { id: "RETURNS", label: "RETURN REQUESTS" },
          { id: "APPROVED_RETURNS", label: "APPROVED RETURNS" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-4 text-[9px] font-bold uppercase tracking-[0.2em] transition-colors relative whitespace-nowrap ${
              activeTab === tab.id ? "text-[#0A0A0A]" : "text-[#0A0A0A]/30 hover:text-[#0A0A0A]/60"
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <motion.div 
                layoutId="activeTabIndicator"
                className="absolute bottom-0 left-0 w-full h-[1px] bg-[#0A0A0A]"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
          </button>
        ))}
      </div>

      {/* 3. ORDER LIST RENDERING */}
      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          {filteredOrders.length === 0 ? (
            /* EMPTY STATE */
            <motion.div 
              key="empty"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="w-full py-32 border border-dashed border-[#0A0A0A]/20 flex flex-col items-center justify-center bg-white/50 rounded-sm"
            >
              <Package size={24} strokeWidth={1} className="text-[#0A0A0A]/30 mb-4" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                {activeTab === "RETURNS" || activeTab === "APPROVED_RETURNS" 
                  ? "No Return Protocols Initiated." 
                  : "No Orders in this Category."}
              </span>
            </motion.div>
          ) : (
            /* ORDER CARDS */
            <motion.div 
              key="list"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col gap-2"
            >
              {filteredOrders.map((order) => (
                <OrderCard 
                  key={order.id} 
                  order={order} 
                  onDispatch={handleManualDispatch} 
                  onProcessReturn={handleProcessReturn}
                  onMarkDelivered={handleMarkDelivered}
                  activeTab={activeTab}
                  collabName={collabName}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </motion.div>
  );
}