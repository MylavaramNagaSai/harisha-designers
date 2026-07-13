"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Edit2, Trash2, Loader2, X, Check, AlertCircle, Image as ImageIcon, CheckCircle2 } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, deleteDoc, updateDoc } from "firebase/firestore";

export default function WarehouseHub() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Edit State
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // 1. Fetch Products from Firebase
  const fetchProducts = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "products"));
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProducts(data);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // 2. Delete Product Logic
  const handleDelete = async (id: string, title: string) => {
    const confirmDelete = window.confirm(`CRITICAL ACTION: Are you sure you want to permanently delete "${title}"?`);
    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "products", id));
      setProducts(products.filter(p => p.id !== id)); // Remove from UI instantly
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Failed to delete product.");
    }
  };

  // 3. Approve Collab Product Logic
  const handleApprove = async (id: string) => {
    try {
      await updateDoc(doc(db, "products", id), { status: "approved" });
      await fetchProducts(); // Refresh to show Live status
    } catch (error) {
      console.error("Error approving product:", error);
      alert("Failed to approve product.");
    }
  };

  // 4. Update Product Logic (Handles both Admin & Collab data structures)
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setIsUpdating(true);

    try {
      const productRef = doc(db, "products", editingProduct.id);
      
      // Handle nested pricing (Admin) vs Flat pricing (Collab)
      const offer = Number(editingProduct.pricing?.offerPrice || editingProduct.price || 0);
      const mrp = Number(editingProduct.pricing?.mrp || offer);
      const discount = (mrp && offer && mrp > offer) ? Math.round(((mrp - offer) / mrp) * 100) : 0;

      await updateDoc(productRef, {
        title: editingProduct.title || editingProduct.name, // Fallbacks for different schemas
        brand: editingProduct.brand || editingProduct.brandName || "Harisha Designers",
        stock: Number(editingProduct.stock || 0),
        "pricing.mrp": mrp,
        "pricing.offerPrice": offer,
        "pricing.discountPercent": discount,
        // Sync flat price for Collab backward compatibility
        price: offer, 
      });

      await fetchProducts();
      setEditingProduct(null);
    } catch (error) {
      console.error("Error updating product:", error);
      alert("Failed to update product.");
    } finally {
      setIsUpdating(false);
    }
  };

  // Filter products based on search
  const filteredProducts = products.filter(p => {
    const titleMatch = (p.title || p.name || "").toLowerCase().includes(searchQuery.toLowerCase());
    const brandMatch = (p.brand || p.brandName || "").toLowerCase().includes(searchQuery.toLowerCase());
    return titleMatch || brandMatch;
  });

  return (
    <div className="relative min-h-screen pb-20">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        
        {/* Header & Search */}
        <header className="mb-12 flex flex-col xl:flex-row xl:justify-between xl:items-end gap-6 border-b border-[#0A0A0A]/10 pb-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] uppercase mb-4 text-[#0A0A0A]">
              Warehouse & Stock
            </h2>
            <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
              Manage inventory, adjust pricing, and oversee your global catalog.
            </p>
          </div>
          
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/40" size={14} />
            <input 
              type="text" 
              placeholder="SEARCH CATALOG..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/50 border border-[#0A0A0A]/10 pl-10 pr-6 py-3 text-[10px] font-bold uppercase tracking-[0.2em] outline-none focus:border-[#0A0A0A] transition-colors w-full md:w-80 shadow-sm"
            />
          </div>
        </header>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-[#0A0A0A]/40">
            <Loader2 size={32} className="animate-spin mb-4" />
            <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Connecting to Database...</span>
          </div>
        ) : (
          /* Data Table */
          <div className="bg-white/50 border border-[#0A0A0A]/10 shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-[#0A0A0A]/10 bg-[#FAFAFA]">
                  <th className="p-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Product Info</th>
                  <th className="p-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Directory</th>
                  <th className="p-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Pricing & Stock</th>
                  <th className="p-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Status</th>
                  <th className="p-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-xs font-medium text-[#0A0A0A]/40">
                      No products found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => (
                    <tr key={product.id} className="border-b border-[#0A0A0A]/5 hover:bg-[#0A0A0A]/[0.02] transition-colors group">
                      
                      {/* Product Info (With Image) */}
                      <td className="p-6 flex items-center gap-4">
                        <div className="w-12 h-16 bg-[#F4F4F4] border border-[#0A0A0A]/10 flex items-center justify-center flex-shrink-0">
                          <ImageIcon size={14} className="text-[#0A0A0A]/20" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#0A0A0A] mb-1">{product.title || product.name}</p>
                          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">{product.brand || product.brandName || "Harisha Designers"}</p>
                        </div>
                      </td>
                      
                      {/* Directory */}
                      <td className="p-6">
                        <span className="bg-[#0A0A0A]/5 px-3 py-1.5 text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 rounded-full w-max inline-block">
                          {product.department || "Collab"} / {product.category}
                        </span>
                      </td>

                      {/* Pricing & Stock */}
                      <td className="p-6">
                        <div className="flex flex-col gap-1">
                          <span className="text-sm font-bold text-[#0A0A0A]">₹{product.pricing?.offerPrice || product.price}</span>
                          <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40">
                            {product.stock || 0} Units in Stock
                          </span>
                        </div>
                      </td>

                      {/* B2B Status */}
                      <td className="p-6">
                        {product.status === "pending_review" ? (
                          <span className="px-3 py-1.5 bg-yellow-50 border border-yellow-200 text-yellow-700 text-[8px] font-bold uppercase tracking-[0.2em] flex items-center gap-1.5 w-max">
                            <AlertCircle size={10} /> Pending
                          </span>
                        ) : (
                          <span className="px-3 py-1.5 bg-green-50 border border-green-200 text-green-700 text-[8px] font-bold uppercase tracking-[0.2em] flex items-center gap-1.5 w-max">
                            <CheckCircle2 size={10} /> Live
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-6 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          
                          {/* Admin Approve Button for Collabs */}
                          {product.status === "pending_review" && (
                            <button 
                              onClick={() => handleApprove(product.id)}
                              className="px-3 py-2 bg-[#0A0A0A] text-white text-[8px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors"
                            >
                              Approve
                            </button>
                          )}

                          <button 
                            onClick={() => setEditingProduct(product)}
                            className="p-2.5 bg-white border border-[#0A0A0A]/10 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white transition-all text-[#0A0A0A] rounded-full shadow-sm"
                            title="Edit Product"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button 
                            onClick={() => handleDelete(product.id, product.title || product.name)}
                            className="p-2.5 bg-white border border-red-200 hover:border-red-600 hover:bg-red-600 hover:text-white transition-all text-red-600 rounded-full shadow-sm"
                            title="Delete Product"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* QUICK EDIT SLIDE-OUT PANEL */}
      <AnimatePresence>
        {editingProduct && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setEditingProduct(null)}
              className="fixed inset-0 bg-[#0A0A0A]/20 backdrop-blur-sm z-40"
            />
            <motion.div 
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 w-full md:w-[500px] h-screen bg-[#FAFAFA] border-l border-[#0A0A0A]/10 shadow-2xl z-50 flex flex-col"
            >
              <div className="p-8 md:p-10 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-white">
                <div>
                  <h2 className="text-xl font-light tracking-[0.2em] uppercase text-[#0A0A0A]">Quick Edit</h2>
                  <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-1">ID: {editingProduct.id}</p>
                </div>
                <button onClick={() => setEditingProduct(null)} className="p-2 hover:bg-[#0A0A0A]/5 rounded-full transition-colors"><X size={20}/></button>
              </div>

              <div className="p-8 md:p-10 flex-1 overflow-y-auto">
                <form id="edit-form" onSubmit={handleUpdate} className="flex flex-col gap-8">
                  
                  <div className="bg-yellow-50 border border-yellow-200 p-4 flex gap-3 text-yellow-800 text-xs leading-relaxed mb-4 shadow-sm">
                    <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                    <p>Editing modifies the live database instantly. To edit deeply nested attributes, please delete and re-upload the product.</p>
                  </div>

                  <div className="flex flex-col gap-3">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Product Title</label>
                    <input 
                      type="text" required 
                      value={editingProduct.title || editingProduct.name} 
                      onChange={e => setEditingProduct({...editingProduct, title: e.target.value, name: e.target.value})}
                      className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-sm font-medium outline-none focus:border-[#0A0A0A]" 
                    />
                  </div>

                  <div className="flex flex-col gap-3">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Brand Name</label>
                    <input 
                      type="text" required 
                      value={editingProduct.brand || editingProduct.brandName} 
                      onChange={e => setEditingProduct({...editingProduct, brand: e.target.value, brandName: e.target.value})}
                      className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-sm font-medium outline-none focus:border-[#0A0A0A]" 
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-6 bg-white p-6 border border-[#0A0A0A]/10 shadow-sm">
                    <div className="flex flex-col gap-3">
                      <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">MRP (₹)</label>
                      <input 
                        type="number" required 
                        value={editingProduct.pricing?.mrp || editingProduct.price} 
                        onChange={e => setEditingProduct({
                          ...editingProduct, 
                          pricing: { ...editingProduct.pricing, mrp: e.target.value }
                        })}
                        className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-sm font-medium outline-none focus:border-[#0A0A0A]" 
                      />
                    </div>
                    <div className="flex flex-col gap-3">
                      <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Offer Price (₹)</label>
                      <input 
                        type="number" required 
                        value={editingProduct.pricing?.offerPrice || editingProduct.price} 
                        onChange={e => setEditingProduct({
                          ...editingProduct, 
                          pricing: { ...editingProduct.pricing, offerPrice: e.target.value },
                          price: e.target.value
                        })}
                        className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-sm font-medium outline-none focus:border-[#0A0A0A]" 
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 bg-white p-6 border border-[#0A0A0A]/10 shadow-sm">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Available Stock</label>
                    <input 
                      type="number" required 
                      value={editingProduct.stock || 0} 
                      onChange={e => setEditingProduct({...editingProduct, stock: e.target.value})}
                      className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-sm font-medium outline-none focus:border-[#0A0A0A]" 
                    />
                  </div>

                </form>
              </div>

              <div className="p-8 border-t border-[#0A0A0A]/10 bg-white">
                <button 
                  form="edit-form"
                  type="submit" 
                  disabled={isUpdating}
                  className="w-full bg-[#0A0A0A] text-[#FAFAFA] text-[10px] font-bold uppercase tracking-[0.3em] py-5 hover:bg-[#0A0A0A]/90 transition-colors shadow-lg flex items-center justify-center gap-3 disabled:opacity-70 disabled:pointer-events-none"
                >
                  {isUpdating ? <><Loader2 size={14} className="animate-spin" /> Updating...</> : <>Save Changes <Check size={14} /></>}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}