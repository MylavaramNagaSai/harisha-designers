"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { collectionGroup, getDocs, getDoc, doc, setDoc, query } from "firebase/firestore";
import { Loader2, CheckCircle2, Clock, AlertTriangle, Image as ImageIcon, X, Check, Eye, Package, XCircle, ChevronLeft, ChevronRight } from "lucide-react";

const getTime = (dateVal: any) => {
  if (!dateVal) return 0;
  if (typeof dateVal.toMillis === 'function') return dateVal.toMillis();
  return new Date(dateVal).getTime();
};

// --- ADVANCED INTERACTIVE ITEM DISPLAY (WITH SLIDER) ---
function OrderedItemDisplay({ item, onImageClick }: { item: any, onImageClick: (imgUrl: string) => void }) {
  const [allImages, setAllImages] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoadingImages, setIsLoadingImages] = useState(true);

  useEffect(() => {
    const fetchFullProductGallery = async () => {
      let imgs: string[] = [];
      if (item.image) imgs.push(item.image);

      if (item.productId && item.productId !== "CART_ORDER") {
        try {
          const firebaseModule = await import("@/lib/firebase") as any;
          const db = firebaseModule.db;

          const productRef = doc(db, "products", item.productId);
          const productSnap = await getDoc(productRef);
          
          if (productSnap.exists()) {
            const productData = productSnap.data();
            if (productData.images && Array.isArray(productData.images)) {
              imgs = [...imgs, ...productData.images];
            }
            if (productData.variants && Array.isArray(productData.variants)) {
              productData.variants.forEach((v: any) => {
                if (v.images && Array.isArray(v.images)) {
                  imgs = [...imgs, ...v.images];
                }
              });
            }
          }
        } catch (error) {
          console.error("Failed to fetch extra product images", error);
        }
      }
      setAllImages(Array.from(new Set(imgs)).filter(Boolean));
      setIsLoadingImages(false);
    };

    fetchFullProductGallery();
  }, [item]);

  const mainImage = allImages.length > 0 ? allImages[currentIndex] : null;

  const title = item.title || item.productTitle || "Untitled Product";
  const brand = item.brandName || item.brand || "Harisha Designers";
  const size = item.size || "STD";
  const quantity = item.quantity || 1;
  const price = item.price || item.pricing?.offerPrice || 0;
  const color = item.color || item.colorName || "Standard";

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 md:gap-8 p-5 md:p-8 border-b border-[#0A0A0A]/10 bg-white last:border-b-0 rounded-sm">
      <div className="w-full md:w-[200px] shrink-0 flex flex-col gap-3">
        <div 
          onClick={() => mainImage && onImageClick(mainImage)}
          className="w-full aspect-[3/4] bg-[#FAFAFA] border border-[#0A0A0A]/10 flex items-center justify-center overflow-hidden rounded-sm relative group cursor-zoom-in shadow-sm"
        >
          {isLoadingImages ? (
            <Loader2 className="animate-spin text-[#0A0A0A]/20" size={24} />
          ) : mainImage ? (
            <>
              <img src={mainImage} alt={title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-[#0A0A0A]/0 group-hover:bg-[#0A0A0A]/10 transition-colors flex items-center justify-center">
                <Eye className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" size={32} />
              </div>
              {allImages.length > 1 && (
                <>
                  <button onClick={handlePrev} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 hover:bg-white text-[#0A0A0A] flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-md z-10">
                    <ChevronLeft size={16} />
                  </button>
                  <button onClick={handleNext} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 hover:bg-white text-[#0A0A0A] flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-md z-10">
                    <ChevronRight size={16} />
                  </button>
                </>
              )}
            </>
          ) : (
            <ImageIcon size={32} className="text-[#0A0A0A]/20" strokeWidth={1} />
          )}
        </div>
        {allImages.length > 1 && (
          <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1">
            {allImages.map((img, idx) => (
              <button
                key={idx}
                onClick={(e) => { e.stopPropagation(); setCurrentIndex(idx); }}
                className={`shrink-0 w-12 aspect-[3/4] border transition-all rounded-sm overflow-hidden ${
                  currentIndex === idx ? 'border-[#0A0A0A] shadow-sm scale-105' : 'border-[#0A0A0A]/10 opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} className="w-full h-full object-cover" alt={`Thumbnail ${idx}`} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-start">
        <div className="mb-6">
          <span className="inline-block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/60 mb-2 border border-[#0A0A0A]/10 px-2 py-1 rounded-sm bg-[#FAFAFA]">
            {brand}
          </span>
          <h3 className="text-base md:text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4 md:mb-6 leading-snug">
            {title}
          </h3>

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-y-4 gap-x-4 md:gap-x-6 bg-[#FAFAFA] p-4 border border-[#0A0A0A]/5 rounded-sm">
            <div>
              <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Color Shade</span>
              <span className="text-[9px] md:text-[10px] font-bold tracking-widest text-[#0A0A0A] uppercase truncate block">{color}</span>
            </div>
            <div>
              <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Size</span>
              <span className="text-[9px] md:text-[10px] font-bold tracking-widest text-[#0A0A0A] uppercase">{size}</span>
            </div>
            <div>
              <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Quantity Required</span>
              <span className="text-[9px] md:text-[10px] font-bold tracking-widest text-[#0A0A0A] uppercase">{quantity} Units</span>
            </div>
            <div>
              <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Unit Price</span>
              <span className="text-[9px] md:text-[10px] font-bold tracking-widest text-[#0A0A0A] uppercase">₹{Number(price).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        <div className="mt-auto flex justify-between items-end pt-5 border-t border-[#0A0A0A]/10">
          <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50">Item Subtotal</span>
          <span className="text-lg md:text-xl font-light tracking-wider text-[#0A0A0A]">
            ₹{Number(price * quantity).toLocaleString('en-IN')}
          </span>
        </div>
      </div>
    </div>
  );
}

// --- ORDER CARD COMPONENT ---
function OrderCard({ 
  order, 
  onDispatch, 
  onProcessReturn,
  onMarkDelivered,
  activeTab,
  collabName
}: { 
  order: any, 
  onDispatch: (id: string, userId: string, awb: string, date: string) => void,
  onProcessReturn: (id: string, userId: string, action: "APPROVE" | "REJECT") => void,
  onMarkDelivered: (id: string, userId: string) => void,
  activeTab: string,
  collabName: string
}) {
  const [awbInput, setAwbInput] = useState(order.awb && order.awb !== "PENDING" ? order.awb : "");
  const [dateInput, setDateInput] = useState(order.expectedDelivery ? new Date(order.expectedDelivery).toISOString().split('T')[0] : "");
  const [isUpdating, setIsUpdating] = useState(false);
  const [showEvidence, setShowEvidence] = useState(false);
  const [expandedImage, setExpandedImage] = useState<string | null>(null);
  const [showProducts, setShowProducts] = useState(false);

  const targetBrand = collabName.trim().toUpperCase();

  const myItems = order.items ? order.items.filter((i: any) => {
    const itemBrand = (i.brandName || i.brand || "HARISHA DESIGNERS").trim().toUpperCase();
    return itemBrand === targetBrand;
  }) : [order];
  
  const itemsString = `${myItems.length} ITEM(S)`;

  const handleUpdate = async () => {
    if (!awbInput || !dateInput) {
      alert("Please enter both an AWB number and an Expected Delivery Date.");
      return;
    }
    setIsUpdating(true);
    await onDispatch(order.id, order.userId, awbInput, dateInput);
    setIsUpdating(false);
  }

  const statusLower = (order.status || "").toLowerCase();
  const isDelivered = statusLower === "delivered";
  const isReturnRequested = statusLower === "return requested" || statusLower === "return_requested";
  const isReturnApproved = statusLower === "return approved" || statusLower === "return_approved";
  const isReturnRejected = statusLower === "return rejected" || statusLower === "return_rejected";

  return (
    <>
      <div className="bg-white border border-[#0A0A0A]/10 shadow-sm flex flex-col mb-4 transition-all hover:shadow-md hover:border-[#0A0A0A]/20 rounded-sm">
        
        {/* Card Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center p-4 md:p-5 border-b border-[#0A0A0A]/5 bg-[#FAFAFA]/50 gap-4 sm:gap-0">
          <div className="flex justify-between items-start w-full sm:w-auto">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-1.5">
                <h4 className="text-xs md:text-sm font-bold tracking-[0.15em] text-[#0A0A0A] uppercase break-all">
                  {order.id}
                </h4>
              </div>
              <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-2">
                {new Date(getTime(order.createdAt)).toLocaleDateString('en-GB')} <span className="hidden sm:inline">•</span> {itemsString}
              </p>
            </div>

            {/* Mobile Only View Details Button */}
            <button 
              onClick={() => setShowProducts(true)}
              className="sm:hidden flex shrink-0 items-center gap-1.5 px-3 py-1.5 bg-[#0A0A0A] border border-[#0A0A0A] text-white text-[7px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm shadow-sm"
            >
              <Eye size={10} strokeWidth={2} /> View Details
            </button>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Desktop Only View Details Button */}
            <button 
              onClick={() => setShowProducts(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[#0A0A0A] border border-[#0A0A0A] text-white text-[8px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm shadow-sm"
            >
              <Eye size={10} strokeWidth={2} /> View Details
            </button>

            {/* Status Badges */}
            {isReturnRejected && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50/50 border border-red-100 text-red-600 rounded-sm">
                <XCircle size={10} strokeWidth={2.5} />
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em]">Rejected</span>
              </div>
            )}
            {isDelivered && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0A3622]/5 border border-[#0A3622]/10 text-[#0A3622] rounded-sm">
                <CheckCircle2 size={10} strokeWidth={2.5} />
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em]">Delivered</span>
              </div>
            )}
            {isReturnApproved && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0A3622]/5 border border-[#0A3622]/10 text-[#0A3622] rounded-sm">
                <CheckCircle2 size={10} strokeWidth={2.5} />
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em]">Approved</span>
              </div>
            )}
            {isReturnRequested && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F2A900]/5 border border-[#F2A900]/20 text-[#F2A900] rounded-sm">
                <AlertTriangle size={10} strokeWidth={2.5} />
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em]">Return Req.</span>
              </div>
            )}
            {(!isReturnRejected && !isDelivered && !isReturnApproved && !isReturnRequested) && (
               <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 text-gray-600 rounded-sm">
                 <Clock size={10} strokeWidth={2.5} />
                 <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em]">{order.status || 'Pending'}</span>
               </div>
            )}
          </div>
        </div>

        {/* Card Body Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3">
          <div className="p-4 md:p-5 border-b lg:border-b-0 lg:border-r border-[#0A0A0A]/5 flex flex-col justify-center">
            <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-1.5">Customer</span>
            <span className="text-[9px] md:text-[10px] font-bold tracking-[0.2em] text-[#0A0A0A] uppercase mb-0.5 truncate">{order.deliveryAddress?.fullName || order.customerName || "No Name Provided"}</span>
            <span className="text-[8px] md:text-[9px] font-medium tracking-[0.2em] text-[#0A0A0A]/60">+91 {order.deliveryAddress?.mobileNumber || order.customerPhone || "N/A"}</span>
          </div>

          <div className="p-4 md:p-5 border-b lg:border-b-0 lg:border-r border-[#0A0A0A]/5 flex flex-col justify-center">
            <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-1.5">Destination</span>
            <span className="text-[8px] md:text-[9px] font-medium tracking-[0.2em] text-[#0A0A0A] uppercase leading-relaxed mb-0.5 truncate">
              {order.deliveryAddress?.houseNumber || order.shippingAddress?.addressLine1}, {order.deliveryAddress?.street}
            </span>
            <span className="text-[8px] md:text-[9px] font-medium tracking-[0.2em] text-[#0A0A0A] uppercase truncate">
              {order.deliveryAddress?.district || order.shippingAddress?.city}, {order.deliveryAddress?.pincode || order.shippingAddress?.pincode}
            </span>
          </div>

          <div className="p-4 md:p-5 bg-[#0F1C16]/[0.02] flex items-center justify-center">
            {activeTab === "CURRENT ORDERS" && (
              <div className="w-full flex flex-col gap-3">
                <div className="w-full bg-white border border-[#0A0A0A]/10 p-3 grid grid-cols-2 gap-4 shadow-sm rounded-sm">
                  <div>
                    <label className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-1.5">Manual AWB</label>
                    <input 
                      type="text" 
                      value={awbInput}
                      onChange={(e) => setAwbInput(e.target.value)}
                      className="w-full border-b border-[#0A0A0A]/20 pb-1 text-[9px] md:text-[10px] font-bold tracking-[0.2em] text-[#0A0A0A] outline-none focus:border-[#0A3622] transition-colors bg-transparent uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-1.5">Date</label>
                    <input 
                      type="date" 
                      value={dateInput}
                      onChange={(e) => setDateInput(e.target.value)}
                      className="w-full border-b border-[#0A0A0A]/20 pb-1 text-[9px] md:text-[10px] font-bold tracking-[0.2em] text-[#0A0A0A] outline-none focus:border-[#0A3622] transition-colors bg-transparent uppercase"
                    />
                  </div>
                </div>
                <button 
                  onClick={handleUpdate}
                  disabled={isUpdating}
                  className="w-full bg-[#0A0A0A] text-white py-3 md:py-2.5 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] hover:bg-[#0A3622] transition-colors disabled:opacity-50 rounded-sm shadow-sm"
                >
                  {isUpdating ? "Syncing..." : "Dispatch Protocol"}
                </button>
              </div>
            )}

            {activeTab === "DISPATCHED ORDERS" && !isDelivered && (
              <div className="w-full flex flex-col gap-3">
                <div className="w-full bg-white/50 border border-[#0A0A0A]/10 p-3 grid grid-cols-2 gap-4 rounded-sm">
                  <div>
                    <label className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-1.5">Tracking AWB</label>
                    <input type="text" disabled value={order.awb || order.trackingAWB} className="w-full border-b border-[#0A0A0A]/10 pb-1 text-[8px] md:text-[9px] font-medium tracking-[0.2em] text-[#0A0A0A]/60 bg-transparent uppercase truncate" />
                  </div>
                  <div>
                    <label className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-1.5">Expected</label>
                    <input type="text" disabled value={order.expectedDelivery ? new Date(order.expectedDelivery).toLocaleDateString() : 'N/A'} className="w-full border-b border-[#0A0A0A]/10 pb-1 text-[8px] md:text-[9px] font-medium tracking-[0.2em] text-[#0A0A0A]/60 bg-transparent uppercase" />
                  </div>
                </div>
                <button 
                  onClick={() => onMarkDelivered(order.id, order.userId)}
                  className="w-full bg-[#0A3622] text-white py-3 md:py-2.5 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] hover:bg-[#062115] transition-colors flex items-center justify-center gap-2 rounded-sm shadow-sm"
                >
                  <CheckCircle2 size={12} /> Mark Delivered
                </button>
              </div>
            )}

            {activeTab === "DISPATCHED ORDERS" && isDelivered && (
              <div className="w-full h-full min-h-[50px] border border-[#0A3622]/10 bg-[#0A3622]/5 flex items-center justify-center py-2.5 rounded-sm">
                 <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A3622]">Package Delivered</span>
              </div>
            )}

            {activeTab === "RETURN REQUESTS" && isReturnRequested && (
              <div className="w-full flex flex-col gap-3">
                <div className="w-full bg-white border border-[#0A0A0A]/10 p-3 shadow-sm rounded-sm">
                  <div className="flex justify-between items-end gap-2">
                    <div className="flex-1 min-w-0">
                      <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#F2A900] mb-1">Reason</span>
                      <span className="block text-[9px] md:text-[10px] font-bold text-[#0A0A0A] uppercase tracking-[0.2em] truncate">
                        {order.returnDetails?.reason || "Not Specified"}
                      </span>
                    </div>
                    <button 
                      onClick={() => setShowEvidence(true)}
                      className="shrink-0 flex items-center gap-1.5 text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A] hover:text-[#0A3622] transition-colors border border-[#0A0A0A]/10 px-2 py-1 bg-white rounded-sm shadow-sm"
                    >
                      <Eye size={10} /> Review
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-1">
                  <button 
                    onClick={() => onProcessReturn(order.id, order.userId, "REJECT")}
                    className="w-full bg-white border border-[#0A0A0A]/10 text-[#0A0A0A] py-3 md:py-2.5 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors flex items-center justify-center gap-2 rounded-sm"
                  >
                    <X size={12} /> Reject
                  </button>
                  <button 
                    onClick={() => onProcessReturn(order.id, order.userId, "APPROVE")}
                    className="w-full bg-[#0A0A0A] text-white py-3 md:py-2.5 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] hover:bg-[#0A3622] transition-colors flex items-center justify-center gap-2 rounded-sm shadow-md"
                  >
                    <Check size={12} /> Approve
                  </button>
                </div>
              </div>
            )}

            {activeTab === "APPROVED RETURNS" && (
              <div className="w-full h-full min-h-[60px] bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3 px-4 flex flex-col items-center justify-center text-center shadow-sm rounded-sm">
                <CheckCircle2 size={16} className="text-[#0A3622] mb-1.5" />
                <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-1">Approved</span>
                <span className="text-[7px] md:text-[8px] text-[#0A0A0A]/50 uppercase tracking-[0.2em]">Awaiting original item.</span>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* --- EXPANDED PRODUCT VIEWER MODAL --- */}
      <AnimatePresence>
        {showProducts && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 bg-[#0A0A0A]/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[#FAFAFA] w-full max-w-4xl shadow-2xl flex flex-col max-h-[95vh] sm:max-h-[85vh] overflow-hidden rounded-sm"
            >
              <div className="bg-[#0A0A0A] text-white px-4 py-4 md:px-6 md:py-5 flex justify-between items-center shrink-0">
                <div>
                  <h2 className="text-xs md:text-sm font-light tracking-[0.2em] uppercase flex items-center gap-2">
                    <Package size={14} className="md:w-4 md:h-4" /> Required Fulfillment Items
                  </h2>
                  <p className="text-[8px] md:text-[9px] font-bold tracking-[0.2em] text-white/50 mt-1 uppercase">Order ID: {order.id}</p>
                </div>
                <button onClick={() => setShowProducts(false)} className="text-white/50 hover:text-white transition-colors bg-white/5 p-1.5 md:p-2 rounded-sm">
                  <X size={16} className="md:w-[18px] md:h-[18px]" />
                </button>
              </div>

              <div className="overflow-y-auto custom-scrollbar p-4 md:p-6 lg:p-8 flex flex-col bg-[#FAFAFA] gap-4">
                {myItems.map((item: any, idx: number) => (
                  <OrderedItemDisplay 
                    key={idx} 
                    item={item} 
                    onImageClick={setExpandedImage} 
                  />
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- EVIDENCE VIEWER MODAL --- */}
      <AnimatePresence>
        {showEvidence && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 bg-[#0A0A0A]/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[#FDFDFB] w-full max-w-2xl shadow-2xl flex flex-col max-h-[95vh] sm:max-h-[85vh] overflow-hidden rounded-sm border border-white/10"
            >
              <div className="bg-[#0A0A0A] text-white p-4 md:p-5 flex justify-between items-center shrink-0">
                <div>
                  <h2 className="text-xs md:text-sm font-light tracking-[0.2em] uppercase flex items-center gap-2">
                    <Eye size={14} className="md:w-4 md:h-4" /> Evidence Review
                  </h2>
                  <p className="text-[8px] md:text-[9px] font-bold tracking-[0.2em] text-white/50 mt-1 uppercase">Order ID: {order.id}</p>
                </div>
                <button onClick={() => setShowEvidence(false)} className="text-white/50 hover:text-white transition-colors">
                  <X size={18} className="md:w-[20px] md:h-[20px]"/>
                </button>
              </div>

              <div className="p-4 md:p-6 overflow-y-auto flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 pb-6 border-b border-[#0A0A0A]/10">
                  <div>
                    <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Stated Reason</span>
                    <span className="text-[10px] md:text-xs font-bold text-[#0A0A0A] uppercase tracking-wide">
                      {order.returnDetails?.reason || "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Customer Message</span>
                    <span className="text-[9px] md:text-[10px] font-medium text-[#0A0A0A]/80 uppercase tracking-wide leading-relaxed">
                      {order.returnDetails?.message || "No additional comments provided."}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <ImageIcon size={14} className="text-[#0A0A0A]" />
                    <span className="block text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
                      Photography ({order.returnDetails?.imageCount || 0})
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4">
                    {order.returnDetails?.images && order.returnDetails.images.length > 0 ? (
                      order.returnDetails.images.map((imgStr: string, i: number) => (
                        <div 
                          key={i} 
                          onClick={() => setExpandedImage(imgStr)}
                          className="aspect-[3/4] bg-[#FAFAFA] border border-[#0A0A0A]/10 overflow-hidden cursor-zoom-in hover:border-[#0A3622] hover:shadow-sm transition-all relative group rounded-sm"
                        >
                          <img src={imgStr} alt={`Evidence ${i+1}`} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-[#0A0A0A]/0 group-hover:bg-[#0A0A0A]/20 transition-colors flex items-center justify-center">
                             <Eye className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" size={24} />
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-full py-10 border border-dashed border-[#0A0A0A]/20 flex flex-col items-center justify-center text-[#0A0A0A]/30 bg-white">
                        <ImageIcon size={20} className="mb-2" />
                        <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em]">No Photos Uploaded</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 md:p-5 border-t border-[#0A0A0A]/10 bg-[#FAFAFA] shrink-0 grid grid-cols-2 gap-3 md:gap-4">
                <button
                  onClick={() => {
                    onProcessReturn(order.id, order.userId, "REJECT");
                    setShowEvidence(false);
                  }}
                  className="w-full bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] py-3 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors flex items-center justify-center gap-2 shadow-sm rounded-sm"
                >
                  <X size={14} /> Reject
                </button>
                <button
                  onClick={() => {
                    onProcessReturn(order.id, order.userId, "APPROVE");
                    setShowEvidence(false);
                  }}
                  className="w-full bg-[#0A0A0A] text-white py-3 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A3622] transition-colors flex items-center justify-center gap-2 shadow-sm rounded-sm"
                >
                  <Check size={14} /> Approve
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- FULL SCREEN LIGHTBOX --- */}
      <AnimatePresence>
        {expandedImage && (
          <div 
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-[#0A0A0A]/95 backdrop-blur-sm cursor-zoom-out"
            onClick={() => setExpandedImage(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full h-full max-w-5xl max-h-[90vh] flex flex-col items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full flex justify-end mb-4">
                <button 
                  onClick={() => setExpandedImage(null)} 
                  className="text-white/50 hover:text-white transition-colors bg-[#0A0A0A]/50 p-2 rounded-full backdrop-blur-sm"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="w-full h-full overflow-hidden flex items-center justify-center">
                <img 
                  src={expandedImage} 
                  alt="Expanded" 
                  className="max-w-full max-h-full object-contain shadow-2xl rounded-sm" 
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

// --- MAIN PAGE COMPONENT ---
export default function CollabOrdersDashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"CURRENT ORDERS" | "DISPATCHED ORDERS" | "RETURN REQUESTS" | "APPROVED RETURNS">("CURRENT ORDERS");
  const [collabName, setCollabName] = useState("");

  const fetchOrders = async () => {
    try {
      const storedBrand = localStorage.getItem("collab_name");
      if (!storedBrand) {
        setLoading(false);
        return;
      }
      setCollabName(storedBrand);

      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const ordersQuery = query(collectionGroup(db, "orders"));
      const querySnapshot = await getDocs(ordersQuery);
      
      const uniqueOrdersMap = new Map();

      querySnapshot.docs.forEach((docSnap) => {
        const data = docSnap.data();
        const pathUserId = docSnap.ref.parent.parent?.id;
        const finalUserId = pathUserId || data.userId || "UNKNOWN_USER";
        
        if (!uniqueOrdersMap.has(docSnap.id)) {
          uniqueOrdersMap.set(docSnap.id, {
            id: docSnap.id,
            ...data,
            userId: finalUserId
          });
        } else {
          const existing = uniqueOrdersMap.get(docSnap.id);
          if (existing.userId === "UNKNOWN_USER" && finalUserId !== "UNKNOWN_USER") {
             existing.userId = finalUserId;
          }
        }
      });

      const allOrders = Array.from(uniqueOrdersMap.values());
      const targetBrand = storedBrand.trim().toUpperCase();

      const myOrders = allOrders.filter((order: any) => {
        if (order.items && Array.isArray(order.items)) {
          return order.items.some((item: any) => {
            const iBrand = (item.brandName || item.brand || "HARISHA DESIGNERS").trim().toUpperCase();
            return iBrand === targetBrand;
          });
        }
        
        const oBrand = (order.brandName || order.brand || "HARISHA DESIGNERS").trim().toUpperCase();
        return oBrand === targetBrand;
      });

      myOrders.sort((a: any, b: any) => getTime(b.createdAt) - getTime(a.createdAt));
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

  const updateOrderDualSync = async (orderId: string, userId: string, updates: any) => {
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      if (userId && userId !== "UNKNOWN_USER") {
        await setDoc(doc(db, "users", userId, "orders", orderId), updates, { merge: true });
      }
      await setDoc(doc(db, "orders", orderId), updates, { merge: true });
    } catch (error) {
      console.error("Dual-sync error:", error);
    }
  };

  const handleManualDispatch = async (orderId: string, userId: string, awb: string, dateStr: string) => {
    const isoDate = new Date(dateStr).toISOString();
    await updateOrderDualSync(orderId, userId, { awb, expectedDelivery: isoDate, status: "Dispatched" });
    await fetchOrders();
    setActiveTab("DISPATCHED ORDERS");
  };

  const handleMarkDelivered = async (orderId: string, userId: string) => {
    await updateOrderDualSync(orderId, userId, { status: "Delivered" });
    fetchOrders();
  };

  const handleProcessReturn = async (orderId: string, userId: string, action: "APPROVE" | "REJECT") => {
    const newStatus = action === "APPROVE" ? "Return Approved" : "Return Rejected";
    await updateOrderDualSync(orderId, userId, {
      status: newStatus,
      "returnDetails.processedAt": new Date().toISOString(),
      "returnDetails.status": action
    });
    fetchOrders();
  };

  const filteredOrders = orders.filter(order => {
    const statusLower = (order.status || "").trim().toLowerCase();
    switch (activeTab) {
      case "CURRENT ORDERS":
        return statusLower === "confirmed" || statusLower === "processing" || statusLower === "return rejected" || statusLower === "return_rejected" || statusLower === "pending" || !order.status;
      case "DISPATCHED ORDERS":
        return statusLower === "dispatched" || statusLower === "delivered";
      case "RETURN REQUESTS":
        return statusLower === "return requested" || statusLower === "return_requested";
      case "APPROVED RETURNS":
        return statusLower === "return approved" || statusLower === "return_approved";
      default:
        return false;
    }
  });

  const pendingCount = orders.filter(o => {
    const s = (o.status || "").trim().toLowerCase();
    return s === "confirmed" || s === "processing" || s === "return rejected" || s === "return_rejected" || s === "pending" || !o.status;
  }).length;
  
  const dispatchedCount = orders.filter(o => {
    const s = (o.status || "").trim().toLowerCase();
    return s === "dispatched" || s === "delivered";
  }).length;

  if (loading) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center text-[#0A0A0A]/40 pb-32">
        <Loader2 size={24} className="animate-spin mb-4" />
        <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Syncing Logistics...</span>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} 
      className="max-w-[1600px] 2xl:max-w-[2000px] mx-auto w-full pb-10"
    >
      {/* 1. FLUID PAGE HEADER */}
      <header className="mb-6 md:mb-10 flex flex-col md:flex-row md:justify-between md:items-end gap-6 border-b border-[#0A0A0A]/10 pb-6 md:pb-8">
        <div>
          <h2 className="text-2xl md:text-3xl lg:text-4xl 2xl:text-5xl font-light tracking-[0.2em] uppercase mb-2 md:mb-4 text-[#0A0A0A]">
            Order Operations
          </h2>
          <p className="text-[9px] md:text-[10px] 2xl:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Logistics Dashboard: {collabName}
          </p>
        </div>
        
        {/* Responsive Stats Box */}
        <div className="grid grid-cols-2 divide-x divide-[#0A0A0A]/10 border border-[#0A0A0A]/10 md:border-none md:divide-none md:flex md:gap-8 w-full md:w-auto mt-2 md:mt-0 rounded-sm bg-white md:bg-transparent">
          <div className="p-4 md:p-0 flex flex-col items-center md:items-end">
            <span className="text-2xl md:text-xl lg:text-2xl font-light text-[#0A0A0A] mb-0.5">{pendingCount}</span>
            <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 text-center md:text-right">Pending Dispatch</span>
          </div>
          <div className="p-4 md:p-0 flex flex-col items-center md:items-end md:border-l md:border-[#0A0A0A]/10 md:pl-8">
            <span className="text-2xl md:text-xl lg:text-2xl font-light text-[#0A0A0A] mb-0.5">{dispatchedCount}</span>
            <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 text-center md:text-right">Total Dispatched</span>
          </div>
        </div>
      </header>

      {/* 2. 2x2 MOBILE GRID SEGMENTED TABS -> DESKTOP INLINE TABS */}
      <div className="grid grid-cols-2 md:flex md:flex-row gap-2 md:gap-8 border-b-0 md:border-b border-[#0A0A0A]/5 mb-8">
        {[
          "CURRENT ORDERS",
          "DISPATCHED ORDERS",
          "RETURN REQUESTS",
          "APPROVED RETURNS",
        ].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`py-3 px-2 md:px-0 md:pb-3 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] transition-all relative whitespace-nowrap rounded-sm md:rounded-none border md:border-transparent ${
              activeTab === tab 
                ? "bg-[#0A0A0A] text-white md:bg-transparent md:text-[#0A0A0A] border-[#0A0A0A] shadow-md md:shadow-none" 
                : "bg-white text-[#0A0A0A]/40 border-[#0A0A0A]/10 hover:border-[#0A0A0A]/30 md:bg-transparent md:border-transparent hover:text-[#0A0A0A]/60"
            }`}
          >
            {tab}
            {/* Desktop underline only */}
            {activeTab === tab && (
              <motion.div 
                layoutId="activeTabIndicator"
                className="hidden md:block absolute bottom-0 left-0 w-full h-[1.5px] bg-[#0A0A0A]"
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
              className="w-full py-20 border border-dashed border-[#0A0A0A]/20 flex flex-col items-center justify-center bg-white/50 rounded-sm"
            >
              <Package size={24} strokeWidth={1} className="text-[#0A0A0A]/30 mb-3" />
              <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 text-center px-4">
                {activeTab === "RETURN REQUESTS" || activeTab === "APPROVED RETURNS" 
                  ? "No Return Protocols Initiated." 
                  : "No Orders Found."}
              </span>
            </motion.div>
          ) : (
            /* ORDER CARDS GRID (1 Col on mobile/tablet, 2 Cols on huge 4K screens) */
            <motion.div 
              key="list"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="grid grid-cols-1 2xl:grid-cols-2 gap-4 md:gap-6"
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