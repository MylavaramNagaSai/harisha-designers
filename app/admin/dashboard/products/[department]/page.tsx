"use client";

import { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { doc, getDoc, setDoc } from "firebase/firestore";
import Link from "next/link";
import { Loader2, Plus, Trash2, Edit3, ArrowLeft } from "lucide-react";

// Helper to turn "Kurtas & Suits" into "kurtas-and-suits" for the URL
const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

export default function DepartmentDirectoryPage({ params }: { params: Promise<{ department: string }> }) {
  const resolvedParams = use(params);
  const deptKey = resolvedParams.department.toLowerCase();

  const [department, setDepartment] = useState<any>(null);
  const [structure, setStructure] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  // New Section / Item State
  const [newSectionName, setNewSectionName] = useState("");
  const [newItemTexts, setNewItemTexts] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchDepartmentData();
  }, [deptKey]);

  const fetchDepartmentData = async () => {
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const docRef = doc(db, "settings", "product_structure");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setStructure(data);
        if (data[deptKey]) {
          setDepartment(data[deptKey]);
        }
      }
    } catch (error) {
      console.error("Error fetching directory:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveToFirebase = async (updatedDept: any) => {
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      setDepartment(updatedDept);
      const updatedStructure = { ...structure, [deptKey]: updatedDept };
      setStructure(updatedStructure);
      await setDoc(doc(db, "settings", "product_structure"), updatedStructure);
    } catch (error) {
      console.error("Save failed:", error);
      alert("Failed to update database.");
    }
  };

  const handleAddSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionName) return;
    const updatedColumns = { ...department.columns, [newSectionName]: [] };
    saveToFirebase({ ...department, columns: updatedColumns });
    setNewSectionName("");
  };

  const handleDeleteSection = (sectionName: string) => {
    if (window.confirm(`Delete section "${sectionName}"?`)) {
      const updatedColumns = { ...department.columns };
      delete updatedColumns[sectionName];
      saveToFirebase({ ...department, columns: updatedColumns });
    }
  };

  const handleAddItem = (sectionName: string) => {
    const itemName = newItemTexts[sectionName];
    if (!itemName) return;
    const updatedColumns = {
      ...department.columns,
      [sectionName]: [...(department.columns[sectionName] || []), itemName]
    };
    saveToFirebase({ ...department, columns: updatedColumns });
    setNewItemTexts({ ...newItemTexts, [sectionName]: "" });
  };

  const handleDeleteItem = (sectionName: string, itemIndex: number) => {
    const updatedItems = department.columns[sectionName].filter((_: any, idx: number) => idx !== itemIndex);
    const updatedColumns = { ...department.columns, [sectionName]: updatedItems };
    saveToFirebase({ ...department, columns: updatedColumns });
  };

  if (loading) return <div className="h-[60vh] w-full flex justify-center items-center"><Loader2 className="animate-spin text-[#0A0A0A]/40 w-8 h-8" /></div>;

  if (!department) return (
    <div className="py-20 text-center">
      <h2 className="text-xl font-bold uppercase tracking-widest text-[#0A0A0A]/60 mb-4">Department Not Found</h2>
      <Link href="/admin/dashboard/products" className="text-xs uppercase tracking-widest underline font-bold text-[#0A3622]">Back to Inventory Hub</Link>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="pb-20 w-full max-w-[1600px] 2xl:max-w-[2000px] mx-auto mt-4 md:mt-8">
      
      {/* BACK & HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 border-b border-[#0A0A0A]/10 pb-6 md:pb-8">
        <div>
          <Link href="/admin/dashboard/products" className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors flex items-center gap-1.5 mb-4 w-fit">
            <ArrowLeft size={12} /> Back to Hub
          </Link>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-light tracking-[0.2em] text-[#0A0A0A] uppercase mb-3">
            {department.title} Directory
          </h1>
          <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 leading-relaxed max-w-2xl">
            {department.subtitle}
          </p>
        </div>

        <button 
          onClick={() => setIsEditing(!isEditing)}
          className={`px-6 py-3.5 md:py-3 text-[9px] font-bold uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 rounded-sm shadow-sm shrink-0 w-full md:w-auto ${isEditing ? 'bg-[#0A3622] text-white hover:bg-[#062416]' : 'bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] hover:bg-[#0A0A0A]/5'}`}
        >
          <Edit3 size={14} /> {isEditing ? "Finish Editing" : "Edit Directory"}
        </button>
      </div>

      {/* EDIT MODE: ADD SECTION BAR */}
      <AnimatePresence>
        {isEditing && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            onSubmit={handleAddSection}
            className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 rounded-sm mb-10 flex flex-col md:flex-row gap-5 items-end shadow-sm"
          >
            <div className="flex flex-col gap-2 flex-1 w-full">
              <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">New Column / Section Name</label>
              <input required placeholder="e.g. Summer Specials" value={newSectionName} onChange={e => setNewSectionName(e.target.value)} className="bg-[#FAF8F5] border border-[#0A0A0A]/20 py-3.5 md:py-3 px-4 text-xs font-bold outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
            </div>
            <button type="submit" className="w-full md:w-auto px-8 py-4 md:py-3.5 bg-[#0A3622] text-white text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#062416] transition-colors rounded-sm shadow-md flex items-center justify-center gap-2 shrink-0">
              <Plus size={14} /> Add Section
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* COLUMNS & ITEMS GRID */}
      {Object.keys(department.columns).length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10 lg:gap-12">
          {/* FIX APPLIED: Force A-Z sorting on Object keys before rendering the columns */}
          {Object.entries(department.columns)
            .sort(([keyA], [keyB]) => keyA.localeCompare(keyB))
            .map(([sectionName, items]: [string, any]) => (
            <div key={sectionName} className={`flex flex-col gap-5 md:gap-6 relative transition-all ${isEditing ? 'bg-[#FAF8F5]/50 p-5 border border-[#0A0A0A]/10 rounded-sm' : ''}`}>
              
              {/* Section Header */}
              <div className="flex justify-between items-center border-b border-[#0A0A0A]/10 pb-3">
                <h3 className="text-[10px] md:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">{sectionName}</h3>
                {isEditing && (
                  <button onClick={() => handleDeleteSection(sectionName)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-sm transition-colors" title="Delete Section">
                    <Trash2 size={12} />
                  </button>
                )}
              </div>

              {/* Items List */}
              <ul className="flex flex-col gap-3 md:gap-4">
                {Array.isArray(items) && items.length > 0 ? (
                  items.map((item: string, idx: number) => (
                    <li key={idx} className="flex justify-between items-center group">
                      <Link 
                        href={`/admin/dashboard/products/${deptKey}/${slugify(item)}`}
                        className="text-[11px] md:text-xs font-medium text-[#0A0A0A]/60 hover:text-[#0A0A0A] hover:translate-x-1 transition-all inline-block truncate pr-2 w-full"
                      >
                        {item}
                      </Link>
                      {isEditing && (
                        <button onClick={() => handleDeleteItem(sectionName, idx)} className="text-red-500 opacity-60 hover:opacity-100 p-1.5 shrink-0 transition-opacity" title="Delete Item">
                          <Trash2 size={10} />
                        </button>
                      )}
                    </li>
                  ))
                ) : (
                  <li className="text-[9px] uppercase tracking-widest text-[#0A0A0A]/30 font-bold py-2">No items in this section.</li>
                )}
              </ul>

              {/* Edit Mode: Add Item Input */}
              {isEditing && (
                <div className="mt-auto pt-4 flex gap-2 border-t border-[#0A0A0A]/5">
                  <input 
                    placeholder="New item name..." 
                    value={newItemTexts[sectionName] || ""} 
                    onChange={e => setNewItemTexts({ ...newItemTexts, [sectionName]: e.target.value })}
                    className="flex-1 bg-white border border-[#0A0A0A]/10 py-2.5 px-3 text-[10px] md:text-xs font-bold outline-none rounded-sm focus:border-[#0A3622] transition-colors"
                  />
                  <button onClick={() => handleAddItem(sectionName)} className="px-4 bg-[#0A0A0A] text-white text-[9px] font-bold uppercase rounded-sm hover:bg-[#1A1A1A] transition-colors shrink-0">
                    <Plus size={14} />
                  </button>
                </div>
              )}

            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 md:py-32 border border-dashed border-[#0A0A0A]/20 bg-[#FAF8F5] rounded-sm">
          <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-4">
            This department currently has no sections.
          </p>
          {!isEditing && (
            <button onClick={() => setIsEditing(true)} className="px-6 py-3 bg-[#0A0A0A] text-white text-[9px] font-bold uppercase tracking-[0.2em] rounded-sm hover:bg-[#1A1A1A] transition-colors flex items-center gap-2">
               <Edit3 size={12} /> Edit Structure
            </button>
          )}
        </div>
      )}

    </motion.div>
  );
}