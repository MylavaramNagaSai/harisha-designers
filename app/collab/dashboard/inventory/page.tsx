"use client";

import { useEffect, useState } from "react";
import { collection, query, where, getDocs, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Loader2, Trash2, ImageIcon, Edit2, X, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function CollabInventoryPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [collabName, setCollabName] = useState("");

  // Quick Edit States
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchMyProducts = async () => {
    setIsLoading(true);
    try {
      const storedBrand = localStorage.getItem("collab_name");
      if (!storedBrand) {
        setIsLoading(false);
        return;
      }
      setCollabName(storedBrand);

      const q = query(
        collection(db, "products"),
        where("brandName", "==", storedBrand)
      );
      
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      data.sort((a: any, b: any) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
      setProducts(data);
    } catch (error) {
      console.error("Error fetching collab inventory:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyProducts();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete "${title}"? This cannot be undone.`)) {
      try {
        await deleteDoc(doc(db, "products", id));
        fetchMyProducts(); 
      } catch (error) {
        console.error("Error deleting product:", error);
        alert("Failed to delete product.");
      }
    }
  };

  // Open Edit Modal & Populate Data
  const handleOpenEdit = (product: any) => {
    setEditForm({
      title: product.title || "",
      mrp: product.pricing?.mrp || "",
      offerPrice: product.pricing?.offerPrice || "",
      sizes: product.sizes || {}, // If it's clothing, it has sizes
      stock: product.stock || 0     // If it's accessories, it just has total stock
    });
    setEditingProduct(product);
  };

  // Save Edits to Firebase
  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setIsUpdating(true);

    try {
      let totalCalculatedStock = 0;
      const parsedSizes: Record<string, number> = {};

      // If the product uses sizes, sum them up
      if (Object.keys(editForm.sizes).length > 0) {
        Object.entries(editForm.sizes).forEach(([size, qtyStr]) => {
          const qty = Number(qtyStr) || 0;
          parsedSizes[size] = qty;
          totalCalculatedStock += qty;
        });
      } else {
        // If it's an accessory, just use the raw stock number
        totalCalculatedStock = Number(editForm.stock) || 0;
      }

      // Recalculate discount
      const discount = editForm.mrp && editForm.offerPrice && Number(editForm.mrp) > Number(editForm.offerPrice) 
        ? Math.round(((Number(editForm.mrp) - Number(editForm.offerPrice)) / Number(editForm.mrp)) * 100) 
        : 0;

      // Update Firestore
      await updateDoc(doc(db, "products", editingProduct.id), {
        title: editForm.title,
        "pricing.mrp": Number(editForm.mrp),
        "pricing.offerPrice": Number(editForm.offerPrice),
        "pricing.discountPercent": discount,
        sizes: parsedSizes,
        stock: totalCalculatedStock
      });

      setEditingProduct(null); // Close modal
      fetchMyProducts();       // Refresh UI
    } catch (error) {
      console.error("Error updating product:", error);
      alert("Failed to update product details.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto pb-20 relative">
      
      {/* HEADER */}
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#0A0A0A]/10 pb-8">
        <div>
          <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] uppercase mb-4 text-[#0A0A0A]">
            My Inventory
          </h2>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Track approvals, update pricing, and manage your live stock levels.
          </p>
        </div>
        <div className="text-right">
          <span className="text-2xl font-light text-[#0A0A0A] block">{products.length}</span>
          <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">My Uploads</span>
        </div>
      </header>

      {/* INVENTORY TABLE */}
      <div className="bg-white border border-[#0A0A0A]/10 shadow-sm overflow-hidden">
        <div className="grid grid-cols-12 gap-4 p-6 border-b border-[#0A0A0A]/10 bg-[#FAFAFA]">
          <div className="col-span-4 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Product Details</div>
          <div className="col-span-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Category</div>
          <div className="col-span-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Price (INR)</div>
          <div className="col-span-1 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Stock</div>
          <div className="col-span-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 text-center">Admin Status</div>
          <div className="col-span-1 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 text-right">Actions</div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32 text-[#0A0A0A]/40 gap-4">
            <Loader2 className="animate-spin" size={24} />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Syncing Catalog...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-32 text-[#0A0A0A]/40">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em]">You haven't uploaded any products yet.</p>
          </div>
        ) : (
          <div className="flex flex-col">
            {products.map((product) => {
              const displayImage = 
                (product.images && product.images.length > 0) ? product.images[0] :
                (product.variants && product.variants.length > 0 && product.variants[0].images) ? product.variants[0].images[0] : 
                null;

              return (
                <div key={product.id} className="grid grid-cols-12 gap-4 p-6 border-b border-[#0A0A0A]/5 hover:bg-[#FAFAFA] transition-colors items-center last:border-0">
                  
                  <div className="col-span-4 flex items-center gap-4 pr-4">
                    <div className="w-12 h-16 bg-[#EFEBE4] border border-[#0A0A0A]/5 flex items-center justify-center shrink-0 overflow-hidden">
                      {displayImage ? (
                        <img src={displayImage} alt={product.title} className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon size={14} className="text-[#0A0A0A]/20" />
                      )}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-medium text-[#0A0A0A] truncate">{product.title || "Untitled Creation"}</span>
                      <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-1 truncate">
                        {product.brandName}
                      </span>
                    </div>
                  </div>

                  <div className="col-span-2 flex items-center">
                    <span className="px-3 py-1.5 bg-[#0A0A0A]/5 text-[#0A0A0A]/60 text-[8px] font-bold uppercase tracking-[0.2em] rounded-sm truncate">
                      {product.department} / {product.category}
                    </span>
                  </div>

                  <div className="col-span-2 flex flex-col justify-center">
                    <span className="text-xs font-bold text-[#0A0A0A]">
                      ₹{Number(product.pricing?.offerPrice || product.price || 0).toLocaleString('en-IN')}
                    </span>
                    {product.pricing?.mrp && (
                      <span className="text-[9px] font-medium line-through text-[#0A0A0A]/30 mt-0.5">
                        ₹{Number(product.pricing.mrp).toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>

                  <div className="col-span-1 flex items-center">
                    <span className="text-[10px] font-bold text-[#0A0A0A]">
                      {product.stock || 0} Units
                    </span>
                  </div>

                  <div className="col-span-2 flex items-center justify-center">
                    <span className="px-3 py-1 bg-green-50 border border-green-200 text-green-700 text-[8px] font-bold uppercase tracking-[0.2em] rounded-sm flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> {product.status || 'APPROVED'}
                    </span>
                  </div>

                  <div className="col-span-1 flex items-center justify-end gap-2">
                    {/* EDIT BUTTON ADDED HERE */}
                    <button 
                      onClick={() => handleOpenEdit(product)}
                      className="w-8 h-8 rounded-full border border-[#0A0A0A]/10 flex items-center justify-center text-[#0A0A0A]/40 hover:text-[#0A0A0A] hover:border-[#0A0A0A]/30 transition-all bg-white"
                      title="Quick Edit Stock & Price"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button 
                      onClick={() => handleDelete(product.id, product.title)}
                      className="w-8 h-8 rounded-full border border-red-100 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 transition-all bg-white"
                      title="Delete Product"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* QUICK EDIT MODAL */}
      <AnimatePresence>
        {editingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEditingProduct(null)} className="absolute inset-0 bg-[#0A0A0A]/40 backdrop-blur-sm cursor-pointer" />
            
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative bg-white w-full max-w-lg shadow-2xl border border-[#0A0A0A]/10 z-10 flex flex-col">
              
              <div className="px-8 py-6 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-[#FAFAFA]">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">Quick Edit</h2>
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-1 truncate max-w-[300px]">
                    {editingProduct.title}
                  </p>
                </div>
                <button onClick={() => setEditingProduct(null)} className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors">
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>

              <form onSubmit={handleSaveChanges} className="p-8 flex flex-col gap-6">
                
                <div className="flex flex-col gap-2">
                  <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Product Title</label>
                  <input 
                    type="text" 
                    value={editForm.title} 
                    onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-medium text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors" 
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">MRP ₹</label>
                    <input 
                      type="number" 
                      value={editForm.mrp} 
                      onChange={(e) => setEditForm({...editForm, mrp: e.target.value})}
                      className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-medium text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors" 
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Offer Price ₹</label>
                    <input 
                      type="number" 
                      value={editForm.offerPrice} 
                      onChange={(e) => setEditForm({...editForm, offerPrice: e.target.value})}
                      className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-medium text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors" 
                    />
                  </div>
                </div>

                {/* Smart Inventory Section: Renders sizes if they exist, or raw stock if they don't */}
                {Object.keys(editForm.sizes).length > 0 ? (
                  <div className="flex flex-col gap-4 mt-2 border-t border-[#0A0A0A]/10 pt-6">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Inventory by Size</label>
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
                  <div className="flex flex-col gap-2 mt-2 border-t border-[#0A0A0A]/10 pt-6">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Total Available Stock</label>
                    <input 
                      type="number" 
                      value={editForm.stock} 
                      onChange={(e) => setEditForm({...editForm, stock: e.target.value})}
                      className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-medium text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors" 
                    />
                  </div>
                )}

                <div className="mt-6 flex gap-4">
                  <button type="button" onClick={() => setEditingProduct(null)} className="flex-1 py-4 bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#FAFAFA] transition-colors rounded-sm">
                    Cancel
                  </button>
                  <button type="submit" disabled={isUpdating} className="flex-1 py-4 bg-[#0A0A0A] text-white text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex justify-center items-center gap-2 disabled:opacity-50 rounded-sm shadow-xl">
                    {isUpdating ? <Loader2 size={14} className="animate-spin" /> : <>Save Changes <Check size={14} /></>}
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}