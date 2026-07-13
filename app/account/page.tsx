"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { updatePassword, updateProfile } from "firebase/auth";
import { Loader2, Check, Eye, EyeOff, Edit2, X } from "lucide-react";

export default function AccountOverview() {
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Profile Editing States
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [editForm, setEditForm] = useState({ fullName: "", mobileNumber: "" });

  // Password Editing & Visibility States
  const [showPassword, setShowPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ new: "", confirm: "" });
  const [passwordStatus, setPasswordStatus] = useState({ type: "", message: "" });
  const [isSavingPassword, setIsSavingPassword] = useState(false);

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
            mobileNumber: data.mobileNumber || data.phone || auth.currentUser.phoneNumber || "",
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
        // 1. Update Firebase Auth Profile (This instantly updates the Navbar initial!)
        await updateProfile(auth.currentUser, { displayName: editForm.fullName });

        // 2. Save to Firestore Database (Using merge: true so we don't overwrite other data)
        const userRef = doc(db, "users", auth.currentUser.uid);
        await setDoc(userRef, {
          fullName: editForm.fullName,
          mobileNumber: editForm.mobileNumber,
          updatedAt: new Date()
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

  // --- PASSWORD UPDATE LOGIC ---
  const handleSavePassword = async () => {
    setPasswordStatus({ type: "", message: "" });

    if (passwordForm.new.length < 6) {
      return setPasswordStatus({ type: "error", message: "Password must be at least 6 characters." });
    }
    if (passwordForm.new !== passwordForm.confirm) {
      return setPasswordStatus({ type: "error", message: "Passwords do not match." });
    }

    setIsSavingPassword(true);
    try {
      if (auth.currentUser) {
        await updatePassword(auth.currentUser, passwordForm.new);
        setPasswordStatus({ type: "success", message: "Protocol updated successfully." });
        
        setTimeout(() => {
          setIsUpdatingPassword(false);
          setPasswordForm({ new: "", confirm: "" });
          setPasswordStatus({ type: "", message: "" });
          setShowPassword(false);
        }, 3000);
      }
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/requires-recent-login') {
        setPasswordStatus({ type: "error", message: "Security requirement: Please sign out and sign in again to change your password." });
      } else {
        setPasswordStatus({ type: "error", message: "Failed to update password." });
      }
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleCancelPassword = () => {
    setIsUpdatingPassword(false);
    setPasswordForm({ new: "", confirm: "" });
    setPasswordStatus({ type: "", message: "" });
    setShowPassword(false);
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
              <span className="text-xs font-medium tracking-wide text-[#0A0A0A] mt-4 block">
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
                placeholder="+91"
                className="w-full text-xs font-medium tracking-wide text-[#0A0A0A] bg-transparent border-b border-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] mt-4 pb-1 transition-colors placeholder:text-[#0A0A0A]/20"
              />
            )}
          </div>

          {/* Save/Cancel Buttons for Profile Edit */}
          {isEditingProfile && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 flex items-center gap-4">
              <button onClick={handleSaveProfile} disabled={isSavingProfile} className="px-6 py-2 bg-[#0A3622] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#062416] transition-colors flex items-center gap-2 disabled:opacity-70 rounded-sm">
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

          {!isUpdatingPassword ? (
            <>
              <div className="flex flex-col gap-1 relative h-[40px] justify-center">
                <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40 absolute top-0">Password</span>
                <div className="flex items-center gap-3 mt-4">
                  <span className="text-xs font-medium tracking-widest text-[#0A0A0A] block">
                    {showPassword ? "Secured in Vault" : "••••••••"}
                  </span>
                  <button 
                    onClick={() => setShowPassword(!showPassword)} 
                    className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors"
                    title="Toggle Password Visibility"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
              <div className="mt-4">
                <button onClick={() => setIsUpdatingPassword(true)} className="w-max text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A] pb-0.5 hover:text-[#0A0A0A]/50 transition-colors">
                  Update Password
                </button>
              </div>
            </>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-5 mt-2">
              <div className="flex flex-col gap-1">
                <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40">New Password</span>
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={passwordForm.new}
                    onChange={(e) => setPasswordForm({...passwordForm, new: e.target.value})}
                    className="w-full text-xs font-medium tracking-widest text-[#0A0A0A] bg-transparent border-b border-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] pb-1.5 transition-colors pr-8"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)} 
                    className="absolute right-0 top-1/2 -translate-y-1/2 pb-1.5 text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
              
              <div className="flex flex-col gap-1">
                <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40">Confirm Password</span>
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={passwordForm.confirm}
                    onChange={(e) => setPasswordForm({...passwordForm, confirm: e.target.value})}
                    className="w-full text-xs font-medium tracking-widest text-[#0A0A0A] bg-transparent border-b border-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] pb-1.5 transition-colors pr-8"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)} 
                    className="absolute right-0 top-1/2 -translate-y-1/2 pb-1.5 text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {passwordStatus.message && (
                <span className={`text-[9px] font-bold uppercase tracking-[0.1em] ${passwordStatus.type === "error" ? "text-red-500" : "text-green-600"}`}>
                  {passwordStatus.message}
                </span>
              )}

              <div className="mt-2 flex items-center gap-4">
                <button onClick={handleSavePassword} disabled={isSavingPassword} className="px-6 py-2 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center gap-2 disabled:opacity-70 rounded-sm">
                  {isSavingPassword ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />} Update Protocol
                </button>
                <button onClick={handleCancelPassword} disabled={isSavingPassword} className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 hover:text-[#0A0A0A] transition-colors">
                  Cancel
                </button>
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </motion.div>
  );
}