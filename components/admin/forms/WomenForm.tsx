"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Check, Loader2, Plus, X, Palette, Clock, Pipette } from "lucide-react";
import { db, storage } from "@/lib/firebase"; 
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"; 
import { ChromePicker } from "react-color";

interface WomenFormProps {
  category: string;
  collabName?: string;
}

type ColorVariant = {
  name: string;
  hex: string;
};

type VariantImages = {
  files: (File | null)[];
  previews: string[];
};

export default function WomenForm({ category, collabName }: WomenFormProps) {
  const router = useRouter();
  const department = "women"; 
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- 1. BASIC INFO ---
  const [title, setTitle] = useState("");
  const [brand, setBrand] = useState(collabName || "Harisha Designers");
  const [description, setDescription] = useState("");

  // --- 2. PRICING ENGINE ---
  const [mrp, setMrp] = useState("");
  const [offerPrice, setOfferPrice] = useState("");
  const discount = mrp && offerPrice && Number(mrp) > Number(offerPrice) 
    ? Math.round(((Number(mrp) - Number(offerPrice)) / Number(mrp)) * 100) 
    : 0;

  // --- 3. FLASH SALE ENGINE ---
  const [isFlashSale, setIsFlashSale] = useState(false);
  const [flashPrice, setFlashPrice] = useState<number | "">("");
  const [flashEndTime, setFlashEndTime] = useState("");

  // --- 4. COLOR & VARIANT LOGIC ---
  const [colors, setColors] = useState<ColorVariant[]>([]);
  const [activeColor, setActiveColor] = useState<string | null>(null);
  const [variantImages, setVariantImages] = useState<Record<string, VariantImages>>({});
  
  const [newColorHex, setNewColorHex] = useState("#0A3622");
  const [newColorName, setNewColorName] = useState("");
  
  const [showColorPicker, setShowColorPicker] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setShowColorPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAddColor = () => {
    if (!newColorName.trim()) {
      alert("Please enter a marketing name for this color (e.g., 'Midnight Blue').");
      return;
    }
    const nameUpper = newColorName.trim().toUpperCase();
    if (colors.some(c => c.name === nameUpper)) {
      alert("This color variant already exists.");
      return;
    }

    setColors([...colors, { name: nameUpper, hex: newColorHex }]);
    setVariantImages(prev => ({
      ...prev,
      [nameUpper]: { files: [null, null, null, null, null], previews: ['', '', '', '', ''] }
    }));
    setActiveColor(nameUpper);
    setNewColorName("");
    setShowColorPicker(false); 
  };

  const removeColor = (colorName: string) => {
    setColors(colors.filter(c => c.name !== colorName));
    const updatedVariants = { ...variantImages };
    delete updatedVariants[colorName];
    setVariantImages(updatedVariants);

    if (activeColor === colorName) {
      setActiveColor(colors.length > 1 ? colors.filter(c => c.name !== colorName)[0].name : null);
    }
  };

  const handleImageSelect = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    if (!activeColor) return;
    const file = e.target.files?.[0];
    if (file) {
      setVariantImages(prev => {
        const currentVariant = prev[activeColor];
        const newFiles = [...currentVariant.files];
        const newPreviews = [...currentVariant.previews];
        
        newFiles[index] = file;
        newPreviews[index] = URL.createObjectURL(file);
        
        return { ...prev, [activeColor]: { files: newFiles, previews: newPreviews } };
      });
    }
  };

  const removeImage = (index: number) => {
    if (!activeColor) return;
    setVariantImages(prev => {
      const currentVariant = prev[activeColor];
      const newFiles = [...currentVariant.files];
      const newPreviews = [...currentVariant.previews];
      
      newFiles[index] = null;
      newPreviews[index] = '';
      
      return { ...prev, [activeColor]: { files: newFiles, previews: newPreviews } };
    });
  };

  // --- 5. INVENTORY ENGINE ---
  const [sizeInventory, setSizeInventory] = useState<Record<string, string>>({});
  const availableSizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "FS"];

  const toggleSize = (size: string) => {
    setSizeInventory(prev => {
      const next = { ...prev };
      if (next[size] !== undefined) delete next[size]; 
      else next[size] = ""; 
      return next;
    });
  };

  const updateSizeStock = (size: string, quantity: string) => {
    setSizeInventory(prev => ({ ...prev, [size]: quantity }));
  };

  // --- 6. SPECIFICATIONS ---
  const [specs, setSpecs] = useState([{ field: "", value: "" }]);
  const addSpecField = () => setSpecs([...specs, { field: "", value: "" }]);
  const updateSpec = (index: number, key: 'field' | 'value', val: string) => {
    const newSpecs = [...specs];
    newSpecs[index][key] = val;
    setSpecs(newSpecs);
  };
  const removeSpecField = (index: number) => setSpecs(specs.filter((_, i) => i !== index));

  // --- MASTER SUBMIT HANDLER ---
  const handleSubmit = async () => {
    if (!title || !mrp || !offerPrice) {
      alert("Please fill in the required fields (Title, MRP, Offer Price).");
      return;
    }
    if (colors.length === 0) {
      alert("Please add at least one color variant and upload its images.");
      return;
    }
    if (isFlashSale && (!flashPrice || !flashEndTime)) {
      alert("Please configure the Flash Sale Price and End Time, or disable the Flash Sale toggle.");
      return;
    }

    for (const color of colors) {
      const hasImage = variantImages[color.name].files.some(file => file !== null);
      if (!hasImage) {
        alert(`Please upload at least one image for the ${color.name} variant.`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const finalVariants = [];

      for (const color of colors) {
        const uploadedUrls: string[] = [];
        const filesToUpload = variantImages[color.name].files;

        for (let i = 0; i < filesToUpload.length; i++) {
          const file = filesToUpload[i];
          if (file) {
            const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '')}`;
            const fileRef = ref(storage, `products/${department}/${category}/${color.name}/${fileName}`);
            await uploadBytes(fileRef, file);
            const downloadUrl = await getDownloadURL(fileRef);
            uploadedUrls.push(downloadUrl);
          }
        }

        finalVariants.push({
          colorName: color.name,
          colorHex: color.hex,
          images: uploadedUrls
        });
      }

      const cleanedSpecs = specs.filter(s => s.field.trim() !== "" && s.value.trim() !== "");
      const parsedSizes: Record<string, number> = {};
      let totalCalculatedStock = 0;
      
      Object.entries(sizeInventory).forEach(([size, qtyStr]) => {
        const qty = Number(qtyStr) || 0;
        parsedSizes[size] = qty;
        totalCalculatedStock += qty;
      });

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
        flashSale: isFlashSale && flashPrice && flashEndTime ? {
          active: true,
          price: Number(flashPrice),
          endTime: new Date(flashEndTime).toISOString()
        } : { active: false },
        sizes: parsedSizes,
        stock: totalCalculatedStock,
        variants: finalVariants, 
        specifications: cleanedSpecs,
        department: department,
        category: category.toLowerCase(),
        status: "approved", 
        createdAt: serverTimestamp(),
      });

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
          Add New Product
        </h2>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
          Directory: {department} / {category.replace(/-/g, " ")}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
        
        {/* --- LEFT COLUMN --- */}
        <div className="lg:col-span-2 flex flex-col gap-10">
          
          <div className="flex flex-col gap-3">
            <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Product Title</label>
            <input 
              type="text" placeholder="e.g. Ethnic Motifs Printed Fit & Flare Dress" 
              value={title} onChange={(e) => setTitle(e.target.value)}
              className="bg-transparent border-b border-[#0A0A0A]/20 pb-3 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors placeholder:font-normal placeholder:text-[#0A0A0A]/30" 
            />
          </div>

          <div className="flex flex-col gap-3">
            <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Brand Name</label>
            <input 
              type="text" 
              placeholder="e.g. Harisha Designers" 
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

          {/* DYNAMIC VARIANT IMAGE UPLOADER */}
          <div className="flex flex-col gap-4 border border-[#0A0A0A]/10 p-6 bg-white shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Variant Media Configuration</label>
              {activeColor && (
                <span className="px-3 py-1 bg-[#0A0A0A]/5 text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A] rounded-sm flex items-center gap-2 border border-[#0A0A0A]/10">
                  <span className="w-2 h-2 rounded-full border border-[#0A0A0A]/20" style={{ backgroundColor: colors.find(c => c.name === activeColor)?.hex }}></span>
                  Editing: {activeColor}
                </span>
              )}
            </div>

            {colors.length > 0 && (
              <div className="flex gap-2 mb-4 overflow-x-auto pb-2 no-scrollbar">
                {colors.map(color => (
                  <button
                    type="button"
                    key={color.name}
                    onClick={() => setActiveColor(color.name)}
                    className={`flex items-center gap-2 px-4 py-2 border text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap ${
                      activeColor === color.name 
                        ? 'border-[#0A0A0A] bg-[#0A0A0A]/5 text-[#0A0A0A]' 
                        : 'border-[#0A0A0A]/10 text-[#0A0A0A]/50 hover:border-[#0A0A0A]/30'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full border border-[#0A0A0A]/20" style={{ backgroundColor: color.hex }}></span>
                    {color.name}
                  </button>
                ))}
              </div>
            )}

            {!activeColor ? (
              <div className="py-12 flex flex-col items-center justify-center text-center bg-[#FAFAFA] border border-dashed border-[#0A0A0A]/20">
                <Palette className="text-[#0A0A0A]/20 mb-3" size={24} />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">No Colors Configured</span>
                <span className="text-[10px] mt-1 text-[#0A0A0A]/30">Add a color variant on the right to unlock image uploads.</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                {[0, 1, 2, 3, 4].map((index) => (
                  <div key={`${activeColor}-${index}`} className="relative aspect-[3/4] border border-[#0A0A0A]/10 bg-[#FAFAFA] hover:bg-[#0A0A0A]/5 transition-colors group overflow-hidden">
                    {variantImages[activeColor]?.previews[index] ? (
                      <>
                        <img src={variantImages[activeColor].previews[index]} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                        <button 
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 w-6 h-6 bg-white text-red-500 flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity rounded-sm border border-[#0A0A0A]/5"
                        >
                          <X size={12} strokeWidth={2} />
                        </button>
                      </>
                    ) : (
                      <label className="w-full h-full flex flex-col items-center justify-center gap-2 cursor-pointer text-[#0A0A0A]/30 hover:text-[#0A0A0A]">
                        <Upload size={16} strokeWidth={1.5} />
                        <span className="text-[7px] font-bold uppercase tracking-[0.2em]">Slot {index + 1}</span>
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={(e) => handleImageSelect(index, e)} 
                        />
                      </label>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Product Details</label>
            <textarea 
              rows={4} placeholder="Provide a detailed description..." 
              value={description} onChange={(e) => setDescription(e.target.value)}
              className="bg-transparent border border-[#0A0A0A]/20 p-4 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors resize-none placeholder:font-normal placeholder:text-[#0A0A0A]/30" 
            />
          </div>

          <div className="flex flex-col gap-5 border-t border-[#0A0A0A]/10 pt-8">
            <div className="flex justify-between items-center">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Custom Specifications</h3>
              <button type="button" onClick={addSpecField} className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest" title="Add Field">
                <Plus size={14} /> Add Field
              </button>
            </div>
            
            <div className="flex flex-col gap-4">
              {specs.map((spec, idx) => (
                <div key={idx} className="flex gap-4 items-end group">
                  <div className="flex-1 flex flex-col gap-2">
                    <label className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Field (e.g. Occasion)</label>
                    <input 
                      type="text" placeholder="Field" value={spec.field}
                      onChange={(e) => updateSpec(idx, 'field', e.target.value)}
                      className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-xs text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
                    />
                  </div>
                  <div className="flex-1 flex flex-col gap-2">
                    <label className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Value (e.g. Festive)</label>
                    <input 
                      type="text" placeholder="Value" value={spec.value}
                      onChange={(e) => updateSpec(idx, 'value', e.target.value)}
                      className="bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-xs text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
                    />
                  </div>
                  <button 
                    type="button"
                    onClick={() => removeSpecField(idx)} 
                    className="pb-2 text-[#0A0A0A]/20 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                  >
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

        {/* --- RIGHT COLUMN --- */}
        <div className="lg:col-span-1 flex flex-col gap-10">
          
          {/* ADVANCED REACT-COLOR GENERATOR */}
          <div className="border border-[#0A0A0A]/10 p-6 bg-white shadow-sm flex flex-col gap-5 relative overflow-visible">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500 opacity-20"></div>
             
             <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Variant Generator</h3>
             
             <div className="flex flex-col gap-5">
                <div className="flex gap-4 items-end">
                   
                   {/* Advanced Color Picker Trigger */}
                   <div className="flex flex-col gap-2 shrink-0 relative">
                     <label className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Pick Shade</label>
                     <div 
                       onClick={() => setShowColorPicker(!showColorPicker)}
                       className="w-10 h-10 rounded-full border border-[#0A0A0A]/20 shadow-sm cursor-pointer flex items-center justify-center hover:scale-105 transition-transform"
                       style={{ backgroundColor: newColorHex }}
                     >
                       <Pipette size={14} className={newColorHex === '#FFFFFF' || newColorHex.toLowerCase() === '#ffffff' ? 'text-[#0A0A0A]/40' : 'text-white/60'} />
                     </div>

                     {/* The UPGRADED react-color ChromePicker Popover */}
                     <AnimatePresence>
                       {showColorPicker && (
                         <motion.div 
                           initial={{ opacity: 0, y: 10, scale: 0.95 }}
                           animate={{ opacity: 1, y: 0, scale: 1 }}
                           exit={{ opacity: 0, y: 10, scale: 0.95 }}
                           ref={popoverRef}
                           className="absolute top-full left-0 mt-3 z-50 shadow-2xl rounded-xl border border-[#0A0A0A]/10 bg-white"
                         >
                           <ChromePicker 
                             color={newColorHex} 
                             onChange={(color) => setNewColorHex(color.hex)}
                             disableAlpha={true}
                             styles={{
                               default: {
                                 picker: { 
                                   width: '340px', // Dramatically increased size for precision
                                   boxShadow: 'none', 
                                   borderRadius: '12px',
                                   padding: '16px',
                                   fontFamily: 'inherit'
                                 }
                               }
                             }}
                           />
                         </motion.div>
                       )}
                     </AnimatePresence>
                   </div>

                   <div className="flex flex-col gap-2 flex-grow">
                     <label className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Marketing Name</label>
                     <input 
                       type="text" 
                       placeholder="e.g. Ruby Red" 
                       value={newColorName}
                       onChange={(e) => setNewColorName(e.target.value)}
                       onKeyDown={(e) => e.key === 'Enter' && handleAddColor()}
                       className="bg-transparent border-b border-[#0A0A0A]/20 pb-2.5 text-xs font-medium text-[#0A0A0A] outline-none focus:border-[#0A0A0A] transition-colors uppercase"
                     />
                   </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#0A0A0A]/5 pt-4">
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] font-bold uppercase tracking-widest text-[#0A0A0A]/40">HEX:</span>
                    <span className="text-[10px] font-bold tracking-widest text-[#0A0A0A] bg-[#FAFAFA] px-2 py-1 rounded-sm border border-[#0A0A0A]/10">{newColorHex.toUpperCase()}</span>
                  </div>
                  <button 
                    type="button"
                    onClick={handleAddColor}
                    className="px-4 py-2 bg-[#0A0A0A]/5 text-[#0A0A0A] border border-[#0A0A0A]/10 hover:bg-[#0A0A0A] hover:text-white transition-all text-[9px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 rounded-sm"
                  >
                    <Plus size={12} /> Add
                  </button>
                </div>
             </div>

             {/* Display Added Colors Below */}
             {colors.length > 0 && (
               <div className="mt-2 pt-4 border-t border-[#0A0A0A]/5 flex flex-col gap-3">
                 <label className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Configured Variants</label>
                 <div className="flex flex-wrap gap-2">
                   <AnimatePresence>
                     {colors.map((color) => (
                       <motion.div 
                         initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                         key={color.name} 
                         className="px-3 py-1.5 bg-white border border-[#0A0A0A]/20 text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A] flex items-center gap-2 shadow-sm rounded-sm"
                       >
                         <span className="w-2.5 h-2.5 rounded-full border border-[#0A0A0A]/20" style={{ backgroundColor: color.hex }}></span>
                         {color.name}
                         <button type="button" onClick={() => removeColor(color.name)} className="text-[#0A0A0A]/30 hover:text-red-500 transition-colors ml-1"><X size={10} strokeWidth={3} /></button>
                       </motion.div>
                     ))}
                   </AnimatePresence>
                 </div>
               </div>
             )}
          </div>
          
          {/* PRICING ENGINE */}
          <div className="border border-[#0A0A0A]/10 p-8 bg-white shadow-sm flex flex-col gap-8">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Pricing Engine</h3>
            
            <div className="flex flex-col gap-2">
              <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">MRP (Original Price) ₹</label>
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
              <span className={`text-xl font-light ${discount > 0 ? 'text-red-500' : 'text-[#0A0A0A]/30'}`}>
                {discount}% OFF
              </span>
            </div>
          </div>

          {/* FLASH SALE ENGINE */}
          <div className={`border p-6 rounded-sm shadow-sm transition-colors duration-300 ${isFlashSale ? 'border-[#F2A900] bg-[#F2A900]/[0.03]' : 'border-[#0A0A0A]/10 bg-white'}`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A] flex items-center gap-2">
                <Clock size={12} className={isFlashSale ? "text-[#F2A900]" : "text-[#0A0A0A]/40"} /> Flash Sale
              </h3>
              <input type="checkbox" checked={isFlashSale} onChange={e => setIsFlashSale(e.target.checked)} className="accent-[#0A0A0A] w-4 h-4 cursor-pointer" />
            </div>
            
            <AnimatePresence>
              {isFlashSale && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex flex-col gap-5 overflow-hidden">
                  <div>
                    <label className="block text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/60 mb-2">Flash Discount Price ₹</label>
                    <input type="number" value={flashPrice} onChange={e => setFlashPrice(Number(e.target.value))} className="w-full border-b border-[#0A0A0A]/20 py-2 text-lg font-light text-[#F2A900] bg-transparent outline-none focus:border-[#0A0A0A]" />
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/60 mb-2">Sale Ends At</label>
                    <input type="datetime-local" value={flashEndTime} onChange={e => setFlashEndTime(e.target.value)} className="w-full border-b border-[#0A0A0A]/20 py-2 text-[10px] font-bold tracking-widest text-[#0A0A0A] bg-transparent outline-none focus:border-[#0A0A0A]" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* INVENTORY ENGINE */}
          <div className="flex flex-col gap-5">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Available Sizes & Stock</h3>
            
            <div className="flex flex-wrap gap-3">
              {availableSizes.map(size => {
                const isSelected = sizeInventory[size] !== undefined;
                return (
                  <button
                    type="button"
                    key={size}
                    onClick={() => toggleSize(size)}
                    className={`w-10 h-10 rounded-full border text-[10px] font-bold uppercase tracking-wider transition-all ${
                      isSelected
                        ? "border-[#0A0A0A] bg-[#0A0A0A] text-white shadow-sm"
                        : "border-[#0A0A0A]/20 text-[#0A0A0A] hover:border-[#0A0A0A]"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            {Object.keys(sizeInventory).length > 0 && (
              <div className="mt-2 p-5 bg-[#FAFAFA] border border-[#0A0A0A]/10 flex flex-col gap-4 shadow-sm">
                <label className="text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-1">Set Inventory Levels</label>
                <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                  {Object.keys(sizeInventory).map(size => (
                    <div key={size} className="flex items-center justify-between border-b border-[#0A0A0A]/10 pb-2">
                      <span className="text-[10px] font-bold text-[#0A0A0A]">Size {size}</span>
                      <input
                        type="number"
                        placeholder="Qty"
                        value={sizeInventory[size]}
                        onChange={(e) => updateSizeStock(size, e.target.value)}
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

      <div className="mt-16 pt-8 border-t border-[#0A0A0A]/10 flex justify-end">
        <button 
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="px-10 py-5 bg-[#0A0A0A] text-white text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#1A1A1A] transition-all flex items-center gap-3 disabled:opacity-70 shadow-xl"
        >
          {isSubmitting ? <><Loader2 size={14} className="animate-spin" /> Transmitting Variants...</> : <>Push To Storefront Database <Check size={14} /></>}
        </button>
      </div>

    </motion.div>
  );
}