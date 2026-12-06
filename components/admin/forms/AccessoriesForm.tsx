"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Upload, Check, Loader2, Plus, X } from "lucide-react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"; 

interface AccessoriesFormProps {
  category: string;
  collabName?: string; // --- ADDED: Prop for B2B Logic ---
}

export default function AccessoriesForm({ category, collabName }: AccessoriesFormProps) {
  const router = useRouter();
  const department = "accessories"; // <-- Hardcoded for Accessories DB
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Basic Details
  const [title, setTitle] = useState("");
  const [brand, setBrand] = useState("Harisha Designers");
  const [description, setDescription] = useState("");

  // Pricing
  const [mrp, setMrp] = useState("");
  const [offerPrice, setOfferPrice] = useState("");
  const discount = mrp && offerPrice && Number(mrp) > Number(offerPrice) 
    ? Math.round(((Number(mrp) - Number(offerPrice)) / Number(mrp)) * 100) 
    : 0;

  // Single Inventory Tracking (No Sizes)
  const [totalStock, setTotalStock] = useState("");

  // Image Handling States
  const [imageFiles, setImageFiles] = useState<(File | null)[]>([null, null, null, null, null]);
  const [imagePreviews, setImagePreviews] = useState<string[]>(['', '', '', '', '']);

  const handleImageSelect = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const newFiles = [...imageFiles];
      newFiles[index] = file;
      setImageFiles(newFiles);

      const newPreviews = [...imagePreviews];
      newPreviews[index] = URL.createObjectURL(file);
      setImagePreviews(newPreviews);
    }
  };

  const removeImage = (index: number) => {
    const newFiles = [...imageFiles];
    newFiles[index] = null;
    setImageFiles(newFiles);

    const newPreviews = [...imagePreviews];
    newPreviews[index] = '';
    setImagePreviews(newPreviews);
  };

  // Colors
  const [colors, setColors] = useState<string[]>([]);
  const [colorInput, setColorInput] = useState("");

  const handleAddColor = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && colorInput.trim() !== "") {
      e.preventDefault();
      if (!colors.includes(colorInput.trim().toUpperCase())) {
        setColors([...colors, colorInput.trim().toUpperCase()]);
      }
      setColorInput("");
    }
  };
  
  const removeColor = (colorToRemove: string) => {
    setColors(colors.filter(c => c !== colorToRemove));
  };

  // Dynamic Specs (Key-Value pairs)
  const [specs, setSpecs] = useState([{ field: "", value: "" }]);
  
  const addSpecField = () => setSpecs([...specs, { field: "", value: "" }]);
  const updateSpec = (index: number, key: 'field' | 'value', val: string) => {
    const newSpecs = [...specs];
    newSpecs[index][key] = val;
    setSpecs(newSpecs);
  };
  const removeSpecField = (index: number) => {
    setSpecs(specs.filter((_, i) => i !== index));
  };

  // Master Submit Handler
  const handleSubmit = async () => {
    if (!title || !mrp || !offerPrice || !totalStock) {
      alert("Please fill in the required fields (Title, MRP, Offer Price, Total Stock).");
      return;
    }

    if (!imageFiles.some(file => file !== null)) {
      alert("Please upload at least one product image.");
      return;
    }

    setIsSubmitting(true);
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;
      const storage = firebaseModule.storage;

      // 1. Upload Images to Firebase Storage
      const uploadedImageUrls: string[] = [];
      
      for (let i = 0; i < imageFiles.length; i++) {
        const file = imageFiles[i];
        if (file) {
          const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '')}`;
          const fileRef = ref(storage, `products/${department}/${category}/${fileName}`);
          await uploadBytes(fileRef, file);
          const downloadUrl = await getDownloadURL(fileRef);
          uploadedImageUrls.push(downloadUrl);
        }
      }

      // 2. Parse Data
      const cleanedSpecs = specs.filter(s => s.field.trim() !== "" && s.value.trim() !== "");
      const stockAmount = Number(totalStock) || 0;

      // 3. Push to Firestore
      await addDoc(collection(db, "products"), {
        title,
        brandName: collabName || brand, 
        uploadedBy: collabName ? "collaborator" : "admin", 
        description,
        pricing: {
          mrp: Number(mrp),
          offerPrice: Number(offerPrice),
          discountPercent: discount
        },
        sizes: {}, 
        stock: stockAmount, 
        colors: colors,
        specifications: cleanedSpecs,
        images: uploadedImageUrls, 
        department: department,
        category: category.toLowerCase(),
        status: "approved", 
        createdAt: serverTimestamp(),
      });

      // --- DYNAMIC REDIRECT LOGIC ---
      if (collabName) {
        router.push("/collab/dashboard/inventory");
      } else {
        router.push(`/admin/dashboard/products/${department}`);
      }
      
    } catch (error) {
      console.error("Error saving accessory:", error);
      alert("Failed to save accessory. Check console for details.");
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="pb-20 max-w-[1400px] w-full mx-auto">
      
      {/* FLUID HEADER */}
      <header className="mb-8 md:mb-12 border-b border-[#0A0A0A]/10 pb-6 md:pb-8">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-light tracking-[0.2em] uppercase mb-2 md:mb-4 text-[#0A0A0A]">
          Add New Accessory
        </h2>
        <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
          Directory: {department} / {category.replace(/-/g, " ")}
        </p>
      </header>

      {/* RESPONSIVE GRID LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12 lg:gap-16">
        
        {/* --- LEFT COLUMN --- */}
        <div className="lg:col-span-2 flex flex-col gap-8 md:gap-10">
          
          <div className="flex flex-col gap-3">
            <label className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/60">Accessory Title</label>
            <input 
              type="text" placeholder="e.g. Kundan Embellished Matha Patti" 
              value={title} onChange={(e) => setTitle(e.target.value)}
              className="bg-transparent border-b border-[#0A0A0A]/20 py-2 md:pb-3 text-sm md:text-base font-medium text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors placeholder:font-normal placeholder:text-[#0A0A0A]/30 w-full" 
            />
          </div>

          <div className="flex flex-col gap-3">
            <label className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/60">Brand Name</label>
            {/* --- LOCKED BRAND INPUT --- */}
            <input 
              type="text" 
              placeholder="e.g. Harisha Designers" 
              value={collabName || brand} 
              onChange={(e) => setBrand(e.target.value)}
              disabled={!!collabName}
              className={`border-b py-2 md:pb-3 text-sm md:text-base font-medium outline-none transition-colors w-full placeholder:font-normal placeholder:text-[#0A0A0A]/30 ${
                collabName 
                  ? 'bg-[#FAF8F5] border-[#0A0A0A]/10 text-[#0A0A0A]/50 cursor-not-allowed' 
                  : 'bg-transparent border-[#0A0A0A]/20 text-[#0A0A0A] focus:border-[#0A0A0A]'
              }`} 
            />
          </div>

          {/* PRODUCT IMAGERY */}
          <div className="flex flex-col gap-4 border border-[#0A0A0A]/10 p-5 md:p-6 sm:p-8 bg-white shadow-sm rounded-sm">
            <label className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-2 md:mb-4">Product Imagery (Max 5)</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
              {[0, 1, 2, 3, 4].map((index) => (
                <div key={index} className="relative aspect-[3/4] border border-[#0A0A0A]/10 bg-[#FAF8F5] hover:bg-[#0A0A0A]/5 transition-colors group overflow-hidden rounded-sm">
                  {imagePreviews[index] ? (
                    <>
                      <img src={imagePreviews[index]} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                      <button 
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 w-6 h-6 bg-white text-red-500 flex items-center justify-center shadow-md md:opacity-0 md:group-hover:opacity-100 transition-opacity rounded-sm border border-[#0A0A0A]/5"
                      >
                        <X size={12} strokeWidth={2} />
                      </button>
                    </>
                  ) : (
                    <label className="w-full h-full flex flex-col items-center justify-center gap-2 cursor-pointer text-[#0A0A0A]/30 hover:text-[#0A0A0A]">
                      <Upload size={16} strokeWidth={1.5} />
                      <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em]">Slot {index + 1}</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageSelect(index, e)} />
                    </label>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 mt-4">
            <label className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/60">Accessory Details</label>
            <textarea 
              rows={5} placeholder="Provide a detailed description of the piece..." 
              value={description} onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-transparent border border-[#0A0A0A]/20 p-4 md:p-5 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors resize-none rounded-sm placeholder:font-normal placeholder:text-[#0A0A0A]/30" 
            />
          </div>

          <div className="flex flex-col gap-5 border-t border-[#0A0A0A]/10 pt-6 md:pt-8 mt-4">
            <div className="flex justify-between items-center">
              <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Custom Specifications</h3>
              <button onClick={addSpecField} className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors flex items-center gap-1.5 md:gap-2 text-[8px] md:text-[9px] font-bold uppercase tracking-widest bg-white border border-[#0A0A0A]/10 px-3 py-1.5 rounded-sm shadow-sm" title="Add Field">
                <Plus size={12} /> Add Field
              </button>
            </div>
            
            <div className="flex flex-col gap-4 md:gap-5">
              {specs.map((spec, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row gap-3 sm:gap-4 sm:items-end group bg-[#FAF8F5] sm:bg-transparent p-3 sm:p-0 rounded-sm sm:rounded-none border border-[#0A0A0A]/5 sm:border-transparent">
                  <div className="flex-1 flex flex-col gap-2">
                    <label className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Field (e.g. Base Metal)</label>
                    <input 
                      type="text" placeholder="Field" value={spec.field}
                      onChange={(e) => updateSpec(idx, 'field', e.target.value)}
                      className="w-full bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-xs md:text-sm text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
                    />
                  </div>
                  <div className="flex-1 flex flex-col gap-2">
                    <label className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Value (e.g. Brass)</label>
                    <input 
                      type="text" placeholder="Value" value={spec.value}
                      onChange={(e) => updateSpec(idx, 'value', e.target.value)}
                      className="w-full bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-xs md:text-sm text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
                    />
                  </div>
                  <button onClick={() => removeSpecField(idx)} className="sm:pb-2 text-red-500/50 hover:text-red-600 transition-colors sm:opacity-0 sm:group-hover:opacity-100 self-end sm:self-auto mt-2 sm:mt-0">
                    <X size={16} />
                  </button>
                </div>
              ))}
              {specs.length === 0 && (
                <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/30">No custom specifications added.</p>
              )}
            </div>
          </div>

        </div>

        {/* --- RIGHT COLUMN --- */}
        <div className="lg:col-span-1 flex flex-col gap-6 md:gap-8">
          
          {/* PRICING ENGINE */}
          <div className="border border-[#0A0A0A]/10 p-5 md:p-6 sm:p-8 bg-white shadow-sm flex flex-col gap-5 md:gap-6 rounded-sm">
            <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Pricing Engine</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">MRP (Original) ₹</label>
                <input 
                  type="number" placeholder="0" 
                  value={mrp} onChange={(e) => setMrp(e.target.value)}
                  className="w-full bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-sm md:text-base font-light text-[#0A0A0A] outline-none focus:border-[#0A0A0A]" 
                />
              </div>
              
              <div className="flex flex-col gap-2">
                <label className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Offer Price ₹</label>
                <input 
                  type="number" placeholder="0" 
                  value={offerPrice} onChange={(e) => setOfferPrice(e.target.value)}
                  className="w-full bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-sm md:text-base font-bold text-[#0A3622] outline-none focus:border-[#0A0A0A]" 
                />
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-[#0A0A0A]/10">
              <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Auto-Calculated Discount:</span>
              <span className={`text-lg md:text-xl font-light ${discount > 0 ? 'text-red-600' : 'text-[#0A0A0A]/30'}`}>
                {discount}% OFF
              </span>
            </div>
          </div>

          {/* INVENTORY TRACKING */}
          <div className="border border-[#0A0A0A]/10 p-5 md:p-6 sm:p-8 bg-white shadow-sm flex flex-col gap-4 md:gap-5 rounded-sm">
            <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Inventory Tracking</h3>
            
            <div className="flex flex-col gap-2">
              <label className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Total Available Stock</label>
              <input 
                type="number" placeholder="e.g. 50" 
                value={totalStock} onChange={(e) => setTotalStock(e.target.value)}
                className="w-full bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-sm md:text-base font-light text-[#0A0A0A] outline-none focus:border-[#0A0A0A]" 
              />
            </div>
          </div>

          {/* COLORS / PLATING */}
          <div className="border border-[#0A0A0A]/10 p-5 md:p-6 sm:p-8 bg-white shadow-sm flex flex-col gap-4 md:gap-5 rounded-sm">
            <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Available Colors / Plating</h3>
            <div className="flex flex-col gap-3 md:gap-4">
              <div className="flex flex-col gap-2">
                <input 
                  type="text" placeholder="e.g. Rose Gold & press Enter..." 
                  value={colorInput} onChange={(e) => setColorInput(e.target.value)} onKeyDown={handleAddColor}
                  className="w-full bg-transparent border-b border-[#0A0A0A]/20 pb-2.5 text-xs md:text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors placeholder:font-normal placeholder:text-[#0A0A0A]/40"
                />
              </div>
              <div className="flex flex-wrap gap-2 md:gap-2.5">
                {colors.map((color, idx) => (
                  <span key={idx} className="px-2.5 py-1.5 md:px-3 md:py-1.5 bg-white border border-[#0A0A0A]/20 text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A] flex items-center gap-1.5 md:gap-2 shadow-sm rounded-sm">
                    {color} 
                    <button onClick={() => removeColor(color)} className="text-[#0A0A0A]/30 hover:text-red-500 transition-colors ml-1">
                      <X size={10} strokeWidth={3} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* FOOTER BUTTON */}
      <div className="mt-10 md:mt-16 pt-6 md:pt-8 border-t border-[#0A0A0A]/10 flex justify-end">
        <button 
          onClick={handleSubmit} disabled={isSubmitting}
          className="w-full md:w-auto px-6 md:px-10 py-4 md:py-5 bg-[#0A0A0A] text-white text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#1A1A1A] transition-all flex items-center justify-center gap-3 disabled:opacity-70 shadow-xl rounded-sm"
        >
          {isSubmitting ? <><Loader2 size={14} className="animate-spin" /> Uploading Assets...</> : <>Push To Storefront Database <Check size={14} /></>}
        </button>
      </div>

    </motion.div>
  );
}