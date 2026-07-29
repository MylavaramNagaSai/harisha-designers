"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ShoppingBag, SlidersHorizontal, Loader2, Star, Clock, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Navbar from "@/components/Navbar";

// IMPORT FIREBASE
import { db } from "@/lib/firebase"; 
import { collection, getDocs } from "firebase/firestore";

interface Variant {
  colorName?: string;
  colorHex?: string;
  color?: string;
  images?: string[];
  sizes?: any; 
  size?: any;
}

interface Product {
  id: string;
  title: string;
  category?: string | string[];     
  department?: string | string[];   
  rating?: number;       
  sizes?: any; 
  size?: any;
  color?: any;
  colors?: any;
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
  
  // Computed fields
  currentPrice?: number;
  currentDiscount?: number;
  flashActive?: boolean;
}

const priceRanges = {
  'under-500': { label: 'Under ₹500', min: 0, max: 500 },
  '501-1500': { label: '₹501 - ₹1500', min: 501, max: 1500 },
  '1501-3000': { label: '₹1501 - ₹3000', min: 1501, max: 3000 },
  '3001-5000': { label: '₹3001 - ₹5000', min: 3001, max: 5000 },
  '5001-10000': { label: '₹5001 - ₹10,000', min: 5001, max: 10000 },
  'above-10000': { label: 'Above ₹10,000', min: 10001, max: Infinity }
};

const discountRanges = [
  { id: '0-20', label: '0% - 20%', min: 0, max: 20 },
  { id: '21-40', label: '21% - 40%', min: 21, max: 40 },
  { id: '41-60', label: '41% - 60%', min: 41, max: 60 },
  { id: '61-100', label: '61% & Above', min: 61, max: 100 },
];

const departmentsList = ["Women", "Men", "Kids", "Designer", "Accessories", "Studio"];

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

// --- DATA EXTRACTORS ---
const getProductSizes = (p: any): string[] => {
  const sizes = new Set<string>();
  const extract = (data: any) => {
    if (!data) return;
    if (typeof data === 'string') {
      data.split(',').forEach(part => {
        const val = part.trim().toUpperCase();
        if (val) sizes.add(val);
      });
    } else if (Array.isArray(data)) {
      data.forEach(item => extract(item));
    } else if (typeof data === 'object') {
      Object.keys(data).forEach(key => {
        const val = data[key];
        if (typeof val === 'number' || typeof val === 'string') {
          const upperKey = key.trim().toUpperCase();
          if (!['SIZE', 'SIZES', 'NAME', 'VALUE', 'COLOR', 'QTY', 'STOCK', 'ID', 'PRICE'].includes(upperKey)) {
            sizes.add(upperKey);
          }
        }
      });
      if (data.size && typeof data.size === 'string') sizes.add(data.size.trim().toUpperCase());
      if (data.name && typeof data.name === 'string') sizes.add(data.name.trim().toUpperCase());
    }
  };
  extract(p.size);
  extract(p.sizes);
  if (Array.isArray(p.variants)) {
    p.variants.forEach((v: any) => {
      extract(v.size);
      extract(v.sizes);
    });
  }
  return Array.from(sizes);
};

const getProductColors = (p: any): string[] => {
  const colors = new Set<string>();
  const extract = (data: any) => {
    if (!data) return;
    if (typeof data === 'string') {
      data.split(',').forEach(part => {
        const val = part.trim().toUpperCase(); 
        if (val) colors.add(val);
      });
    } else if (Array.isArray(data)) {
      data.forEach(item => extract(item));
    } else if (typeof data === 'object') {
      if (data.colorName) extract(data.colorName);
      else if (data.color) extract(data.color);
      else if (data.name) extract(data.name);
    }
  };
  extract(p.color);
  extract(p.colors);
  if (Array.isArray(p.variants)) {
    p.variants.forEach((v: any) => {
      extract(v.colorName);
      extract(v.color);
    });
  }
  return Array.from(colors);
};

