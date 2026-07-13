"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { auth, db } from "@/lib/firebase";
import { collection, query, getDocs, addDoc, deleteDoc, doc } from "firebase/firestore";
import { Loader2, MapPin, Plus, Trash2, ArrowLeft } from "lucide-react";

export default function AddressBookPage() {
  const [addresses, setAddresses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Form States
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    mobileNumber: "",
    houseNumber: "",
    street: "",
    mandal: "",
    district: "",
    state: "",
    pincode: "",
    country: "India" // Default for local, editable for international
  });

  // --- FETCH ADDRESSES FROM FIREBASE ---
  useEffect(() => {
    const fetchAddresses = async () => {
      if (!auth.currentUser) return;
      try {
        const q = query(collection(db, "users", auth.currentUser.uid, "addresses"));
        const snapshot = await getDocs(q);
        
        const fetchedAddresses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setAddresses(fetchedAddresses);
      } catch (error) {
        console.error("Error fetching addresses:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAddresses();
  }, []);

  // --- SAVE NEW ADDRESS ---
  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setIsSaving(true);

    try {
      const addressRef = collection(db, "users", auth.currentUser.uid, "addresses");
      const newDoc = await addDoc(addressRef, formData);
      
      // Update UI instantly
      setAddresses([...addresses, { id: newDoc.id, ...formData }]);
      
      // Reset Form
      setIsAddingNew(false);
      setFormData({
        fullName: "", mobileNumber: "", houseNumber: "", street: "", 
        mandal: "", district: "", state: "", pincode: "", country: "India"
      });
    } catch (error) {
      console.error("Error saving address:", error);
      alert("Failed to save address. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // --- DELETE ADDRESS ---
  const handleDelete = async (addressId: string) => {
    if (!auth.currentUser) return;
    try {
      await deleteDoc(doc(db, "users", auth.currentUser.uid, "addresses", addressId));
      setAddresses(addresses.filter(addr => addr.id !== addressId));
    } catch (error) {
      console.error("Error deleting address:", error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (isLoading) {
    return <div className="h-full flex items-center justify-center min-h-[40vh]"><Loader2 className="animate-spin text-[#0A0A0A]/20" /></div>;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      
      {/* Header */}
      <header className="mb-10 border-b border-[#0A0A0A]/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-2xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase">
            Address Book
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">
            Manage your shipping destinations
          </p>
        </div>
        
        {!isAddingNew && (
          <button 
            onClick={() => setIsAddingNew(true)}
            className="w-max px-6 py-3 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center gap-2 shadow-lg"
          >
            <Plus size={14} /> Add New Address
          </button>
        )}
      </header>

      <AnimatePresence mode="wait">
        {isAddingNew ? (
          
          // ==========================================
          // ADD NEW ADDRESS FORM
          // ==========================================
          <motion.form 
            key="form"
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            onSubmit={handleSaveAddress} 
            className="bg-[#FAFAFA] border border-[#0A0A0A]/5 p-6 md:p-10 flex flex-col gap-8"
          >
            <button 
              type="button" 
              onClick={() => setIsAddingNew(false)}
              className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 hover:text-[#0A0A0A] w-max transition-colors mb-2"
            >
              <ArrowLeft size={12} /> Back to Addresses
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <input required name="fullName" value={formData.fullName} onChange={handleInputChange} placeholder="FULL NAME" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" />
              <input required name="mobileNumber" value={formData.mobileNumber} onChange={handleInputChange} placeholder="MOBILE NUMBER" type="tel" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" />
            </div>

            <input required name="houseNumber" value={formData.houseNumber} onChange={handleInputChange} placeholder="HOUSE / APARTMENT / FLAT NO." className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" />
            <input required name="street" value={formData.street} onChange={handleInputChange} placeholder="STREET NAME / NEARBY LANDMARK" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <input required name="mandal" value={formData.mandal} onChange={handleInputChange} placeholder="MANDAL / CITY" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" />
              <input required name="district" value={formData.district} onChange={handleInputChange} placeholder="DISTRICT" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <input required name="state" value={formData.state} onChange={handleInputChange} placeholder="STATE / PROVINCE" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" />
              <input required name="pincode" value={formData.pincode} onChange={handleInputChange} placeholder="PINCODE / ZIP" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" />
              <input required name="country" value={formData.country} onChange={handleInputChange} placeholder="COUNTRY" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/40 outline-none focus:border-[#0A0A0A] transition-colors" />
            </div>

            <button type="submit" disabled={isSaving} className="mt-4 w-full py-4 bg-[#0A0A0A] text-[#FAFAFA] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center justify-center gap-2 disabled:opacity-70 shadow-xl">
              {isSaving ? <Loader2 size={16} className="animate-spin" /> : "Save Address"}
            </button>
          </motion.form>

        ) : (

          // ==========================================
          // SAVED ADDRESSES GRID
          // ==========================================
          <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {addresses.length === 0 ? (
              
              // EMPTY STATE
              <div className="flex flex-col items-center justify-center py-20 text-center bg-[#FAFAFA] border border-[#0A0A0A]/5">
                <MapPin size={28} className="text-[#0A0A0A]/20 mb-6" strokeWidth={1.5} />
                <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-2">No Addresses Saved</h3>
                <p className="text-[11px] text-[#0A0A0A]/50 max-w-sm mb-8 tracking-wide">Add a local or international address to expedite your luxury checkout experience.</p>
              </div>

            ) : (
              
              // POPULATED GRID
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {addresses.map((addr) => (
                  <div key={addr.id} className="relative flex flex-col p-6 border border-[#0A0A0A]/10 bg-white hover:border-[#0A0A0A]/30 transition-colors shadow-sm">
                    
                    <button 
                      onClick={() => handleDelete(addr.id)}
                      className="absolute top-6 right-6 text-[#0A0A0A]/30 hover:text-red-600 transition-colors"
                      title="Delete Address"
                    >
                      <Trash2 size={16} />
                    </button>

                    <h4 className="text-sm font-bold tracking-widest text-[#0A0A0A] uppercase mb-4 pr-8">
                      {addr.fullName}
                    </h4>
                    
                    <div className="flex flex-col gap-1.5 text-xs text-[#0A0A0A]/70 tracking-wide uppercase leading-relaxed">
                      <p>{addr.houseNumber}, {addr.street}</p>
                      <p>{addr.mandal}, {addr.district}</p>
                      <p className="font-medium text-[#0A0A0A] mt-1">{addr.state}, {addr.country} — {addr.pincode}</p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#0A0A0A]/5 flex items-center justify-between">
                      <span className="text-[9px] font-bold tracking-[0.2em] text-[#0A0A0A]/40 uppercase">Mobile Contact</span>
                      <span className="text-xs font-medium tracking-widest text-[#0A0A0A]">{addr.mobileNumber}</span>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}