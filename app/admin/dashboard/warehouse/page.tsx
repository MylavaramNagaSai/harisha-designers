"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Edit2, Trash2, Clock, Package, Image as ImageIcon, X, Zap, Loader2 } from "lucide-react";
import { collection, onSnapshot, doc, updateDoc, deleteDoc } from "firebase/firestore";

interface Variant {
  colorName: string;
  colorHex: string;
  images: string[];
}

interface Product {
  id: string;
  title: string;
  brandName?: string;
  department: string;
  category: string;
  images?: string[];
  variants?: Variant[];
  sizes?: Record<string, number>;
  pricing?: {
    mrp: number;
    offerPrice: number;
    discountPercent?: number;
  };
  flashSale?: {
    active: boolean;
    price: number;
    endTime: string;
  };
  stock?: number;
}

export default function WarehouseDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Editing State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editForm, setEditForm] = useState({
    mrp: "",
    offerPrice: "",
    isFlashSale: false,
    flashPrice: "",
    flashEndTime: "",
  });

  // --- LIVE REAL-TIME STOCK SYNC ---
  useEffect(() => {
    let unsubscribe: () => void = () => {};

    const initListener = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        const productsRef = collection(db, "products");
        
        unsubscribe = onSnapshot(productsRef, (snapshot: any) => {
          const fetchedProducts = snapshot.docs.map((doc: any) => ({
            id: doc.id,
            ...doc.data(),
          })) as Product[];
          
          // Sort by newest first
          fetchedProducts.sort((a: any, b: any) => {
            const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
            const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
            return timeB - timeA;
          });

          setProducts(fetchedProducts);
          setLoading(false);
        }, (error: any) => {
          console.error("Error fetching warehouse data live:", error);
          setLoading(false);
        });
      } catch (error) {
        console.error("Error initializing Firebase listener:", error);
        setLoading(false);
      }
    };

    initListener();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // --- DELETE LOGIC ---
  const handleDelete = async (productId: string) => {
    if (!window.confirm("Are you absolutely sure you want to delete this product? This action cannot be undone and will remove it from the live storefront.")) {
      return;
    }
    
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      await deleteDoc(doc(db, "products", productId));
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Failed to delete product.");
    }
  };

  // --- EDIT PRICING & FLASH SALE LOGIC ---
  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setEditForm({
      mrp: product.pricing?.mrp?.toString() || "",
      offerPrice: product.pricing?.offerPrice?.toString() || "",
      isFlashSale: product.flashSale?.active || false,
      flashPrice: product.flashSale?.price?.toString() || "",
      flashEndTime: product.flashSale?.endTime 
        ? new Date(product.flashSale.endTime).toISOString().slice(0, 16) 
        : "",
    });
  };

  const handleSaveEdit = async () => {
    if (!editingProduct) return;
    setEditLoading(true);

    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const mrpNum = Number(editForm.mrp);
      const offerNum = Number(editForm.offerPrice);
      const discount = Math.round(((mrpNum - offerNum) / mrpNum) * 100);

      const productRef = doc(db, "products", editingProduct.id);

      await updateDoc(productRef, {
        pricing: {
          mrp: mrpNum,
          offerPrice: offerNum,
          discountPercent: discount > 0 ? discount : 0
        },
        flashSale: editForm.isFlashSale && editForm.flashPrice && editForm.flashEndTime ? {
          active: true,
          price: Number(editForm.flashPrice),
          endTime: new Date(editForm.flashEndTime).toISOString()
        } : { active: false }
      });

      setEditingProduct(null);
    } catch (error) {
      console.error("Error updating pricing:", error);
      alert("Failed to update pricing details.");
    } finally {
      setEditLoading(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="w-full h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#0A3622]" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1600px] 2xl:max-w-[2000px] mx-auto pb-20">
      
      {/* FLUID HEADER */}
      <header className="mb-8 md:mb-12 flex flex-col md:flex-row md:items-end justify-between gap-5 md:gap-6 border-b border-[#0A0A0A]/10 pb-6 md:pb-8">
        <div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl 2xl:text-5xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2 md:mb-4">
            Warehouse & Stock
          </h1>
          <p className="text-[9px] md:text-[10px] 2xl:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 leading-relaxed">
            Manage inventory, adjust pricing, and oversee your global catalog.
          </p>
        </div>
        
        <div className="relative w-full md:w-80 lg:w-96">
          <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/40" />
          <input 
            type="text" 
            placeholder="Search Catalog by Title or SKU..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full border border-[#0A0A0A]/10 py-3.5 md:py-3 pl-10 pr-4 text-[9px] md:text-[10px] font-bold tracking-widest uppercase outline-none focus:border-[#0A3622] rounded-sm bg-white transition-colors shadow-sm md:shadow-none placeholder:text-[#0A0A0A]/30"
          />
        </div>
      </header>

      {/* PRODUCTS LIST */}
      <div className="flex flex-col gap-4">
        {/* Desktop Table Headers */}
        <div className="hidden lg:grid grid-cols-12 gap-6 px-6 py-3 border-b border-[#0A0A0A]/10 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 bg-[#FAFAFA]">
          <div className="col-span-4">Product Info & Directory</div>
          <div className="col-span-3">Live Size Inventory</div>
          <div className="col-span-3">Current Pricing</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {filteredProducts.map((product) => {
          // Resolve primary image
          let mainImage = "";
          if (product.variants && product.variants.length > 0 && product.variants[0].images.length > 0) {
            mainImage = product.variants[0].images[0];
          } else if (product.images && product.images.length > 0) {
            mainImage = product.images[0];
          }

          // Calculate total stock
          const totalStock = product.sizes ? Object.values(product.sizes).reduce((a, b) => a + b, 0) : 0;
          const isFlash = product.flashSale?.active && new Date(product.flashSale.endTime).getTime() > Date.now();

          return (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              key={product.id} 
              className="bg-white border border-[#0A0A0A]/10 rounded-sm p-4 md:p-5 lg:p-6 flex flex-col lg:grid lg:grid-cols-12 gap-0 lg:gap-6 shadow-sm hover:shadow-md transition-shadow group"
            >
              
              {/* 1. PRODUCT INFO */}
              <div className="lg:col-span-4 flex items-start lg:items-center gap-4">
                <div className="w-16 h-20 md:w-20 md:h-24 bg-gray-50 rounded-sm overflow-hidden flex-shrink-0 border border-[#0A0A0A]/10 flex items-center justify-center">
                  {mainImage ? (
                    <img src={mainImage} alt={product.title} className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon size={20} className="text-gray-300" />
                  )}
                </div>
                <div className="flex flex-col min-w-0 pt-1 lg:pt-0">
                  <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1 md:mb-1.5 line-clamp-1">
                    {product.brandName} • SKU: {product.id.slice(0, 6)}
                  </span>
                  <h3 className="text-xs md:text-sm font-bold text-[#0A0A0A] uppercase tracking-wide line-clamp-2 mb-2 md:mb-2.5 leading-snug pr-2">
                    {product.title}
                  </h3>
                  <div className="flex gap-2">
                    <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-widest text-[#0A3622] bg-[#0A3622]/5 px-2 py-1 rounded-sm border border-[#0A3622]/10">
                      {product.department} / {product.category}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. LIVE SIZES & STOCK (Segmented on Mobile) */}
              <div className="lg:col-span-3 flex flex-col gap-2 pt-4 mt-4 lg:pt-0 lg:mt-0 border-t border-[#0A0A0A]/5 lg:border-none">
                <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1 lg:hidden">Stock Levels</span>
                {product.sizes && Object.keys(product.sizes).length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(product.sizes).map(([size, qty]) => (
                      <div key={size} className={`flex items-center gap-1.5 px-2 py-1 border rounded-sm ${qty > 0 ? 'bg-white border-[#0A3622]/20 text-[#0A0A0A]' : 'bg-gray-50 border-red-200 text-red-400 opacity-60'}`}>
                        <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">{size}:</span>
                        <span className="text-[9px] md:text-[10px] font-bold">{qty}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="text-[9px] md:text-[10px] text-red-500 font-bold tracking-widest uppercase">Out of Stock</span>
                )}
                <span className="text-[7px] md:text-[8px] font-bold tracking-widest text-[#0A0A0A]/40 uppercase mt-1 md:mt-1.5">
                  Total Units: {totalStock}
                </span>
              </div>

              {/* 3. CURRENT PRICING (Segmented on Mobile) */}
              <div className="lg:col-span-3 flex flex-col gap-1.5 pt-4 mt-4 lg:pt-0 lg:mt-0 border-t border-[#0A0A0A]/5 lg:border-none">
                <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-1 lg:hidden">Current Pricing</span>
                
                {isFlash ? (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-lg md:text-xl font-bold text-red-600">₹{product.flashSale?.price.toLocaleString('en-IN')}</span>
                      <span className="bg-red-50 text-red-600 border border-red-100 px-2 py-0.5 rounded-sm text-[7px] md:text-[8px] font-bold uppercase tracking-widest flex items-center gap-1">
                        <Zap size={8} className="fill-current" /> Flash Live
                      </span>
                    </div>
                    <span className="text-[9px] md:text-[10px] font-medium text-[#0A0A0A]/40 line-through">Std Offer: ₹{product.pricing?.offerPrice.toLocaleString('en-IN')}</span>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-lg md:text-xl font-bold text-[#0A3622]">₹{product.pricing?.offerPrice.toLocaleString('en-IN')}</span>
                      {product.pricing?.discountPercent && product.pricing.discountPercent > 0 && (
                        <span className="text-[8px] md:text-[9px] font-bold text-red-500 tracking-widest">{product.pricing.discountPercent}% OFF</span>
                      )}
                    </div>
                    {product.pricing?.mrp && product.pricing.mrp > product.pricing.offerPrice && (
                      <span className="text-[9px] md:text-[10px] font-medium text-[#0A0A0A]/40 line-through">MRP: ₹{product.pricing.mrp.toLocaleString('en-IN')}</span>
                    )}
                  </div>
                )}
              </div>

              {/* 4. ACTIONS (Segmented on Mobile) */}
              <div className="lg:col-span-2 flex items-center justify-end gap-3 pt-4 mt-4 lg:pt-0 lg:mt-0 border-t border-[#0A0A0A]/5 lg:border-none">
                <button 
                  onClick={() => openEditModal(product)}
                  className="w-10 h-10 md:w-11 md:h-11 flex items-center justify-center border border-[#0A3622]/20 text-[#0A3622] bg-[#0A3622]/5 lg:bg-transparent rounded-full hover:bg-[#0A3622]/10 transition-colors shadow-sm lg:shadow-none"
                  title="Edit Pricing & Offers"
                >
                  <Edit2 size={14} className="md:w-[16px] md:h-[16px]" />
                </button>
                <button 
                  onClick={() => handleDelete(product.id)}
                  className="w-10 h-10 md:w-11 md:h-11 flex items-center justify-center border border-red-200 text-red-500 bg-red-50 lg:bg-transparent rounded-full hover:bg-red-100 transition-colors shadow-sm lg:shadow-none"
                  title="Delete Product"
                >
                  <Trash2 size={14} className="md:w-[16px] md:h-[16px]" />
                </button>
              </div>

            </motion.div>
          );
        })}

        {filteredProducts.length === 0 && (
          <div className="py-20 md:py-32 flex flex-col items-center justify-center border border-dashed border-[#0A0A0A]/20 bg-[#FAFAFA] rounded-sm mt-4">
            <Package size={40} className="text-[#0A0A0A]/20 mb-4" />
            <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-[#0A0A0A]/40 text-center px-4">No products found in the warehouse.</p>
          </div>
        )}
      </div>

      {/* --- EDIT PRICING MODAL (Responsive) --- */}
      <AnimatePresence>
        {editingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0A0A]/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white shadow-2xl rounded-sm border border-[#0A0A0A]/10 overflow-hidden z-10 flex flex-col"
            >
              {/* Modal Header */}
              <div className="flex justify-between items-start md:items-center p-5 md:p-6 border-b border-[#0A0A0A]/10 bg-[#FAFAFA]">
                <div className="flex flex-col pr-4">
                  <h2 className="text-base md:text-lg font-light tracking-[0.1em] text-[#0A0A0A] uppercase">Edit Pricing Console</h2>
                  <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 mt-1 line-clamp-2 md:line-clamp-1">
                    {editingProduct.title}
                  </span>
                </div>
                <button onClick={() => setEditingProduct(null)} className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors p-1"><X size={20}/></button>
              </div>

              {/* Modal Body */}
              <div className="p-5 md:p-8 flex flex-col gap-6 md:gap-8">
                {/* Standard Pricing Edit */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Actual MRP (₹)</label>
                    <input 
                      type="number" value={editForm.mrp} onChange={(e) => setEditForm({...editForm, mrp: e.target.value})}
                      className="w-full border-b border-[#0A0A0A]/20 py-2.5 md:py-2 text-sm md:text-base font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] transition-colors"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Standard Offer Price (₹)</label>
                    <input 
                      type="number" value={editForm.offerPrice} onChange={(e) => setEditForm({...editForm, offerPrice: e.target.value})}
                      className="w-full border-b border-[#0A0A0A]/20 py-2.5 md:py-2 text-sm md:text-base font-bold text-[#0A3622] outline-none focus:border-[#0A3622] transition-colors"
                    />
                  </div>
                </div>

                {/* Flash Sale Edit */}
                <div className={`border p-5 md:p-6 rounded-sm transition-colors ${editForm.isFlashSale ? 'border-red-200 bg-red-50/50' : 'border-[#0A0A0A]/10'}`}>
                  <div className="flex justify-between items-center mb-5 md:mb-6">
                    <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] flex items-center gap-2 text-[#0A0A0A]">
                      <Clock size={14} className={editForm.isFlashSale ? "text-red-500" : "text-[#0A0A0A]/40"} /> Temporary Flash Sale
                    </h3>
                    <input 
                      type="checkbox" checked={editForm.isFlashSale} 
                      onChange={(e) => setEditForm({...editForm, isFlashSale: e.target.checked})} 
                      className="accent-[#0A3622] w-4 h-4 cursor-pointer" 
                    />
                  </div>

                  <AnimatePresence>
                    {editForm.isFlashSale && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex flex-col gap-4 md:gap-5 overflow-hidden">
                        <div className="flex flex-col gap-2">
                          <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Flash Discount Price (₹)</label>
                          <input 
                            type="number" value={editForm.flashPrice} onChange={(e) => setEditForm({...editForm, flashPrice: e.target.value})}
                            className="w-full border-b border-[#0A0A0A]/20 py-2.5 md:py-2 text-sm md:text-base font-bold text-red-600 bg-transparent outline-none focus:border-red-500 transition-colors"
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Sale End Date & Time</label>
                          <input 
                            type="datetime-local" value={editForm.flashEndTime} onChange={(e) => setEditForm({...editForm, flashEndTime: e.target.value})}
                            className="w-full border-b border-[#0A0A0A]/20 py-2.5 md:py-2 text-xs md:text-sm font-bold tracking-widest text-[#0A0A0A] bg-transparent outline-none focus:border-[#0A3622] transition-colors"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 md:p-6 border-t border-[#0A0A0A]/10 bg-[#FAFAFA] flex flex-col-reverse sm:flex-row justify-end gap-3 md:gap-4 shrink-0">
                <button 
                  onClick={() => setEditingProduct(null)} disabled={editLoading}
                  className="w-full sm:w-auto px-6 py-3.5 md:py-3 text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A] border border-[#0A0A0A]/20 hover:bg-white transition-colors rounded-sm"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveEdit} disabled={editLoading}
                  className="w-full sm:w-auto px-8 py-3.5 md:py-3 bg-[#0A3622] text-white text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] rounded-sm hover:bg-[#062115] transition-colors flex justify-center items-center gap-2 shadow-md"
                >
                  {editLoading ? <Loader2 size={14} className="animate-spin" /> : "Save Changes"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}