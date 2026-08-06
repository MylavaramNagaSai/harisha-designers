"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion"; 
import { doc, getDoc, setDoc } from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { Loader2, Check, Edit2, X, ShieldCheck } from "lucide-react";

export default function AccountOverview() {
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Profile Editing States
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [editForm, setEditForm] = useState({ fullName: "", mobileNumber: "" });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // Dynamically import Firebase to bypass strict static type checking
        const firebaseModule = await import("@/lib/firebase") as any;
        const auth = firebaseModule.auth;
        const db = firebaseModule.db;

        if (auth.currentUser) {
          const docRef = doc(db, "users", auth.currentUser.uid);
          const docSnap = await getDoc(docRef);
          
          let data = docSnap.exists() ? docSnap.data() : {};
          
          const mergedProfile = {
            fullName: data.fullName || data.name || auth.currentUser.displayName || "",
            email: data.email || auth.currentUser.email || "",
            mobileNumber: data.phoneNumber || data.mobileNumber || data.phone || auth.currentUser.phoneNumber || "",
          };

          setProfile(mergedProfile);
          // Pre-fill the edit form
          setEditForm({ fullName: mergedProfile.fullName, mobileNumber: mergedProfile.mobileNumber });
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // --- PROFILE UPDATE LOGIC ---
  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    try {
      // Dynamically import Firebase for the save action
      const firebaseModule = await import("@/lib/firebase") as any;
      const auth = firebaseModule.auth;
      const db = firebaseModule.db;

      if (auth.currentUser) {
        // 1. Update Firebase Auth Profile (This instantly updates the Navbar initial)
        await updateProfile(auth.currentUser, { displayName: editForm.fullName });

        // 2. Save to Firestore Database 
        const userRef = doc(db, "users", auth.currentUser.uid);
        await setDoc(userRef, {
          fullName: editForm.fullName,
          phoneNumber: editForm.mobileNumber, 
          updatedAt: new Date().toISOString()
        }, { merge: true });

        // 3. Update local state
        setProfile((prev: any) => ({ ...prev, fullName: editForm.fullName, mobileNumber: editForm.mobileNumber }));
        setIsEditingProfile(false);
      }
    } catch (error) {
      console.error("Failed to save profile:", error);
      alert("Failed to update profile. Please try again.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleCancelProfile = () => {
    setIsEditingProfile(false);
    setEditForm({ fullName: profile?.fullName || "", mobileNumber: profile?.mobileNumber || "" });
  };

  if (isLoading) {
    return (
      <div className="h-[50vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-[#0A0A0A]/30 w-8 h-8 md:w-10 md:h-10" />
        <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Loading Profile...</span>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5 }}
      className="w-full max-w-5xl mx-auto pb-24 lg:pb-12" // pb-24 ensures it clears mobile bottom nav
    >
      
      {/* FLUID HEADER */}
      <header className="mb-8 md:mb-12 border-b border-[#0A0A0A]/10 pb-6 md:pb-8">
        <h1 className="text-2xl md:text-3xl lg:text-4xl font-light tracking-[0.15em] md:tracking-[0.2em] text-[#0A0A0A] uppercase">
          Welcome, {profile?.fullName?.split(" ")[0] || "Client"}
        </h1>
        <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2 md:mt-3 leading-relaxed">
          Manage your personal information and security.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-12 lg:gap-16">
        
        {/* --- PROFILE DETAILS BLOCK --- */}
        <div className="flex flex-col gap-6 md:gap-8">
          <div className="flex justify-between items-center border-b border-[#0A0A0A]/10 pb-3 md:pb-4">
            <h3 className="text-[10px] md:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
              Profile Details
            </h3>
            {!isEditingProfile && (
              <button 
                onClick={() => setIsEditingProfile(true)} 
                className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors p-1" 
                title="Edit Profile"
              >
                <Edit2 size={14} className="md:w-4 md:h-4" />
              </button>
            )}
          </div>
          
          <div className="flex flex-col gap-1.5 md:gap-2">
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Full Name</span>
            {!isEditingProfile ? (
              <span className="text-xs md:text-sm font-medium tracking-wide text-[#0A0A0A] capitalize py-1">
                {profile?.fullName || "—"}
              </span>
            ) : (
              <input 
                type="text" 
                value={editForm.fullName}
                onChange={(e) => setEditForm({...editForm, fullName: e.target.value})}
                placeholder="Enter full name"
                className="w-full text-xs md:text-sm font-medium tracking-wide text-[#0A0A0A] bg-transparent border-b border-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] py-1.5 md:py-2 transition-colors placeholder:text-[#0A0A0A]/20"
              />
            )}
          </div>
          
          <div className="flex flex-col gap-1.5 md:gap-2 relative">
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Email Address</span>
            <span className="text-xs md:text-sm font-medium tracking-wide text-[#0A0A0A] opacity-60 py-1 truncate block w-full pr-12">
              {profile?.email || "—"}
            </span>
            {isEditingProfile && <span className="absolute right-0 bottom-2 text-[7px] md:text-[8px] text-[#0A0A0A]/30 uppercase tracking-widest">(Cannot change)</span>}
          </div>

          <div className="flex flex-col gap-1.5 md:gap-2">
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Mobile Number</span>
            {!isEditingProfile ? (
              <span className="text-xs md:text-sm font-medium tracking-wide text-[#0A0A0A] py-1">
                {profile?.mobileNumber || "—"}
              </span>
            ) : (
              <input 
                type="tel" 
                value={editForm.mobileNumber}
                onChange={(e) => setEditForm({...editForm, mobileNumber: e.target.value})}
                placeholder="Enter mobile number"
                className="w-full text-xs md:text-sm font-medium tracking-wide text-[#0A0A0A] bg-transparent border-b border-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] py-1.5 md:py-2 transition-colors placeholder:text-[#0A0A0A]/20"
              />
            )}
          </div>

          {/* Responsive Save/Cancel Buttons */}
          <AnimatePresence>
            {isEditingProfile && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: "auto" }} 
                exit={{ opacity: 0, height: 0 }} 
                className="mt-2 md:mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 md:gap-4 overflow-hidden"
              >
                <button 
                  onClick={handleSaveProfile} 
                  disabled={isSavingProfile} 
                  className="w-full sm:w-auto px-6 md:px-8 py-3.5 md:py-3 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex justify-center items-center gap-2 disabled:opacity-70 rounded-sm shadow-md"
                >
                  {isSavingProfile ? <Loader2 size={14} className="animate-spin md:w-4 md:h-4" /> : <Check size={14} className="md:w-4 md:h-4" />} 
                  Save Profile
                </button>
                <button 
                  onClick={handleCancelProfile} 
                  disabled={isSavingProfile} 
                  className="w-full sm:w-auto px-6 py-3.5 md:py-3 border border-[#0A0A0A]/20 flex justify-center items-center gap-1.5 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 hover:text-[#0A0A0A] hover:bg-[#FAFAFA] transition-colors rounded-sm"
                >
                  <X size={14} className="md:w-4 md:h-4" /> Cancel
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* --- SECURITY & PREFERENCES BLOCK --- */}
        <div className="flex flex-col gap-6 md:gap-8">
          <h3 className="text-[10px] md:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-3 md:pb-4">
            Security & Preferences
          </h3>
          
          <div className="flex flex-col gap-1.5 md:gap-2">
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Account Status</span>
            <span className="text-xs md:text-sm font-bold tracking-widest text-green-700 uppercase flex items-center gap-2 py-1">
              <span className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-green-600 animate-pulse"></span> Active
            </span>
          </div>

          <div className="flex flex-col gap-1.5 md:gap-2">
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Authentication Method</span>
            <div className="flex items-center gap-2.5 md:gap-3 py-1">
              <span className="text-xs md:text-sm font-bold tracking-widest text-[#0A0A0A] block">
                SECURE EMAIL OTP
              </span>
              <ShieldCheck size={16} className="text-green-600 md:w-5 md:h-5" />
            </div>
          </div>

          <div className="mt-2 md:mt-4 p-4 md:p-5 bg-[#FAFAFA] border border-[#0A0A0A]/5 rounded-sm">
             <p className="text-[9px] md:text-[10px] font-medium tracking-wide text-[#0A0A0A]/60 leading-relaxed">
               Your account is secured via passwordless authentication. A unique verification code will be sent to your registered email address each time you log in, ensuring maximum security without the need to remember a password.
             </p>
          </div>
        </div>

      </div>
    </motion.div>
  );
}