"use client";

import { useState, useMemo } from "react";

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

export function useProductFilters(initialProducts: Product[]) {
  // --- FILTER STATES ---
  const [sortOption, setSortOption] = useState("recommended");
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<string | null>(null);

  // --- DYNAMIC OPTIONS EXTRACTOR ---
  const allSizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "FS"];
  
  // UPDATED: Now grabs both the color name AND the hex code to draw the rectangles!
  const availableColors = useMemo(() => {
    const colorMap = new Map<string, string>(); // Maps Name -> Hex
    initialProducts.forEach(p => {
      p.variants?.forEach(v => {
        if (v.colorName && v.colorHex) {
          colorMap.set(v.colorName.toUpperCase(), v.colorHex);
        }
      });
    });
    // Converts map into an array of objects: [{ name: "RED", hex: "#FF0000" }, ...]
    return Array.from(colorMap, ([name, hex]) => ({ name, hex }));
  }, [initialProducts]);

  // --- FILTER & SORT ENGINE ---
  const filteredAndSortedProducts = useMemo(() => {
    let result = initialProducts.filter(product => {
      // 1. Filter by Size
      const sizeMatch = selectedSizes.length === 0 || selectedSizes.some(size => product.sizes?.[size] && product.sizes[size] > 0);
      
      // 2. Filter by Color
      const colorMatch = selectedColors.length === 0 || selectedColors.some(color => 
        product.variants?.some(v => v.colorName.toUpperCase() === color)
      );

      // 3. Filter by Price
      let priceMatch = true;
      const price = product.pricing?.offerPrice || 0;
      
      if (priceRange === "under-500") priceMatch = price <= 500;
      if (priceRange === "501-1500") priceMatch = price >= 501 && price <= 1500;
      if (priceRange === "1501-3000") priceMatch = price >= 1501 && price <= 3000;
      if (priceRange === "3001-5000") priceMatch = price >= 3001 && price <= 5000;
      if (priceRange === "5001-10000") priceMatch = price >= 5001 && price <= 10000;
      if (priceRange === "above-10000") priceMatch = price > 10000;

      return sizeMatch && colorMatch && priceMatch;
    });

    // 4. Sorting
    if (sortOption === "price-low") {
      result.sort((a, b) => (a.pricing?.offerPrice || 0) - (b.pricing?.offerPrice || 0));
    } else if (sortOption === "price-high") {
      result.sort((a, b) => (b.pricing?.offerPrice || 0) - (a.pricing?.offerPrice || 0));
    } 

    return result;
  }, [initialProducts, selectedSizes, selectedColors, priceRange, sortOption]);

  // --- ACTION HANDLERS ---
  const toggleSize = (size: string) => {
    setSelectedSizes(prev => prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]);
  };

  const toggleColor = (color: string) => {
    setSelectedColors(prev => prev.includes(color) ? prev.filter(c => c !== color) : [...prev, color]);
  };

  const clearFilters = () => {
    setSelectedSizes([]);
    setSelectedColors([]);
    setPriceRange(null);
    setSortOption("recommended");
  };

  // Expose everything the UI needs
  return {
    sortOption, setSortOption,
    selectedSizes, toggleSize,
    selectedColors, toggleColor,
    priceRange, setPriceRange,
    allSizes, availableColors,
    clearFilters,
    filteredAndSortedProducts,
    activeFilterCount: selectedSizes.length + selectedColors.length + (priceRange ? 1 : 0)
  };
}