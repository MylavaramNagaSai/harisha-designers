"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation"; 
import Link from "next/link";
import { ShoppingBag, Heart, ChevronRight, Ruler, Truck, ShieldCheck, Zap, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";

// FIREBASE
import { db, auth } from "@/lib/firebase"; 
import { doc, getDoc } from "firebase/firestore";

// --- IMPORT GLOBAL CART CONTEXT ---
import { useCart } from "@/app/context/CartContext";

// --- UPDATED INTERFACES FOR VARIANTS ---
interface Variant {
  colorName: string;
  colorHex: string;
  images: string[];
}

interface Product {
  id: string;
  title: string;
  brand?: string;
  brandName?: string; // <-- ADDED: Crucial for B2B Routing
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
  sizes?: Record<string, number>; 
  specifications?: { field: string; value: string }[];
  stock?: number;
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter(); 
  const productId = params.id as string;

  // --- CONNECT TO GLOBAL CART ---
  const { addToCart } = useCart();
  const [isAdded, setIsAdded] = useState(false);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Interactive States
  const [activeVariant, setActiveVariant] = useState<Variant | null>(null);
  const [activeImage, setActiveImage] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [sizeError, setSizeError] = useState<boolean>(false);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) return;
      try {
        const docRef = doc(db, "products", productId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = { id: docSnap.id, ...docSnap.data() } as Product;
          setProduct(data);
          
          // --- LOAD VARIANTS ---
          if (data.variants && data.variants.length > 0) {
            setActiveVariant(data.variants[0]);
            setActiveImage(data.variants[0].images[0]);
          } else if (data.images && data.images.length > 0) {
            // Legacy Support for products without variants
            setActiveVariant({
              colorName: "Standard",
              colorHex: "#0F1C16",
              images: data.images
            });
            setActiveImage(data.images[0]);
          }
        } else {
          console.error("Product not found!");
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  // --- BUY NOW LOGIC (DIRECT CHECKOUT) ---
  const handleBuyNow = () => {
    if (availableSizes.length > 0 && !selectedSize) {
      setSizeError(true);
      setTimeout(() => setSizeError(false), 3000);
      return;
    }

    const user = auth.currentUser;
    const colorParam = activeVariant ? `&color=${activeVariant.colorName}` : "";

    if (!user) {
      router.push(`/login?redirect=/checkout?item=${productId}&size=${selectedSize}${colorParam}`);
      return;
    }

    router.push(`/checkout?item=${productId}&size=${selectedSize}${colorParam}`);
  };

  // --- ADD TO BAG LOGIC (GLOBAL CART) ---
  const handleAddToBag = () => {
    if (availableSizes.length > 0 && !selectedSize) {
      setSizeError(true);
      setTimeout(() => setSizeError(false), 3000);
      return;
    }

    if (product && activeVariant) {
      addToCart({
        cartItemId: `${product.id}-${selectedSize || "Standard"}-${activeVariant.colorName}`,
        productId: product.id,
        title: product.title,
        // --- CRITICAL B2B LOGIC: PASS THE BRAND NAME TO CART ---
        brandName: product.brandName || product.brand || "Harisha Designers",
        brand: product.brandName || product.brand || "Harisha Designers", // Fallback for older cart systems
        price: product.pricing?.offerPrice || 0,
        image: activeVariant.images[0],
        size: selectedSize || "Standard",
        color: activeVariant.colorName,
        quantity: 1
      });

      // Visual feedback
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 2000);
    }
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

  return (
    <main className="min-h-screen bg-[#FDFDFB] pb-24">
      <Navbar />

      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 pt-32">
        
        {/* BREADCRUMBS */}
        <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0F1C16]/40 mb-8">
          <Link href="/" className="hover:text-[#0A3622] transition-colors">Home</Link>
          <ChevronRight size={10} />
          <Link href={`/shop/${product.department}`} className="hover:text-[#0A3622] transition-colors">{product.department}</Link>
          <ChevronRight size={10} />
          <span className="text-[#0A3622] truncate max-w-[200px]">{product.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
          
          {/* LEFT: IMAGE GALLERY */}
          <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4 h-max">
            {activeVariant.images && activeVariant.images.length > 1 && (
              <div className="flex md:flex-col gap-4 overflow-x-auto md:overflow-y-auto md:w-24 md:max-h-[800px] hide-scrollbar">
                {activeVariant.images.map((img, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => setActiveImage(img)}
                    className={`relative w-20 md:w-full aspect-[3/4] flex-shrink-0 border-2 transition-all rounded-sm overflow-hidden ${activeImage === img ? 'border-[#0A3622]' : 'border-transparent opacity-60 hover:opacity-100'}`}
                  >
                    <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
            
            <div className="w-full relative aspect-[3/4] bg-gray-100 rounded-sm overflow-hidden border border-[#0A3622]/5 shadow-sm">
              <img 
                src={activeImage || "https://placehold.co/800x1200/eeeeee/cccccc?text=No+Image"} 
                alt={product.title} 
                className="w-full h-full object-cover cursor-zoom-in"
              />
            </div>
          </div>

          {/* RIGHT: PRODUCT DETAILS */}
          <div className="lg:col-span-5 flex flex-col">
            
            {/* Brand & Title */}
            <div className="mb-6 border-b border-[#0A3622]/10 pb-6">
              {/* --- DYNAMIC BRAND DISPLAY --- */}
              <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A3622]/60 mb-2">
                {product.brandName || product.brand || "Harisha Designers"}
              </h2>
              <h1 className="text-3xl md:text-4xl font-light tracking-[0.1em] text-[#0F1C16] uppercase leading-tight mb-4">
                {product.title}
              </h1>
              
              <div className="flex items-end gap-4">
                <span className="text-2xl font-medium text-[#0F1C16]">
                  {product.pricing?.offerPrice ? `₹${product.pricing.offerPrice.toLocaleString('en-IN')}` : "Price Unavailable"}
                </span>
                {product.pricing?.mrp && product.pricing.mrp > product.pricing.offerPrice && (
                  <span className="text-sm text-[#0F1C16]/40 line-through mb-1">
                    ₹{product.pricing.mrp.toLocaleString('en-IN')}
                  </span>
                )}
                {product.pricing?.discountPercent && product.pricing.discountPercent > 0 && (
                  <span className="text-[10px] font-bold text-red-700 tracking-wider mb-1.5 uppercase bg-red-50 px-2 py-1">
                    {product.pricing.discountPercent}% Off
                  </span>
                )}
              </div>
              <p className="text-[9px] uppercase tracking-widest text-[#0F1C16]/40 mt-2">Inclusive of all taxes</p>
            </div>

            {/* COLOR VARIANT SELECTOR */}
            {product.variants && product.variants.length > 1 && (
              <div className="mb-8">
                <div className="flex items-end gap-3 mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F1C16]">Select Shade</span>
                  <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#0A3622]/60">
                    {activeVariant.colorName}
                  </span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {product.variants.map((variant, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setActiveVariant(variant);
                        setActiveImage(variant.images[0]);
                      }}
                      className={`relative w-12 h-16 rounded-sm overflow-hidden transition-all ${
                        activeVariant.colorName === variant.colorName 
                          ? 'border-2 border-[#0A3622] shadow-sm scale-105' 
                          : 'border border-[#0A3622]/20 opacity-60 hover:opacity-100 hover:border-[#0A3622]/50'
                      }`}
                      title={variant.colorName}
                    >
                      <img src={variant.images[0]} alt={variant.colorName} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {availableSizes.length > 0 && (
              <div className="mb-8">
                <div className="flex justify-between items-end mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F1C16]">Select Size</span>
                  <button className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#0A3622] underline flex items-center gap-1 hover:opacity-70 transition-opacity">
                    <Ruler size={10} /> Size Guide
                  </button>
                </div>
                <div className="flex flex-wrap gap-3">
                  {availableSizes.map((size) => {
                    const stockQuantity = product.sizes?.[size] || 0;
                    const isOutOfStock = stockQuantity === 0;

                    return (
                      <button
                        key={size}
                        disabled={isOutOfStock}
                        onClick={() => {
                          setSelectedSize(size);
                          setSizeError(false);
                        }}
                        className={`w-14 h-14 border rounded-sm flex items-center justify-center text-xs font-bold uppercase tracking-wider transition-all
                          ${selectedSize === size 
                            ? 'border-[#0A3622] bg-[#0A3622] text-white shadow-md' 
                            : isOutOfStock 
                              ? 'border-gray-200 text-gray-300 cursor-not-allowed bg-gray-50' 
                              : 'border-[#0A3622]/20 text-[#0F1C16] hover:border-[#0A3622] hover:bg-[#0A3622]/5'}`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
                {/* Dynamic Size Error Message */}
                <p className={`text-red-600 text-[10px] uppercase font-bold tracking-wider mt-3 transition-opacity duration-300 ${sizeError ? 'opacity-100' : 'opacity-0'}`}>
                  Please select a size to continue
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 mb-10">
              
              {/* PRIMARY: Buy Now Button */}
              <button 
                onClick={handleBuyNow}
                className="w-full bg-[#0A3622] text-white py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#062115] transition-colors flex items-center justify-center gap-3 shadow-lg shadow-[#0A3622]/20 rounded-sm"
              >
                <Zap size={14} className="fill-current" /> Buy Now
              </button>

              <div className="flex gap-3">
                {/* SECONDARY: Add to Bag (WIRED TO CONTEXT) */}
                <button 
                  onClick={handleAddToBag}
                  className="flex-1 bg-white border border-[#0A3622]/20 text-[#0A3622] py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A3622]/5 transition-colors flex items-center justify-center gap-3 rounded-sm"
                >
                  {isAdded ? (
                    <><CheckCircle2 size={14} /> Added to Bag</>
                  ) : (
                    <><ShoppingBag size={14} /> Add to Bag</>
                  )}
                </button>
                
                {/* TERTIARY: Wishlist */}
                <button className="w-14 border border-[#0A3622]/20 flex items-center justify-center text-[#0A3622] hover:bg-[#0A3622]/5 transition-colors rounded-sm">
                  <Heart size={16} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 gap-4 mb-10 pb-10 border-b border-[#0A3622]/10">
              <div className="flex items-center gap-3">
                <Truck size={16} className="text-[#0A3622]/60" />
                <span className="text-[9px] font-bold uppercase tracking-widest text-[#0F1C16]/70">Complimentary Shipping</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck size={16} className="text-[#0A3622]/60" />
                <span className="text-[9px] font-bold uppercase tracking-widest text-[#0F1C16]/70">100% Secure Checkout</span>
              </div>
            </div>

            {/* Description */}
            {product.description && (
              <div className="mb-8">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F1C16] mb-4">The Details</h3>
                <p className="text-sm text-[#0F1C16]/70 leading-relaxed font-light whitespace-pre-wrap">
                  {product.description}
                </p>
              </div>
            )}

            {/* Specifications */}
            {product.specifications && product.specifications.length > 0 && (
              <div className="bg-[#F4F7F5] p-6 rounded-sm border border-[#0A3622]/5">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A3622] mb-4">Specifications</h3>
                <div className="flex flex-col gap-3">
                  {product.specifications.map((spec, idx) => (
                    <div key={idx} className="flex justify-between border-b border-[#0A3622]/10 pb-2 last:border-0 last:pb-0">
                      <span className="text-[10px] uppercase tracking-widest text-[#0F1C16]/50">{spec.field}</span>
                      <span className="text-[11px] font-medium uppercase tracking-wider text-[#0F1C16]">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </main>
  );
}