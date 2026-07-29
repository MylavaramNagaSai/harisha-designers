"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams } from "next/navigation"; 
import { ShoppingBag, SlidersHorizontal, Loader2, Clock, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Navbar from "@/components/Navbar";

// IMPORT FIREBASE
import { db } from "@/lib/firebase"; 
import { collection, getDocs, query, where } from "firebase/firestore";

// IMPORT CUSTOM FILTER HOOK
import { useProductFilters } from "@/app/hooks/useProductFilters";

interface Variant {
  colorName: string;
  colorHex: string;
  images: string[];
}

interface Product {
  id: string;
  title: string;
  pricing?: {
    offerPrice: number;
    mrp?: number;
    discountPercent?: number;
  };
  flashSale?: {
    active: boolean | string;
    price?: number | string;
    endTime?: string;
  };
  images?: string[];      
  variants?: Variant[];   
  brand?: string;
  sizes?: Record<string, number>;
  createdAt?: any;
}

const priceRangesList = [
  { id: "under-500", label: "Under ₹500" },
  { id: "501-1500", label: "₹501 - ₹1500" },
  { id: "1501-3000", label: "₹1501 - ₹3000" },
  { id: "3001-5000", label: "₹3001 - ₹5000" },
  { id: "5001-10000", label: "₹5001 - ₹10,000" },
  { id: "above-10000", label: "Above ₹10,000" }
];

// --- ENLARGED, SMART COUNTDOWN TIMER ---
const CountdownTimer = ({ endTime }: { endTime: string }) => {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const updateTimer = () => {
      const endMs = new Date(endTime).getTime();
      const nowMs = new Date().getTime();
      const diff = endMs - nowMs;
      
      if (diff <= 0) {
        setTimeLeft("");
        return;
      }

      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / 1000 / 60) % 60);
      const s = Math.floor((diff / 1000) % 60);
      
      let formatted = "";
      if (d > 0) formatted += `${d}D `;
      formatted += `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
      setTimeLeft(formatted);
    };

    updateTimer(); 
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [endTime]);

  if (!timeLeft) return null;

  return (
    <span className="text-[9px] md:text-[10px] font-bold tracking-widest text-red-600 bg-red-50 border border-red-100 px-2 py-1 rounded-sm flex items-center gap-1 shadow-sm w-fit">
      <Clock size={10} strokeWidth={2.5} className="mb-[1px]" /> {timeLeft}
    </span>
  );
};

export default function DepartmentPage() {
  const params = useParams();
  const department = params.department as string;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Mobile Filter Drawer State
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Lock body scroll when mobile filter is open
  useEffect(() => {
    if (isFilterDrawerOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'auto';
    return () => { document.body.style.overflow = 'auto'; };
  }, [isFilterDrawerOpen]);

  // --- CONNECT TO CUSTOM FILTER ENGINE ---
  const {
    sortOption, setSortOption,
    selectedSizes, toggleSize,
    selectedColors, toggleColor,
    priceRange, setPriceRange,
    allSizes, availableColors,
    clearFilters,
    filteredAndSortedProducts,
    activeFilterCount
  } = useProductFilters(products as any); // Bypass input type checks from the hook

  const formatTitle = (text: string) => {
    if (!text) return "";
    return text.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
  };

  useEffect(() => {
    const fetchDepartmentProducts = async () => {
      if (!department) return;

      try {
        const productsRef = collection(db, "products");
        const q = query(productsRef, where("department", "==", department));

        const querySnapshot = await getDocs(q);
        const fetchedProducts = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];

        setProducts(fetchedProducts);
      } catch (error) {
        console.error("Error fetching department products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDepartmentProducts();
  }, [department]);

  const handleClearFilters = () => {
    clearFilters();
    setIsFilterDrawerOpen(false);
  };

  // --- FIX APPLIED: STRICTLY FENCED SIZE EXTRACTION ---
  const { standardSizes, kidsSizes } = useMemo(() => {
    const extractedKids = new Set<string>();
    const extractedStandard = new Set<string>();

    // ONLY seed default kids sizes if we are actually IN the Kids department
    if (department.toLowerCase() === "kids") {
      ["0-3M", "3-6M", "6-12M", "1-2Y", "3-4Y", "5-6Y", "7-8Y", "9-10Y"].forEach(s => extractedKids.add(s));
    }

    // Route the hook's fallback sizes properly
    if (Array.isArray(allSizes)) {
      allSizes.forEach(s => {
        const upperSize = s.trim().toUpperCase();
        if (/\d+-\d+/i.test(upperSize) || /^\d+\s*(Y|M|YRS|YEARS|MONTHS|YEAR|MONTH)$/i.test(upperSize)) {
          // Only add to kids set if in kids dept to prevent leaks
          if (department.toLowerCase() === "kids") extractedKids.add(upperSize);
        } else {
          extractedStandard.add(upperSize);
        }
      });
    }

    // Aggressively scan the loaded products to capture ANY newly added custom sizes
    products.forEach(p => {
      if (p.sizes) {
        Object.keys(p.sizes).forEach(size => {
          const upperSize = size.trim().toUpperCase();
          if (/\d+-\d+/i.test(upperSize) || /^\d+\s*(Y|M|YRS|YEARS|MONTHS|YEAR|MONTH)$/i.test(upperSize)) {
             if (department.toLowerCase() === "kids") extractedKids.add(upperSize);
          } else {
            extractedStandard.add(upperSize);
          }
        });
      }
    });

    const finalStandard = Array.from(extractedStandard).filter(size => {
      return !(/\d+-\d+/i.test(size) || /^\d+\s*(Y|M|YRS|YEARS|MONTHS|YEAR|MONTH)$/i.test(size));
    });
    
    const finalKids = Array.from(extractedKids);

    // Sort Kids Sizes Logically (Months before Years)
    finalKids.sort((a, b) => {
      const getKidValue = (s: string) => {
        const match = s.match(/(\d+)/);
        if (!match) return 9999;
        const num = parseInt(match[1], 10);
        return /Y/i.test(s) ? num * 12 : num; // Convert Years to Months to rank properly
      };
      return getKidValue(a) - getKidValue(b);
    });

    // Sort Standard Adult Sizes
    const sizeOrder: Record<string, number> = { "XS": 1, "S": 2, "M": 3, "L": 4, "XL": 5, "XXL": 6, "3XL": 7, "CUSTOM FIT": 8, "FREE SIZE": 9, "FS": 9 };
    finalStandard.sort((a, b) => {
      const valA = sizeOrder[a];
      const valB = sizeOrder[b];
      if (valA !== undefined && valB !== undefined) return valA - valB;
      if (valA !== undefined) return -1;
      if (valB !== undefined) return 1;
      return a.localeCompare(b);
    });

    return { standardSizes: finalStandard, kidsSizes: finalKids };
  }, [products, allSizes, department]);

  // --- REUSABLE FILTER COMPONENT ---
  const FilterContent = () => (
    <div className="flex flex-col gap-10">
      
      {/* SORTING */}
      <div>
        <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4">Sort By</h3>
        <div className="flex flex-col gap-3.5">
          {[
            { id: "recommended", label: "Recommended" },
            { id: "price-low", label: "Price: Low to High" },
            { id: "price-high", label: "Price: High to Low" }
          ].map((sort) => (
            <label key={sort.id} className="flex items-center gap-3 cursor-pointer group">
              <input 
                type="radio" name="sortSelection" value={sort.id} checked={sortOption === sort.id}
                onChange={(e) => setSortOption(e.target.value)}
                className="w-3.5 h-3.5 text-[#0A3622] border-[#0A0A0A]/20 focus:ring-[#0A3622] cursor-pointer"
              />
              <span className={`text-[10px] uppercase tracking-widest ${sortOption === sort.id ? 'font-bold text-[#0A0A0A]' : 'font-medium text-[#0A0A0A]/70'}`}>
                {sort.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="h-[1px] w-full bg-[#0A0A0A]/10"></div>

      {/* FILTER BY PRICE */}
      <div>
        <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4">Price</h3>
        <div className="flex flex-col gap-3.5">
          {priceRangesList.map((range) => (
            <label key={range.id} className="flex items-center gap-3 cursor-pointer group">
              <input 
                type="radio" name="priceSelection" value={range.id} checked={priceRange === range.id}
                onChange={() => setPriceRange(priceRange === range.id ? null : range.id)}
                className="w-3.5 h-3.5 text-[#0A3622] border-[#0A0A0A]/20 focus:ring-[#0A3622] cursor-pointer"
              />
              <span className={`text-[10px] uppercase tracking-widest ${priceRange === range.id ? 'font-bold text-[#0A0A0A]' : 'font-medium text-[#0A0A0A]/70'}`}>
                {range.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="h-[1px] w-full bg-[#0A0A0A]/10"></div>

      {/* FIX APPLIED: STRICTLY FENCED RENDER LOGIC */}
      {/* Hide Standard Adult Sizes if in Kids Department */}
      {department.toLowerCase() !== "kids" && (
        <>
          <div>
            <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4">Size</h3>
            {standardSizes.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {standardSizes.map(size => (
                  <button
                    key={size}
                    onClick={() => toggleSize(size)}
                    className={`min-w-[40px] px-3 py-2 border rounded-sm text-[9px] font-bold uppercase tracking-widest text-center transition-all ${
                      selectedSizes.includes(size) ? 'border-[#0A3622] bg-[#0A3622] text-white' : 'border-[#0A0A0A]/10 text-[#0A0A0A]/70 hover:border-[#0A0A0A]/40 bg-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-[9px] uppercase tracking-widest text-[#0A0A0A]/30">No Sizes Found</p>
            )}
          </div>
          <div className="h-[1px] w-full bg-[#0A0A0A]/10"></div>
        </>
      )}

      {/* Show Kids Sizes ONLY if in Kids Department */}
      {department.toLowerCase() === "kids" && (
        <>
          <div>
            <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4">Size (Age)</h3>
            {kidsSizes.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {kidsSizes.map(size => (
                  <button
                    key={size}
                    onClick={() => toggleSize(size)}
                    className={`min-w-[40px] px-3 py-2 border rounded-sm text-[9px] font-bold uppercase tracking-widest text-center transition-all ${
                      selectedSizes.includes(size) ? 'border-[#0A3622] bg-[#0A3622] text-white' : 'border-[#0A0A0A]/10 text-[#0A0A0A]/70 hover:border-[#0A0A0A]/40 bg-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-[9px] uppercase tracking-widest text-[#0A0A0A]/30">No Ages Found</p>
            )}
          </div>
          <div className="h-[1px] w-full bg-[#0A0A0A]/10"></div>
        </>
      )}

      {/* FILTER BY COLOR */}
      <div>
        <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4">Color</h3>
        {availableColors.length > 0 ? (
          <div className="flex flex-col gap-3.5 max-h-48 overflow-y-auto custom-scrollbar">
            {availableColors.map((colorObj) => (
              <label key={colorObj.name} className="flex items-center gap-3 cursor-pointer group">
                <input 
                  type="checkbox" checked={selectedColors.includes(colorObj.name)} onChange={() => toggleColor(colorObj.name)}
                  className="w-3.5 h-3.5 text-[#0A3622] rounded-sm border-[#0A0A0A]/20 focus:ring-[#0A3622] cursor-pointer"
                />
                <span className={`text-[10px] uppercase tracking-widest ${selectedColors.includes(colorObj.name) ? 'font-bold text-[#0A0A0A]' : 'font-medium text-[#0A0A0A]/70'}`}>
                  {colorObj.name}
                </span>
              </label>
            ))}
          </div>
        ) : (
          <p className="text-[9px] uppercase tracking-widest text-[#0A0A0A]/30">No Colors Found</p>
        )}
      </div>

    </div>
  );

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />

      {/* HEADER SECTION - FIXED SPACING */}
      <section className="pt-4 lg:pt-8 pb-4 lg:pb-6 px-6 lg:px-12 max-w-[1600px] mx-auto border-b border-[#0A0A0A]/10">
        <div className="flex flex-col items-start gap-1">
          <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-2">
            <Link href="/" className="hover:text-[#0A0A0A] transition-colors">Home</Link>
            <span>/</span>
            <Link href="/shop" className="hover:text-[#0A0A0A] transition-colors">Shop</Link>
            <span>/</span>
            <span className="text-[#0A0A0A]">{formatTitle(department)}</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-light tracking-[0.1em] uppercase text-[#0A0A0A]">
            {formatTitle(department)} Collection
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 mt-1">
            Showing {filteredAndSortedProducts.length} pieces
          </p>
        </div>
      </section>

      {/* MAIN CONTENT AREA: SIDEBAR + GRID */}
      <section className="pt-6 lg:pt-8 px-4 lg:px-12 max-w-[1600px] mx-auto flex flex-col lg:flex-row gap-8 lg:gap-16 items-start pb-40">
        
        {/* --- LEFT SIDEBAR (HIDDEN ON MOBILE) --- */}
        <aside className="hidden lg:flex w-[280px] flex-shrink-0 flex-col gap-10 sticky top-[150px] lg:top-[160px] max-h-[calc(100vh-170px)] overflow-y-auto no-scrollbar pb-10 pr-2">
          
          <div className="flex items-center justify-between pb-4 border-b border-[#0A0A0A]/10 sticky top-0 bg-[#FAFAFA] z-10">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Filter & Sort</h2>
            {activeFilterCount > 0 && (
              <button 
                onClick={handleClearFilters}
                className="text-[9px] font-bold uppercase tracking-widest text-[#0A3622] hover:underline"
              >
                Clear All
              </button>
            )}
          </div>

          <FilterContent />
        </aside>

        {/* --- RIGHT PRODUCT GRID --- */}
        <div className="flex-1 w-full">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-10 lg:gap-x-6 lg:gap-y-12">
            
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex flex-col">
                  <div className="relative aspect-[3/4] bg-[#F0F0F0] animate-pulse mb-4 rounded-sm" />
                  <div className="h-3 bg-[#F0F0F0] animate-pulse w-2/3 mb-2 rounded-sm" />
                  <div className="h-3 bg-[#F0F0F0] animate-pulse w-1/3 rounded-sm" />
                </div>
              ))
            ) : filteredAndSortedProducts.length > 0 ? (
              // --- FIX APPLIED: TYPE CASTING TO ANY[] TO BYPASS HOOK MISMATCH ---
              (filteredAndSortedProducts as any[]).map((rawItem) => {
                const product = rawItem as Product;
                const displayImage = product.variants?.[0]?.images?.[0] || product.images?.[0] || "https://placehold.co/600x800/eeeeee/cccccc?text=No+Image";

                // Derived Pricing Logic for Product Card Consistency
                const nowMs = new Date().getTime();
                let currentPrice = Number(product.pricing?.offerPrice) || Number(product.pricing?.mrp) || 0;
                let currentDiscount = Number(product.pricing?.discountPercent) || 0;
                let flashActive = false;
                
                if (product.flashSale && (product.flashSale.active === true || String(product.flashSale.active) === "true")) {
                  const fPrice = Number(product.flashSale.price);
                  let isNotExpired = true;
                  if (product.flashSale.endTime) {
                    const endMs = new Date(product.flashSale.endTime).getTime();
                    if (!isNaN(endMs) && nowMs >= endMs) isNotExpired = false; 
                  }
                  if (fPrice > 0 && isNotExpired) {
                    currentPrice = fPrice;
                    flashActive = true;
                    const mrp = Number(product.pricing?.mrp) || 0;
                    if (mrp > currentPrice) {
                      currentDiscount = Math.round(((mrp - currentPrice) / mrp) * 100);
                    }
                  }
                }

                return (
                  <Link href={`/product/${product.id}`} key={product.id} className="group cursor-pointer focus:outline-none flex flex-col h-full">
                    <div className="relative aspect-[3/4] bg-[#F5F5F5] overflow-hidden mb-4 rounded-sm border border-[#0A0A0A]/5">
                      <img 
                        src={displayImage} 
                        alt={product.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out mix-blend-multiply" 
                      />

                      {/* DYNAMIC DISCOUNT BADGE */}
                      {flashActive ? (
                        <div className="absolute top-3 left-3 bg-red-600 text-white text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-sm z-10 shadow-sm flex items-center gap-1">
                          {currentDiscount}% OFF <span className="opacity-90 border-l border-white/30 pl-1 ml-1 inline-flex items-center gap-1"><Clock size={8}/> FLASH</span>
                        </div>
                      ) : (
                        currentDiscount > 0 && (
                          <div className="absolute top-3 left-3 bg-[#0A0A0A] text-white text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-sm z-10 shadow-sm">
                            {currentDiscount}% OFF
                          </div>
                        )
                      )}
                      
                      {product.variants && product.variants.length > 0 && (
                        <div className="absolute top-3 right-3 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                          {product.variants.map((variant, idx) => (
                            <span 
                              key={idx} 
                              className="w-3.5 h-3.5 rounded-full border border-[#0A0A0A]/20 shadow-sm"
                              style={{ backgroundColor: variant.colorHex }}
                              title={variant.colorName}
                            />
                          ))}
                        </div>
                      )}
                      
                      <div className="absolute inset-x-0 bottom-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden lg:block">
                        <button className="w-full bg-white/95 backdrop-blur-sm text-[#0A0A0A] py-3 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A0A0A] hover:text-white transition-colors flex items-center justify-center gap-2 shadow-lg">
                          <ShoppingBag size={14} /> Quick View
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-1.5 px-1">
                      {product.brand && (
                        <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">
                          {product.brand}
                        </span>
                      )}
                      <h3 className="text-xs md:text-sm font-medium text-[#0A0A0A] truncate tracking-wide">
                        {product.title}
                      </h3>
                      
                      {/* Strictly Formatted Pricing */}
                      <div className="flex flex-col gap-1.5 mt-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm lg:text-base font-bold ${flashActive ? 'text-red-600' : 'text-[#0A0A0A]'}`}>
                            {currentPrice ? `₹${currentPrice.toLocaleString('en-IN')}` : "Price Unavailable"}
                          </span>
                          
                          {product.pricing?.mrp && product.pricing.mrp > currentPrice && (
                            <span className="text-[10px] lg:text-xs font-medium text-[#0A0A0A]/40 line-through">
                              ₹{product.pricing.mrp.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>

                        {flashActive && product.flashSale?.endTime && (
                          <div className="w-fit">
                            <CountdownTimer endTime={product.flashSale.endTime} />
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="col-span-full py-24 flex flex-col items-center justify-center text-center border border-[#0A0A0A]/10 bg-white shadow-sm rounded-sm mx-4">
                <SlidersHorizontal size={24} className="text-[#0A0A0A]/20 mb-4" />
                <p className="text-sm text-[#0A0A0A] font-medium tracking-wide uppercase mb-2">
                  No matches found
                </p>
                <p className="text-[10px] uppercase tracking-widest text-[#0A0A0A]/40 mb-6">
                  Try adjusting your filters or search criteria.
                </p>
                <button 
                  onClick={clearFilters}
                  className="px-8 py-3 bg-[#0A0A0A] text-white text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =========================================
          MOBILE ONLY: STICKY BOTTOM FILTER BUTTON 
          ========================================= */}
      <div className="lg:hidden fixed bottom-24 inset-x-0 flex justify-center z-[90] pointer-events-none">
        <button 
          onClick={() => setIsFilterDrawerOpen(true)}
          className="pointer-events-auto bg-[#0A0A0A] text-white shadow-[0_10px_30px_rgba(0,0,0,0.2)] rounded-full px-6 py-3.5 flex items-center gap-3 active:scale-95 transition-transform"
        >
          <SlidersHorizontal size={14} />
          <span className="text-[10px] font-bold uppercase tracking-widest">
            Filter & Sort {activeFilterCount > 0 && `(${activeFilterCount})`}
          </span>
        </button>
      </div>

      {/* =========================================
          MOBILE ONLY: SLIDE-UP FILTER DRAWER 
          ========================================= */}
      <AnimatePresence>
        {isFilterDrawerOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterDrawerOpen(false)}
              className="lg:hidden fixed inset-0 bg-[#0A0A0A]/40 backdrop-blur-sm z-[110]"
            />
            
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="lg:hidden fixed inset-x-0 bottom-0 h-[85vh] bg-[#FAFAFA] rounded-t-3xl z-[120] flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-[#0A0A0A]/10 bg-white rounded-t-3xl shrink-0">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
                  Filter & Sort
                </span>
                <button 
                  onClick={() => setIsFilterDrawerOpen(false)} 
                  className="w-8 h-8 flex items-center justify-center bg-[#0A0A0A]/5 hover:bg-[#0A0A0A]/10 rounded-full transition-colors"
                >
                  <X size={16} className="text-[#0A0A0A]" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-8 custom-scrollbar">
                <FilterContent />
              </div>

              <div className="p-4 bg-white border-t border-[#0A0A0A]/10 flex gap-3 shrink-0 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                <button 
                  onClick={handleClearFilters}
                  className="flex-1 py-4 border border-[#0A0A0A]/20 text-[#0A0A0A] text-[10px] font-bold uppercase tracking-widest rounded-sm"
                >
                  Clear All
                </button>
                <button 
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="flex-[2] py-4 bg-[#0A0A0A] text-white text-[10px] font-bold uppercase tracking-widest rounded-sm shadow-md"
                >
                  Show {filteredAndSortedProducts.length} Results
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{__html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </main>
  );
}