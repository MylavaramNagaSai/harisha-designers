"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Edit2, Trash2, Clock, Package, Image as ImageIcon, X, Zap, Loader2, CheckCircle2 } from "lucide-react";
import { db } from "@/lib/firebase";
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
    const storedBrand = localStorage.getItem("collab_name");
    if (!storedBrand) {
      setLoading(false);
      return;
    }
    setCollabName(storedBrand);

    const productsRef = collection(db, "products");
    
    const unsubscribe = onSnapshot(productsRef, (snapshot) => {
      const fetchedProducts = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Product[];
      
      // Filter ONLY products belonging to this collaborator
      const myProducts = fetchedProducts.filter(p => {
        const pBrand = (p.brandName || p.brand || "").trim().toUpperCase();
        return pBrand === storedBrand.trim().toUpperCase();
      });

      // Sort by newest first
      myProducts.sort((a: any, b: any) => {
        const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return timeB - timeA;
      });

      setProducts(myProducts);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching inventory data live:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // --- DELETE LOGIC ---
  const handleDelete = async (productId: string, title: string) => {
    if (!window.confirm(`Are you absolutely sure you want to delete "${title}"? This action cannot be undone.`)) {
      return;
    }
    
    try {
      await deleteDoc(doc(db, "products", productId));
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Failed to delete product.");
    }
  };

  // --- EDIT PRICING, FLASH SALE & STOCK LOGIC ---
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
      let totalCalculatedStock = 0;
      const parsedSizes: Record<string, number> = {};

      // If the product uses sizes, sum them up dynamically
      if (Object.keys(editForm.sizes).length > 0) {
        Object.entries(editForm.sizes).forEach(([size, qtyStr]) => {
          const qty = Number(qtyStr) || 0;
          parsedSizes[size] = qty;
          totalCalculatedStock += qty;
        });
      } else {
        // Fallback for flat stock (like accessories)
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
        <Loader2 className="w-8 h-8 animate-spin text-[#0A3622] mb-4" />
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Syncing Inventory...</span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1400px] mx-auto pb-20">
      
      {/* HEADER */}
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#0A0A0A]/10 pb-6">
        <div>
          <h1 className="text-3xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2">
            My Inventory
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Track approvals, update pricing, and manage your live stock levels.
          </p>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end hidden md:flex">
            <span className="text-2xl font-medium text-[#0A0A0A]">{products.length}</span>
            <span className="text-[8px] font-bold uppercase tracking-widest text-[#0A0A0A]/40">Total Uploads</span>
          </div>
          <div className="relative w-full md:w-72">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/40" />
            <input 
              type="text" 
              placeholder="Search Catalog by Title or SKU..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-[#0A0A0A]/10 py-3 pl-10 pr-4 text-[10px] font-bold tracking-widest uppercase outline-none focus:border-[#0A3622] rounded-sm bg-white transition-colors"
            />
          </div>
        </div>
      </header>

      {/* PRODUCTS LIST */}
      <div className="flex flex-col gap-4">
        {/* Table Headers */}
        <div className="hidden lg:grid grid-cols-12 gap-6 px-6 py-3 border-b border-[#0A0A0A]/10 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
          <div className="col-span-4">Product Info & Directory</div>
          <div className="col-span-3">Live Size Inventory</div>
          <div className="col-span-3">Current Pricing</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        <AnimatePresence mode="wait">
          {filteredProducts.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="py-24 flex flex-col items-center justify-center border border-dashed border-[#0A0A0A]/20 bg-[#FAFAFA] rounded-sm mt-4"
            >
              <Package size={32} className="text-[#0A0A0A]/20 mb-4" />
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">No products found in your inventory.</p>
            </motion.div>
          ) : (
            filteredProducts.map((product) => {
              // Resolve primary image
              let mainImage = "";
              if (product.variants && product.variants.length > 0 && product.variants[0].images.length > 0) {
                mainImage = product.variants[0].images[0];
              } else if (product.images && product.images.length > 0) {
                mainImage = product.images[0];
              }

              // Calculate total stock
              const totalStock = product.sizes ? Object.values(product.sizes).reduce((a, b) => a + b, 0) : (product.stock || 0);
              const isFlash = product.flashSale?.active && new Date(product.flashSale.endTime).getTime() > Date.now();
              const isApproved = product.status === "approved" || !product.status;

              return (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  key={product.id} 
                  className="bg-white border border-[#0A0A0A]/10 rounded-sm p-5 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-sm hover:shadow-md transition-shadow"
                >
                  
                  {/* 1. PRODUCT INFO */}
                  <div className="lg:col-span-4 flex items-center gap-4">
                    <div className="w-16 h-20 bg-[#FAFAFA] rounded-sm overflow-hidden flex-shrink-0 border border-[#0A0A0A]/5 flex items-center justify-center">
                      {mainImage ? (
                        <img src={mainImage} alt={product.title} className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon size={20} className="text-[#0A0A0A]/20" />
                      )}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1 line-clamp-1">
                        {product.brandName || collabName} • SKU: {product.id.slice(0, 6)}
                      </span>
                      <h3 className="text-xs font-semibold text-[#0A0A0A] uppercase tracking-wide line-clamp-2 mb-2 leading-snug">
                        {product.title}
                      </h3>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[8px] font-bold uppercase tracking-widest text-[#0A3622] bg-[#0A3622]/5 px-2 py-1 rounded-sm border border-[#0A3622]/10">
                          {product.department} / {product.category}
                        </span>
                        {isApproved ? (
                          <span className="text-[8px] font-bold uppercase tracking-widest text-green-600 bg-green-50 px-2 py-1 rounded-sm border border-green-100 flex items-center gap-1">
                            <CheckCircle2 size={10} /> Approved
                          </span>
                        ) : (
                          <span className="text-[8px] font-bold uppercase tracking-widest text-[#F2A900] bg-[#F2A900]/10 px-2 py-1 rounded-sm border border-[#F2A900]/20 flex items-center gap-1">
                            <Clock size={10} /> Pending
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 2. LIVE SIZES & STOCK */}
                  <div className="lg:col-span-3 flex flex-col gap-2">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 lg:hidden mb-1">Live Inventory</span>
                    {product.sizes && Object.keys(product.sizes).length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(product.sizes).map(([size, qty]) => (
                          <div key={size} className={`flex items-center gap-1.5 px-2 py-1 border rounded-sm ${qty > 0 ? 'bg-[#FAFAFA] border-[#0A0A0A]/10 text-[#0A0A0A]' : 'bg-red-50 border-red-100 text-red-400 opacity-60'}`}>
                            <span className="text-[9px] font-bold uppercase tracking-wider">{size}:</span>
                            <span className="text-[10px] font-medium">{qty}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[10px] font-bold tracking-widest uppercase text-[#0A0A0A]">
                        {totalStock > 0 ? `${totalStock} Units Active` : <span className="text-red-500">Out of Stock</span>}
                      </span>
                    )}
                    <span className="text-[8px] font-bold tracking-widest text-[#0A0A0A]/40 uppercase mt-1">
                      Total Units: {totalStock}
                    </span>
                  </div>

                  {/* 3. CURRENT PRICING */}
                  <div className="lg:col-span-3 flex flex-col gap-1.5">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 lg:hidden mb-1">Pricing</span>
                    
                    {isFlash ? (
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-red-600">₹{product.flashSale?.price.toLocaleString('en-IN')}</span>
                          <span className="bg-red-50 text-red-600 border border-red-100 px-1.5 py-0.5 rounded-sm text-[8px] font-bold uppercase tracking-widest flex items-center gap-1">
                            <Zap size={8} className="fill-current" /> Flash Live
                          </span>
                        </div>
                        <span className="text-[10px] font-medium text-[#0A0A0A]/40 line-through">Std Offer: ₹{product.pricing?.offerPrice.toLocaleString('en-IN')}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-[#0A3622]">₹{(product.pricing?.offerPrice || 0).toLocaleString('en-IN')}</span>
                          {product.pricing?.discountPercent && product.pricing.discountPercent > 0 && (
                            <span className="text-[9px] font-bold text-red-500 tracking-widest">{product.pricing.discountPercent}% OFF</span>
                          )}
                        </div>
                        {product.pricing?.mrp && product.pricing.mrp > product.pricing.offerPrice && (
                          <span className="text-[10px] font-medium text-[#0A0A0A]/40 line-through">MRP: ₹{product.pricing.mrp.toLocaleString('en-IN')}</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 4. ACTIONS */}
                  <div className="lg:col-span-2 flex items-center justify-end gap-3">
                    <button 
                      onClick={() => openEditModal(product)}
                      className="w-10 h-10 flex items-center justify-center border border-[#0A0A0A]/20 text-[#0A0A0A] rounded-full hover:bg-[#0A0A0A]/5 transition-colors shadow-sm"
                      title="Edit Pricing & Offers"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button 
                      onClick={() => handleDelete(product.id, product.title)}
                      className="w-10 h-10 flex items-center justify-center border border-red-200 text-red-500 rounded-full hover:bg-red-50 transition-colors shadow-sm"
                      title="Delete Product"
                    >
                      <Trash2 size={14} />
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setEditingProduct(null)}
              className="absolute inset-0 bg-[#0A0A0A]/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white shadow-2xl rounded-sm border border-[#0A0A0A]/10 overflow-hidden z-10 flex flex-col max-h-[90vh]"
            >
              <div className="flex justify-between items-center p-6 border-b border-[#0A0A0A]/10 bg-[#FAFAFA] shrink-0">
                <div className="flex flex-col">
                  <h2 className="text-lg font-light tracking-[0.1em] text-[#0A0A0A] uppercase">Edit Product Console</h2>
                  <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 mt-1 line-clamp-1">
                    SKU: {editingProduct.id.slice(0, 8)}
                  </span>
                </div>
                <button onClick={() => setEditingProduct(null)} className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors"><X size={20}/></button>
              </div>

              <div className="p-8 flex flex-col gap-8 overflow-y-auto no-scrollbar">
                
                {/* Product Title Edit */}
                <div className="flex flex-col gap-2">
                  <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Product Title</label>
                  <input 
                    type="text" value={editForm.title} onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                    className="w-full border-b border-[#0A0A0A]/20 py-2 text-xs font-bold text-[#0A0A0A] outline-none focus:border-[#0A3622] transition-colors bg-transparent uppercase"
                  />
                </div>

                {/* Standard Pricing Edit */}
                <div className="grid grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Actual MRP (₹)</label>
                    <input 
                      type="number" value={editForm.mrp} onChange={(e) => setEditForm({...editForm, mrp: e.target.value})}
                      className="w-full border-b border-[#0A0A0A]/20 py-2 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] transition-colors bg-transparent"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Offer Price (₹)</label>
                    <input 
                      type="number" value={editForm.offerPrice} onChange={(e) => setEditForm({...editForm, offerPrice: e.target.value})}
                      className="w-full border-b border-[#0A0A0A]/20 py-2 text-sm font-medium text-[#0A3622] outline-none focus:border-[#0A3622] transition-colors bg-transparent"
                    />
                  </div>
                </div>

                {/* Flash Sale Edit */}
                <div className={`border p-6 rounded-sm transition-colors ${editForm.isFlashSale ? 'border-red-200 bg-red-50/50' : 'border-[#0A0A0A]/10 bg-[#FAFAFA]/50'}`}>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] flex items-center gap-2 text-[#0A0A0A]">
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
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex flex-col gap-5 overflow-hidden">
                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Flash Discount Price (₹)</label>
                          <input 
                            type="number" value={editForm.flashPrice} onChange={(e) => setEditForm({...editForm, flashPrice: e.target.value})}
                            className="w-full border-b border-[#0A0A0A]/20 py-2 text-sm font-bold text-red-600 bg-transparent outline-none focus:border-red-500 transition-colors"
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Sale End Date & Time</label>
                          <input 
                            type="datetime-local" value={editForm.flashEndTime} onChange={(e) => setEditForm({...editForm, flashEndTime: e.target.value})}
                            className="w-full border-b border-[#0A0A0A]/20 py-2 text-xs font-bold tracking-widest text-[#0A0A0A] bg-transparent outline-none focus:border-[#0A3622] transition-colors"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Smart Inventory Section */}
                {Object.keys(editForm.sizes).length > 0 ? (
                  <div className="flex flex-col gap-4 border-t border-[#0A0A0A]/10 pt-6">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Inventory Levels by Size</label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                      {Object.keys(editForm.sizes).map(size => (
                        <div key={size} className="flex flex-col gap-1 border border-[#0A0A0A]/10 p-2 bg-[#FAFAFA] rounded-sm">
                          <span className="text-[8px] font-bold uppercase tracking-widest text-[#0A0A0A]/50">{size}</span>
                          <input 
                            type="number" 
                            value={editForm.sizes[size]} 
                            onChange={(e) => setEditForm({...editForm, sizes: {...editForm.sizes, [size]: e.target.value}})}
                            className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-1 text-xs font-bold text-[#0A0A0A] outline-none focus:border-[#0A0A0A] text-center" 
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 border-t border-[#0A0A0A]/10 pt-6">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Total Available Stock</label>
                    <input 
                      type="number" 
                      value={editForm.stock} 
                      onChange={(e) => setEditForm({...editForm, stock: e.target.value})}
                      className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-2 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] transition-colors" 
                    />
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-[#0A0A0A]/10 bg-[#FAFAFA] flex justify-end gap-4 shrink-0">
                <button 
                  onClick={() => setEditingProduct(null)} disabled={editLoading}
                  className="px-6 py-4 text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/60 hover:text-[#0A0A0A] transition-colors rounded-sm"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveEdit} disabled={editLoading}
                  className="px-8 py-4 bg-[#0A0A0A] text-white text-[9px] font-bold uppercase tracking-[0.2em] rounded-sm hover:bg-[#1A1A1A] transition-colors flex items-center gap-2 shadow-xl"
                >
                  {editLoading ? <Loader2 size={12} className="animate-spin" /> : "Save Changes"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}