// --- INNER COMPONENT TO HANDLE URL PARAMS ---
function GlobalShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const priceParam = searchParams.get('price');

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  
  const [sortOption, setSortOption] = useState("recommended");
  const [selectedDeps, setSelectedDeps] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedDiscount, setSelectedDiscount] = useState<string | null>(null);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);

  useEffect(() => {
    if (isFilterDrawerOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'auto';
    return () => { document.body.style.overflow = 'auto'; };
  }, [isFilterDrawerOpen]);

  useEffect(() => {
    const fetchAllProducts = async () => {
      setLoading(true);
      try {
        const snapshot = await getDocs(collection(db, "products"));
        const allData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[];
        setProducts(allData);
      } catch (error) {
        console.error("Error fetching global products:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllProducts();
  }, []);

  const availableColors = useMemo(() => {
    const allColors = new Set<string>();
    products.forEach(p => getProductColors(p).forEach(c => allColors.add(c)));
    return Array.from(allColors).sort();
  }, [products]);

  const availableSizes = useMemo(() => {
    const allSizes = new Set<string>(["XS", "S", "M", "L", "XL", "XXL"]); 
    products.forEach(p => getProductSizes(p).forEach(s => allSizes.add(s)));
    const sizeOrder: Record<string, number> = { "XS": 1, "S": 2, "M": 3, "L": 4, "XL": 5, "XXL": 6, "3XL": 7, "CUSTOM FIT": 8, "FREE SIZE": 9, "FS": 9 };
    return Array.from(allSizes).sort((a, b) => {
      const valA = sizeOrder[a];
      const valB = sizeOrder[b];
      if (valA !== undefined && valB !== undefined) return valA - valB;
      if (valA !== undefined) return -1;
      if (valB !== undefined) return 1;
      const getKidValue = (s: string) => {
        const match = s.match(/(\d+)/);
        if (!match) return 9999;
        const num = parseInt(match[1], 10);
        const isYear = /Y/i.test(s);
        return isYear ? num * 12 : num; 
      };
      const kA = getKidValue(a);
      const kB = getKidValue(b);
      if (kA !== 9999 || kB !== 9999) {
          if (kA !== kB) return kA - kB;
      }
      return a.localeCompare(b);
    });
  }, [products]);

  const { standardSizes, kidsSizes } = useMemo(() => {
    const standard: string[] = [];
    const kids: string[] = [];
    availableSizes.forEach(size => {
      if (/\d+-\d+/i.test(size) || /^\d+\s*(Y|M|YRS|YEARS|MONTHS|YEAR|MONTH)$/i.test(size)) {
        kids.push(size);
      } else {
        standard.push(size);
      }
    });
    return { standardSizes: standard, kidsSizes: kids };
  }, [availableSizes]);

  const processedProducts = useMemo(() => {
    const nowMs = new Date().getTime();
    return products.map(p => {
      let currentPrice = Number(p.pricing?.offerPrice) || Number(p.pricing?.mrp) || 0;
      let currentDiscount = Number(p.pricing?.discountPercent) || 0;
      let flashActive = false;
      if (p.flashSale && (p.flashSale.active === true || String(p.flashSale.active) === "true")) {
        const fPrice = Number(p.flashSale.price);
        let isNotExpired = true;
        if (p.flashSale.endTime) {
          const endMs = new Date(p.flashSale.endTime).getTime();
          if (!isNaN(endMs) && nowMs >= endMs) isNotExpired = false; 
        }
        if (fPrice > 0 && isNotExpired) {
          currentPrice = fPrice;
          flashActive = true;
          const mrp = Number(p.pricing?.mrp) || 0;
          if (mrp > currentPrice) {
            currentDiscount = Math.round(((mrp - currentPrice) / mrp) * 100);
          }
        }
      }
      return { ...p, currentPrice, currentDiscount, flashActive };
    });
  }, [products]);

  const filteredAndSortedProducts = useMemo(() => {
    let result = [...processedProducts];
    if (priceParam && priceRanges[priceParam as keyof typeof priceRanges]) {
      const range = priceRanges[priceParam as keyof typeof priceRanges];
      result = result.filter(p => p.currentPrice >= range.min && p.currentPrice <= range.max);
    }
    if (selectedDeps.length > 0) {
      result = result.filter(p => {
        let categories: string[] = [];
        if (Array.isArray(p.category)) categories.push(...p.category);
        else if (typeof p.category === 'string') categories.push(p.category);
        if (Array.isArray(p.department)) categories.push(...p.department);
        else if (typeof p.department === 'string') categories.push(p.department);
        const catString = categories.join(" ").toLowerCase();
        const titleString = (p.title || "").toLowerCase();
        return selectedDeps.some(dep => {
          const lowerDep = dep.toLowerCase();
          return catString.includes(lowerDep) || titleString.includes(lowerDep);
        });
      });
    }
    if (selectedSizes.length > 0) {
      result = result.filter(p => {
        const prodSizes = getProductSizes(p);
        return selectedSizes.some(s => prodSizes.includes(s));
      });
    }
    if (selectedColors.length > 0) {
      result = result.filter(p => {
        const prodColors = getProductColors(p);
        return selectedColors.some(c => prodColors.includes(c));
      });
    }
    if (selectedDiscount) {
      const range = discountRanges.find(d => d.id === selectedDiscount);
      if (range) {
        result = result.filter(p => p.currentDiscount >= range.min && p.currentDiscount <= range.max);
      }
    }
    if (selectedRating !== null) {
      result = result.filter(p => (p.rating || 0) >= selectedRating);
    }
    if (sortOption === "price-low") {
      result.sort((a, b) => a.currentPrice - b.currentPrice);
    } else if (sortOption === "price-high") {
      result.sort((a, b) => b.currentPrice - a.currentPrice);
    }
    return result;
  }, [processedProducts, priceParam, sortOption, selectedDeps, selectedColors, selectedSizes, selectedDiscount, selectedRating]);

  const toggleArrayItem = (setter: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    setter(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
  };

  const clearAllFilters = () => {
    router.push('/shop');
    setSortOption("recommended");
    setSelectedDeps([]);
    setSelectedColors([]);
    setSelectedSizes([]);
    setSelectedDiscount(null);
    setSelectedRating(null);
    setIsFilterDrawerOpen(false);
  };

  const currentTitle = priceParam && priceRanges[priceParam as keyof typeof priceRanges] 
    ? priceRanges[priceParam as keyof typeof priceRanges].label 
    : "All Collections";

  const hasActiveFilters = priceParam || selectedDeps.length > 0 || selectedColors.length > 0 || selectedSizes.length > 0 || selectedDiscount || selectedRating;
  const activeFilterCount = selectedDeps.length + selectedColors.length + selectedSizes.length + (selectedDiscount ? 1 : 0) + (selectedRating ? 1 : 0);

  // --- REUSABLE FILTER COMPONENT ---
  const FilterContent = () => (
    <div className="flex flex-col gap-10">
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

      {/* FIX APPLIED: Changed Price filter to match UI consistency (Radio buttons instead of ugly grid blocks) */}
      <div>
        <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4">Price</h3>
        <div className="flex flex-col gap-3.5">
          {Object.entries(priceRanges).map(([key, range]) => (
            <label key={key} className="flex items-center gap-3 cursor-pointer group">
              <input 
                type="radio" name="priceSelection" value={key} checked={priceParam === key}
                onChange={() => router.push(`/shop?price=${key}`)}
                className="w-3.5 h-3.5 text-[#0A3622] border-[#0A0A0A]/20 focus:ring-[#0A3622] cursor-pointer"
              />
              <span className={`text-[10px] uppercase tracking-widest ${priceParam === key ? 'font-bold text-[#0A0A0A]' : 'font-medium text-[#0A0A0A]/70'}`}>
                {range.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="h-[1px] w-full bg-[#0A0A0A]/10"></div>

      <div>
        <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4">Department</h3>
        <div className="flex flex-col gap-3.5">
          {departmentsList.map((dep) => (
            <label key={dep} className="flex items-center gap-3 cursor-pointer group">
              <input 
                type="checkbox" checked={selectedDeps.includes(dep)} onChange={() => toggleArrayItem(setSelectedDeps, dep)}
                className="w-3.5 h-3.5 text-[#0A3622] rounded-sm border-[#0A0A0A]/20 focus:ring-[#0A3622] cursor-pointer"
              />
              <span className={`text-[10px] uppercase tracking-widest ${selectedDeps.includes(dep) ? 'font-bold text-[#0A0A0A]' : 'font-medium text-[#0A0A0A]/70'}`}>
                {dep}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="h-[1px] w-full bg-[#0A0A0A]/10"></div>

      {/* SPLIT: STANDARD SIZES */}
      <div>
        <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4">Size</h3>
        {standardSizes.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {standardSizes.map(size => (
              <button
                key={size}
                onClick={() => toggleArrayItem(setSelectedSizes, size)}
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

      {/* SPLIT: KIDS SIZES */}
      {kidsSizes.length > 0 && (
        <>
          <div>
            <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4">Kids Size (Age)</h3>
            <div className="flex flex-wrap gap-2">
              {kidsSizes.map(size => (
                <button
                  key={size}
                  onClick={() => toggleArrayItem(setSelectedSizes, size)}
                  className={`min-w-[40px] px-3 py-2 border rounded-sm text-[9px] font-bold uppercase tracking-widest text-center transition-all ${
                    selectedSizes.includes(size) ? 'border-[#0A3622] bg-[#0A3622] text-white' : 'border-[#0A0A0A]/10 text-[#0A0A0A]/70 hover:border-[#0A0A0A]/40 bg-white'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
          <div className="h-[1px] w-full bg-[#0A0A0A]/10"></div>
        </>
      )}

      {/* COLORS */}
      <div>
        <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4">Color</h3>
        {availableColors.length > 0 ? (
          <div className="flex flex-col gap-3.5 max-h-48 overflow-y-auto custom-scrollbar">
            {availableColors.map((color) => (
              <label key={color} className="flex items-center gap-3 cursor-pointer group">
                <input 
                  type="checkbox" checked={selectedColors.includes(color)} onChange={() => toggleArrayItem(setSelectedColors, color)}
                  className="w-3.5 h-3.5 text-[#0A3622] rounded-sm border-[#0A0A0A]/20 focus:ring-[#0A3622] cursor-pointer"
                />
                <span className={`text-[10px] uppercase tracking-widest ${selectedColors.includes(color) ? 'font-bold text-[#0A0A0A]' : 'font-medium text-[#0A0A0A]/70'}`}>
                  {color}
                </span>
              </label>
            ))}
          </div>
        ) : (
          <p className="text-[9px] uppercase tracking-widest text-[#0A0A0A]/30">No Colors Found</p>
        )}
      </div>

      <div className="h-[1px] w-full bg-[#0A0A0A]/10"></div>

      {/* DISCOUNT */}
      <div>
        <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4">Discount</h3>
        <div className="flex flex-col gap-3.5">
          {discountRanges.map((disc) => (
            <label key={disc.id} className="flex items-center gap-3 cursor-pointer group">
              <input 
                type="radio" name="discountSelection" checked={selectedDiscount === disc.id} onChange={() => setSelectedDiscount(disc.id)}
                className="w-3.5 h-3.5 text-[#0A3622] border-[#0A0A0A]/20 focus:ring-[#0A3622] cursor-pointer"
              />
              <span className={`text-[10px] uppercase tracking-widest ${selectedDiscount === disc.id ? 'font-bold text-[#0A0A0A]' : 'font-medium text-[#0A0A0A]/70'}`}>
                {disc.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="h-[1px] w-full bg-[#0A0A0A]/10"></div>

      {/* RATING */}
      <div>
        <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4">Rating</h3>
        <div className="flex flex-col gap-3.5">
          {[4, 3, 2, 1].map((rating) => (
            <label key={rating} className="flex items-center gap-3 cursor-pointer group">
              <input 
                type="radio" name="ratingSelection" checked={selectedRating === rating} onChange={() => setSelectedRating(rating)}
                className="w-3.5 h-3.5 text-[#0A3622] border-[#0A0A0A]/20 focus:ring-[#0A3622] cursor-pointer"
              />
              <div className="flex items-center gap-1.5">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={12} className={i < rating ? "fill-[#0A3622] text-[#0A3622]" : "text-[#0A0A0A]/20"} />
                  ))}
                </div>
                <span className={`text-[9px] uppercase tracking-widest ml-1 ${selectedRating === rating ? 'font-bold text-[#0A0A0A]' : 'font-medium text-[#0A0A0A]/70'}`}>
                  & Up
                </span>
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* FIX APPLIED: Ensured strict left-alignment and elegant spacing for the header section */}
      <section className="pt-4 lg:pt-8 pb-4 lg:pb-6 px-6 lg:px-12 max-w-[1600px] mx-auto border-b border-[#0A0A0A]/10">
        <div className="flex flex-col items-start gap-1">
          <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-2">
            <Link href="/" className="hover:text-[#0A0A0A] transition-colors">Home</Link>
            <span>/</span>
            <span className="text-[#0A0A0A]">Shop</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-light tracking-[0.1em] uppercase text-[#0A0A0A]">
            {currentTitle}
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 mt-1">
            Showing {filteredAndSortedProducts.length} pieces
          </p>
        </div>
      </section>

      <section className="pt-6 lg:pt-8 px-4 lg:px-12 max-w-[1600px] mx-auto flex flex-col lg:flex-row gap-8 lg:gap-16 items-start pb-40">
        
        {/* DESKTOP SIDEBAR (HIDDEN ON MOBILE) */}
        <aside className="hidden lg:flex w-[280px] flex-shrink-0 flex-col gap-10 sticky top-[150px] lg:top-[160px] max-h-[calc(100vh-170px)] overflow-y-auto no-scrollbar pb-10 pr-2">
          <div className="flex items-center justify-between pb-4 border-b border-[#0A0A0A]/10 sticky top-0 bg-[#FAFAFA] z-10">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Filter & Sort</h2>
            {hasActiveFilters && (
              <button onClick={clearAllFilters} className="text-[9px] font-bold uppercase tracking-widest text-[#0A3622] hover:underline">
                Clear All
              </button>
            )}
          </div>
          <FilterContent />
        </aside>

        {/* PRODUCT GRID */}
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
                        src={displayImage} alt={product.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out mix-blend-multiply" 
                      />
                      
                      {/* DYNAMIC DISCOUNT BADGE */}
                      {product.flashActive ? (
                        <div className="absolute top-3 left-3 bg-red-600 text-white text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-sm z-10 shadow-sm flex items-center gap-1">
                          {product.currentDiscount}% OFF <span className="opacity-90 border-l border-white/30 pl-1 ml-1 inline-flex items-center gap-1"><Clock size={8}/> FLASH</span>
                        </div>
                      ) : (
                        (product.currentDiscount ?? 0) > 0 && (
                          <div className="absolute top-3 left-3 bg-[#0A0A0A] text-white text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-sm z-10 shadow-sm">
                            {product.currentDiscount}% OFF
                          </div>
                        )
                      )}

                      {product.variants && product.variants.length > 0 && (
                        <div className="absolute top-3 right-3 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                          {product.variants.map((variant, idx) => (
                            <span 
                              key={idx} className="w-3.5 h-3.5 rounded-full border border-[#0A0A0A]/20 shadow-sm"
                              style={{ backgroundColor: variant.colorHex || variant.color || '#000' }}
                              title={variant.colorName || variant.color || 'Color'}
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
                      
                      <h3 className="text-xs lg:text-sm font-medium text-[#0A0A0A] truncate tracking-wide">
                        {product.title}
                      </h3>
                      
                      {/* FIX APPLIED: Strict formatting layout so price and timer NEVER wrap awkwardly again */}
                      <div className="flex flex-col gap-1.5 mt-1">
                        
                        {/* Top Line: Current Price + MRP */}
                        <div className="flex items-center gap-2">
                          <span className={`text-sm lg:text-base font-bold ${product.flashActive ? 'text-red-600' : 'text-[#0A0A0A]'}`}>
                            {product.currentPrice ? `₹${product.currentPrice.toLocaleString('en-IN')}` : "Price Unavailable"}
                          </span>
                          
                          {product.pricing?.mrp && product.pricing.mrp > (product.currentPrice ?? 0) && (
                            <span className="text-[10px] lg:text-xs font-medium text-[#0A0A0A]/40 line-through">
                              ₹{product.pricing.mrp.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>

                        {/* Bottom Line: Countdown Timer (Only shows if flash sale is active) */}
                        {product.flashActive && product.flashSale?.endTime && (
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
                <p className="text-[10px] uppercase tracking-widest text-[#0A0A0A]/40 mb-6 max-w-sm">
                  We don't have any items matching your exact filters right now. Try adjusting your selections.
                </p>
                <button 
                  onClick={clearAllFilters}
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
            {/* Dark Overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterDrawerOpen(false)}
              className="lg:hidden fixed inset-0 bg-[#0A0A0A]/40 backdrop-blur-sm z-[110]"
            />
            
            {/* Drawer */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="lg:hidden fixed inset-x-0 bottom-0 h-[85vh] bg-[#FAFAFA] rounded-t-3xl z-[120] flex flex-col shadow-2xl"
            >
              {/* Drawer Header */}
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

              {/* Drawer Content (Scrollable) */}
              <div className="flex-1 overflow-y-auto px-6 py-8 custom-scrollbar">
                <FilterContent />
              </div>

              {/* Drawer Footer (Sticky Actions) */}
              <div className="p-4 bg-white border-t border-[#0A0A0A]/10 flex gap-3 shrink-0 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                <button 
                  onClick={clearAllFilters}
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
    </>
  );
}

export default function GlobalShopPage() {
  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />
      <Suspense fallback={
        <div className="flex-1 flex flex-col items-center justify-center pt-64">
          <Loader2 size={32} className="animate-spin text-[#0A0A0A]/40" />
          <span className="mt-4 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Loading Shop...</span>
        </div>
      }>
        <GlobalShopContent />
      </Suspense>
    </main>
  );
}