"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation"; 
import { ShoppingBag, SlidersHorizontal } from "lucide-react";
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
  images?: string[];      
  variants?: Variant[];   
  brand?: string;
  sizes?: Record<string, number>;
  createdAt?: any;
}

export default function ShopCategoryPage() {
  const params = useParams();
  
  const department = params.department as string;
  const subcategory = params.subcategory as string;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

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
  } = useProductFilters(products);

  const formatTitle = (text: string) => {
    if (!text) return "";
    return text.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
  };

  useEffect(() => {
    const fetchCategoryProducts = async () => {
      if (!department || !subcategory) return;

      try {
        const productsRef = collection(db, "products");
        const dbCategoryFormat = subcategory.replace(/-/g, " ");

        const q = query(
          productsRef,
          where("department", "==", department),
          where("category", "==", dbCategoryFormat) 
        );

        const querySnapshot = await getDocs(q);
        const fetchedProducts = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];

        setProducts(fetchedProducts);
      } catch (error) {
        console.error("Error fetching category products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryProducts();
  }, [department, subcategory]);


  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />

      {/* HEADER SECTION */}
      <section className="pt-8 pb-8 px-6 lg:px-12 max-w-[1600px] mx-auto border-b border-[#0A0A0A]/10">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6">
          <div>
            <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-3">
              <Link href="/" className="hover:text-[#0A0A0A] transition-colors">Home</Link>
              <span>/</span>
              <Link href={`/shop/${department}`} className="hover:text-[#0A0A0A] transition-colors">{department}</Link>
              <span>/</span>
              <span className="text-[#0A0A0A]">{formatTitle(subcategory)}</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-light tracking-[0.1em] uppercase text-[#0A0A0A]">
              {formatTitle(subcategory)}
            </h1>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 mt-4">
              Showing {filteredAndSortedProducts.length} pieces
            </p>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT AREA: SIDEBAR + GRID */}
      <section className="py-12 px-6 lg:px-12 max-w-[1600px] mx-auto flex flex-col lg:flex-row gap-10 lg:gap-16 items-start">
        
        {/* --- LEFT SIDEBAR (Permanent) --- */}
        <aside className="w-full lg:w-[280px] flex-shrink-0 flex flex-col gap-10 lg:sticky lg:top-32">
          
          {/* Header & Clear */}
          <div className="flex items-center justify-between pb-4 border-b border-[#0A0A0A]/10">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Filter & Sort</h2>
            {activeFilterCount > 0 && (
              <button 
                onClick={clearFilters}
                className="text-[9px] font-bold uppercase tracking-widest text-[#0A3622] hover:underline"
              >
                Clear All
              </button>
            )}
          </div>

          {/* SORTING */}
          <div>
            <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-5">Sort By</h3>
            <div className="flex flex-col gap-3.5">
              {[
                { id: "recommended", label: "Recommended" },
                { id: "price-low", label: "Price: Low to High" },
                { id: "price-high", label: "Price: High to Low" }
              ].map((sort) => (
                <label key={sort.id} className="flex items-center gap-3 cursor-pointer group">
                  <input 
                    type="radio" 
                    name="sortSelection" 
                    value={sort.id}
                    checked={sortOption === sort.id}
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
            <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-5">Shop By Price</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: "under-500", label: "Under ₹500" },
                { id: "501-1500", label: "₹501 - ₹1500" },
                { id: "1501-3000", label: "₹1501 - ₹3000" },
                { id: "3001-5000", label: "₹3001 - ₹5000" },
                { id: "5001-10000", label: "₹5001 - ₹10,000" },
                { id: "above-10000", label: "Above ₹10,000" }
              ].map((range) => (
                <button
                  key={range.id}
                  onClick={() => setPriceRange(priceRange === range.id ? null : range.id)}
                  className={`py-3.5 px-2 border rounded-sm text-[9px] font-bold uppercase tracking-widest text-center transition-all ${
                    priceRange === range.id 
                      ? 'border-[#0A3622] bg-[#0A3622] text-white shadow-sm' 
                      : 'border-[#0A0A0A]/10 text-[#0A0A0A]/70 hover:border-[#0A0A0A]/40 bg-white'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[1px] w-full bg-[#0A0A0A]/10"></div>

          {/* FILTER BY SIZE */}
          <div>
            <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-5">Size</h3>
            <div className="flex flex-wrap gap-2.5">
              {allSizes.map(size => (
                <button
                  key={size}
                  onClick={() => toggleSize(size)}
                  className={`w-11 h-11 border rounded-sm flex items-center justify-center text-[10px] font-bold uppercase tracking-wider transition-all ${
                    selectedSizes.includes(size) 
                      ? 'border-[#0A3622] bg-[#0A3622] text-white shadow-sm' 
                      : 'border-[#0A0A0A]/10 text-[#0A0A0A]/80 hover:border-[#0A0A0A]/60 bg-white'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* --- NEW VISUAL COLOR SWATCHES --- */}
          {availableColors.length > 0 && (
            <>
              <div className="h-[1px] w-full bg-[#0A0A0A]/10"></div>
              <div>
                <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-5">Shade</h3>
                <div className="flex flex-wrap gap-4">
                  {/* Correctly mapping over the object to fix the key error */}
                  {availableColors.map(colorObj => {
                    const isSelected = selectedColors.includes(colorObj.name);
                    return (
                      <button
                        key={colorObj.name} 
                        onClick={() => toggleColor(colorObj.name)}
                        className="flex flex-col items-center gap-2 group w-12"
                      >
                        {/* The Color Rectangle */}
                        <div 
                          className={`w-12 h-8 rounded-sm border transition-all ${
                            isSelected 
                              ? 'border-[#0A3622] shadow-[0_4px_10px_rgba(10,54,34,0.3)] scale-110' 
                              : 'border-[#0A0A0A]/20 group-hover:border-[#0A0A0A]/50 group-hover:scale-105'
                          }`}
                          style={{ backgroundColor: colorObj.hex }}
                        />
                        {/* The Color Name Text */}
                        <span className={`text-[8px] uppercase tracking-widest text-center w-full truncate transition-colors ${
                          isSelected ? 'font-bold text-[#0A3622]' : 'font-medium text-[#0A0A0A]/60 group-hover:text-[#0A0A0A]'
                        }`}>
                          {colorObj.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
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
              
              filteredAndSortedProducts.map((product) => {
                const displayImage = product.variants?.[0]?.images?.[0] || product.images?.[0] || "https://placehold.co/600x800/eeeeee/cccccc?text=No+Image";

                return (
                  <Link href={`/product/${product.id}`} key={product.id} className="group cursor-pointer focus:outline-none flex flex-col h-full">
                    <div className="relative aspect-[3/4] bg-[#F5F5F5] overflow-hidden mb-4 rounded-sm border border-[#0A0A0A]/5">
                      <img 
                        src={displayImage} 
                        alt={product.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out mix-blend-multiply" 
                      />
                      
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
                      
                      <div className="absolute inset-x-0 bottom-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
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
                      <div className="flex items-baseline gap-2">
                        <span className="text-xs font-bold text-[#0A0A0A]">
                          {product.pricing?.offerPrice ? `₹${product.pricing.offerPrice.toLocaleString('en-IN')}` : "Price Unavailable"}
                        </span>
                        {product.pricing?.mrp && product.pricing.mrp > product.pricing.offerPrice && (
                          <span className="text-[10px] text-[#0A0A0A]/40 line-through">
                            ₹{product.pricing.mrp.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="col-span-full py-24 flex flex-col items-center justify-center text-center border border-[#0A0A0A]/10 bg-white shadow-sm rounded-sm">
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
    </main>
  );
}