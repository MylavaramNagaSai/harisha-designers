"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { 
  Sparkles, Shirt, Baby, PenTool, Gem, ArrowRight, Package, Loader2, Edit3, Plus, Trash2 
} from "lucide-react"; 

// Default fallback structure if none exists in Firebase yet
const DEFAULT_STRUCTURE: Record<string, { title: string; subtitle: string; columns: Record<string, string[]> }> = {
  women: {
    title: "WOMEN",
    subtitle: "MANAGE WESTERN, INDIAN & LINGERIE",
    columns: {
      "Indian & Fusion Wear": ["Kurtas & Suits", "Kurtis, Tunics & Tops", "Sarees", "Ethnic Wear", "Leggings & Churidars", "Skirts & Palazzos", "Lehenga Cholis", "Dupattas & Shawls", "Jackets"],
      "Western Wear": ["Dresses", "Tops", "Jeans", "Trousers & Capris", "Shorts & Skirts", "Co-ords", "Playsuits & Jumpsuits", "Sweaters & Sweatshirts", "Blazers & Coats"],
      "Lingerie & Lounge": ["Bras & Briefs", "Shapewear", "Sleepwear & Loungewear", "Swimwear", "Camisoles & Thermals"],
      "Special Collections": ["Maternity Wear", "Plus Size", "Sports & Active Clothing"]
    }
  },
  men: {
    title: "MEN",
    subtitle: "MANAGE FESTIVE, TAILORING & LOUNGE",
    columns: {
      "Indian & Festive Wear": ["Kurtas & Kurta Sets", "Sherwanis", "Nehru Jackets", "Dhotis", "Ethnic Bottoms"],
      "Topwear & Tailoring": ["T-Shirts", "Casual Shirts", "Formal Shirts", "Sweaters & Sweatshirts", "Jackets", "Blazers & Coats", "Suits"],
      "Bottomwear": ["Jeans", "Casual Trousers", "Formal Trousers", "Shorts", "Track Pants & Joggers"],
      "Lounge & Activewear": ["Briefs & Trunks", "Boxers & Vests", "Sleepwear & Loungewear", "Active T-Shirts", "Tracksuits", "Swimwear", "Plus Size"]
    }
  },
  kids: {
    title: "KIDS",
    subtitle: "MANAGE BOYS, GIRLS & INFANTS",
    columns: {
      "Girls Clothing": ["Dresses & Frocks", "Tops & T-Shirts", "Clothing Sets", "Party Wear", "Skirts & Shorts", "Jeans & Trousers", "Jackets & Sweaters", "Nightwear & Loungewear"],
      "Boys Clothing": ["T-Shirts & Polos", "Casual Shirts", "Jeans & Trousers", "Shorts", "Clothing Sets", "Jackets & Sweaters", "Track Pants", "Nightwear & Loungewear"],
      "Festive & Traditional": ["Lehenga Choli", "Kurta Sets", "Ethnic Dresses", "Sherwanis & Suits", "Dhotis", "Ethnic Bottoms", "Dupattas"],
      "Infants & Toddlers": ["Bodysuits & Onesies", "Rompers & Sleepsuits", "Clothing Sets", "Infant Dresses", "Winter Wear", "Innerwear"]
    }
  },
  designer: {
    title: "DESIGNER",
    subtitle: "MANAGE COUTURE & BESPOKE SERVICES",
    columns: {
      "Bespoke Services": ["Custom Tailoring", "Bridal Trousseau", "Groom's Styling", "Family Matching Sets", "Express Alterations", "Personal Styling"],
      "Signature Edits": ["The Wedding Collection", "Festive Handlooms", "Modern Minimalism", "Pre-Wedding Shoots", "Luxury Resort Wear"],
      "By Demographic": ["Womenswear Couture", "Menswear Tailoring", "Kids & Teens Designer", "Infants & Toddlers", "Plus Size Specialists"],
      "Exclusive Couture": ["Bridal Lehengas", "Hand-Embroidered Sarees", "Red Carpet Gowns", "Indo-Western Fusion", "Concept Sarees", "Couture Jackets"]
    }
  },
  accessories: {
    title: "ACCESSORIES",
    subtitle: "MANAGE JEWELRY, HANDBAGS & EXTRAS",
    columns: {
      "Women: Head & Neck": ["Matha Patti & Maang Tikka", "Bridal Hair Accessories", "Nath (Nose Rings)", "Statement Earrings & Jhumkas", "Bridal Chokers & Polki", "Designer Mangalsutras"],
      "Women: Hands to Toe": ["Bangles Kadas & Chooda", "Hathphool & Rings", "Waist Belts (Kamarbandh)", "Payal (Anklets) & Toe Rings", "Embellished Bridal Heels", "Designer Flats & Juttis"],
      "Men: Royal Accessories": ["Safas & Turbans", "Kalgi (Turban Brooches)", "Groom Pearl Malas", "Lapel Pins & Brooches", "Cufflinks & Signet Rings", "Traditional Mojaris"],
      "Handbags & Extras": ["Embroidered Potlis", "Bespoke Clutches", "Luxury Shawls & Stoles", "Silk Pocket Squares", "Atelier Fragrances", "Garment Care Kits"]
    }
  }
};

