"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams, useRouter } from "next/navigation"; 
import Link from "next/link";
import { ShoppingBag, Heart, ChevronRight, Ruler, Truck, ShieldCheck, Zap, CheckCircle2, Clock, Loader2, Scissors } from "lucide-react";
import Navbar from "@/components/Navbar";
import ProductReviews from "@/components/ProductReviews"; 
import { motion, AnimatePresence } from "framer-motion";
import { db, auth } from "@/lib/firebase"; 
import { doc, onSnapshot } from "firebase/firestore";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/app/context/WishlistContext"; 

interface Variant {
  colorName: string;
  colorHex: string;
  images: string[];
}

interface Product {
  id: string;
  title: string;
  brand?: string;
  brandName?: string;
  department: string;
  category: string;
  description?: string;
  images?: string[]; 
  variants?: Variant[]; 
  pricing?: {
    offerPrice: number;
    mrp?: number;
    discountPercent?: number;
  };
  flashSale?: {
    active: boolean;
    price: number;
    endTime: string;
  };
  sizes?: Record<string, number>; 
  specifications?: { field: string; value: string }[];
  stock?: number;
}

// 1. SAFE SCRIPT LOADER UTILITY
const loadScript = (src: string) => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter(); 
  const productId = params.id as string;

  const { addToCart } = useCart();
  const { wishlistItems, addToWishlist, removeFromWishlist } = useWishlist() as any;
  
  const [isAdded, setIsAdded] = useState(false);
  const [isWishlistAdded, setIsWishlistAdded] = useState(false); 
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  
  // Interactive States
  const [activeVariant, setActiveVariant] = useState<Variant | null>(null);
  const [activeImage, setActiveImage] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [sizeError, setSizeError] = useState<boolean>(false);
  const [isAdding, setIsAdding] = useState(false);

  // Flash Sale State
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [isFlashActive, setIsFlashActive] = useState(false);

  const isWishlisted = product ? (wishlistItems || []).some((item: any) => item.id === product.id) : false;

  // --- LIVE REAL-TIME FIREBASE SYNC ---
  useEffect(() => {
    if (!productId) return;
    
    const docRef = doc(db, "products", productId);
    
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = { id: docSnap.id, ...docSnap.data() } as Product;
        setProduct(data);
        
        if (!isInitialized) {
          if (data.variants && data.variants.length > 0) {
            setActiveVariant(data.variants[0]);
            setActiveImage(data.variants[0].images[0]);
          } else if (data.images && data.images.length > 0) {
            setActiveVariant({
              colorName: "Standard",
              colorHex: "#0A3622",
              images: data.images
            });
            setActiveImage(data.images[0]);
          }
          setIsInitialized(true);
        }

        if (selectedSize && data.sizes && data.sizes[selectedSize] <= 0) {
          setSelectedSize("");
        }

      } else {
        console.error("Product not found!");
      }
      setLoading(false);
    }, (error) => {
      console.error("Live sync error:", error);
      setLoading(false);
    });

    return () => unsubscribe(); 
  }, [productId, isInitialized, selectedSize]);

  // --- FASTER FLASH SALE TIMER LOGIC ---
  useEffect(() => {
    if (!product) return;

    if (product.flashSale?.active && product.flashSale?.endTime) {
      const end = new Date(product.flashSale.endTime).getTime();
      
      const calculateTime = () => {
        const now = new Date().getTime();
        const distance = end - now;
        
        if (distance < 0) {
          setIsFlashActive(false);
          return false; 
        } else {
          setIsFlashActive(true);
          setTimeLeft({
            d: Math.floor(distance / (1000 * 60 * 60 * 24)),
            h: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
            m: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
            s: Math.floor((distance % (1000 * 60)) / 1000)
          });
          return true; 
        }
      };

      const isActive = calculateTime();

      if (isActive) {
        const interval = setInterval(() => {
          const shouldContinue = calculateTime();
          if (!shouldContinue) clearInterval(interval);
        }, 1000);
        return () => clearInterval(interval);
      }
    } else {
      setIsFlashActive(false);
    }
  }, [product]);

  // --- UPDATED WISHLIST TOGGLE WITH INSTANT EMAIL TRIGGER ---
  const handleWishlistToggle = () => {
    if (!product) return;
    if (isWishlisted) {
      removeFromWishlist(product.id);
    } else {
      const displayPrice = isFlashActive ? (product.flashSale?.price || 0) : (product.pricing?.offerPrice || 0);
      const displayImage = activeVariant?.images?.[0] || product.images?.[0] || "https://placehold.co/600x800";
      
      addToWishlist({
        id: product.id,
        name: product.title || "Harisha Designers Product",
        price: displayPrice,
        image: displayImage, 
      });

      // Silently trigger the instant email
      const userEmail = auth.currentUser?.email;
      if (userEmail) {
        fetch('/api/email/wishlist-added', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: userEmail,
            productName: product.title,
            productImage: displayImage,
            price: displayPrice
          })
        }).catch(err => console.error("Wishlist email trigger failed:", err));
      }

      setIsWishlistAdded(true);
      setTimeout(() => setIsWishlistAdded(false), 2000);
    }
  };

  const handleAction = (type: "buy" | "cart") => {
    if (!product) return; 

    if (availableSizes.length > 0 && !selectedSize) {
      setSizeError(true);
      setTimeout(() => setSizeError(false), 3000);
      return;
    }
    
    setIsAdding(true);
    
    addToCart({
      id: `${product.id}-${selectedSize || "Standard"}-${activeVariant?.colorName || "Standard"}`,
      productId: product.id,
      name: product.title || "Harisha Designers Product",
      price: isFlashActive ? (product.flashSale?.price || 0) : (product.pricing?.offerPrice || 0),
      image: activeVariant?.images?.[0] || product.images?.[0] || "https://placehold.co/600x800",
      size: selectedSize || "Standard",
      shade: activeVariant?.colorName || "Standard",
      quantity: 1
    });

    setTimeout(() => {
      setIsAdding(false);
      if (type === "buy") {
        const user = auth.currentUser;
        const colorParam = activeVariant ? `&color=${activeVariant.colorName}` : "";
        if (!user) {
          router.push(`/login?redirect=/checkout?item=${productId}&size=${selectedSize}${colorParam}`);
        } else {
          router.push(`/checkout?item=${productId}&size=${selectedSize}${colorParam}`);
        }
      } else {
        setIsAdded(true);
        setTimeout(() => setIsAdded(false), 2000);
      }
    }, 600);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FDFDFB] pt-32 px-6 lg:px-12 flex justify-center">
        <div className="w-full max-w-[1400px] grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
          <div className="aspect-[3/4] bg-gray-200 rounded-sm"></div>
          <div className="flex flex-col gap-6 pt-10">
            <div className="w-1/4 h-4 bg-gray-200"></div>
            <div className="w-3/4 h-10 bg-gray-200"></div>
            <div className="w-1/3 h-8 bg-gray-200"></div>
          </div>
        </div>
      </main>
    );
  }

  if (!product || !activeVariant) {
    return (
      <main className="min-h-screen bg-[#FDFDFB] flex flex-col items-center justify-center pt-32">
        <h1 className="text-2xl font-light tracking-[0.2em] text-[#0F1C16] uppercase mb-4">Product Not Found</h1>
        <Link href="/" className="text-[10px] font-bold uppercase tracking-[0.2em] border-b border-[#0A3622] text-[#0A3622]">Return to Boutique</Link>
      </main>
    );
  }

  const availableSizes = product.sizes ? Object.keys(product.sizes) : [];
  const displayPrice = isFlashActive ? product.flashSale?.price : product.pricing?.offerPrice;
  const originalPrice = product.pricing?.mrp;
  const standardOfferPrice = product.pricing?.offerPrice;
  const standardDiscountPercent = product.pricing?.discountPercent;

  return (
    <main className="min-h-screen bg-[#FAFAFA] pb-24">
      <Navbar />

      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 pt-32">
        
        {/* BREADCRUMBS */}
        <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-8">
          <Link href="/" className="hover:text-[#0A0A0A] transition-colors">HOME</Link>
          <ChevronRight size={10} />
          <Link href={`/shop/${product.department?.toLowerCase()}`} className="hover:text-[#0A0A0A] transition-colors">{product.department}</Link>
          <ChevronRight size={10} />
          <span className="text-[#0A0A0A] truncate max-w-[150px] md:max-w-[300px]">{product.title}</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16">
          
          {/* --- LEFT: GALLERY LAYOUT --- */}
          <div className="lg:w-3/5 flex flex-col-reverse md:flex-row gap-4 h-max sticky top-32">
            
            {/* Vertical Thumbnails */}
            {activeVariant.images && activeVariant.images.length > 1 && (
              <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto md:w-[90px] md:max-h-[80vh] hide-scrollbar shrink-0">
                {activeVariant.images.map((img, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => setActiveImage(img)}
                    className={`relative w-[70px] md:w-full aspect-[3/4] flex-shrink-0 transition-all rounded-sm overflow-hidden ${activeImage === img ? 'border border-[#0A0A0A]' : 'border-transparent opacity-60 hover:opacity-100'}`}
                  >
                    <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
            
            {/* Main Image */}
            <div className="w-full relative aspect-[3/4] md:aspect-[4/5] bg-[#FDFDFB] rounded-sm overflow-hidden shadow-sm">
              <img 
                src={activeImage || "https://placehold.co/800x1200/eeeeee/cccccc?text=No+Image"} 
                alt={product.title} 
                className="w-full h-full object-cover cursor-zoom-in"
              />
            </div>
          </div>

          {/* --- RIGHT: PRODUCT DETAILS --- */}
          <div className="lg:w-2/5 flex flex-col">
            
            {/* Title & Brand */}
            <div className="mb-6">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-2">
                {product.brandName || product.brand || "Harisha Designers"}
              </h2>
              <h1 className="text-2xl md:text-3xl font-normal tracking-wide text-[#0A0A0A] uppercase leading-tight mb-4">
                {product.title}
              </h1>
              
              {/* --- ADVANCED ANIMATED PRICING BLOCK --- */}
              <div className="mb-4 h-[110px] relative">
                <AnimatePresence mode="popLayout">
                  {isFlashActive ? (
                    <motion.div 
                      key="flash-pricing"
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="flex flex-col gap-3 absolute w-full"
                    >
                      {/* Line 1: Static Price + Pulsating Timer Pill */}
                      <div className="flex items-center gap-4">
                        <span className="text-[32px] font-semibold text-red-600 leading-none">
                          ₹{displayPrice?.toLocaleString('en-IN')}
                        </span>
                        
                        <motion.div 
                          animate={{ 
                            scale: [1, 1.03, 1], 
                            boxShadow: ["0px 0px 0px rgba(220,38,38,0)", "0px 0px 15px rgba(220,38,38,0.2)", "0px 0px 0px rgba(220,38,38,0)"] 
                          }} 
                          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                          className="flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-1.5 rounded-sm"
                        >
                          <Clock size={12} className="text-red-600" />
                          <span className="text-[10px] font-bold uppercase tracking-widest text-red-600">
                            Offer valid till {timeLeft.d > 0 && `${timeLeft.d}d `}{String(timeLeft.h).padStart(2, '0')}:{String(timeLeft.m).padStart(2, '0')}:{String(timeLeft.s).padStart(2, '0')}
                          </span>
                        </motion.div>
                      </div>

                      {/* Line 2: Highlighted Post Offer Price */}
                      {standardOfferPrice && standardOfferPrice > (displayPrice || 0) && (
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 w-32">Post Offer Price</span>
                          <span className="text-sm font-semibold text-[#0A0A0A] line-through decoration-[#0A0A0A]/40 decoration-1">
                            ₹{standardOfferPrice.toLocaleString('en-IN')}
                          </span>
                        </div>
                      )}

                      {/* Line 3: Actual MRP */}
                      {originalPrice && originalPrice > (displayPrice || 0) && (
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 w-32">Actual MRP</span>
                          <span className="text-sm font-medium text-[#0A0A0A]/40 line-through">
                            ₹{originalPrice.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[9px] font-bold text-red-600 tracking-widest bg-red-50 px-2 py-0.5 rounded-sm ml-2">
                            {Math.round(((originalPrice - (displayPrice || 0)) / originalPrice) * 100)}% TOTAL OFF
                          </span>
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="standard-pricing"
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="flex flex-col gap-2 absolute w-full"
                    >
                      {/* Standard Smooth Post-Timer Transition */}
                      <div className="flex items-center gap-3">
                        <motion.span layout className="text-[32px] font-semibold text-[#0A0A0A] leading-none">
                          ₹{(standardOfferPrice || originalPrice || 0).toLocaleString('en-IN')}
                        </motion.span>
                        
                        {originalPrice && standardOfferPrice && originalPrice > standardOfferPrice && (
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-sm font-medium text-[#0A0A0A]/40 line-through">
                              ₹{originalPrice.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[10px] font-bold text-red-600 tracking-widest bg-red-50 px-2 py-0.5 rounded-sm">
                              {standardDiscountPercent}% OFF
                            </span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <p className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/40">Inclusive of all taxes</p>
            </div>

            {/* COLOR VARIANT SELECTOR */}
            {product.variants && product.variants.length > 1 && (
              <div className="mb-8 border-t border-[#0A0A0A]/10 pt-6">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] block mb-3">
                  Shade: <span className="text-[#0A0A0A]/50 ml-1">{activeVariant?.colorName}</span>
                </span>
                <div className="flex flex-wrap gap-3">
                  {product.variants.map((variant, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setActiveVariant(variant);
                        setActiveImage(variant.images[0]);
                      }}
                      className={`relative w-12 h-16 rounded-sm overflow-hidden transition-all ${
                        activeVariant?.colorName === variant.colorName 
                          ? 'border-2 border-[#0A3622] shadow-sm scale-105' 
                          : 'border border-[#0A0A0A]/20 opacity-60 hover:opacity-100 hover:border-[#0A3622]'
                      }`}
                      title={variant.colorName}
                    >
                      <img src={variant.images[0]} alt={variant.colorName} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* EXACT SIZE SELECTOR UI WITH STOCK TRACKING */}
            {availableSizes.length > 0 && (
              <div className={`mb-8 ${!product.variants || product.variants.length <= 1 ? 'border-t border-[#0A0A0A]/10 pt-6' : ''}`}>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Select Size</span>
                  <button className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622] hover:text-[#0A0A0A] transition-colors flex items-center gap-1">
                    <Ruler size={10} /> Size Guide
                  </button>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  {availableSizes.map((size) => {
                    const stockQuantity = product.sizes?.[size] || 0;
                    const isOutOfStock = stockQuantity <= 0;
                    const isSelected = selectedSize === size;

                    return (
                      <div key={size} className="relative group">
                        <button
                          disabled={isOutOfStock}
                          onClick={() => {
                            setSelectedSize(size);
                            setSizeError(false);
                          }}
                          /* FIXED: Changed to min-w-[48px] and added px-4 so it expands elegantly for 'CUSTOM FIT' */
                          className={`min-w-[48px] px-3 h-12 border rounded-sm flex items-center justify-center text-xs font-bold uppercase tracking-wider transition-all relative overflow-hidden
                            ${isSelected 
                              ? 'border-[#0A3622] bg-[#0A3622] text-white shadow-md' 
                              : isOutOfStock 
                                ? 'border-[#E5E5E5] text-[#A3A3A3] bg-[#F5F5F5] cursor-not-allowed opacity-60' 
                                : 'border-[#0A0A0A]/20 text-[#0A0A0A] hover:border-[#0A3622]'}`}
                        >
                          <span className="relative z-10">{size}</span>
                          {/* OUT OF STOCK GRAY STRIKE-THROUGH */}
                          {isOutOfStock && (
                            <div className="absolute w-[150%] h-[1.5px] bg-[#A3A3A3] rotate-45 pointer-events-none z-0"></div>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
                
                {/* DYNAMIC STOCK & ERROR MESSAGES */}
                <div className="h-6 mt-3">
                  <AnimatePresence mode="wait">
                    {sizeError ? (
                      <motion.p key="error" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-red-500 text-[10px] uppercase font-bold tracking-wider">
                        Please select a size
                      </motion.p>
                    ) : selectedSize && (
                      <motion.p key="stock" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-[#0A3622] text-[10px] uppercase font-bold tracking-wider flex items-center gap-1.5">
                        <CheckCircle2 size={12} /> {product.sizes?.[selectedSize]} items available in stock
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* BESPOKE CREATION NOTICE (ONLY FOR DESIGNER WEAR) */}
            {(product.department?.toLowerCase() === "designer" || product.category?.toLowerCase() === "designer") && (
              /* FIXED: Increased padding (p-6), bigger text (text-sm/text-xs), larger icon (size={24}) */
              <div className="mb-8 p-6 bg-[#0A3622]/5 border border-[#0A3622]/20 shadow-sm rounded-sm flex items-start gap-4">
                <Scissors size={24} className="text-[#0A3622] mt-1 flex-shrink-0" />
                <div className="flex flex-col">
                  <h4 className="text-sm font-bold uppercase tracking-[0.2em] text-[#0A3622] mb-2">
                    Made-To-Order Atelier
                  </h4>
                  <p className="text-xs text-[#0F1C16]/70 leading-relaxed tracking-wider">
                    This exclusive designer piece is meticulously stitched to order. Please allow <span className="font-bold text-[#0A3622]">6 to 7 business days</span> for our artisans to prepare your custom fit prior to dispatch.
                  </p>
                </div>
              </div>
            )}

            {/* --- HIGH-END PHYSICS ACTION BUTTONS --- */}
            <div className="flex flex-col gap-3 mb-8">
              
              {/* Buy Now Button */}
              <motion.button 
                layout
                whileHover={{ scale: 1.015, boxShadow: "0px 10px 20px rgba(10,54,34,0.15)" }}
                whileTap={{ scale: 0.95, transition: { type: "spring", stiffness: 500, damping: 15 } }}
                onClick={() => handleAction("buy")} 
                disabled={isAdding}
                className="w-full bg-[#0A3622] text-white py-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2 rounded-sm border border-[#0A3622]"
              >
                <Zap size={14} className="fill-current" /> Buy Now
              </motion.button>

              <div className="flex gap-3 h-[52px]">
                {/* Add To Bag Button */}
                <motion.button 
                  layout
                  whileHover={{ scale: 1.015, boxShadow: "0px 10px 20px rgba(0,0,0,0.05)" }}
                  whileTap={{ scale: 0.95, transition: { type: "spring", stiffness: 500, damping: 15 } }}
                  animate={isAdded 
                    ? { backgroundColor: "#0A3622", color: "#FFFFFF", borderColor: "#0A3622" } 
                    : { backgroundColor: "#FFFFFF", color: "#0A0A0A", borderColor: "rgba(10,10,10,0.2)" }
                  }
                  transition={{ duration: 0.3 }}
                  onClick={() => handleAction("cart")} 
                  disabled={isAdding}
                  className="flex-1 h-full text-[10px] font-bold uppercase tracking-[0.2em] border flex items-center justify-center gap-2 rounded-sm overflow-hidden whitespace-nowrap"
                >
                  {isAdding ? (
                    <Loader2 size={14} className="animate-spin text-inherit" />
                  ) : isAdded ? (
                    <><CheckCircle2 size={14} className="text-white shrink-0" /> Added to Bag</>
                  ) : (
                    <><ShoppingBag size={14} className="shrink-0" /> Add to Bag</>
                  )}
                </motion.button>
                
                {/* Wishlist Button */}
                <motion.button 
                  layout
                  whileHover={{ scale: 1.05, boxShadow: "0px 10px 20px rgba(0,0,0,0.05)" }}
                  whileTap={{ scale: 0.9, transition: { type: "spring", stiffness: 500, damping: 15 } }}
                  onClick={handleWishlistToggle} 
                  animate={
                    isWishlistAdded || isWishlisted
                      ? { backgroundColor: "#fef2f2", borderColor: "#ef4444", color: "#ef4444" } 
                      : { backgroundColor: "#FFFFFF", borderColor: "rgba(10,10,10,0.2)", color: "#0A0A0A" }
                  }
                  className="h-full min-w-[52px] px-4 border flex items-center justify-center rounded-sm shrink-0 overflow-hidden"
                >
                  <Heart size={16} className={`shrink-0 transition-colors ${isWishlisted || isWishlistAdded ? 'fill-current' : ''}`} />
                  <AnimatePresence>
                    {isWishlistAdded && (
                      <motion.span
                        initial={{ width: 0, opacity: 0, marginLeft: 0 }}
                        animate={{ width: "auto", opacity: 1, marginLeft: 8 }}
                        exit={{ width: 0, opacity: 0, marginLeft: 0 }}
                        className="text-[9px] font-bold uppercase tracking-[0.2em] whitespace-nowrap overflow-hidden"
                      >
                        Added
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
            </div>

            {/* TRUST BADGES */}
            <div className="flex flex-wrap items-center gap-6 border-t border-b border-[#0A0A0A]/10 py-5 mb-8">
              <div className="flex items-center gap-2 text-[#0A0A0A]/60">
                <Truck size={14} strokeWidth={1.5} />
                <span className="text-[8px] font-bold uppercase tracking-widest">Complimentary Shipping</span>
              </div>
              <div className="flex items-center gap-2 text-[#0A0A0A]/60">
                <ShieldCheck size={14} strokeWidth={1.5} />
                <span className="text-[8px] font-bold uppercase tracking-widest">100% Secure Checkout</span>
              </div>
            </div>
            
            {/* DETAILS ACCORDIONS */}
            <div className="flex flex-col gap-6">
              <div>
                <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-3">The Details</h3>
                <p className="text-sm text-[#0A0A0A]/70 leading-relaxed font-light whitespace-pre-wrap">
                  {product.description}
                </p>
              </div>

              {product.specifications && product.specifications.length > 0 && (
                <div className="bg-[#F4F7F5] border border-[#0A0A0A]/5 p-5 rounded-sm">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-4">Specifications</h3>
                  <div className="flex flex-col gap-3">
                    {product.specifications.map((spec: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-end border-b border-[#0A0A0A]/5 pb-2 text-[10px]">
                        <span className="font-bold uppercase tracking-widest text-[#0A0A0A]/50">{spec.field}</span>
                        <span className="font-medium text-[#0A0A0A] text-right max-w-[60%]">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
      
      {/* REVIEWS */}
      <ProductReviews productId={product.id} />
    </main>
  );
}