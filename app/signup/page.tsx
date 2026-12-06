"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { motion, AnimatePresence } from "framer-motion";
import { Check, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

// --- FIREBASE IMPORTS (db dynamically imported inside handlers) ---
import { doc, setDoc, collection, query, where, getDocs } from "firebase/firestore";
import { 
  GoogleAuthProvider, 
  signInWithPopup,
  updateProfile,
  createUserWithEmailAndPassword
} from "firebase/auth";

export default function SignUpPage() {
  const router = useRouter();
  
  // App Notifications States
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);

  // Email & Verification States
  const [email, setEmail] = useState("");
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [emailOtp, setEmailOtp] = useState("");
  const [emailHash, setEmailHash] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);

  // Post-Verification Form States
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- BANKING-LEVEL SECURITY SWEEP ---
  // Ensure the user is completely logged out before creating a new account
  useEffect(() => {
    localStorage.clear();
    sessionStorage.clear();
    document.cookie.split(";").forEach((c) => {
      document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
    });

    const forceFirebaseLogout = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase");
        const auth = firebaseModule.auth;
        const { signOut } = await import("firebase/auth");
        await signOut(auth);
      } catch (err) {
        console.error("Firebase logout sweep failed:", err);
      }
    };
    
    forceFirebaseLogout();
  }, []);

  // --- PROGRESSIVE DISCLOSURE LOCKS ---
  const canSubmit = emailVerified && fullName.trim().length >= 2 && phoneNumber.trim().length >= 10;

  const clearNotifications = () => {
    setStatusError(null);
    setStatusSuccess(null);
  };

  // --- GOOGLE SIGN IN ---
  const handleGoogleSignIn = async (e: React.MouseEvent) => {
    e.preventDefault();
    clearNotifications();
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const auth = firebaseModule.auth;
      const db = firebaseModule.db;

      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      await setDoc(doc(db, "users", result.user.uid), {
        fullName: result.user.displayName,
        email: result.user.email,
        phoneNumber: result.user.phoneNumber || "",
        role: "client",
        createdAt: new Date().toISOString()
      }, { merge: true });
      router.push("/");
    } catch (error) {
      console.error("Google Sign In Error:", error);
      setStatusError("Failed to authenticate through Google.");
    }
  };

  // --- EMAIL OTP DISPATCH ---
  const handleSendEmailOtp = async (e: React.MouseEvent) => {
    e.preventDefault();
    clearNotifications();
    
    if (!email || !email.includes('@')) {
      setStatusError("Please specify a valid email address.");
      return;
    }

    setIsCheckingEmail(true);

    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const standardizedEmail = email.toLowerCase().trim();

      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", standardizedEmail));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        setStatusError("This email address is already registered. Try logging in.");
        setIsCheckingEmail(false);
        return; 
      }

      const minimumDelay = new Promise(resolve => setTimeout(resolve, 4000));
      const dispatchOtp = fetch('/api/email-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', email: standardizedEmail })
      }).then(res => res.json());

      const [_, data] = await Promise.all([minimumDelay, dispatchOtp]);
      
      if (data.success) {
         setEmailHash(data.hash);
         setEmailOtpSent(true);
         setStatusSuccess("A secure 4-digit code has been dispatched to your inbox.");
      } else {
         setStatusError(data.message || "Unable to dispatch verification email.");
      }
      
    } catch(err) {
       console.error("Error sending Email OTP:", err);
       setStatusError("Failed to communicate with authorization servers.");
    } finally {
       setIsCheckingEmail(false);
    }
  };

  // --- EMAIL OTP VERIFICATION ---
  const handleVerifyEmail = async (e: React.MouseEvent) => {
    e.preventDefault();
    clearNotifications();
    if (!emailOtp || !emailHash) return;

    try {
      const res = await fetch('/api/email-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', email: email.toLowerCase().trim(), otp: emailOtp, hash: emailHash })
      });
      const data = await res.json();
      
      if (data.success) {
         setEmailVerified(true);
         setStatusSuccess("Email verified successfully.");
      } else {
         setStatusError("Invalid or expired code. Please verify and try again.");
      }
    } catch(err) {
       console.error("Error verifying Email OTP:", err);
       setStatusError("Verification processing error occurred.");
    }
  };

  // --- ACCOUNT SETUP FLOW (PASSWORDLESS) ---
  const handleCreateAccount = async (e: React.MouseEvent) => {
    e.preventDefault();
    clearNotifications();
    if (!canSubmit) return;
    setIsSubmitting(true);

    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const auth = firebaseModule.auth;
      const db = firebaseModule.db;

      const standardizedEmail = email.toLowerCase().trim();
      
      const generatedPassword = Math.random().toString(36).slice(-10) + "A1!@";
      
      const userCredential = await createUserWithEmailAndPassword(auth, standardizedEmail, generatedPassword);
      const user = userCredential.user;
      
      await updateProfile(user, { displayName: fullName });

      await setDoc(doc(db, "users", user.uid), {
        fullName: fullName,
        email: standardizedEmail,
        phoneNumber: phoneNumber, 
        role: "client",
        createdAt: new Date().toISOString()
      });

      try {
        await fetch('/api/send-welcome-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: standardizedEmail, name: fullName })
        });
      } catch (emailError) {
        console.error("Non-fatal: Welcome email dispatch failed", emailError);
      }

      router.push("/account");
      
    } catch (error: any) {
      console.error("Account Creation Error:", error);
      if (error.code === 'auth/email-already-in-use') {
        setStatusError("This email address is already registered. Try logging in.");
      } else {
        setStatusError("Could not complete registration. Please check your details.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      
      <div className="pt-28 md:pt-40 pb-20 px-4 sm:px-6 lg:px-12 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 xl:gap-32">
        
        <div className="flex flex-col justify-center text-center lg:text-left mt-4 lg:mt-0">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4 md:mb-6 block">
            Harisha Designers Team
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight text-[#0A0A0A] mb-6 md:mb-8 leading-[1.1]">
            Create Your <br className="hidden md:block" /> Private Account.
          </h1>
          <p className="text-xs md:text-sm text-[#0A0A0A]/70 leading-relaxed max-w-md mx-auto lg:mx-0 mb-6 md:mb-12">
            Join the Harisha Designers atelier. Manage your bespoke orders, save your precise measurements to your digital profile, and authenticate seamlessly using secure email verification.
          </p>
          <div className="hidden lg:block w-full h-[1px] bg-[#0A0A0A]/10 mt-auto"></div>
        </div>

        <div className="bg-white p-5 sm:p-8 md:p-12 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-[#0A0A0A]/5 rounded-sm h-fit relative">
          <h2 className="text-base md:text-lg font-bold tracking-widest text-[#0A0A0A] uppercase mb-8 md:mb-10 border-b border-[#0A0A0A]/10 pb-4">
            Client Details
          </h2>

          <AnimatePresence mode="wait">
            {statusError && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-4 bg-red-50 border-l-2 border-red-600 text-red-900 flex items-start gap-3 rounded-sm"
              >
                <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                <span className="text-xs font-medium tracking-wide">{statusError}</span>
              </motion.div>
            )}

            {statusSuccess && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-4 bg-green-50 border-l-2 border-green-600 text-green-900 flex items-start gap-3 rounded-sm"
              >
                <Check size={16} className="mt-0.5 flex-shrink-0" />
                <span className="text-xs font-medium tracking-wide">{statusSuccess}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col gap-8">
            
            <div>
              <div className="relative flex items-center">
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="EMAIL ADDRESS" 
                  disabled={emailVerified || isCheckingEmail} 
                  className={`w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 pr-24 text-xs font-bold tracking-[0.15em] placeholder-[#0A0A0A]/40 outline-none transition-colors ${emailVerified ? 'text-[#0A0A0A]/50 border-green-700/30' : 'text-[#0A0A0A] focus:border-[#0A0A0A]'}`} 
                />
                {!emailVerified && !emailOtpSent && (
                  <button 
                    onClick={handleSendEmailOtp} 
                    disabled={isCheckingEmail}
                    className={`absolute right-0 text-[9px] font-bold uppercase tracking-[0.2em] transition-colors ${isCheckingEmail ? 'text-[#0A0A0A]/40 cursor-wait' : 'text-[#0A0A0A] hover:text-[#0A0A0A]/50'}`}
                  >
                    {isCheckingEmail ? "Authorizing..." : "Verify"}
                  </button>
                )}
                {emailVerified && (
                  <div className="absolute right-0 flex items-center gap-1.5 text-green-700">
                    <Check size={14} strokeWidth={3} />
                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] hidden sm:inline">Verified</span>
                  </div>
                )}
              </div>

              <AnimatePresence>
                {emailOtpSent && !emailVerified && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }} 
                    animate={{ opacity: 1, height: "auto" }} 
                    exit={{ opacity: 0, height: 0 }} 
                    className="overflow-hidden"
                  >
                    <div className="relative flex items-end pt-2 border-b border-[#0A0A0A]/20 focus-within:border-[#0A0A0A] transition-colors">
                      <input 
                        type="text" 
                        maxLength={4} 
                        value={emailOtp}
                        onChange={(e) => setEmailOtp(e.target.value)}
                        placeholder="ENTER 4-DIGIT EMAIL CODE" 
                        className="w-full bg-transparent py-2 pr-20 text-xs font-bold tracking-[0.6em] text-[#0A0A0A] placeholder-[#0A0A0A]/30 outline-none" 
                      />
                      <button onClick={handleVerifyEmail} className="absolute right-0 bottom-1.5 px-3 py-1.5 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] rounded-sm hover:bg-[#1A1A1A] transition-colors">Confirm</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {emailVerified && (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="flex flex-col gap-8"
                >
                  <input 
                    type="text" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="FULL NAME" 
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-[0.15em] text-[#0A0A0A] placeholder-[#0A0A0A]/40 focus:border-[#0A0A0A] outline-none transition-colors" 
                  />
                  
                  <input 
                    type="tel" 
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="MOBILE NUMBER" 
                    className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-[0.15em] text-[#0A0A0A] placeholder-[#0A0A0A]/40 focus:border-[#0A0A0A] outline-none transition-colors" 
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button 
              onClick={handleCreateAccount}
              whileHover={canSubmit ? { scale: 1.01 } : {}} 
              whileTap={canSubmit ? { scale: 0.98 } : {}} 
              disabled={!canSubmit || isSubmitting} 
              className={`w-full mt-4 py-4 text-xs font-bold uppercase tracking-[0.25em] rounded-sm transition-colors duration-500 ${canSubmit ? "bg-[#0A0A0A] text-[#FAF8F5] hover:bg-[#1A1A1A] cursor-pointer shadow-xl" : "bg-[#0A0A0A]/10 text-[#0A0A0A]/40 cursor-not-allowed"}`}
            >
              {isSubmitting ? "Generating Profile..." : canSubmit ? "Complete Registration" : "Verification Required"}
            </motion.button>

            <div className="flex items-center gap-4 py-1">
              <div className="h-[1px] flex-1 bg-[#0A0A0A]/10"></div>
              <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Or</span>
              <div className="h-[1px] flex-1 bg-[#0A0A0A]/10"></div>
            </div>

            <button 
              onClick={handleGoogleSignIn}
              className="w-full py-4 border border-[#0A0A0A]/20 text-[#0A0A0A] text-xs font-bold uppercase tracking-[0.15em] rounded-sm hover:border-[#0A0A0A] transition-colors flex items-center justify-center gap-3"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" xmlns="http://www.w3.org/2000/svg">
                <g transform="matrix(1, 0, 0, 1, 27.009001, -39.238998)">
                  <path fill="#4285F4" d="M -3.264 51.509 C -3.264 50.719 -3.334 49.969 -3.454 49.239 L -14.754 49.239 L -14.754 53.749 L -8.284 53.749 C -8.574 55.229 -9.424 56.479 -10.684 57.329 L -10.684 60.329 L -6.824 60.329 C -4.564 58.239 -3.264 55.159 -3.264 51.509 Z"/>
                  <path fill="#34A853" d="M -14.754 63.239 C -11.514 63.239 -8.804 62.159 -6.824 60.329 L -10.684 57.329 C -11.764 58.049 -13.134 58.489 -14.754 58.489 C -17.884 58.489 -20.534 56.379 -21.484 53.529 L -25.464 53.529 L -25.464 56.619 C -23.494 60.539 -19.444 63.239 -14.754 63.239 Z"/>
                  <path fill="#FBBC05" d="M -21.484 53.529 C -21.734 52.809 -21.864 52.039 -21.864 51.239 C -21.864 50.439 -21.724 49.669 -21.484 48.949 L -21.484 45.859 L -25.464 45.859 C -26.284 47.479 -26.754 49.299 -26.754 51.239 C -26.754 53.179 -26.284 54.999 -25.464 56.619 L -21.484 53.529 Z"/>
                  <path fill="#EA4335" d="M -14.754 43.989 C -12.984 43.989 -11.404 44.599 -10.154 45.789 L -6.734 42.369 C -8.804 40.429 -11.514 39.239 -14.754 39.239 C -19.444 39.239 -23.494 41.939 -25.464 45.859 L -21.484 48.949 C -20.534 46.099 -17.884 43.989 -14.754 43.989 Z"/>
                </g>
              </svg>
              Continue with Google
            </button>

            <p className="text-center text-xs font-medium text-[#0A0A0A]/60 mt-2">
              Already have an account? <a href="/login" className="text-[#0A0A0A] border-b border-[#0A0A0A] pb-0.5 ml-1 hover:text-[#0A0A0A]/60 transition-colors">Log In</a>
            </p>

          </div>
        </div>
      </div>
    </main>
  );
}