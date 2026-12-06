"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, Check, Loader2 } from "lucide-react";

import { collection, query, where, getDocs } from "firebase/firestore";
import { 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithCustomToken, 
  setPersistence, 
  browserSessionPersistence 
} from "firebase/auth";

// --- HELPER: DETECT DEVICE TYPE ---
const getDeviceType = () => {
  if (typeof window === "undefined") return "Unknown Device";
  const ua = navigator.userAgent;
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) return "Tablet";
  if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) return "Mobile";
  return "Desktop / Laptop";
};

export default function LoginPage() {
  const router = useRouter();
  
  // App Notifications States
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);

  // Email & OTP States
  const [email, setEmail] = useState("");
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [emailOtp, setEmailOtp] = useState("");
  const [emailHash, setEmailHash] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- BANKING-LEVEL SECURITY SWEEP ---
  // Annihilate all lingering offline data, cache, cookies, AND Firebase IndexedDB sessions
  useEffect(() => {
    // 1. Clear standard browser storage
    localStorage.clear();
    sessionStorage.clear();
    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
    });

    // 2. Force-kill the Firebase IndexedDB session
    const forceFirebaseLogout = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase");
        const auth = firebaseModule.auth;
        const { signOut } = await import("firebase/auth");
        
        // If Firebase thinks someone is logged in, forcefully sign them out
        await signOut(auth);
      } catch (err) {
        console.error("Firebase logout sweep failed:", err);
      }
    };
    
    forceFirebaseLogout();
  }, []);

  const clearNotifications = () => {
    setStatusError(null);
    setStatusSuccess(null);
  };

  // --- SECURE GOOGLE SIGN IN ---
  const handleGoogleSignIn = async (e: React.MouseEvent) => {
    e.preventDefault();
    clearNotifications();
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const auth = firebaseModule.auth;

      // ENFORCE BANKING-LEVEL SESSION SECURITY
      await setPersistence(auth, browserSessionPersistence);
      
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      // --- TRIGGER SECURITY ALERT ---
      if (result.user.email) {
        fetch('/api/auth/login-alert', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: result.user.email,
            device: getDeviceType(),
            userAgent: navigator.userAgent
          })
        }).catch(err => console.error("Login alert error:", err)); // Non-blocking catch
      }

      // Destroy back-button history so they can't swipe back to login
      router.replace("/");
    } catch (error) {
      console.error("Google Sign In Error:", error);
      setStatusError("Failed to sign in with Google.");
    }
  };

  // --- OTP DISPATCH FLOW ---
  const handleSendEmailOtp = async (e: React.MouseEvent) => {
    e.preventDefault();
    clearNotifications();
    
    if (!email || !email.includes('@')) {
      return setStatusError("Please specify a valid email address.");
    }

    setIsCheckingEmail(true);

    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const standardizedEmail = email.toLowerCase().trim();

      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", standardizedEmail));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        setStatusError("No account found with this email. Please sign up.");
        setIsCheckingEmail(false);
        return; 
      }

      const minimumDelay = new Promise(resolve => setTimeout(resolve, 3000));
      const dispatchOtp = fetch('/api/email-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', email: standardizedEmail })
      }).then(res => res.json());

      const [_, data] = await Promise.all([minimumDelay, dispatchOtp]);
      
      if (data.success) {
         setEmailHash(data.hash);
         setEmailOtpSent(true);
         setStatusSuccess("Check your inbox or spam folder for the OTP. If not found, double check your mail ID and check your mail storage also. If your mail storage is full, you are unable to receive mails from us.");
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

  // --- SECURE PASSWORDLESS LOGIN FLOW ---
  const handleLoginWithOtp = async (e: React.MouseEvent) => {
    e.preventDefault();
    clearNotifications();
    
    if (!emailOtp || !emailHash) return;
    setIsSubmitting(true);

    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const auth = firebaseModule.auth;

      const standardizedEmail = email.toLowerCase().trim();

      const res = await fetch('/api/email-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', email: standardizedEmail, otp: emailOtp, hash: emailHash })
      });
      const data = await res.json();
      
      if (data.success) {
         const tokenRes = await fetch('/api/admin/generate-token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: standardizedEmail })
         });
         const tokenData = await tokenRes.json();

         if (tokenData.success && tokenData.token) {
             // ENFORCE BANKING-LEVEL SESSION SECURITY
             await setPersistence(auth, browserSessionPersistence);
             await signInWithCustomToken(auth, tokenData.token);
             
             // --- TRIGGER SECURITY ALERT ---
             fetch('/api/auth/login-alert', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  email: standardizedEmail,
                  device: getDeviceType(),
                  userAgent: navigator.userAgent
                })
             }).catch(err => console.error("Login alert error:", err)); // Non-blocking catch

             // Destroy the back-button history
             router.replace("/");
         } else {
             setStatusError("Authentication token failed. Please contact support.");
         }

      } else {
         setStatusError("Invalid or expired code. Please verify and try again.");
      }
    } catch(err) {
       console.error("Login processing error:", err);
       setStatusError("An unexpected error occurred during login.");
    } finally {
       setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      
      <div className="pt-12 md:pt-16 lg:pt-20 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-32 items-start">
        
        <div className="flex flex-col justify-center mt-4 md:mt-8 text-center lg:text-left">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            Client Portal
          </span>
          <h1 className="text-5xl lg:text-6xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1]">
            Welcome Back <br className="hidden md:block" /> To The Atelier.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-md mx-auto lg:mx-0">
            Access your private account to track bespoke orders, review your saved measurements, and continue your personal styling journey using secure passwordless authentication.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 md:p-12 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-[#0A0A0A]/5 rounded-sm h-fit relative">
          <h2 className="text-base md:text-lg font-bold tracking-widest text-[#0A0A0A] uppercase mb-8 md:mb-10 border-b border-[#0A0A0A]/10 pb-4">
            Account Access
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
                <span className="text-xs font-medium tracking-wide leading-relaxed">{statusError}</span>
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
                <span className="text-xs font-medium tracking-wide leading-relaxed">{statusSuccess}</span>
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
                  disabled={emailOtpSent || isCheckingEmail} 
                  className={`w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 pr-24 text-xs font-bold tracking-[0.15em] placeholder-[#0A0A0A]/40 outline-none transition-colors ${emailOtpSent ? 'text-[#0A0A0A]/50 border-[#0A0A0A]/10' : 'text-[#0A0A0A] focus:border-[#0A0A0A]'}`} 
                />
                {!emailOtpSent && (
                  <button 
                    onClick={handleSendEmailOtp} 
                    disabled={isCheckingEmail}
                    className={`absolute right-0 text-[9px] font-bold uppercase tracking-[0.2em] transition-colors ${isCheckingEmail ? 'text-[#0A0A0A]/40 cursor-wait' : 'text-[#0A0A0A] hover:text-[#0A0A0A]/50'}`}
                  >
                    {isCheckingEmail ? "Authorizing..." : "Send OTP"}
                  </button>
                )}
                {emailOtpSent && (
                  <button 
                    onClick={() => { setEmailOtpSent(false); setStatusSuccess(null); setEmailOtp(""); }}
                    className="absolute right-0 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors"
                  >
                    Edit Email
                  </button>
                )}
              </div>

              <AnimatePresence>
                {emailOtpSent && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }} 
                    animate={{ opacity: 1, height: "auto" }} 
                    exit={{ opacity: 0, height: 0 }} 
                    className="overflow-hidden"
                  >
                    <div className="relative flex items-end pt-6 border-b border-[#0A0A0A]/20 focus-within:border-[#0A0A0A] transition-colors">
                      <input 
                        type="text" 
                        maxLength={4} 
                        value={emailOtp}
                        onChange={(e) => setEmailOtp(e.target.value)}
                        placeholder="ENTER 4-DIGIT SECURE CODE" 
                        className="w-full bg-transparent py-2 text-xs font-bold tracking-[0.4em] text-[#0A0A0A] placeholder-[#0A0A0A]/30 outline-none" 
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.button 
              onClick={handleLoginWithOtp}
              whileHover={emailOtpSent && emailOtp.length === 4 ? { scale: 1.01 } : {}} 
              whileTap={emailOtpSent && emailOtp.length === 4 ? { scale: 0.98 } : {}} 
              disabled={!emailOtpSent || emailOtp.length < 4 || isSubmitting} 
              className={`w-full mt-2 py-4 text-xs font-bold uppercase tracking-[0.25em] rounded-sm transition-colors duration-500 flex items-center justify-center gap-3 ${emailOtpSent && emailOtp.length === 4 ? "bg-[#0A0A0A] text-[#FAF8F5] hover:bg-[#1A1A1A] cursor-pointer shadow-xl" : "bg-[#0A0A0A]/10 text-[#0A0A0A]/40 cursor-not-allowed"}`}
            >
              {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : null}
              {isSubmitting ? "Authenticating..." : "Secure Login"}
            </motion.button>

            <div className="flex items-center gap-4 py-1">
              <div className="h-[1px] flex-1 bg-[#0A0A0A]/10"></div>
              <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Or</span>
              <div className="h-[1px] flex-1 bg-[#0A0A0A]/10"></div>
            </div>

            <button 
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full py-4 border border-[#0A0A0A]/20 text-[#0A0A0A] text-xs font-bold uppercase tracking-[0.15em] rounded-sm hover:border-[#0A0A0A] transition-colors flex items-center justify-center gap-4"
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
              Don't have an account? <a href="/signup" className="text-[#0A0A0A] border-b border-[#0A0A0A] pb-0.5 ml-1 hover:text-[#0A0A0A]/60 transition-colors">Sign Up</a>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}