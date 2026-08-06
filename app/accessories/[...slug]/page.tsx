"use client";

import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useParams } from "next/navigation";
import Navbar from "@/components/Navbar";

// @ts-ignore: Bypassing strict Vercel TypeScript inference for the Firebase DB
import { db } from "@/lib/firebase";
import { collection, getDocs, Firestore } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import Link from "next/link";

interface Product {
  id: string;
  title?: string;
  brandName?: string;
  category?: string;
  subCategory?: string;
  mrp?: number;
  offerPrice?: number;
  images?: string[];
  colors?: string[];
  [key: string]: any; 
}

export default function DynamicAccessoriesStorefront() {
  const params = useParams();
  const slug = Array.isArray(params?.slug) ? params.slug : [];

  // --- URL FORMATTING ---
  const formatText = (text: string) => {
    if (!text) return "";
    const decoded = decodeURIComponent(text).replace(/-/g, ' ').replace(/\band\b/gi, '&');
    return decoded.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
  };
  
  const specificCategorySlug = slug.length > 0 ? slug[slug.length - 1] : "";
  const itemTitle = formatText(specificCategorySlug) || "ACCESSORIES";
  const parentCategoryName = slug.length > 1 ? formatText(slug[slug.length - 2]) : "";

  // --- STATE MANAGEMENT ---
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States (Size Removed)
  const [sortOption, setSortOption] = useState("RECOMMENDED");
  const [priceFilter, setPriceFilter] = useState("");
  const [shadeFilter, setShadeFilter] = useState("");

  // --- 1. FIREBASE FETCH (STRICT MATCH) ---
  useEffect(() => {
    const fetchProducts = async () => {
      if (!itemTitle || itemTitle === "ACCESSORIES") {
        setLoading(false);
        return;
      }

      try {
        // Explicitly casting db as Firestore to satisfy the compiler
        const snapshot = await getDocs(collection(db as unknown as Firestore, "products"));
        const allData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[];

        const targetKeywords = itemTitle.toLowerCase().replace(/&/g, 'and').split(/[-\s]+/).filter(w => w.length > 2);

        // Strict Filter: Matches if the category, subcategory, or title contains the URL keywords
        const matchedProducts = allData.filter(product => {
          const searchString = `${product.category || ""} ${product.subCategory || ""} ${product.title || ""}`.toLowerCase().replace(/&/g, 'and');
          return targetKeywords.every(keyword => searchString.includes(keyword));
        });

        setProducts(matchedProducts);
      } catch (error) {
        console.error("Error fetching accessories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [itemTitle]);

  // --- 2. DYNAMIC FILTER ENGINE ---
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Filter by Price
    if (priceFilter) {
      result = result.filter(p => {
        const price = Number(p.offerPrice || p.mrp || 0);
        if (priceFilter === "UNDER_500") return price <= 500;
        if (priceFilter === "501_1500") return price > 500 && price <= 1500;
        if (priceFilter === "1501_3000") return price > 1500 && price <= 3000;
        if (priceFilter === "3001_5000") return price > 3000 && price <= 5000;
        if (priceFilter === "5001_10000") return price > 5000 && price <= 10000;
        if (priceFilter === "ABOVE_10000") return price > 10000;
        return true;
      });
    }

    // Sort Logic
    if (sortOption === "LOW_TO_HIGH") {
      result.sort((a, b) => Number(a.offerPrice || a.mrp || 0) - Number(b.offerPrice || b.mrp || 0));
    } else if (sortOption === "HIGH_TO_LOW") {
      result.sort((a, b) => Number(b.offerPrice || b.mrp || 0) - Number(a.offerPrice || a.mrp || 0));
    }

    return result;
  }, [products, sortOption, priceFilter, shadeFilter]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col font-sans selection:bg-[#0A0A0A] selection:text-white">
      <Navbar />

      {/* HEADER BREADCRUMBS & TITLE */}
      <div className="w-full max-w-[1600px] mx-auto px-6 md:px-12 pt-32 lg:pt-40 mb-10">
        <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-4">
          HOME / ACCESSORIES {parentCategoryName && `/ ${parentCategoryName.toUpperCase()}`} / {itemTitle.toUpperCase()}
        </p>
        <h1 className="text-3xl md:text-5xl font-light uppercase tracking-[0.1em] text-[#0A0A0A] mb-4">
          {itemTitle}
        </h1>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
          SHOWING {filteredProducts.length} PIECES
        </p>
        <div className="w-full h-[1px] bg-[#0A0A0A]/10 mt-8" />
      </div>

      {/* MAIN LAYOUT: SIDEBAR + GRID */}
      <div className="w-full max-w-[1600px] mx-auto px-6 md:px-12 flex flex-col lg:flex-row gap-12 lg:gap-20 pb-20">
        
        {/* LEFT SIDEBAR FILTERS */}
        <aside className="w-full lg:w-64 flex-shrink-0 flex flex-col gap-10">
          
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Filter & Sort</h3>

          {/* Sort By */}
          <div className="flex flex-col gap-4">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 border-b border-[#0A0A0A]/10 pb-2">Sort By</h4>
            <div className="flex flex-col gap-3">
              {[
                { id: "RECOMMENDED", label: "Recommended" },
                { id: "LOW_TO_HIGH", label: "Price: Low to High" },
                { id: "HIGH_TO_LOW", label: "Price: High to Low" },
              ].map(opt => (
                <label key={opt.id} className="flex items-center gap-3 cursor-pointer group">
                  <div className={`w-3 h-3 rounded-full border flex items-center justify-center transition-colors ${sortOption === opt.id ? 'border-[#0A3622]' : 'border-[#0A0A0A]/20 group-hover:border-[#0A0A0A]/50'}`}>
                    {sortOption === opt.id && <div className="w-1.5 h-1.5 bg-[#0A3622] rounded-full" />}
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-[0.15em] transition-colors ${sortOption === opt.id ? 'text-[#0A0A0A]' : 'text-[#0A0A0A]/60 group-hover:text-[#0A0A0A]'}`}>
                    {opt.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Shop By Price */}
          <div className="flex flex-col gap-4">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 border-b border-[#0A0A0A]/10 pb-2">Shop By Price</h4>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "UNDER_500", label: "Under ₹500" },
                { id: "501_1500", label: "₹501 - ₹1500" },
                { id: "1501_3000", label: "₹1501 - ₹3000" },
                { id: "3001_5000", label: "₹3001 - ₹5000" },
                { id: "5001_10000", label: "₹5001 - ₹10000" },
                { id: "ABOVE_10000", label: "Above ₹10000" },
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setPriceFilter(priceFilter === opt.id ? "" : opt.id)}
                  className={`py-2 px-1 text-[9px] font-bold uppercase tracking-[0.1em] border transition-all ${priceFilter === opt.id ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white' : 'border-[#0A0A0A]/10 text-[#0A0A0A]/60 hover:border-[#0A0A0A]/40 bg-white'}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Reset Filters */}
          {(priceFilter || shadeFilter || sortOption !== "RECOMMENDED") && (
            <button 
              onClick={() => { setPriceFilter(""); setShadeFilter(""); setSortOption("RECOMMENDED"); }}
              className="text-[9px] font-bold uppercase tracking-[0.2em] text-red-600 hover:text-red-800 text-left transition-colors pt-2"
            >
              Clear All Filters
            </button>
          )}
        </aside>

        {/* RIGHT PRODUCT GRID */}
        <div className="flex-1 min-h-[50vh]">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 pt-20">
              <Loader2 size={32} className="animate-spin text-[#0A0A0A]/40" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Fetching Collection</span>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center pt-20 gap-6">
              <div className="w-16 h-16 border rounded-full flex items-center justify-center border-[#0A0A0A]/10">
                <div className="w-[1px] h-8 bg-[#0A0A0A]/20"></div>
              </div>
              <h2 className="text-xl font-light tracking-[0.2em] uppercase text-[#0A0A0A]">No Products Found</h2>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 max-w-md leading-relaxed">
                {products.length > 0 ? "No items match your selected filters. Try clearing them." : "We are currently handcrafting this collection. Check back soon."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
              {filteredProducts.map((product, index) => {
                const finalMrp = Number(product.mrp || product.price || product.originalPrice || 0);
                const finalOffer = Number(product.offerPrice || product.salePrice || finalMrp);

                return (
                  <motion.div 
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05, duration: 0.5 }}
                    className="group flex flex-col"
                  >
                    {/* WRAPPED IN LINK COMPONENT TO ROUTE TO PRODUCT PAGE */}
                    <Link href={`/product/${product.id}`} className="flex flex-col h-full cursor-pointer">
                      <div className="relative aspect-[4/5] bg-[#EFEBE4] mb-6 overflow-hidden border border-[#0A0A0A]/5">
                        {product.images && product.images[0] ? (
                          <img 
                            src={product.images[0]} 
                            alt={product.title || "Product Image"} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-in-out"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#0A0A0A]/20 text-[10px] uppercase tracking-widest">
                            No Image
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        
                        <div className="absolute bottom-0 left-0 w-full bg-white/90 backdrop-blur-sm py-4 text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A] text-center translate-y-full group-hover:translate-y-0 transition-transform duration-300 border-t border-[#0A0A0A]/10">
                          View Details
                        </div>
                      </div>

                      <div className="flex flex-col items-start gap-1.5 px-2">
                        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                          {product.brandName || "Harisha Designers"}
                        </span>
                        <h3 className="text-sm font-medium text-[#0A0A0A] line-clamp-1 w-full text-left">
                          {product.title || "Exclusive Accessory"}
                        </h3>
                        
                        <div className="flex items-center gap-3 mt-1">
                          {(finalOffer < finalMrp) && (
                            <span className="text-[11px] text-[#0A0A0A]/40 line-through">
                              ₹{finalMrp.toLocaleString()}
                            </span>
                          )}
                          <span className="text-sm font-bold text-[#0A0A0A]">
                            ₹{finalOffer > 0 ? finalOffer.toLocaleString() : "Price on Request"}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}