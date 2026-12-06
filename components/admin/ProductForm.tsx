"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, Check, Loader2, CheckCircle } from "lucide-react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

interface ProductFormProps {
  department: string;
  category: string;
}

export default function ProductForm({ department, category }: ProductFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [images, setImages] = useState<string[]>(Array(5).fill(""));
  const [mrp, setMrp] = useState<number | "">("");
  const [offerPrice, setOfferPrice] = useState<number | "">("");
  const [discount, setDiscount] = useState(0);
  const [sizeQuantities, setSizeQuantities] = useState<Record<string, number>>({});
  
  const [formData, setFormData] = useState({
    title: "", brand: "", description: "", sizeFit: "", materialCare: "",
    // Clothing Specs
    specFabric: "", specTrend: "", specHemline: "", specNeck: "",
    // Accessory Specs
    specBaseMetal: "", specPlating: "", specStone: "", specDimensions: ""
  });

  // INTELLIGENCE: Determine if this form is being used for Accessories
  const isAccessory = department.toLowerCase() === "accessories";

  // Swap out available sizes based on the department
  const availableSizes = isAccessory 
    ? ["Free Size", "2.2", "2.4", "2.6", "2.8", "Custom"] 
    : ["S", "M", "L", "XL", "XXL", "3XL"];

  useEffect(() => {
    if (mrp && offerPrice && mrp > offerPrice) {
      const calc = Math.round(((mrp - offerPrice) / mrp) * 100);
      setDiscount(calc);
    } else {
      setDiscount(0);
    }
  }, [mrp, offerPrice]);

  const handleSizeToggle = (size: string) => {
    setSizeQuantities(prev => {
      const next = { ...prev };
      if (next[size] !== undefined) delete next[size];
      else next[size] = 0;
      return next;
    });
  };

  const handleSizeQuantityChange = (size: string, qty: number) => {
    setSizeQuantities(prev => ({ ...prev, [size]: qty }));
  };

  const handleImageUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const localUrl = URL.createObjectURL(file);
      const newImages = [...images];
      newImages[index] = localUrl;
      setImages(newImages);
    }
  };

  const removeImage = (index: number, e: React.MouseEvent) => {
    e.preventDefault(); 
    e.stopPropagation();
    const newImages = [...images];
    newImages[index] = "";
    setImages(newImages);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const productsRef = collection(db, "products");

      // Dynamically build the specifications object based on the department
      const specifications = isAccessory 
        ? {
            baseMetal: formData.specBaseMetal,
            plating: formData.specPlating,
            stoneType: formData.specStone,
            dimensions: formData.specDimensions
          }
        : {
            fabric: formData.specFabric,
            trend: formData.specTrend,
            hemline: formData.specHemline,
            neck: formData.specNeck
          };

      await addDoc(productsRef, {
        department: department.toLowerCase(),
        category: category.toLowerCase(),
        title: formData.title,
        brand: formData.brand,
        images: images.filter(img => img !== ""), 
        description: formData.description,
        sizeFit: formData.sizeFit,
        materialCare: formData.materialCare,
        pricing: {
          mrp: Number(mrp),
          offerPrice: Number(offerPrice),
          discountPercent: discount
        },
        inventoryBySize: sizeQuantities, 
        specifications: specifications, // Pushes the correct data block
        createdAt: serverTimestamp(),
      });

      setIsSuccess(true);
      setFormData({
        title: "", brand: "", description: "", sizeFit: "", materialCare: "",
        specFabric: "", specTrend: "", specHemline: "", specNeck: "",
        specBaseMetal: "", specPlating: "", specStone: "", specDimensions: ""
      });
      setMrp(""); setOfferPrice(""); setImages(Array(5).fill("")); setSizeQuantities({});
      setTimeout(() => setIsSuccess(false), 3000);

    } catch (error) {
      console.error("Error adding product to Firebase: ", error);
      alert("System Error: Failed to upload product to database.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handlePublish} className="bg-white border border-[#0A0A0A]/10 p-8 md:p-12 w-full max-w-5xl mx-auto shadow-sm relative overflow-hidden">
      
      <AnimatePresence>
        {isSuccess && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-white/95 backdrop-blur-sm z-50 flex flex-col items-center justify-center border border-green-200"
          >
            <CheckCircle size={48} className="text-green-600 mb-4" strokeWidth={1} />
            <h3 className="text-xl font-light tracking-[0.2em] uppercase text-[#0A0A0A]">Database Synced</h3>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">
              Product is now live on the storefront.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="mb-12 border-b border-[#0A0A0A]/10 pb-6">
        <h2 className="text-2xl font-light tracking-[0.2em] uppercase text-[#0A0A0A]">
          Add New Product
        </h2>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">
          Directory: {department} / {category}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        
        {/* LEFT COLUMN: Media & Basic Info */}
        <div className="lg:col-span-2 flex flex-col gap-10">
          <div className="grid grid-cols-2 gap-6">
            <div className="col-span-2 flex flex-col gap-3">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Product Title</label>
              <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required className="bg-transparent border-b border-[#0A0A0A]/20 pb-3 text-sm font-medium outline-none focus:border-[#0A0A0A] transition-colors" placeholder={isAccessory ? "e.g. Kundan Embellished Matha Patti" : "e.g. Ethnic Motifs Printed Fit & Flare Dress"} />
            </div>
            <div className="col-span-2 flex flex-col gap-3">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Brand Name</label>
              <input type="text" value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} required className="bg-transparent border-b border-[#0A0A0A]/20 pb-3 text-sm font-medium outline-none focus:border-[#0A0A0A] transition-colors" placeholder="e.g. Harisha Designers" />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Product Imagery (Max 5)</label>
            <div className="grid grid-cols-5 gap-4">
              {images.map((img, idx) => (
                <label key={idx} className="aspect-[3/4] bg-[#0A0A0A]/[0.02] border border-[#0A0A0A]/10 flex flex-col items-center justify-center gap-2 hover:bg-[#0A0A0A]/[0.05] transition-colors cursor-pointer relative group overflow-hidden">
                  {img ? (
                    <>
                      <img src={img} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                      <button type="button" onClick={(e) => removeImage(idx, e)} className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"><X size={12} className="text-[#0A0A0A]" /></button>
                    </>
                  ) : (
                    <>
                      <Upload size={16} className="text-[#0A0A0A]/40" />
                      <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40">Slot {idx + 1}</span>
                    </>
                  )}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(idx, e)} />
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Product Details</label>
            <textarea rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required className="bg-[#0A0A0A]/[0.02] border border-[#0A0A0A]/10 p-4 text-sm font-medium outline-none focus:border-[#0A0A0A] transition-colors resize-none" placeholder="Provide a detailed description..." />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="flex flex-col gap-3">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Size & Fit Description</label>
              <input type="text" value={formData.sizeFit} onChange={e => setFormData({...formData, sizeFit: e.target.value})} className="bg-transparent border-b border-[#0A0A0A]/20 pb-3 text-sm font-medium outline-none focus:border-[#0A0A0A] transition-colors" placeholder={isAccessory ? "e.g. Adjustable drawcord, Length: 20cm" : "e.g. The model (height 5'8) is wearing a size S"} />
            </div>
            <div className="flex flex-col gap-3">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Material & Care</label>
              <input type="text" value={formData.materialCare} onChange={e => setFormData({...formData, materialCare: e.target.value})} className="bg-transparent border-b border-[#0A0A0A]/20 pb-3 text-sm font-medium outline-none focus:border-[#0A0A0A] transition-colors" placeholder={isAccessory ? "e.g. Wipe with a clean cotton swab" : "e.g. 100% Cotton, Hand Wash"} />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Pricing, Sizes, Specifications */}
        <div className="flex flex-col gap-10">
          
          <div className="bg-[#FAF8F5] p-6 border border-[#0A0A0A]/5 flex flex-col gap-6">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-3">Pricing Engine</h3>
            
            <div className="flex flex-col gap-3">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">MRP (Original Price) ₹</label>
              <input type="number" value={mrp} onChange={(e) => setMrp(Number(e.target.value))} required className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-sm font-medium outline-none focus:border-[#0A0A0A]" placeholder="3599" />
            </div>
            
            <div className="flex flex-col gap-3">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Offer Price ₹</label>
              <input type="number" value={offerPrice} onChange={(e) => setOfferPrice(Number(e.target.value))} required className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-sm font-medium outline-none focus:border-[#0A0A0A]" placeholder="1979" />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Auto-Calculated Discount:</span>
              <span className="text-lg font-light text-red-500">{discount}% OFF</span>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-3">Available Sizes & Inventory</label>
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-3">
                {availableSizes.map(size => {
                  const isActive = sizeQuantities[size] !== undefined;
                  return (
                    <button 
                      type="button" 
                      key={size}
                      onClick={() => handleSizeToggle(size)}
                      className={`h-10 px-4 rounded-full border flex items-center justify-center text-xs font-bold transition-all duration-300 ${isActive ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white' : 'border-[#0A0A0A]/20 text-[#0A0A0A] hover:border-[#0A0A0A]'}`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              {Object.keys(sizeQuantities).length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-4 border-t border-[#0A0A0A]/5">
                  {Object.entries(sizeQuantities).map(([size, qty]) => (
                    <div key={`qty-${size}`} className="flex flex-col gap-2 bg-[#FAF8F5] border border-[#0A0A0A]/10 p-3">
                      <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Size: {size}</label>
                      <input 
                        type="number" min="0" value={qty} 
                        onChange={(e) => handleSizeQuantityChange(size, parseInt(e.target.value) || 0)}
                        className="bg-transparent border-b border-[#0A0A0A]/20 pb-1 text-sm font-medium outline-none focus:border-[#0A0A0A]" 
                        placeholder="Stock Qty"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-3">
              {isAccessory ? "Accessory Specifications" : "Garment Specifications"}
            </label>
            
            {/* CONDITIONAL SPECIFICATIONS GRID */}
            {isAccessory ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-6">
                <div className="flex flex-col gap-1"><label className="text-[8px] uppercase tracking-[0.1em] text-[#0A0A0A]/40">Base Metal</label><input type="text" value={formData.specBaseMetal} onChange={e => setFormData({...formData, specBaseMetal: e.target.value})} className="border-b border-[#0A0A0A]/20 pb-1 text-xs outline-none focus:border-[#0A0A0A]" placeholder="e.g. Brass" /></div>
                <div className="flex flex-col gap-1"><label className="text-[8px] uppercase tracking-[0.1em] text-[#0A0A0A]/40">Plating</label><input type="text" value={formData.specPlating} onChange={e => setFormData({...formData, specPlating: e.target.value})} className="border-b border-[#0A0A0A]/20 pb-1 text-xs outline-none focus:border-[#0A0A0A]" placeholder="e.g. Gold-Plated" /></div>
                <div className="flex flex-col gap-1"><label className="text-[8px] uppercase tracking-[0.1em] text-[#0A0A0A]/40">Stone Type</label><input type="text" value={formData.specStone} onChange={e => setFormData({...formData, specStone: e.target.value})} className="border-b border-[#0A0A0A]/20 pb-1 text-xs outline-none focus:border-[#0A0A0A]" placeholder="e.g. Kundan & Pearls" /></div>
                <div className="flex flex-col gap-1"><label className="text-[8px] uppercase tracking-[0.1em] text-[#0A0A0A]/40">Dimensions</label><input type="text" value={formData.specDimensions} onChange={e => setFormData({...formData, specDimensions: e.target.value})} className="border-b border-[#0A0A0A]/20 pb-1 text-xs outline-none focus:border-[#0A0A0A]" placeholder="e.g. 15cm x 5cm" /></div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-6">
                <div className="flex flex-col gap-1"><label className="text-[8px] uppercase tracking-[0.1em] text-[#0A0A0A]/40">Fabric</label><input type="text" value={formData.specFabric} onChange={e => setFormData({...formData, specFabric: e.target.value})} className="border-b border-[#0A0A0A]/20 pb-1 text-xs outline-none focus:border-[#0A0A0A]" /></div>
                <div className="flex flex-col gap-1"><label className="text-[8px] uppercase tracking-[0.1em] text-[#0A0A0A]/40">Fashion Trend</label><input type="text" value={formData.specTrend} onChange={e => setFormData({...formData, specTrend: e.target.value})} className="border-b border-[#0A0A0A]/20 pb-1 text-xs outline-none focus:border-[#0A0A0A]" /></div>
                <div className="flex flex-col gap-1"><label className="text-[8px] uppercase tracking-[0.1em] text-[#0A0A0A]/40">Hemline</label><input type="text" value={formData.specHemline} onChange={e => setFormData({...formData, specHemline: e.target.value})} className="border-b border-[#0A0A0A]/20 pb-1 text-xs outline-none focus:border-[#0A0A0A]" /></div>
                <div className="flex flex-col gap-1"><label className="text-[8px] uppercase tracking-[0.1em] text-[#0A0A0A]/40">Neck</label><input type="text" value={formData.specNeck} onChange={e => setFormData({...formData, specNeck: e.target.value})} className="border-b border-[#0A0A0A]/20 pb-1 text-xs outline-none focus:border-[#0A0A0A]" /></div>
              </div>
            )}
          </div>

        </div>
      </div>

      <motion.button 
        whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} type="submit" disabled={isSubmitting}
        className="w-full mt-12 bg-[#0A0A0A] text-[#FAF8F5] text-[10px] font-bold uppercase tracking-[0.3em] py-6 hover:bg-[#0A0A0A]/90 transition-colors shadow-lg flex items-center justify-center gap-4 disabled:opacity-70 disabled:pointer-events-none"
      >
        {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Pushing to Database...</> : <>Push to Storefront Database <Check size={16} /></>}
      </motion.button>
    </form>
  );
}