"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { collectionGroup, getDocs, getDoc, doc, setDoc, query } from "firebase/firestore";
import { Loader2, CheckCircle2, Clock, AlertTriangle, Image as ImageIcon, X, Check, Eye, Package, XCircle, ChevronLeft, ChevronRight, Users, Search } from "lucide-react";

// --- SMART DATE HELPER ---
const getTime = (dateVal: any) => {
  if (!dateVal) return 0;
  if (typeof dateVal.toMillis === 'function') return dateVal.toMillis();
  return new Date(dateVal).getTime();
};

// --- INTERACTIVE ITEM DISPLAY COMPONENT ---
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

  const isCollabItem = brand.trim().toUpperCase() !== "HARISHA DESIGNERS" && brand.trim().toUpperCase() !== "HARISHA DESIGNERS ATELIER";

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 p-5 md:p-8 border-b border-[#0A0A0A]/10 bg-white last:border-b-0 rounded-sm">
      <div className="w-full lg:w-[260px] shrink-0 flex flex-col gap-3">
        <div 
          onClick={() => mainImage && onImageClick(mainImage)}
          className="w-full aspect-[3/4] bg-[#FAF8F5] border border-[#0A0A0A]/10 flex items-center justify-center overflow-hidden rounded-sm relative group cursor-zoom-in"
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
                className={`shrink-0 w-12 lg:w-14 aspect-[3/4] border transition-all rounded-sm overflow-hidden ${
                  currentIndex === idx ? 'border-[#0A0A0A] shadow-sm scale-[1.02]' : 'border-[#0A0A0A]/10 opacity-60 hover:opacity-100'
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
          <span className={`inline-block text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] mb-2 md:mb-3 border px-2 py-1 md:px-2.5 md:py-1 rounded-sm ${isCollabItem ? 'bg-purple-50 text-purple-700 border-purple-200' : 'text-[#0A0A0A]/60 border-[#0A0A0A]/10 bg-[#FAF8F5]'}`}>
            {brand}
          </span>
          <h3 className="text-lg md:text-xl font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4 md:mb-6 leading-snug">
            {title}
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-y-4 gap-x-4 md:gap-x-8 bg-[#FAF8F5] p-4 md:p-5 border border-[#0A0A0A]/5 rounded-sm">
            <div>
              <span className="block text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1 md:mb-1.5">Color Shade</span>
              <span className="text-[10px] md:text-xs font-bold tracking-widest text-[#0A0A0A] uppercase truncate block">{color}</span>
            </div>
            <div>
              <span className="block text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1 md:mb-1.5">Size</span>
              <span className="text-[10px] md:text-xs font-bold tracking-widest text-[#0A0A0A] uppercase truncate block">{size}</span>
            </div>
            <div>
              <span className="block text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1 md:mb-1.5">Qty Required</span>
              <span className="text-[10px] md:text-xs font-bold tracking-widest text-[#0A0A0A] uppercase">{quantity} Units</span>
            </div>
            <div>
              <span className="block text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1 md:mb-1.5">Unit Price</span>
              <span className="text-[10px] md:text-xs font-bold tracking-widest text-[#0A0A0A] uppercase">₹{Number(price).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        <div className="mt-auto flex justify-between items-end pt-5 border-t border-[#0A0A0A]/10">
          <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Item Subtotal</span>
          <span className="text-xl md:text-2xl font-light tracking-wider text-[#0A0A0A]">
            ₹{Number(price * quantity).toLocaleString('en-IN')}
          </span>
        </div>
      </div>
    </div>
  );
}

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
  collabName?: string
}) {
  const [awbInput, setAwbInput] = useState(order.awb && order.awb !== "PENDING" ? order.awb : "");
  const [dateInput, setDateInput] = useState(order.expectedDelivery ? new Date(order.expectedDelivery).toISOString().split('T')[0] : "");
  const [isUpdating, setIsUpdating] = useState(false);
  const [showEvidence, setShowEvidence] = useState(false);
  const [expandedImage, setExpandedImage] = useState<string | null>(null);
  const [showProducts, setShowProducts] = useState(false);

  const myItems = activeTab === "COLLAB ORDERS" 
    ? (order.items || [order]) 
    : (order.items ? order.items.filter((i: any) => {
        const itemBrand = (i.brandName || i.brand || "HARISHA DESIGNERS").trim().toUpperCase();
        return itemBrand === "HARISHA DESIGNERS" || itemBrand === "HARISHA DESIGNERS ATELIER";
      }) : [order]);
  
  const itemsString = `${myItems.length} ITEM(S)`;

  const collabBrands = Array.from(new Set(
    (order.items || [order])
      .map((i: any) => (i.brandName || i.brand || "HARISHA DESIGNERS").trim())
      .filter((brand: string) => brand.toUpperCase() !== "HARISHA DESIGNERS" && brand.toUpperCase() !== "HARISHA DESIGNERS ATELIER")
  ));
  const displayCollabBrand = collabBrands.length > 0 ? collabBrands.join(", ") : "Collaborator";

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
        
        {/* Card Header (Responsive Flex Wrap) */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center p-4 md:p-5 border-b border-[#0A0A0A]/5 bg-[#FAF8F5]/50 gap-4 md:gap-0">
          <div className="flex justify-between items-start w-full md:w-auto">
            <div>
              <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1.5">
                <h4 className="text-xs md:text-sm font-bold tracking-[0.15em] text-[#0A0A0A] uppercase break-all">
                  {order.id}
                </h4>
                {activeTab === "COLLAB ORDERS" && (
                  <span className="bg-purple-50 text-purple-700 border border-purple-200 px-1.5 py-0.5 md:px-2 rounded-sm text-[7px] md:text-[8px] font-bold uppercase tracking-widest flex items-center gap-1">
                    <Users size={8} className="md:w-2.5 md:h-2.5" /> {displayCollabBrand}
                  </span>
                )}
              </div>
              <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                Placed: {new Date(getTime(order.createdAt)).toLocaleDateString('en-GB')} <span className="hidden sm:inline">•</span> <br className="sm:hidden" /> {itemsString}
              </p>
            </div>

            {/* Mobile-Only View Button */}
            <button 
              onClick={() => setShowProducts(true)}
              className="md:hidden flex items-center gap-1.5 px-3 py-1.5 bg-[#0A0A0A] border border-[#0A0A0A] text-white text-[7px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm shadow-sm shrink-0"
            >
              <Eye size={10} strokeWidth={2} /> View Items
            </button>
          </div>

          <div className="flex items-center md:items-end justify-between md:flex-col gap-2 w-full md:w-auto pt-3 md:pt-0 border-t border-[#0A0A0A]/5 md:border-t-0 mt-1 md:mt-0">
            <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-[#0A3622]">
               ₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              {/* Desktop-Only View Button */}
              <button 
                onClick={() => setShowProducts(true)}
                className="hidden md:flex items-center gap-1.5 px-3 py-1 bg-[#0A0A0A] border border-[#0A0A0A] text-white text-[8px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm shadow-sm"
              >
                <Eye size={10} strokeWidth={2} /> View Items
              </button>

              {isReturnRejected ? (
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-widest text-red-600 bg-red-50 border border-red-100 px-2 py-1 md:py-0.5 rounded-sm">Rejected</span>
              ) : isDelivered ? (
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-widest text-[#0A3622] bg-[#0A3622]/5 border border-[#0A3622]/10 px-2 py-1 md:py-0.5 rounded-sm">Delivered</span>
              ) : isReturnApproved ? (
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-widest text-[#0A3622] bg-[#0A3622]/5 border border-[#0A3622]/10 px-2 py-1 md:py-0.5 rounded-sm">Return Approved</span>
              ) : isReturnRequested ? (
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-widest text-[#F2A900] bg-[#F2A900]/10 border border-[#F2A900]/20 px-2 py-1 md:py-0.5 rounded-sm">Return Req.</span>
              ) : (
                <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-widest text-[#0A0A0A]/60 bg-gray-50 border border-gray-200 px-2 py-1 md:py-0.5 rounded-sm">{order.status || 'Pending'}</span>
              )}
            </div>
          </div>
        </div>

        {/* Card Body Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 text-xs">
          
          <div className="p-4 md:p-5 border-b md:border-b-0 md:border-r border-[#0A0A0A]/5 flex flex-col justify-center">
            <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1">Customer</span>
            <span className="font-bold text-[#0A0A0A] uppercase">{order.deliveryAddress?.fullName || order.customerName || "No Name Provided"}</span>
            <span className="text-[9px] md:text-[10px] text-[#0A0A0A]/60 font-mono mt-0.5">+91 {order.deliveryAddress?.mobileNumber || order.customerPhone || "N/A"}</span>
          </div>

          <div className="p-4 md:p-5 border-b md:border-b-0 md:border-r border-[#0A0A0A]/5 flex flex-col justify-center">
            <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1">Destination</span>
            <span className="font-bold text-[#0A0A0A] uppercase truncate">
              {order.deliveryAddress?.houseNumber || order.shippingAddress?.addressLine1}, {order.deliveryAddress?.street}
            </span>
            <span className="text-[9px] md:text-[10px] text-[#0A0A0A]/60 uppercase mt-0.5 truncate">
              {order.deliveryAddress?.district || order.shippingAddress?.city}, {order.deliveryAddress?.pincode || order.shippingAddress?.pincode}
            </span>
          </div>

          <div className="p-4 md:p-5 flex items-center justify-center">
            {/* COLLAB OVERVIEW BOX */}
            {activeTab === "COLLAB ORDERS" ? (
              <div className="w-full h-full border border-purple-200 bg-purple-50/40 flex flex-col items-center justify-center py-3 px-4 rounded-sm text-center">
                 <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-purple-700 flex items-center gap-1.5 mb-1">
                   <Users size={12} className="text-purple-700/60" /> Assigned To Collaborator
                 </span>
                 <span className="text-[10px] md:text-xs font-bold text-[#0A0A0A] uppercase tracking-widest w-full truncate">
                   {displayCollabBrand}
                 </span>
                 <span className="text-[6px] md:text-[7px] text-[#0A0A0A]/40 uppercase tracking-[0.2em] mt-1.5">Admin Oversight Mode</span>
              </div>
            ) : activeTab === "CURRENT" ? (
              <div className="w-full flex flex-col gap-2.5 md:gap-2">
                <div className="grid grid-cols-2 gap-2">
                  <input 
                    type="text" 
                    placeholder="AWB"
                    value={awbInput}
                    onChange={(e) => setAwbInput(e.target.value)}
                    className="w-full border border-[#0A0A0A]/10 px-2 py-2 md:py-1.5 text-[9px] md:text-[10px] font-bold text-[#0A0A0A] outline-none focus:border-[#0A3622] transition-colors bg-[#FAF8F5] uppercase rounded-sm"
                  />
                  <input 
                    type="date" 
                    value={dateInput}
                    onChange={(e) => setDateInput(e.target.value)}
                    className="w-full border border-[#0A0A0A]/10 px-2 py-2 md:py-1.5 text-[9px] md:text-[10px] font-bold text-[#0A0A0A] outline-none focus:border-[#0A3622] transition-colors bg-[#FAF8F5] uppercase rounded-sm"
                  />
                </div>
                <button 
                  onClick={handleUpdate}
                  disabled={isUpdating}
                  className="w-full bg-[#0A0A0A] text-white py-2.5 md:py-2 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors disabled:opacity-50 rounded-sm shadow-sm"
                >
                  {isUpdating ? "Syncing..." : "Dispatch Protocol"}
                </button>
              </div>
            ) : activeTab === "DISPATCHED" && !isDelivered ? (
              <div className="w-full flex flex-col gap-2.5 md:gap-2">
                <div className="grid grid-cols-2 gap-2 text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/60 bg-[#FAF8F5] border border-[#0A0A0A]/10 p-2 md:p-1.5 rounded-sm">
                   <span className="truncate">AWB: {order.awb || order.trackingAWB}</span>
                   <span className="truncate">ETA: {order.expectedDelivery ? new Date(order.expectedDelivery).toLocaleDateString() : 'N/A'}</span>
                </div>
                <button 
                  onClick={() => onMarkDelivered(order.id, order.userId)}
                  className="w-full bg-[#0A3622] text-white py-2.5 md:py-2 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#062115] transition-colors flex items-center justify-center gap-1.5 rounded-sm shadow-sm"
                >
                  <CheckCircle2 size={12} /> Mark Delivered
                </button>
              </div>
            ) : activeTab === "DISPATCHED" && isDelivered ? (
              <div className="w-full h-full min-h-[40px] border border-[#0A3622]/10 bg-[#0A3622]/5 flex items-center justify-center py-3 md:py-2 rounded-sm">
                 <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622] flex items-center gap-1.5">
                   <CheckCircle2 size={12} /> Package Delivered
                 </span>
              </div>
            ) : activeTab === "RETURNS" && isReturnRequested ? (
              <div className="w-full flex flex-col gap-2.5 md:gap-2">
                <div className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/10 p-2 flex justify-between items-center rounded-sm">
                  <span className="text-[8px] md:text-[9px] font-bold text-[#0A0A0A] uppercase truncate max-w-[120px] md:max-w-none">
                    {order.returnDetails?.reason || "Reason Not Specified"}
                  </span>
                  <button 
                    onClick={() => setShowEvidence(true)}
                    className="flex items-center gap-1 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622] hover:text-[#0A0A0A] transition-colors shrink-0"
                  >
                    <Eye size={10} /> Review
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => onProcessReturn(order.id, order.userId, "REJECT")}
                    className="w-full bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] py-2.5 md:py-2 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors flex items-center justify-center gap-1.5 rounded-sm shadow-sm"
                  >
                    <X size={10} /> Reject
                  </button>
                  <button 
                    onClick={() => onProcessReturn(order.id, order.userId, "APPROVE")}
                    className="w-full bg-[#0A0A0A] text-white py-2.5 md:py-2 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center justify-center gap-1.5 rounded-sm shadow-sm"
                  >
                    <Check size={10} /> Approve
                  </button>
                </div>
              </div>
            ) : activeTab === "APPROVED" ? (
              <div className="w-full h-full min-h-[50px] border border-[#0A0A0A]/10 bg-[#FAF8F5] flex flex-col items-center justify-center py-3 md:py-2 rounded-sm text-center">
                <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] flex items-center gap-1.5">
                  <CheckCircle2 size={12} className="text-[#0A3622]" /> Approved
                </span>
                <span className="text-[6px] md:text-[7px] text-[#0A0A0A]/50 uppercase tracking-[0.2em] mt-0.5">Awaiting original item</span>
              </div>
            ) : null}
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
              className="bg-[#FAF8F5] w-full max-w-4xl shadow-2xl flex flex-col max-h-[95vh] sm:max-h-[85vh] overflow-hidden rounded-sm"
            >
              <div className="bg-[#0A0A0A] text-white px-4 md:px-6 py-4 flex justify-between items-center shrink-0">
                <div>
                  <h2 className="text-xs md:text-sm font-light tracking-[0.2em] uppercase flex items-center gap-2">
                    <Package size={14} className="md:w-4 md:h-4" /> Fulfillment Items
                  </h2>
                  <p className="text-[7px] md:text-[8px] font-bold tracking-[0.2em] text-white/50 mt-1 uppercase">Order ID: {order.id}</p>
                </div>
                <button onClick={() => setShowProducts(false)} className="text-white/50 hover:text-white transition-colors bg-white/5 p-1.5 md:p-2 rounded-sm">
                  <X size={16} className="md:w-[18px] md:h-[18px]" />
                </button>
              </div>

              <div className="overflow-y-auto custom-scrollbar p-4 md:p-6 lg:p-8 flex flex-col gap-4 bg-[#FAF8F5]">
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
                <h2 className="text-[9px] md:text-[11px] font-bold tracking-[0.3em] uppercase flex items-center gap-2">
                  <Eye size={12} className="md:w-3.5 md:h-3.5" /> Evidence Review
                </h2>
                <button onClick={() => setShowEvidence(false)} className="text-white/50 hover:text-white transition-colors">
                  <X size={16} className="md:w-4 md:h-4" />
                </button>
              </div>

              <div className="p-4 md:p-5 overflow-y-auto flex flex-col gap-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 pb-5 border-b border-[#0A0A0A]/10">
                  <div>
                    <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-1">Reason</span>
                    <span className="text-[9px] md:text-[10px] font-bold text-[#0A0A0A] uppercase tracking-[0.2em]">
                      {order.returnDetails?.reason || "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-1">Message</span>
                    <span className="text-[9px] md:text-[10px] font-medium text-[#0A0A0A]/80 uppercase tracking-[0.2em] leading-relaxed">
                      {order.returnDetails?.message || "No comments."}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <ImageIcon size={12} className="text-[#0A0A0A]" />
                    <span className="block text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]">
                      Photography ({order.returnDetails?.imageCount || 0})
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {order.returnDetails?.images && order.returnDetails.images.length > 0 ? (
                      order.returnDetails.images.map((imgStr: string, i: number) => (
                        <div 
                          key={i} 
                          onClick={() => setExpandedImage(imgStr)}
                          className="aspect-square bg-[#FAF8F5] border border-[#0A0A0A]/10 overflow-hidden cursor-zoom-in hover:border-[#0A3622] hover:shadow-sm transition-all relative group rounded-sm"
                        >
                          <img src={imgStr} alt={`Evidence ${i+1}`} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-[#0A0A0A]/0 group-hover:bg-[#0A0A0A]/20 transition-colors flex items-center justify-center">
                             <Eye className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={20} />
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-full py-6 border border-dashed border-[#0A0A0A]/20 flex flex-col items-center justify-center text-[#0A0A0A]/30 bg-white">
                        <ImageIcon size={16} className="mb-2" />
                        <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em]">No Photos</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 md:p-5 border-t border-[#0A0A0A]/10 bg-[#FAF8F5] shrink-0 grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    onProcessReturn(order.id, order.userId, "REJECT");
                    setShowEvidence(false);
                  }}
                  className="w-full bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] py-3 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors flex items-center justify-center gap-2 rounded-sm shadow-sm"
                >
                  <X size={12} /> Reject
                </button>
                <button
                  onClick={() => {
                    onProcessReturn(order.id, order.userId, "APPROVE");
                    setShowEvidence(false);
                  }}
                  className="w-full bg-[#0A0A0A] text-white py-3 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] hover:bg-[#0A3622] transition-colors flex items-center justify-center gap-2 rounded-sm shadow-sm"
                >
                  <Check size={12} /> Approve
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
                  className="text-white/50 hover:text-white transition-colors bg-[#0A0A0A]/50 p-2 rounded-full"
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

// --- MAIN ADMIN PAGE COMPONENT ---
export default function AdminOrdersDashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"CURRENT" | "DISPATCHED" | "RETURNS" | "APPROVED" | "COLLAB ORDERS">("CURRENT");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchOrders = async () => {
    try {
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
      allOrders.sort((a: any, b: any) => getTime(b.createdAt) - getTime(a.createdAt));
      setOrders(allOrders);
    } catch (error) {
      console.error("Error fetching admin orders:", error);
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
    
    const currentOrder = orders.find(o => o.id === orderId);
    
    if (currentOrder) {
      const recipientEmail = currentOrder.customerEmail || currentOrder.deliveryAddress?.email || currentOrder.userEmail;
      
      if (recipientEmail) {
        fetch('/api/email/order-dispatched', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: recipientEmail,
            orderId: orderId,
            customerName: currentOrder.deliveryAddress?.fullName || currentOrder.customerName || "Client",
            awb: awb,
            expectedDelivery: isoDate,
            items: currentOrder.items || [currentOrder]
          })
        }).catch(err => console.error("Failed to trigger dispatch email:", err));
      }
    }

    await fetchOrders();
    setActiveTab("DISPATCHED");
  };

  const handleMarkDelivered = async (orderId: string, userId: string) => {
    await updateOrderDualSync(orderId, userId, { status: "Delivered" });
    
    const currentOrder = orders.find(o => o.id === orderId);
    
    if (currentOrder) {
      const recipientEmail = currentOrder.customerEmail || currentOrder.deliveryAddress?.email || currentOrder.userEmail;
      
      if (recipientEmail) {
        fetch('/api/email/order-delivered', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: recipientEmail,
            orderId: orderId,
            customerName: currentOrder.deliveryAddress?.fullName || currentOrder.customerName || "Client",
            items: currentOrder.items || [currentOrder]
          })
        }).catch(err => console.error("Failed to trigger delivered email:", err));
      }
    }

    await fetchOrders();
  };

  const handleProcessReturn = async (orderId: string, userId: string, action: "APPROVE" | "REJECT") => {
    const newStatus = action === "APPROVE" ? "Return Approved" : "Return Rejected";
    await updateOrderDualSync(orderId, userId, {
      status: newStatus,
      "returnDetails.processedAt": new Date().toISOString(),
      "returnDetails.status": action
    });

    if (action === "APPROVE") {
      const currentOrder = orders.find(o => o.id === orderId);
      if (currentOrder) {
        const recipientEmail = currentOrder.customerEmail || currentOrder.deliveryAddress?.email || currentOrder.userEmail;
        if (recipientEmail) {
          fetch('/api/email/return-approved', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: recipientEmail,
              orderId: orderId,
              customerName: currentOrder.deliveryAddress?.fullName || currentOrder.customerName || "Client",
              items: currentOrder.items || [currentOrder]
            })
          }).catch(err => console.error("Failed to trigger return approval email:", err));
        }
      }
    }

    fetchOrders();
  };

  const isCollabOrder = (order: any) => {
    if (order.items && Array.isArray(order.items)) {
      return order.items.some((item: any) => {
        const brand = (item.brandName || item.brand || "HARISHA DESIGNERS").trim().toUpperCase();
        return brand !== "HARISHA DESIGNERS" && brand !== "HARISHA DESIGNERS ATELIER";
      });
    }
    const brand = (order.brandName || order.brand || "HARISHA DESIGNERS").trim().toUpperCase();
    return brand !== "HARISHA DESIGNERS" && brand !== "HARISHA DESIGNERS ATELIER";
  };

  const filteredOrders = orders.filter(order => {
    const isCollab = isCollabOrder(order);
    const statusLower = (order.status || "").trim().toLowerCase();

    let matchesTab = false;
    if (activeTab === "COLLAB ORDERS") {
      matchesTab = isCollab;
    } else if (!isCollab) {
      switch (activeTab) {
        case "CURRENT":
          matchesTab = statusLower === "confirmed" || statusLower === "processing" || statusLower === "return rejected" || statusLower === "return_rejected" || statusLower === "pending" || !order.status;
          break;
        case "DISPATCHED":
          matchesTab = statusLower === "dispatched" || statusLower === "delivered";
          break;
        case "RETURNS":
          matchesTab = statusLower === "return requested" || statusLower === "return_requested";
          break;
        case "APPROVED":
          matchesTab = statusLower === "return approved" || statusLower === "return_approved";
          break;
      }
    }

    if (!matchesTab) return false;

    if (!searchQuery.trim()) return true;

    const q = searchQuery.toLowerCase();
    const idMatch = (order.id || "").toLowerCase().includes(q);
    const nameMatch = (order.customerName || order.deliveryAddress?.fullName || "").toLowerCase().includes(q);
    const addressMatch = [
      order.deliveryAddress?.houseNumber,
      order.deliveryAddress?.street,
      order.deliveryAddress?.district,
      order.deliveryAddress?.pincode,
      order.shippingAddress?.addressLine1,
      order.shippingAddress?.city,
      order.shippingAddress?.pincode
    ].join(" ").toLowerCase().includes(q);

    return idMatch || nameMatch || addressMatch;
  });

  const pendingAdminCount = orders.filter(o => !isCollabOrder(o) && (["confirmed", "processing", "pending", "return rejected", "return_rejected", ""].includes((o.status || "").trim().toLowerCase()))).length;
  const dispatchedAdminCount = orders.filter(o => !isCollabOrder(o) && (["dispatched", "delivered"].includes((o.status || "").trim().toLowerCase()))).length;
  const collabOrdersCount = orders.filter(o => isCollabOrder(o)).length;

  if (loading) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center text-[#0A0A0A]/40 pb-32">
        <Loader2 size={24} className="animate-spin mb-4" />
        <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Syncing Order Operations...</span>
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
            Logistics Dashboard: Central Administration
          </p>
        </div>
        
        <div className="grid grid-cols-2 divide-x divide-[#0A0A0A]/10 border border-[#0A0A0A]/10 md:border-none md:divide-none md:flex md:gap-8 w-full md:w-auto mt-2 md:mt-0 rounded-sm bg-white md:bg-transparent">
          <div className="p-4 md:p-0 flex flex-col items-center md:items-end">
            <span className="text-2xl md:text-xl lg:text-2xl font-light text-[#0A0A0A] mb-0.5">{pendingAdminCount}</span>
            <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 text-center md:text-right">Admin Pending</span>
          </div>
          <div className="p-4 md:p-0 flex flex-col items-center md:items-end md:border-l md:border-[#0A0A0A]/10 md:pl-8">
            <span className="text-2xl md:text-xl lg:text-2xl font-light text-[#0A0A0A] mb-0.5">{collabOrdersCount}</span>
            <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-purple-700 text-center md:text-right">Collab Orders</span>
          </div>
        </div>
      </header>

      {/* 2. 2x2 MOBILE GRID SEGMENTED TABS -> DESKTOP INLINE TABS */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 border-b-0 md:border-b border-[#0A0A0A]/5 mb-8">
        <div className="flex flex-wrap md:flex-nowrap gap-2 md:gap-8 w-full md:w-auto">
          {[
            { id: "CURRENT", label: "CURRENT" },
            { id: "DISPATCHED", label: "DISPATCHED" },
            { id: "RETURNS", label: "RETURNS" },
            { id: "APPROVED", label: "APPROVED" },
            { id: "COLLAB ORDERS", label: `COLLAB ORDERS (${collabOrdersCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-grow md:flex-grow-0 py-3 px-2 md:px-0 md:pb-4 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] transition-all relative whitespace-nowrap rounded-sm md:rounded-none border md:border-transparent ${
                activeTab === tab.id 
                  ? (tab.id === "COLLAB ORDERS" ? "bg-purple-700 md:bg-transparent text-white md:text-purple-700 border-purple-700 shadow-md md:shadow-none" : "bg-[#0A0A0A] text-white md:bg-transparent md:text-[#0A0A0A] border-[#0A0A0A] shadow-md md:shadow-none") 
                  : "bg-white text-[#0A0A0A]/40 border-[#0A0A0A]/10 hover:border-[#0A0A0A]/30 md:bg-transparent md:border-transparent hover:text-[#0A0A0A]/60"
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div 
                  layoutId="adminTabIndicator"
                  className={`hidden md:block absolute bottom-0 left-0 w-full h-[1.5px] ${tab.id === "COLLAB ORDERS" ? "bg-purple-700" : "bg-[#0A0A0A]"}`}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </button>
          ))}
        </div>
        
        {/* SEARCH BAR */}
        <div className="relative w-full md:w-80 mb-2 md:mb-3">
          <Search size={14} className="absolute left-4 top-[50%] -translate-y-1/2 text-[#0A0A0A]/40" />
          <input 
            type="text" 
            placeholder="SEARCH BY NAME, ID..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full border border-[#0A0A0A]/10 py-3.5 md:py-2.5 pl-10 pr-4 text-[9px] font-bold tracking-widest uppercase outline-none focus:border-[#0A3622] rounded-sm bg-white md:bg-[#FAF8F5] transition-colors shadow-sm md:shadow-none placeholder:text-[#0A0A0A]/30"
          />
        </div>
      </div>

      {/* 3. ORDER LIST RENDERING */}
      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          {filteredOrders.length === 0 ? (
            /* EMPTY STATE */
            <motion.div 
              key="empty"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="w-full py-24 border border-dashed border-[#0A0A0A]/20 flex flex-col items-center justify-center bg-white/50 rounded-sm mt-4"
            >
              <Package size={24} strokeWidth={1} className="text-[#0A0A0A]/30 mb-4" />
              <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 text-center px-4">
                {searchQuery.trim() !== "" 
                  ? "No matching orders found."
                  : activeTab === "RETURNS" || activeTab === "APPROVED" 
                    ? "No Return Protocols Initiated." 
                    : `No Orders found in ${activeTab}.`
                }
              </span>
            </motion.div>
          ) : (
            /* ORDER CARDS GRID */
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
                  collabName={activeTab === "COLLAB ORDERS" ? "ALL" : "HARISHA DESIGNERS"}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}