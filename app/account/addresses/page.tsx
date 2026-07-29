"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { auth, db } from "@/lib/firebase";
import { collection, query, getDocs, addDoc, deleteDoc, doc } from "firebase/firestore";
import { Loader2, MapPin, Plus, Trash2, ArrowLeft, LocateFixed } from "lucide-react";

export default function AddressBookPage() {
  const [addresses, setAddresses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Form States
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [locationError, setLocationError] = useState(""); 

  const [formData, setFormData] = useState({
    fullName: "",
    mobileNumber: "",
    houseNumber: "",
    street: "",
    mandal: "",
    district: "",
    state: "",
    pincode: "",
    country: "India" 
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

  // --- SMART, PLATFORM-AWARE GPS AUTO-FILL ---
  const handleGetLocation = () => {
    setLocationError(""); 
    setIsFetchingLocation(true);

    // LEVEL 2: The Network IP Fallback (If GPS is blocked or fails on desktop)
    const fetchIpLocationFallback = async () => {
      try {
        const res = await fetch("https://ipapi.co/json/");
        const data = await res.json();
        
        if (data && !data.error) {
          setFormData(prev => ({
            ...prev,
            mandal: data.city || prev.mandal,
            district: data.region || prev.district,
            state: data.region || prev.state,
            pincode: data.postal || prev.pincode,
            country: data.country_name || prev.country
          }));
          setLocationError("GPS blocked. Auto-filled using secure network location.");
        } else {
          setLocationError("Location detection failed. Please enter manually.");
        }
      } catch (e) {
        setLocationError("Location detection failed. Please enter manually.");
      } finally {
        setIsFetchingLocation(false);
      }
    };

    // If browser doesn't even have geolocation, instantly fallback to IP
    if (!navigator.geolocation) {
      fetchIpLocationFallback();
      return;
    }

    // SMART DEVICE DETECTOR: Check if the user is on a mobile device
    const isMobileDevice = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    // LEVEL 1: Attempt Native Browser Geolocation
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await res.json();

          if (data && data.address) {
            const addr = data.address;
            
            setFormData(prev => ({
              ...prev,
              street: addr.road || addr.suburb || addr.neighbourhood || prev.street,
              mandal: addr.city || addr.town || addr.village || prev.mandal,
              district: addr.state_district || addr.county || prev.district,
              state: addr.state || prev.state,
              pincode: addr.postcode || prev.pincode,
              country: addr.country || prev.country
            }));
            setIsFetchingLocation(false);
          } else {
            // Found coordinates, but couldn't get the street name. Use IP fallback to get city/state.
            fetchIpLocationFallback();
          }
        } catch (error) {
          console.error("Error fetching OSM address details:", error);
          fetchIpLocationFallback(); 
        }
      },
      (error) => {
        console.warn("Native GPS denied or unavailable:", error);
        // If the user clicks "Block" or the PC has no GPS hardware, gracefully fallback to IP!
        fetchIpLocationFallback();
      },
      { 
        // DYNAMIC ACCURACY: High accuracy pinpoint for Mobile, Standard for Desktop to prevent timeout crashing
        enableHighAccuracy: isMobileDevice, 
        timeout: 15000, 
        maximumAge: 10000 
      }
    );
  };

  // --- SAVE NEW ADDRESS ---
  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setIsSaving(true);

    try {
      const addressRef = collection(db, "users", auth.currentUser.uid, "addresses");
      const newDoc = await addDoc(addressRef, formData);
      
      setAddresses([...addresses, { id: newDoc.id, ...formData }]);
      
      setIsAddingNew(false);
      setFormData({
        fullName: "", mobileNumber: "", houseNumber: "", street: "", 
        mandal: "", district: "", state: "", pincode: "", country: "India"
      });
      setLocationError(""); 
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
    return (
      <div className="h-[50vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-[#0A0A0A]/30 w-8 h-8 md:w-10 md:h-10" />
        <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Loading Book...</span>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5 }}
      className="pb-24 lg:pb-12"
    >
      
      {/* FLUID HEADER */}
      <header className="mb-6 md:mb-10 border-b border-[#0A0A0A]/10 pb-5 md:pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 md:gap-6">
        <div>
          <h1 className="text-xl md:text-3xl lg:text-4xl font-light tracking-[0.15em] md:tracking-[0.2em] text-[#0A0A0A] uppercase">
            Address Book
          </h1>
          <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2 md:mt-3 leading-relaxed">
            Manage your shipping destinations
          </p>
        </div>
        
        {!isAddingNew && (
          <button 
            onClick={() => setIsAddingNew(true)}
            className="w-full sm:w-auto px-6 py-3.5 md:py-3 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center justify-center gap-2 shadow-md rounded-sm shrink-0"
          >
            <Plus size={14} className="md:w-4 md:h-4" /> Add New Address
          </button>
        )}
      </header>

      <AnimatePresence mode="wait">
        {isAddingNew ? (
          
          <motion.form 
            key="form"
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            onSubmit={handleSaveAddress} 
            className="bg-[#FAFAFA] border border-[#0A0A0A]/5 p-5 md:p-8 lg:p-10 flex flex-col gap-6 md:gap-8 shadow-sm rounded-sm"
          >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2 md:mb-4">
              <button 
                type="button" 
                onClick={() => { setIsAddingNew(false); setLocationError(""); }}
                className="flex items-center gap-1.5 md:gap-2 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 hover:text-[#0A0A0A] w-max transition-colors"
              >
                <ArrowLeft size={12} className="md:w-4 md:h-4" /> Back to Addresses
              </button>

              <div className="flex flex-col items-start md:items-end gap-2 w-full md:w-auto mt-2 md:mt-0">
                <button 
                  type="button"
                  onClick={handleGetLocation}
                  disabled={isFetchingLocation}
                  className="w-full md:w-auto flex items-center justify-center gap-2 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] bg-blue-50 text-blue-700 border border-blue-200 px-4 py-3.5 md:py-2.5 rounded-sm hover:bg-blue-100 transition-colors disabled:opacity-50"
                >
                  {isFetchingLocation ? <Loader2 size={14} className="animate-spin md:w-4 md:h-4" /> : <LocateFixed size={14} className="md:w-4 md:h-4" />}
                  {isFetchingLocation ? "Locating..." : "Auto-Fill via Live Location"}
                </button>
                {/* DYNAMIC FEEDBACK TEXT */}
                {locationError && (
                  <span className={`text-[8px] md:text-[9px] font-bold uppercase tracking-widest leading-relaxed ${locationError.includes("failed") || locationError.includes("denied") ? "text-red-500" : "text-[#0A3622]"}`}>
                    {locationError}
                  </span>
                )}
              </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8">
              <div className="flex flex-col gap-1.5 md:gap-2">
                <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Full Name *</label>
                <input required name="fullName" value={formData.fullName} onChange={handleInputChange} placeholder="e.g. Harisha" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-2.5 md:py-2 text-xs md:text-sm font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] transition-colors" />
              </div>
              <div className="flex flex-col gap-1.5 md:gap-2">
                <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Mobile Number *</label>
                <input required name="mobileNumber" value={formData.mobileNumber} onChange={handleInputChange} placeholder="e.g. +91 98765 43210" type="tel" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-2.5 md:py-2 text-xs md:text-sm font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] transition-colors" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 md:gap-2">
              <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">House / Apartment / Flat No. *</label>
              <input required name="houseNumber" value={formData.houseNumber} onChange={handleInputChange} placeholder="e.g. Flat 402, Block B" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-2.5 md:py-2 text-xs md:text-sm font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] transition-colors" />
            </div>

            <div className="flex flex-col gap-1.5 md:gap-2">
              <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Street Name / Area *</label>
              <input required name="street" value={formData.street} onChange={handleInputChange} placeholder="e.g. Jubilee Hills Road No. 36" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-2.5 md:py-2 text-xs md:text-sm font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] transition-colors" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8">
              <div className="flex flex-col gap-1.5 md:gap-2">
                <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">City / Mandal *</label>
                <input required name="mandal" value={formData.mandal} onChange={handleInputChange} placeholder="e.g. Hyderabad" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-2.5 md:py-2 text-xs md:text-sm font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] transition-colors" />
              </div>
              <div className="flex flex-col gap-1.5 md:gap-2">
                <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">District *</label>
                <input required name="district" value={formData.district} onChange={handleInputChange} placeholder="e.g. Hyderabad District" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-2.5 md:py-2 text-xs md:text-sm font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] transition-colors" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-8">
              <div className="flex flex-col gap-1.5 md:gap-2">
                <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">State / Province *</label>
                <input required name="state" value={formData.state} onChange={handleInputChange} placeholder="e.g. Telangana" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-2.5 md:py-2 text-xs md:text-sm font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] transition-colors" />
              </div>
              <div className="flex flex-col gap-1.5 md:gap-2">
                <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Pincode / ZIP *</label>
                <input required name="pincode" value={formData.pincode} onChange={handleInputChange} placeholder="e.g. 500033" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-2.5 md:py-2 text-xs md:text-sm font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] transition-colors" />
              </div>
              <div className="flex flex-col gap-1.5 md:gap-2">
                <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Country *</label>
                <input required name="country" value={formData.country} onChange={handleInputChange} placeholder="e.g. India" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-2.5 md:py-2 text-xs md:text-sm font-bold tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] transition-colors" />
              </div>
            </div>

            <button type="submit" disabled={isSaving} className="mt-4 md:mt-6 w-full py-4 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center justify-center gap-2 disabled:opacity-70 shadow-md rounded-sm">
              {isSaving ? <Loader2 size={16} className="animate-spin md:w-4 md:h-4" /> : "Save Address To Account"}
            </button>
          </motion.form>

        ) : (

          <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {addresses.length === 0 ? (
              
              <div className="flex flex-col items-center justify-center py-16 md:py-24 text-center bg-[#FAFAFA] border border-[#0A0A0A]/5 border-dashed rounded-sm px-4">
                <MapPin size={32} className="text-[#0A0A0A]/20 mb-4 md:mb-6 md:w-10 md:h-10" strokeWidth={1.5} />
                <h3 className="text-[11px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-1.5 md:mb-2">No Addresses Saved</h3>
                <p className="text-[9px] md:text-[10px] font-medium text-[#0A0A0A]/50 max-w-sm mb-6 md:mb-8 tracking-widest uppercase leading-relaxed">Add a local or international address to expedite your luxury checkout experience.</p>
              </div>

            ) : (
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                {addresses.map((addr) => (
                  <div key={addr.id} className="relative flex flex-col p-5 md:p-6 lg:p-8 border border-[#0A0A0A]/10 bg-white hover:border-[#0A0A0A]/30 transition-colors shadow-sm rounded-sm">
                    
                    <button 
                      onClick={() => handleDelete(addr.id)}
                      className="absolute top-4 right-4 md:top-6 md:right-6 text-[#0A0A0A]/30 hover:text-red-600 hover:bg-red-50 transition-colors p-2 rounded-sm"
                      title="Delete Address"
                    >
                      <Trash2 size={16} className="md:w-4 md:h-4" />
                    </button>

                    <h4 className="text-[11px] md:text-sm font-bold tracking-[0.15em] text-[#0A0A0A] uppercase mb-3 md:mb-4 pr-10 truncate">
                      {addr.fullName}
                    </h4>
                    
                    <div className="flex flex-col gap-1 md:gap-1.5 text-[9px] md:text-xs text-[#0A0A0A]/70 tracking-wider md:tracking-wide uppercase leading-relaxed pr-2">
                      <p className="truncate">{addr.houseNumber}, {addr.street}</p>
                      <p className="truncate">{addr.mandal}, {addr.district}</p>
                      <p className="font-bold text-[#0A0A0A] mt-1 truncate">{addr.state}, {addr.country} — {addr.pincode}</p>
                    </div>

                    <div className="mt-5 md:mt-6 pt-3 md:pt-4 border-t border-[#0A0A0A]/5 flex items-center justify-between">
                      <span className="text-[8px] md:text-[9px] font-bold tracking-[0.2em] text-[#0A0A0A]/40 uppercase">Mobile Contact</span>
                      <span className="text-[10px] md:text-xs font-bold tracking-widest text-[#0A0A0A]">{addr.mobileNumber}</span>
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