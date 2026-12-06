"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Edit2, Trash2, Clock, Package, Image as ImageIcon, X, Zap, Loader2, CheckCircle2 } from "lucide-react";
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
  brand?: string;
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
  status?: string;
}

export default function CollabInventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [collabName, setCollabName] = useState("");

  // Editing State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editForm, setEditForm] = useState({
    title: "",
    mrp: "",
    offerPrice: "",
    isFlashSale: false,
    flashPrice: "",
    flashEndTime: "",
    sizes: {} as Record<string, string | number>,
    stock: 0 as string | number
  });

  // --- LIVE REAL-TIME STOCK SYNC (FILTERED FOR COLLAB) ---
  useEffect(() => {
    let unsubscribe: () => void = () => {};

    const initListener = async () => {
      const storedBrand = localStorage.getItem("collab_name");
      if (!storedBrand) {
        setLoading(false);
        return;
      }
      setCollabName(storedBrand);

      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        const productsRef = collection(db, "products");
        
        unsubscribe = onSnapshot(productsRef, (snapshot: any) => {
          const fetchedProducts = snapshot.docs.map((doc: any) => ({
            id: doc.id,
            ...doc.data(),
          })) as Product[];
          
          const myProducts = fetchedProducts.filter(p => {
            const pBrand = (p.brandName || p.brand || "").trim().toUpperCase();
            return pBrand === storedBrand.trim().toUpperCase();
          });

          myProducts.sort((a: any, b: any) => {
            const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
            const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
            return timeB - timeA;
          });

          setProducts(myProducts);
          setLoading(false);
        }, (error: any) => {
          console.error("Error fetching inventory data live:", error);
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

  const handleDelete = async (productId: string, title: string) => {
    if (!window.confirm(`Are you absolutely sure you want to delete "${title}"? This action cannot be undone.`)) {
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

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setEditForm({
      title: product.title || "",
      mrp: product.pricing?.mrp?.toString() || "",
      offerPrice: product.pricing?.offerPrice?.toString() || "",
      isFlashSale: product.flashSale?.active || false,
      flashPrice: product.flashSale?.price?.toString() || "",
      flashEndTime: product.flashSale?.endTime 
        ? new Date(product.flashSale.endTime).toISOString().slice(0, 16) 
        : "",
      sizes: product.sizes || {},
      stock: product.stock || 0
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setEditLoading(true);

    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      let totalCalculatedStock = 0;
      const parsedSizes: Record<string, number> = {};

      if (Object.keys(editForm.sizes).length > 0) {
        Object.entries(editForm.sizes).forEach(([size, qtyStr]) => {
          const qty = Number(qtyStr) || 0;
          parsedSizes[size] = qty;
          totalCalculatedStock += qty;
        });
      } else {
        totalCalculatedStock = Number(editForm.stock) || 0;
      }

      const mrpNum = Number(editForm.mrp);
      const offerNum = Number(editForm.offerPrice);
      const discount = Math.round(((mrpNum - offerNum) / mrpNum) * 100);

      const productRef = doc(db, "products", editingProduct.id);

      await updateDoc(productRef, {
        title: editForm.title,
        pricing: {
          mrp: mrpNum,
          offerPrice: offerNum,
          discountPercent: discount > 0 ? discount : 0
        },
        flashSale: editForm.isFlashSale && editForm.flashPrice && editForm.flashEndTime ? {
          active: true,
          price: Number(editForm.flashPrice),
          endTime: new Date(editForm.flashEndTime).toISOString()
        } : { active: false },
        sizes: parsedSizes,
        stock: totalCalculatedStock
      });

      setEditingProduct(null);
    } catch (error) {
      console.error("Error updating product:", error);
      alert("Failed to update product details.");
    } finally {
      setEditLoading(false);
    }
  };

  const filteredProducts = products.filter(p => 
    (p.title || "").toLowerCase().includes(searchQuery.toLowerCase()) || 
    (p.id || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="w-full h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#0A0A0A]/40 mb-4" />
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Syncing Inventory...</span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1600px] 2xl:max-w-[2000px] mx-auto pb-20">
      
      {/* FLUID HEADER */}
      <header className="mb-8 md:mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#0A0A0A]/10 pb-6 md:pb-8">
        <div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl 2xl:text-5xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2 md:mb-4">
            My Inventory
          </h1>
          <p className="text-[9px] md:text-[10px] 2xl:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Track approvals, update pricing, and manage your live stock levels.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 lg:gap-6 w-full lg:w-auto">
          <div className="hidden sm:flex flex-col items-end shrink-0">
            <span className="text-xl md:text-2xl font-light text-[#0A0A0A] mb-0.5">{products.length}</span>
            <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Total Uploads</span>
          </div>
          <div className="relative w-full sm:w-64 md:w-80 lg:w-96">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/40" />
            <input 
              type="text" 
              placeholder="SEARCH CATALOG OR SKU..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-[#0A0A0A]/10 py-3.5 pl-10 pr-4 text-[9px] md:text-[10px] font-bold tracking-[0.2em] uppercase outline-none focus:border-[#0A3622] rounded-sm bg-white transition-colors shadow-sm"
            />
          </div>
        </div>
      </header>

      {/* PRODUCTS LIST */}
      <div className="flex flex-col gap-4 md:gap-5">
        
        {/* Table Headers (Desktop Only) */}
        <div className="hidden xl:grid grid-cols-12 gap-6 px-8 py-3 border-b border-[#0A0A0A]/10 text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">
          <div className="col-span-5">Product Info & Directory</div>
          <div className="col-span-3">Live Size Inventory</div>
          <div className="col-span-2">Current Pricing</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        <AnimatePresence mode="wait">
          {filteredProducts.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="py-24 flex flex-col items-center justify-center border border-dashed border-[#0A0A0A]/20 bg-white/50 rounded-sm mt-4"
            >
              <Package size={32} className="text-[#0A0A0A]/20 mb-4" strokeWidth={1} />
              <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 text-center px-4">No products found in your inventory.</p>
            </motion.div>
          ) : (
            filteredProducts.map((product) => {
              let mainImage = "";
              if (product.variants && product.variants.length > 0 && product.variants[0].images.length > 0) {
                mainImage = product.variants[0].images[0];
              } else if (product.images && product.images.length > 0) {
                mainImage = product.images[0];
              }

              const totalStock = product.sizes ? Object.values(product.sizes).reduce((a, b) => a + b, 0) : (product.stock || 0);
              const isFlash = product.flashSale?.active && new Date(product.flashSale.endTime).getTime() > Date.now();
              const isApproved = product.status === "approved" || !product.status;

              return (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  key={product.id} 
                  className="bg-white border border-[#0A0A0A]/10 rounded-sm flex flex-col xl:grid xl:grid-cols-12 shadow-sm hover:shadow-md hover:border-[#0A0A0A]/20 transition-all group overflow-hidden"
                >
                  
                  {/* 1. PRODUCT INFO (Mobile Top / Desktop Col-5) */}
                  <div className="p-4 md:p-5 xl:p-6 xl:col-span-5 flex items-start sm:items-center gap-4 border-b xl:border-b-0 xl:border-r border-[#0A0A0A]/5">
                    <div className="w-16 h-20 md:w-20 md:h-24 bg-[#FAF8F5] rounded-sm overflow-hidden shrink-0 border border-[#0A0A0A]/5 flex items-center justify-center">
                      {mainImage ? (
                        <img src={mainImage} alt={product.title} className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon size={20} className="text-[#0A0A0A]/20" />
                      )}
                    </div>
                    <div className="flex flex-col min-w-0 flex-grow">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 line-clamp-1">
                          {product.brandName || collabName} • SKU: {product.id.slice(0, 6)}
                        </span>
                      </div>
                      <h3 className="text-xs md:text-sm font-bold text-[#0A0A0A] uppercase tracking-wide line-clamp-2 mb-2 md:mb-3 leading-snug">
                        {product.title}
                      </h3>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] bg-[#FAF8F5] px-2 py-1 rounded-sm border border-[#0A0A0A]/10">
                          {product.department} / {product.category}
                        </span>
                        {isApproved ? (
                          <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A3622] bg-[#0A3622]/5 px-2 py-1 rounded-sm border border-[#0A3622]/20 flex items-center gap-1">
                            <CheckCircle2 size={10} /> Approved
                          </span>
                        ) : (
                          <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#F2A900] bg-[#F2A900]/5 px-2 py-1 rounded-sm border border-[#F2A900]/20 flex items-center gap-1">
                            <Clock size={10} /> Pending
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 2. SPLIT GRID ON MOBILE (Inventory + Pricing) / Desktop Col-5 */}
                  <div className="grid grid-cols-2 xl:grid-cols-5 xl:col-span-5 border-b xl:border-b-0 xl:border-r border-[#0A0A0A]/5 bg-[#FAF8F5]/30 xl:bg-transparent">
                    
                    {/* Live Sizes & Stock */}
                    <div className="p-4 md:p-5 xl:p-6 xl:col-span-3 border-r xl:border-r-0 border-[#0A0A0A]/5 flex flex-col justify-center">
                      <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 xl:hidden mb-2">Live Inventory</span>
                      {product.sizes && Object.keys(product.sizes).length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 md:gap-2">
                          {Object.entries(product.sizes).map(([size, qty]) => (
                            <div key={size} className={`flex items-center gap-1 px-1.5 md:px-2 py-1 border rounded-sm shadow-sm ${qty > 0 ? 'bg-white border-[#0A0A0A]/10 text-[#0A0A0A]' : 'bg-red-50 border-red-100 text-red-500/70'}`}>
                              <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em]">{size}:</span>
                              <span className="text-[8px] md:text-[9px] font-bold">{qty}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[8px] md:text-[9px] font-bold tracking-[0.2em] uppercase text-[#0A0A0A]">
                          {totalStock > 0 ? `${totalStock} Units Active` : <span className="text-red-600 bg-red-50 px-2 py-1 rounded-sm border border-red-100">Out of Stock</span>}
                        </span>
                      )}
                      <span className="text-[7px] md:text-[8px] font-bold tracking-[0.3em] text-[#0A0A0A]/40 uppercase mt-2">
                        Total Units: {totalStock}
                      </span>
                    </div>

                    {/* Current Pricing */}
                    <div className="p-4 md:p-5 xl:p-6 xl:col-span-2 flex flex-col justify-center">
                      <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 xl:hidden mb-2">Pricing</span>
                      {isFlash ? (
                        <div className="flex flex-col gap-1 md:gap-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm md:text-base lg:text-lg font-bold text-red-600">₹{product.flashSale?.price.toLocaleString('en-IN')}</span>
                            <span className="bg-red-50 text-red-600 border border-red-200 px-1.5 py-0.5 rounded-sm text-[6px] md:text-[7px] font-bold uppercase tracking-[0.2em] flex items-center gap-1 shadow-sm">
                              <Zap size={8} className="fill-current" /> Flash Live
                            </span>
                          </div>
                          <span className="text-[8px] md:text-[9px] font-medium text-[#0A0A0A]/40 line-through">Std Offer: ₹{product.pricing?.offerPrice.toLocaleString('en-IN')}</span>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-1 md:gap-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm md:text-base lg:text-lg font-bold text-[#0A0A0A]">₹{(product.pricing?.offerPrice || 0).toLocaleString('en-IN')}</span>
                            {product.pricing?.discountPercent && product.pricing.discountPercent > 0 && (
                              <span className="text-[7px] md:text-[8px] font-bold text-red-600 tracking-[0.2em]">{product.pricing.discountPercent}% OFF</span>
                            )}
                          </div>
                          {product.pricing?.mrp && product.pricing.mrp > product.pricing.offerPrice && (
                            <span className="text-[8px] md:text-[9px] font-medium text-[#0A0A0A]/40 line-through">MRP: ₹{product.pricing.mrp.toLocaleString('en-IN')}</span>
                          )}
                        </div>
                      )}
                    </div>

                  </div>

                  {/* 3. ACTIONS (Mobile Bottom Row / Desktop Far Right) */}
                  <div className="p-3 md:p-4 xl:p-6 xl:col-span-2 flex items-center justify-end gap-2 md:gap-3 bg-[#FAF8F5]/50 xl:bg-transparent">
                    <button 
                      onClick={() => openEditModal(product)}
                      className="flex-1 xl:flex-none xl:w-10 h-10 flex items-center justify-center gap-2 bg-white xl:bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] rounded-sm xl:rounded-full hover:bg-[#0A0A0A] hover:text-white transition-all shadow-sm"
                      title="Edit Pricing & Offers"
                    >
                      <Edit2 size={12} className="md:w-3.5 md:h-3.5" />
                      <span className="text-[9px] font-bold uppercase tracking-[0.2em] xl:hidden">Edit</span>
                    </button>
                    <button 
                      onClick={() => handleDelete(product.id, product.title)}
                      className="flex-1 xl:flex-none xl:w-10 h-10 flex items-center justify-center gap-2 bg-white xl:bg-transparent border border-red-200 text-red-600 rounded-sm xl:rounded-full hover:bg-red-600 hover:text-white transition-all shadow-sm"
                      title="Delete Product"
                    >
                      <Trash2 size={12} className="md:w-3.5 md:h-3.5" />
                      <span className="text-[9px] font-bold uppercase tracking-[0.2em] xl:hidden">Delete</span>
                    </button>
                  </div>

                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* --- EDIT PRICING & STOCK MODAL --- */}
      <AnimatePresence>
        {editingProduct && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setEditingProduct(null)}
              className="absolute inset-0 bg-[#0A0A0A]/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white shadow-2xl rounded-sm border border-[#0A0A0A]/10 overflow-hidden z-10 flex flex-col max-h-[95vh] sm:max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="flex justify-between items-center p-4 md:p-6 border-b border-[#0A0A0A]/10 bg-[#FAF8F5] shrink-0">
                <div className="flex flex-col">
                  <h2 className="text-sm md:text-base font-light tracking-[0.2em] text-[#0A0A0A] uppercase flex items-center gap-2">
                    <Edit2 size={14} /> Edit Product Console
                  </h2>
                  <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-1 line-clamp-1">
                    SKU: {editingProduct.id.slice(0, 8)}
                  </span>
                </div>
                <button onClick={() => setEditingProduct(null)} className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors p-1"><X size={20}/></button>
              </div>

              {/* Modal Body */}
              <div className="p-5 md:p-8 flex flex-col gap-6 md:gap-8 overflow-y-auto custom-scrollbar">
                
                {/* Product Title Edit */}
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/60">Product Title</label>
                  <input 
                    type="text" value={editForm.title} onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                    className="w-full border-b border-[#0A0A0A]/20 py-2 text-xs md:text-sm font-bold text-[#0A0A0A] outline-none focus:border-[#0A3622] transition-colors bg-transparent uppercase"
                  />
                </div>

                {/* Standard Pricing Edit */}
                <div className="grid grid-cols-2 gap-4 md:gap-6 bg-[#FAF8F5] p-4 md:p-5 border border-[#0A0A0A]/5 rounded-sm">
                  <div className="flex flex-col gap-2">
                    <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/60">Actual MRP (₹)</label>
                    <input 
                      type="number" value={editForm.mrp} onChange={(e) => setEditForm({...editForm, mrp: e.target.value})}
                      className="w-full border border-[#0A0A0A]/20 px-3 py-2.5 rounded-sm text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] transition-colors bg-white shadow-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/60">Offer Price (₹)</label>
                    <input 
                      type="number" value={editForm.offerPrice} onChange={(e) => setEditForm({...editForm, offerPrice: e.target.value})}
                      className="w-full border border-[#0A0A0A]/20 px-3 py-2.5 rounded-sm text-sm font-bold text-[#0A3622] outline-none focus:border-[#0A3622] transition-colors bg-white shadow-sm"
                    />
                  </div>
                </div>

                {/* Flash Sale Edit */}
                <div className={`border p-5 md:p-6 rounded-sm transition-colors ${editForm.isFlashSale ? 'border-red-200 bg-red-50/50' : 'border-[#0A0A0A]/10 bg-[#FAF8F5]/50'}`}>
                  <div className="flex justify-between items-center mb-4 md:mb-6">
                    <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] flex items-center gap-2 text-[#0A0A0A]">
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
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex flex-col gap-4 overflow-hidden">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex flex-col gap-2">
                            <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/60">Discount Price (₹)</label>
                            <input 
                              type="number" value={editForm.flashPrice} onChange={(e) => setEditForm({...editForm, flashPrice: e.target.value})}
                              className="w-full border border-red-200 px-3 py-2.5 rounded-sm text-sm font-bold text-red-600 bg-white outline-none focus:border-red-500 transition-colors shadow-sm"
                            />
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/60">Sale End Date</label>
                            <input 
                              type="datetime-local" value={editForm.flashEndTime} onChange={(e) => setEditForm({...editForm, flashEndTime: e.target.value})}
                              className="w-full border border-red-200 px-3 py-2.5 rounded-sm text-xs font-bold tracking-widest text-[#0A0A0A] bg-white outline-none focus:border-red-500 transition-colors shadow-sm"
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Smart Inventory Section */}
                {Object.keys(editForm.sizes).length > 0 ? (
                  <div className="flex flex-col gap-4 border-t border-[#0A0A0A]/10 pt-6">
                    <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/60 flex items-center gap-2"><Package size={12}/> Inventory Levels by Size</label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 md:gap-4">
                      {Object.keys(editForm.sizes).map(size => (
                        <div key={size} className="flex flex-col gap-1.5 border border-[#0A0A0A]/10 p-2 md:p-3 bg-white shadow-sm rounded-sm">
                          <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 text-center">{size}</span>
                          <input 
                            type="number" 
                            value={editForm.sizes[size]} 
                            onChange={(e) => setEditForm({...editForm, sizes: {...editForm.sizes, [size]: e.target.value}})}
                            className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/10 py-1.5 rounded-sm text-xs md:text-sm font-bold text-[#0A0A0A] outline-none focus:border-[#0A0A0A] text-center" 
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 border-t border-[#0A0A0A]/10 pt-6">
                    <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/60 flex items-center gap-2"><Package size={12}/> Total Available Stock</label>
                    <input 
                      type="number" 
                      value={editForm.stock} 
                      onChange={(e) => setEditForm({...editForm, stock: e.target.value})}
                      className="w-full border border-[#0A0A0A]/20 px-3 py-2.5 rounded-sm text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] transition-colors bg-white shadow-sm" 
                    />
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 md:p-6 border-t border-[#0A0A0A]/10 bg-[#FAF8F5] flex flex-col sm:flex-row justify-end gap-3 md:gap-4 shrink-0">
                <button 
                  onClick={() => setEditingProduct(null)} disabled={editLoading}
                  className="w-full sm:w-auto px-6 py-3.5 md:py-4 bg-transparent border border-[#0A0A0A]/20 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] hover:bg-white transition-colors rounded-sm"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveEdit} disabled={editLoading}
                  className="w-full sm:w-auto px-8 py-3.5 md:py-4 bg-[#0A0A0A] text-white text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] rounded-sm hover:bg-[#1A1A1A] transition-colors flex items-center justify-center gap-2 shadow-xl"
                >
                  {editLoading ? <Loader2 size={12} className="animate-spin" /> : "Save Database"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}