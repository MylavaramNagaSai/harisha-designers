"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { updatePassword } from "firebase/auth";
import { Loader2, Check } from "lucide-react";

export default function AccountOverview() {
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Password Editing States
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
          
          // Aggressive Fallback: Checks multiple possible field names from signup
          const mergedProfile = {
            fullName: data.fullName || data.name || auth.currentUser.displayName || "",
            email: data.email || auth.currentUser.email || "",
            mobileNumber: data.mobileNumber || data.phone || auth.currentUser.phoneNumber || "",
          };

          setProfile(mergedProfile);
        } catch (error) {
          console.error("Error fetching profile:", error);
        }
      }
      setIsLoading(false);
    };

    fetchProfile();
  }, []);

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
        
        // Auto-close form after 3 seconds on success
        setTimeout(() => {
          setIsUpdatingPassword(false);
          setPasswordForm({ new: "", confirm: "" });
          setPasswordStatus({ type: "", message: "" });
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
        
        {/* --- PROFILE DETAILS BLOCK (READ ONLY) --- */}
        <div className="flex flex-col gap-6">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-3">
            Profile Details
          </h3>
          
          <div className="flex flex-col gap-1 relative h-[40px] justify-center">
            <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40 absolute top-0">Full Name</span>
            {/* Removed uppercase class for normal text casing */}
            <span className="text-xs font-medium tracking-wide text-[#0A0A0A] mt-4 block">
              {profile?.fullName || "—"}
            </span>
          </div>
          
          <div className="flex flex-col gap-1 relative h-[40px] justify-center">
            <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40 absolute top-0">Email Address</span>
            <span className="text-xs font-medium tracking-wide text-[#0A0A0A] mt-4 block opacity-60">
              {profile?.email || "—"}
            </span>
          </div>

          <div className="flex flex-col gap-1 relative h-[40px] justify-center">
            <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40 absolute top-0">Mobile Number</span>
            <span className="text-xs font-medium tracking-wide text-[#0A0A0A] mt-4 block">
              {profile?.mobileNumber || "—"}
            </span>
          </div>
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
                <span className="text-xs font-medium tracking-widest text-[#0A0A0A] mt-4 block">••••••••</span>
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
                <input 
                  type="password" 
                  value={passwordForm.new}
                  onChange={(e) => setPasswordForm({...passwordForm, new: e.target.value})}
                  className="w-full text-xs font-medium tracking-widest text-[#0A0A0A] bg-transparent border-b border-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] pb-1.5 transition-colors"
                />
              </div>
              
              <div className="flex flex-col gap-1">
                <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40">Confirm Password</span>
                <input 
                  type="password" 
                  value={passwordForm.confirm}
                  onChange={(e) => setPasswordForm({...passwordForm, confirm: e.target.value})}
                  className="w-full text-xs font-medium tracking-widest text-[#0A0A0A] bg-transparent border-b border-[#0A0A0A]/20 outline-none focus:border-[#0A0A0A] pb-1.5 transition-colors"
                />
              </div>

              {passwordStatus.message && (
                <span className={`text-[9px] font-bold uppercase tracking-[0.1em] ${passwordStatus.type === "error" ? "text-red-500" : "text-green-600"}`}>
                  {passwordStatus.message}
                </span>
              )}

              <div className="mt-2 flex items-center gap-4">
                <button onClick={handleSavePassword} disabled={isSavingPassword} className="px-6 py-2 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center gap-2 disabled:opacity-70">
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