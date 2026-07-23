"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { auth, db } from "@/lib/firebase";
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
      if (auth.currentUser) {
        try {
          const docRef = doc(db, "users", auth.currentUser.uid);
          const docSnap = await getDoc(docRef);
          
          let data = docSnap.exists() ? docSnap.data() : {};
          
          const mergedProfile = {
            fullName: data.fullName || data.name || auth.currentUser.displayName || "",
            email: data.email || auth.currentUser.email || "",
            // THE FIX: Added `data.phoneNumber` to catch what the signup page saved!
            mobileNumber: data.phoneNumber || data.mobileNumber || data.phone || auth.currentUser.phoneNumber || "",
          };

          setProfile(mergedProfile);
          // Pre-fill the edit form
          setEditForm({ fullName: mergedProfile.fullName, mobileNumber: mergedProfile.mobileNumber });
        } catch (error) {
          console.error("Error fetching profile:", error);
        }
      }
      setIsLoading(false);
    };

    fetchProfile();
  }, []);

  // --- PROFILE UPDATE LOGIC ---
  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    try {
      if (auth.currentUser) {
        // 1. Update Firebase Auth Profile (This instantly updates the Navbar initial)
        await updateProfile(auth.currentUser, { displayName: editForm.fullName });

        // 2. Save to Firestore Database 
        const userRef = doc(db, "users", auth.currentUser.uid);
        await setDoc(userRef, {
          fullName: editForm.fullName,
          // Save it back as phoneNumber to maintain consistency with your signup logic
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
    return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-[#0A0A0A]/20" /></div>;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      
      <header className="mb-12">
        <h1 className="text-2xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase">
          Welcome, {profile?.fullName?.split(" ")[0] || "Client"}
        </h1>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">
          Manage your personal information and security.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        
        {/* --- PROFILE DETAILS BLOCK --- */}
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center border-b border-[#0A0A0A]/10 pb-3">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
              Profile Details
            </h3>
            {!isEditingProfile && (
              <button onClick={() => setIsEditingProfile(true)} className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors" title="Edit Profile">
                <Edit2 size={12} />
              </button>
            )}
          </div>
          
          <div className="flex flex-col gap-1 relative h-[40px] justify-center">
            <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40 absolute top-0">Full Name</span>
            {!isEditingProfile ? (
              <span className="text-xs font-medium tracking-wide text-[#0A0A0A] mt-4 block capitalize">
                {profile?.fullName || "—"}
              </span>
            ) : (
              <input 
                type="text" 
                value={editForm.fullName}
                onChange={(e) => setEditForm({...editForm, fullName: e.target.value})}
                placeholder="Enter full name"
                className="w-full text-xs font-medium tracking-wide text-[#0A0A0A] bg-transparent border-b border-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] mt-4 pb-1 transition-colors placeholder:text-[#0A0A0A]/20"
              />
            )}
          </div>
          
          <div className="flex flex-col gap-1 relative h-[40px] justify-center">
            <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40 absolute top-0">Email Address</span>
            <span className="text-xs font-medium tracking-wide text-[#0A0A0A] mt-4 block opacity-60">
              {profile?.email || "—"}
            </span>
            {isEditingProfile && <span className="absolute right-0 bottom-1 text-[8px] text-[#0A0A0A]/30 uppercase tracking-widest">(Cannot change)</span>}
          </div>

          <div className="flex flex-col gap-1 relative h-[40px] justify-center">
            <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40 absolute top-0">Mobile Number</span>
            {!isEditingProfile ? (
              <span className="text-xs font-medium tracking-wide text-[#0A0A0A] mt-4 block">
                {profile?.mobileNumber || "—"}
              </span>
            ) : (
              <input 
                type="tel" 
                value={editForm.mobileNumber}
                onChange={(e) => setEditForm({...editForm, mobileNumber: e.target.value})}
                placeholder="Enter mobile number"
                className="w-full text-xs font-medium tracking-wide text-[#0A0A0A] bg-transparent border-b border-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] mt-4 pb-1 transition-colors placeholder:text-[#0A0A0A]/20"
              />
            )}
          </div>

          {/* Save/Cancel Buttons for Profile Edit */}
          {isEditingProfile && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 flex items-center gap-4">
              <button onClick={handleSaveProfile} disabled={isSavingProfile} className="px-6 py-2 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center gap-2 disabled:opacity-70 rounded-sm">
                {isSavingProfile ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />} Save Profile
              </button>
              <button onClick={handleCancelProfile} disabled={isSavingProfile} className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 hover:text-[#0A0A0A] transition-colors">
                <X size={10} /> Cancel
              </button>
            </motion.div>
          )}
        </div>

        {/* --- SECURITY & PREFERENCES BLOCK --- */}
        <div className="flex flex-col gap-6">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-3">
            Security & Preferences
          </h3>
          
          <div className="flex flex-col gap-1 relative h-[40px] justify-center">
            <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40 absolute top-0">Account Status</span>
            <span className="text-xs font-medium tracking-widest text-green-700 uppercase flex items-center gap-2 mt-4">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 animate-pulse"></span> Active
            </span>
          </div>

          <div className="flex flex-col gap-1 relative h-[40px] justify-center">
            <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40 absolute top-0">Authentication Method</span>
            <div className="flex items-center gap-3 mt-4">
              <span className="text-xs font-medium tracking-widest text-[#0A0A0A] block">
                SECURE EMAIL OTP
              </span>
              <ShieldCheck size={14} className="text-green-600" />
            </div>
          </div>

          <div className="mt-4 p-4 bg-[#FAFAFA] border border-[#0A0A0A]/5 rounded-sm">
             <p className="text-[9px] font-medium tracking-wide text-[#0A0A0A]/60 leading-relaxed">
               Your account is secured via passwordless authentication. A unique verification code will be sent to your registered email address each time you log in, ensuring maximum security without the need to remember a password.
             </p>
          </div>
        </div>

      </div>
    </motion.div>
  );
}