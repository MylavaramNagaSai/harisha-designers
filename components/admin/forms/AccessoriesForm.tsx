"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, Check, Loader2, CheckCircle } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

interface AccessoriesFormProps {
  category: string;
}

export default function AccessoriesForm({ category }: AccessoriesFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [images, setImages] = useState<string[]>(Array(5).fill(""));
  const [mrp, setMrp] = useState<number | "">("");
  const [offerPrice, setOfferPrice] = useState<number | "">("");
  const [discount, setDiscount] = useState(0);
  const [sizeQuantities, setSizeQuantities] = useState<Record<string, number>>({});
  
  const [formData, setFormData] = useState({
    title: "", brand: "", description: "", sizeFit: "", materialCare: "",
    specBaseMetal: "", specPlating: "", specStone: "", specDimensions: ""
  });

  // Dedicated Accessory Sizes
  const availableSizes = ["Free Size", "2.2", "2.4", "2.6", "2.8", "Custom"];

  useEffect(() => {
    if (mrp && offerPrice && mrp > offerPrice) {
      setDiscount(Math.round(((mrp - offerPrice) / mrp) * 100));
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

  // --- MISSING FUNCTION ADDED HERE ---
  const handleSizeQuantityChange = (size: string, quantity: number) => {
    setSizeQuantities(prev => ({
      ...prev,
      [size]: isNaN(quantity) ? 0 : quantity
    }));
  };

  const handleImageUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const newImages = [...images];
      newImages[index] = URL.createObjectURL(file);
      setImages(newImages);
    }
  };

  const removeImage = (index: number, e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    const newImages = [...images];
    newImages[index] = "";
    setImages(newImages);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "products"), {
        department: "accessories",
        category: category.toLowerCase(),
        title: formData.title,
        brand: formData.brand,
        images: images.filter(img => img !== ""), 
        description: formData.description,
        sizeFit: formData.sizeFit,
        materialCare: formData.materialCare,
        pricing: { mrp: Number(mrp), offerPrice: Number(offerPrice), discountPercent: discount },
        inventoryBySize: sizeQuantities, 
        specifications: {
          baseMetal: formData.specBaseMetal,
          plating: formData.specPlating,
          stoneType: formData.specStone,
          dimensions: formData.specDimensions
        },
        createdAt: serverTimestamp(),
      });
      setIsSuccess(true);
      setFormData({
        title: "", brand: "", description: "", sizeFit: "", materialCare: "",
        specBaseMetal: "", specPlating: "", specStone: "", specDimensions: ""
      });
      setMrp(""); setOfferPrice(""); setImages(Array(5).fill("")); setSizeQuantities({});
      setTimeout(() => setIsSuccess(false), 3000);
    } catch (error) {
      console.error(error); alert("Upload failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handlePublish} className="bg-white border border-[#0A0A0A]/10 p-8 md:p-12 w-full max-w-5xl mx-auto shadow-sm relative">
      <AnimatePresence>
        {isSuccess && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-white/95 backdrop-blur-sm z-50 flex flex-col items-center justify-center border border-green-200">
            <CheckCircle size={48} className="text-green-600 mb-4" strokeWidth={1} />
            <h3 className="text-xl font-light tracking-[0.2em] uppercase text-[#0A0A0A]">Database Synced</h3>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="mb-12 border-b border-[#0A0A0A]/10 pb-6">
        <h2 className="text-2xl font-light tracking-[0.2em] uppercase text-[#0A0A0A]">Add New Accessory</h2>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">Directory: Accessories / {category}</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 flex flex-col gap-10">
          <div className="grid grid-cols-2 gap-6">
            <div className="col-span-2 flex flex-col gap-3">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Product Title</label>
              <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required className="bg-transparent border-b border-[#0A0A0A]/20 pb-3 text-sm outline-none focus:border-[#0A0A0A]" placeholder="e.g. Kundan Embellished Matha Patti" />
            </div>
            <div className="col-span-2 flex flex-col gap-3">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Brand Name</label>
              <input type="text" value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} required className="bg-transparent border-b border-[#0A0A0A]/20 pb-3 text-sm outline-none focus:border-[#0A0A0A]" placeholder="e.g. Harisha Designers" />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Imagery (Max 5)</label>
            <div className="grid grid-cols-5 gap-4">
              {images.map((img, idx) => (
                <label key={idx} className="aspect-[3/4] bg-[#0A0A0A]/[0.02] border border-[#0A0A0A]/10 flex flex-col items-center justify-center gap-2 hover:bg-[#0A0A0A]/[0.05] transition-colors cursor-pointer relative group">
                  {img ? (
                    <><img src={img} alt="" className="w-full h-full object-cover" /><button type="button" onClick={(e) => removeImage(idx, e)} className="absolute top-2 right-2 bg-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"><X size={12}/></button></>
                  ) : (<><Upload size={16} className="text-[#0A0A0A]/40" /><span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40">Slot {idx + 1}</span></>)}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(idx, e)} />
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Product Details</label>
            <textarea rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required className="bg-[#0A0A0A]/[0.02] border border-[#0A0A0A]/10 p-4 text-sm outline-none focus:border-[#0A0A0A] resize-none" placeholder="Provide a detailed description..." />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="flex flex-col gap-3">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Size & Fit Description</label>
              <input type="text" value={formData.sizeFit} onChange={e => setFormData({...formData, sizeFit: e.target.value})} className="bg-transparent border-b border-[#0A0A0A]/20 pb-3 text-sm outline-none focus:border-[#0A0A0A]" placeholder="e.g. Adjustable drawcord, Length: 20cm" />
            </div>
            <div className="flex flex-col gap-3">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Material & Care</label>
              <input type="text" value={formData.materialCare} onChange={e => setFormData({...formData, materialCare: e.target.value})} className="bg-transparent border-b border-[#0A0A0A]/20 pb-3 text-sm outline-none focus:border-[#0A0A0A]" placeholder="e.g. Wipe with a clean cotton swab" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-10">
          <div className="bg-[#FAFAFA] p-6 border border-[#0A0A0A]/5 flex flex-col gap-6">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-3">Pricing Engine</h3>
            <div className="flex flex-col gap-3"><label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">MRP ₹</label><input type="number" value={mrp} onChange={(e) => setMrp(Number(e.target.value))} required className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-sm outline-none focus:border-[#0A0A0A]" /></div>
            <div className="flex flex-col gap-3"><label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Offer Price ₹</label><input type="number" value={offerPrice} onChange={(e) => setOfferPrice(Number(e.target.value))} required className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-sm outline-none focus:border-[#0A0A0A]" /></div>
            <div className="flex items-center justify-between pt-2"><span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Discount:</span><span className="text-lg font-light text-red-500">{discount}% OFF</span></div>
          </div>

          <div className="flex flex-col gap-4">
            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-3">Available Sizes & Inventory</label>
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-3">
                {availableSizes.map(size => (
                  <button type="button" key={size} onClick={() => handleSizeToggle(size)} className={`h-10 px-4 rounded-full border text-xs font-bold transition-all ${sizeQuantities[size] !== undefined ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white' : 'border-[#0A0A0A]/20 hover:border-[#0A0A0A]'}`}>{size}</button>
                ))}
              </div>
              {Object.keys(sizeQuantities).length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-4 border-t border-[#0A0A0A]/5">
                  {Object.entries(sizeQuantities).map(([size, qty]) => (
                    <div key={size} className="flex flex-col gap-2 bg-[#FAFAFA] border border-[#0A0A0A]/10 p-3"><label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">{size} QTY</label><input type="number" min="0" value={qty} onChange={(e) => handleSizeQuantityChange(size, parseInt(e.target.value) || 0)} className="bg-transparent border-b border-[#0A0A0A]/20 pb-1 text-sm outline-none focus:border-[#0A0A0A]" /></div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-3">Accessory Specs</label>
            <div className="grid grid-cols-2 gap-x-4 gap-y-6">
              <div className="flex flex-col gap-1"><label className="text-[8px] uppercase tracking-[0.1em] text-[#0A0A0A]/40">Base Metal</label><input type="text" value={formData.specBaseMetal} onChange={e => setFormData({...formData, specBaseMetal: e.target.value})} className="border-b border-[#0A0A0A]/20 pb-1 text-xs outline-none focus:border-[#0A0A0A]" placeholder="e.g. Brass" /></div>
              <div className="flex flex-col gap-1"><label className="text-[8px] uppercase tracking-[0.1em] text-[#0A0A0A]/40">Plating</label><input type="text" value={formData.specPlating} onChange={e => setFormData({...formData, specPlating: e.target.value})} className="border-b border-[#0A0A0A]/20 pb-1 text-xs outline-none focus:border-[#0A0A0A]" placeholder="e.g. Gold" /></div>
              <div className="flex flex-col gap-1"><label className="text-[8px] uppercase tracking-[0.1em] text-[#0A0A0A]/40">Stone Type</label><input type="text" value={formData.specStone} onChange={e => setFormData({...formData, specStone: e.target.value})} className="border-b border-[#0A0A0A]/20 pb-1 text-xs outline-none focus:border-[#0A0A0A]" placeholder="e.g. Kundan" /></div>
              <div className="flex flex-col gap-1"><label className="text-[8px] uppercase tracking-[0.1em] text-[#0A0A0A]/40">Dimensions</label><input type="text" value={formData.specDimensions} onChange={e => setFormData({...formData, specDimensions: e.target.value})} className="border-b border-[#0A0A0A]/20 pb-1 text-xs outline-none focus:border-[#0A0A0A]" placeholder="e.g. 15cm x 5cm" /></div>
            </div>
          </div>
        </div>
      </div>

      <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} type="submit" disabled={isSubmitting} className="w-full mt-12 bg-[#0A0A0A] text-[#FAFAFA] text-[10px] font-bold uppercase tracking-[0.3em] py-6 hover:bg-[#0A0A0A]/90 transition-colors shadow-lg flex items-center justify-center gap-4 disabled:opacity-70">
        {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Pushing to Database...</> : <>Push to Storefront <Check size={16} /></>}
      </motion.button>
    </form>
  );
}