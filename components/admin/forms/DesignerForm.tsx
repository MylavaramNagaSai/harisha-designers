"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Upload, Check, Loader2, Plus, X } from "lucide-react";
import { db, storage } from "@/lib/firebase"; 
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"; 

interface DesignerFormProps {
  category: string;
  collabName?: string; // --- ADDED: Prop for B2B Logic ---
}

// Internal State Interface for the Variant Engine
interface FormVariant {
  colorName: string;
  colorHex: string;
  imageFiles: (File | null)[];
  imagePreviews: string[];
}

export default function DesignerForm({ category, collabName }: DesignerFormProps) {
  const router = useRouter();
  const department = "designer"; // Routing firmly to the Designer DB
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Basic Details
  const [title, setTitle] = useState("");
  const [brand, setBrand] = useState("Harisha Designers Atelier");
  const [description, setDescription] = useState("");

  // Pricing
  const [mrp, setMrp] = useState("");
  const [offerPrice, setOfferPrice] = useState("");
  const discount = mrp && offerPrice && Number(mrp) > Number(offerPrice) 
    ? Math.round(((Number(mrp) - Number(offerPrice)) / Number(mrp)) * 100) 
    : 0;

  // --- NEW VARIANT ENGINE ---
  const [variants, setVariants] = useState<FormVariant[]>([]);
  const [tempColorHex, setTempColorHex] = useState("#D4AF37"); // Defaulting to a luxury gold for designer
  const [tempColorName, setTempColorName] = useState("");

  const handleAddVariant = () => {
    if (!tempColorName.trim()) {
      alert("Please provide a marketing name for the color shade.");
      return;
    }
    
    // Prevent duplicate color names
    if (variants.some(v => v.colorName.toUpperCase() === tempColorName.toUpperCase())) {
      alert("This shade name already exists.");
      return;
    }

    setVariants([
      ...variants,
      {
        colorName: tempColorName.trim(),
        colorHex: tempColorHex,
        imageFiles: [null, null, null, null, null],
        imagePreviews: ['', '', '', '', '']
      }
    ]);
    
    setTempColorName("");
    setTempColorHex("#D4AF37"); 
  };

  const removeVariant = (indexToRemove: number) => {
    setVariants(variants.filter((_, idx) => idx !== indexToRemove));
  };

  const handleVariantImageSelect = (variantIdx: number, imageIdx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const newVariants = [...variants];
      newVariants[variantIdx].imageFiles[imageIdx] = file;
      newVariants[variantIdx].imagePreviews[imageIdx] = URL.createObjectURL(file);
      setVariants(newVariants);
    }
  };

  const removeVariantImage = (variantIdx: number, imageIdx: number) => {
    const newVariants = [...variants];
    newVariants[variantIdx].imageFiles[imageIdx] = null;
    newVariants[variantIdx].imagePreviews[imageIdx] = '';
    setVariants(newVariants);
  };

  // --- BESPOKE SIZES (Includes Custom Fit) ---
  const [sizeInventory, setSizeInventory] = useState<Record<string, string>>({});
  const availableSizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "CUSTOM FIT"];

  const toggleSize = (size: string) => {
    setSizeInventory(prev => {
      const next = { ...prev };
      if (next[size] !== undefined) {
        delete next[size]; 
      } else {
        next[size] = ""; 
      }
      return next;
    });
  };

  const updateSizeStock = (size: string, quantity: string) => {
    setSizeInventory(prev => ({ ...prev, [size]: quantity }));
  };

  // Specs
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
    if (!title || !mrp || !offerPrice) {
      alert("Please fill in the required fields (Title, Base Price, Offer Price).");
      return;
    }

    if (variants.length === 0) {
      alert("Please add at least one color variant and upload its images.");
      return;
    }

    // Ensure every variant has at least one image
    for (const v of variants) {
      if (!v.imageFiles.some(file => file !== null)) {
        alert(`Please upload at least one image for the ${v.colorName} variant.`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      // 1. Upload Images for all Variants
      const finalVariants = [];
      
      for (const variant of variants) {
        const uploadedUrls: string[] = [];
        
        for (let i = 0; i < variant.imageFiles.length; i++) {
          const file = variant.imageFiles[i];
          if (file) {
            const fileName = `${Date.now()}-${variant.colorName}-${file.name.replace(/[^a-zA-Z0-9.]/g, '')}`;
            const fileRef = ref(storage, `products/${department}/${category}/${fileName}`);
            await uploadBytes(fileRef, file);
            const downloadUrl = await getDownloadURL(fileRef);
            uploadedUrls.push(downloadUrl);
          }
        }
        
        finalVariants.push({
          colorName: variant.colorName,
          colorHex: variant.colorHex,
          images: uploadedUrls
        });
      }

      // 2. Parse Data
      const cleanedSpecs = specs.filter(s => s.field.trim() !== "" && s.value.trim() !== "");
      const parsedSizes: Record<string, number> = {};
      let totalCalculatedStock = 0;
      
      Object.entries(sizeInventory).forEach(([size, qtyStr]) => {
        const qty = Number(qtyStr) || 0;
        parsedSizes[size] = qty;
        totalCalculatedStock += qty;
      });

      // 3. Push to Firestore
      await addDoc(collection(db, "products"), {
        title,
        brandName: collabName || brand, // --- DYNAMIC TAGGING LOGIC ---
        uploadedBy: collabName ? "collaborator" : "admin", // --- IDENTIFIER LOGIC ---
        description,
        pricing: {
          mrp: Number(mrp),
          offerPrice: Number(offerPrice),
          discountPercent: discount
        },
        sizes: parsedSizes,
        stock: totalCalculatedStock,
        variants: finalVariants, 
        specifications: cleanedSpecs,
        // Legacy fallback
        images: finalVariants[0]?.images || [], 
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
      console.error("Error saving product:", error);
      alert("Failed to save product. Check console for details.");
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="pb-20 max-w-[1200px]">
      
      <header className="mb-12 border-b border-[#0A0A0A]/10 pb-8">
        <h2 className="text-3xl font-light tracking-[0.2em] uppercase mb-4 text-[#0A0A0A]">
          Add Bespoke Product
        </h2>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
          Directory: {department} / {category.replace(/-/g, " ")}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
        
        {/* LEFT COLUMN */}
        <div className="lg:col-span-2 flex flex-col gap-10">
          
          <div className="flex flex-col gap-3">
            <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Product Title</label>
            <input 
              type="text" placeholder="e.g. Hand-Embroidered Bridal Lehenga" 
              value={title} onChange={(e) => setTitle(e.target.value)}
              className="bg-transparent border-b border-[#0A0A0A]/20 pb-3 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors placeholder:font-normal placeholder:text-[#0A0A0A]/30" 
            />
          </div>

          <div className="flex flex-col gap-3">
            <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Brand Name</label>
            {/* --- LOCKED BRAND INPUT --- */}
            <input 
              type="text" 
              placeholder="e.g. Harisha Designers Atelier" 
              value={collabName || brand} 
              onChange={(e) => setBrand(e.target.value)}
              disabled={!!collabName}
              className={`border-b pb-3 text-sm font-medium outline-none transition-colors placeholder:font-normal placeholder:text-[#0A0A0A]/30 ${
                collabName 
                  ? 'bg-[#FAFAFA] border-[#0A0A0A]/10 text-[#0A0A0A]/50 cursor-not-allowed' 
                  : 'bg-transparent border-[#0A0A0A]/20 text-[#0A0A0A] focus:border-[#0A0A0A]'
              }`} 
            />
          </div>

          {/* --- VARIANT MEDIA CONFIGURATION --- */}
          <div className="flex flex-col gap-4 border border-[#0A0A0A]/10 p-6 sm:p-8 bg-white shadow-sm">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Variant Media Configuration</h3>
            
            {variants.length === 0 ? (
              <div className="w-full py-16 border border-dashed border-[#0A0A0A]/20 flex flex-col items-center justify-center gap-3 text-[#0A0A0A]/40 bg-[#FAFAFA] rounded-sm">
                <Upload size={24} strokeWidth={1} />
                <div className="text-center">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/60">No Colors Configured</p>
                  <p className="text-[10px] font-medium mt-1">Add a color variant on the right to unlock image uploads.</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-10">
                {variants.map((variant, vIdx) => (
                  <div key={vIdx} className="flex flex-col gap-5">
                    
                    <div className="flex items-center justify-between border-b border-[#0A0A0A]/10 pb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full border border-[#0A0A0A]/20 shadow-sm" style={{ backgroundColor: variant.colorHex }} />
                        <span className="text-xs font-bold uppercase tracking-widest text-[#0A0A0A]">{variant.colorName}</span>
                      </div>
                      <button 
                        onClick={() => removeVariant(vIdx)} 
                        className="text-red-500 hover:text-red-700 transition-colors text-[9px] font-bold uppercase tracking-widest flex items-center gap-1 bg-red-50 px-3 py-1.5 rounded-sm"
                      >
                        <X size={12} /> Remove
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                      {[0, 1, 2, 3, 4].map((iIdx) => (
                        <div key={iIdx} className="relative aspect-[3/4] border border-[#0A0A0A]/10 bg-[#FAFAFA] hover:bg-[#0A0A0A]/5 transition-colors group overflow-hidden rounded-sm">
                          {variant.imagePreviews[iIdx] ? (
                            <>
                              <img src={variant.imagePreviews[iIdx]} alt={`${variant.colorName} ${iIdx}`} className="w-full h-full object-cover" />
                              <button 
                                onClick={() => removeVariantImage(vIdx, iIdx)}
                                className="absolute top-2 right-2 w-6 h-6 bg-white text-red-500 flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity rounded-sm"
                              >
                                <X size={12} strokeWidth={2} />
                              </button>
                            </>
                          ) : (
                            <label className="w-full h-full flex flex-col items-center justify-center gap-2 cursor-pointer text-[#0A0A0A]/30 hover:text-[#0A0A0A]">
                              <Upload size={16} strokeWidth={1.5} />
                              <span className="text-[7px] font-bold uppercase tracking-[0.2em]">Slot {iIdx + 1}</span>
                              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleVariantImageSelect(vIdx, iIdx, e)} />
                            </label>
                          )}
                        </div>
                      ))}
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 mt-4">
            <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Product Details</label>
            <textarea 
              rows={4} placeholder="Provide a detailed description of the craftsmanship..." 
              value={description} onChange={(e) => setDescription(e.target.value)}
              className="bg-transparent border border-[#0A0A0A]/20 p-4 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors resize-none placeholder:font-normal placeholder:text-[#0A0A0A]/30" 
            />
          </div>

          <div className="flex flex-col gap-5 border-t border-[#0A0A0A]/10 pt-8 mt-4">
            <div className="flex justify-between items-center">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Custom Specifications</h3>
              <button onClick={addSpecField} className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest" title="Add Field">
                <Plus size={14} /> Add Field
              </button>
            </div>
            
            <div className="flex flex-col gap-4">
              {specs.map((spec, idx) => (
                <div key={idx} className="flex gap-4 items-end group">
                  <div className="flex-1 flex flex-col gap-2">
                    <label className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Field (e.g. Embroidery)</label>
                    <input 
                      type="text" placeholder="Field" value={spec.field}
                      onChange={(e) => updateSpec(idx, 'field', e.target.value)}
                      className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-xs text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
                    />
                  </div>
                  <div className="flex-1 flex flex-col gap-2">
                    <label className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Value (e.g. Zardozi)</label>
                    <input 
                      type="text" placeholder="Value" value={spec.value}
                      onChange={(e) => updateSpec(idx, 'value', e.target.value)}
                      className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-xs text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
                    />
                  </div>
                  <button onClick={() => removeSpecField(idx)} className="pb-2 text-[#0A0A0A]/20 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                    <X size={14} />
                  </button>
                </div>
              ))}
              {specs.length === 0 && (
                <p className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/30">No custom specifications added.</p>
              )}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-1 flex flex-col gap-10">
          
          {/* --- VARIANT GENERATOR --- */}
          <div className="border border-[#0A0A0A]/10 p-6 sm:p-8 bg-white shadow-sm flex flex-col gap-6 relative overflow-hidden">
            {/* Luxury gold gradient for Designer section */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-200 via-amber-400 to-yellow-600"></div>
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Variant Generator</h3>
            
            <div className="flex gap-4 items-end">
              <div className="flex flex-col gap-2">
                <label className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Pick Shade</label>
                <div className="w-10 h-10 rounded-full border border-[#0A0A0A]/20 overflow-hidden relative shadow-inner">
                  <input 
                    type="color" 
                    value={tempColorHex} 
                    onChange={(e) => setTempColorHex(e.target.value)} 
                    className="absolute -top-2 -left-2 w-14 h-14 cursor-pointer" 
                  />
                </div>
              </div>
              
              <div className="flex flex-col gap-2 flex-1">
                <label className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Marketing Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Champagne Gold" 
                  value={tempColorName} 
                  onChange={(e) => setTempColorName(e.target.value)} 
                  className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-xs font-medium text-[#0A0A0A] outline-none focus:border-[#0A0A0A]" 
                />
              </div>
            </div>

            <button 
              onClick={handleAddVariant} 
              type="button" 
              className="w-full py-4 bg-[#FAFAFA] border border-[#0A0A0A]/10 text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A] hover:bg-[#0A0A0A]/5 hover:border-[#0A0A0A]/20 transition-all flex items-center justify-center gap-2 rounded-sm mt-2"
            >
              <Plus size={12} /> Add Color Variant
            </button>
          </div>

          {/* PRICING ENGINE */}
          <div className="border border-[#0A0A0A]/10 p-6 sm:p-8 bg-white shadow-sm flex flex-col gap-8">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Pricing Engine</h3>
            
            <div className="flex flex-col gap-2">
              <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Base Price (Consultation Required) ₹</label>
              <input 
                type="number" placeholder="0" 
                value={mrp} onChange={(e) => setMrp(e.target.value)}
                className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-base font-light text-[#0A0A0A] outline-none focus:border-[#0A0A0A]" 
              />
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Offer Price ₹</label>
              <input 
                type="number" placeholder="0" 
                value={offerPrice} onChange={(e) => setOfferPrice(e.target.value)}
                className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-base font-light text-[#0A0A0A] outline-none focus:border-[#0A0A0A]" 
              />
            </div>

            <div className="flex justify-between items-end pt-4 border-t border-[#0A0A0A]/10">
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Auto-Calculated<br/>Discount:</span>
              <span className={`text-xl font-light ${discount > 0 ? 'text-[#0A0A0A]/40' : 'text-[#0A0A0A]/20'}`}>
                {discount}% OFF
              </span>
            </div>
          </div>

          {/* AVAILABLE SIZES & STOCK */}
          <div className="flex flex-col gap-5">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Available Sizes & Stock</h3>
            
            <div className="flex flex-wrap gap-2.5">
              {availableSizes.map(size => {
                const isSelected = sizeInventory[size] !== undefined;
                return (
                  <button
                    key={size}
                    onClick={() => toggleSize(size)}
                    className={`px-3 h-10 rounded-full border text-[9px] font-bold uppercase tracking-widest transition-all ${
                      isSelected ? "border-[#0A0A0A] bg-[#0A0A0A] text-white shadow-md" : "border-[#0A0A0A]/20 text-[#0A0A0A] hover:border-[#0A0A0A]/60 bg-white"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            {Object.keys(sizeInventory).length > 0 && (
              <div className="mt-2 p-6 bg-[#FAFAFA] border border-[#0A0A0A]/10 flex flex-col gap-4 shadow-sm rounded-sm">
                <label className="text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-1">Set Inventory Levels</label>
                <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                  {Object.keys(sizeInventory).map(size => (
                    <div key={size} className="flex items-center justify-between border-b border-[#0A0A0A]/10 pb-2">
                      <span className="text-[10px] font-bold text-[#0A0A0A]">{size}</span>
                      <input
                        type="number" placeholder="Qty" value={sizeInventory[size]} onChange={(e) => updateSizeStock(size, e.target.value)}
                        className="w-16 bg-transparent text-right text-xs font-bold text-[#0A0A0A] outline-none placeholder:text-[#0A0A0A]/20"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* FOOTER BUTTON */}
      <div className="mt-16 pt-8 border-t border-[#0A0A0A]/10 flex justify-end">
        <button 
          onClick={handleSubmit} disabled={isSubmitting}
          className="px-10 py-5 bg-[#0A0A0A] text-white text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#1A1A1A] transition-all flex items-center gap-3 disabled:opacity-70 shadow-xl rounded-sm"
        >
          {isSubmitting ? <><Loader2 size={14} className="animate-spin" /> Uploading Assets...</> : <>Push To Storefront Database <Check size={14} /></>}
        </button>
      </div>

    </motion.div>
  );
}