// Helper to assign icons dynamically
const getIconForKey = (key: string) => {
  const lowerKey = key.toLowerCase();
  if (lowerKey.includes("women")) return Sparkles;
  if (lowerKey.includes("men")) return Shirt;
  if (lowerKey.includes("kid")) return Baby;
  if (lowerKey.includes("designer")) return PenTool;
  if (lowerKey.includes("accessor")) return Gem;
  return Package; // Default icon for newly added departments
};

export default function ProductsHub() {
  const [structure, setStructure] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  
  // Editor States
  const [newDeptKey, setNewDeptKey] = useState("");
  const [newDeptTitle, setNewDeptTitle] = useState("");
  const [newDeptSubtitle, setNewDeptSubtitle] = useState("");

  useEffect(() => {
    fetchStructure();
  }, []);

  const fetchStructure = async () => {
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const docRef = doc(db, "settings", "product_structure");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setStructure(docSnap.data());
      } else {
        await setDoc(docRef, DEFAULT_STRUCTURE);
        setStructure(DEFAULT_STRUCTURE);
      }
    } catch (error) {
      console.error("Error fetching structure:", error);
      setStructure(DEFAULT_STRUCTURE);
    } finally {
      setLoading(false);
    }
  };

  const saveStructure = async (updated: any) => {
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      setStructure(updated);
      await setDoc(doc(db, "settings", "product_structure"), updated);
    } catch (error) {
      console.error("Error saving structure:", error);
      alert("Failed to save changes to database.");
    }
  };

  const handleDeleteDepartment = (key: string) => {
    if (window.confirm(`Are you sure you want to delete the "${structure[key].title}" department?`)) {
      const updated = { ...structure };
      delete updated[key];
      saveStructure(updated);
    }
  };

  const handleAddDepartment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeptKey || !newDeptTitle) return;
    const formattedKey = newDeptKey.toLowerCase().replace(/[^a-z0-9]/g, '-');
    
    const updated = {
      ...structure,
      [formattedKey]: {
        title: newDeptTitle.toUpperCase(),
        subtitle: newDeptSubtitle.toUpperCase() || "MANAGE DEPARTMENT",
        columns: { "General Section": ["New Item"] }
      }
    };
    saveStructure(updated);
    setNewDeptKey("");
    setNewDeptTitle("");
    setNewDeptSubtitle("");
  };

  const containerVariants: any = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants: any = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
  };

  if (loading) return <div className="h-[60vh] w-full flex justify-center items-center"><Loader2 className="animate-spin text-[#0A0A0A]/40 w-8 h-8" /></div>;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as any }} 
      className="max-w-[1600px] 2xl:max-w-[2000px] w-full mx-auto pb-20"
    >
      {/* FLUID HEADER & EDIT CONTROLS */}
      <header className="mb-8 md:mb-12 border-b border-[#0A0A0A]/10 pb-6 md:pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl 2xl:text-5xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2 md:mb-4">
            Inventory Hub
          </h1>
          <p className="text-[9px] md:text-[10px] 2xl:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 leading-relaxed">
            Select a primary department to access its category directories or modify structure.
          </p>
        </div>
        
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className={`px-6 py-3.5 md:py-3 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 rounded-sm shadow-sm shrink-0 w-full md:w-auto ${isEditing ? 'bg-[#0A3622] text-white hover:bg-[#062416]' : 'bg-[#0A0A0A] text-[#FAFAFA] hover:bg-[#1A1A1A]'}`}
        >
          <Edit3 size={14} /> {isEditing ? "Finish Editing" : "Edit Structure"}
        </button>
      </header>

      {/* EDIT MODE: ADD DEPARTMENT BAR */}
      <AnimatePresence>
        {isEditing && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            onSubmit={handleAddDepartment}
            className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 rounded-sm mb-10 flex flex-col md:flex-row gap-5 md:gap-6 items-end shadow-sm"
          >
            <div className="flex flex-col gap-2.5 flex-1 w-full">
              <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Department Title</label>
              <input required placeholder="e.g. Footwear" value={newDeptTitle} onChange={e => setNewDeptTitle(e.target.value)} className="bg-[#FAFAFA] border border-[#0A0A0A]/20 py-3.5 md:py-3 px-4 text-xs md:text-sm font-bold outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
            </div>
            <div className="flex flex-col gap-2.5 flex-1 w-full">
              <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">URL Route Key</label>
              <input required placeholder="e.g. footwear" value={newDeptKey} onChange={e => setNewDeptKey(e.target.value)} className="bg-[#FAFAFA] border border-[#0A0A0A]/20 py-3.5 md:py-3 px-4 text-xs md:text-sm font-bold outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
            </div>
            <div className="flex flex-col gap-2.5 flex-1 w-full">
              <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Subtitle</label>
              <input placeholder="e.g. Manage Shoes & Boots" value={newDeptSubtitle} onChange={e => setNewDeptSubtitle(e.target.value)} className="bg-[#FAFAFA] border border-[#0A0A0A]/20 py-3.5 md:py-3 px-4 text-xs md:text-sm font-bold outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
            </div>
            <button type="submit" className="w-full md:w-auto px-8 py-4 md:py-3.5 bg-[#0A3622] text-white text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#062416] transition-colors rounded-sm shadow-md flex items-center justify-center gap-2 shrink-0">
              <Plus size={14} className="md:w-4 md:h-4" /> Add Dept
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* RESPONSIVE DIRECTORY GRID */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6"
      >
        {/* FIX APPLIED: Force A-Z sorting on Object keys before rendering the cards */}
        {structure && Object.entries(structure)
          .sort(([keyA], [keyB]) => keyA.localeCompare(keyB))
          .map(([key, dept]: [string, any]) => {
          const Icon = getIconForKey(key);
          
          return (
            <motion.div variants={itemVariants} key={key} className="relative group">
              <Link 
                href={`/admin/dashboard/products/${key}`}
                className="block bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 shadow-sm hover:shadow-md hover:border-[#0A0A0A]/30 transition-all duration-300 rounded-sm outline-none focus:border-[#0A3622]"
              >
                <div className="flex items-center justify-between min-w-0">
                  <div className="flex items-center gap-4 md:gap-6 min-w-0 pr-4 flex-1">
                    {/* Icon Container */}
                    <div className="w-12 h-12 md:w-16 md:h-16 rounded-full border border-[#0A0A0A]/10 flex items-center justify-center bg-[#FAFAFA] text-[#0A0A0A]/40 group-hover:text-white group-hover:bg-[#0A0A0A] transition-colors duration-500 shrink-0">
                      <Icon size={20} className="md:w-6 md:h-6" strokeWidth={1} />
                    </div>
                    
                    {/* Text Data */}
                    <div className="flex flex-col min-w-0">
                      <h3 className="text-base md:text-lg lg:text-xl font-medium tracking-[0.2em] text-[#0A0A0A] uppercase mb-1 md:mb-2 truncate">
                        {dept.title}
                      </h3>
                      <p className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 line-clamp-2 leading-relaxed">
                        {dept.subtitle}
                      </p>
                    </div>
                  </div>
                  
                  {/* Animated Arrow */}
                  <ArrowRight 
                    size={16} 
                    className="text-[#0A0A0A]/20 group-hover:text-[#0A0A0A] group-hover:translate-x-2 transition-all duration-300 shrink-0 md:w-5 md:h-5" 
                  />
                </div>
              </Link>

              {/* Delete Department Button in Edit Mode */}
              <AnimatePresence>
                {isEditing && (
                  <motion.button 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={(e) => {
                      e.preventDefault();
                      handleDeleteDepartment(key);
                    }}
                    className="absolute -top-3 -right-3 p-2.5 bg-red-600 text-white rounded-full shadow-lg hover:bg-red-700 transition-colors z-10"
                    title="Delete Department"
                  >
                    <Trash2 size={14} />
                  </motion.button>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </motion.div>

    </motion.div>
  );
}