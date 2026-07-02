"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";

// --- FIREBASE IMPORTS ---
import { auth, db } from "@/lib/firebase";
import { doc, setDoc } from "firebase/firestore";
import { 
  RecaptchaVerifier, 
  signInWithPhoneNumber, 
  ConfirmationResult, 
  GoogleAuthProvider, 
  signInWithPopup,
  EmailAuthProvider,
  linkWithCredential,
  updateProfile
} from "firebase/auth";

declare global {
  interface Window {
    recaptchaVerifier: any;
  }
}

export default function SignUpPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form States
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState<string | null>(null);
  const [password, setPassword] = useState("");

  // Mobile Verification States
  const [mobileNumber, setMobileNumber] = useState("");
  const [mobileOtp, setMobileOtp] = useState("");
  const [mobileOtpSent, setMobileOtpSent] = useState(false);
  const [mobileVerified, setMobileVerified] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  // Email Verification States
  const [email, setEmail] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [emailHash, setEmailHash] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);

  // ==========================================
  // PROGRESSIVE DISCLOSURE LOCKS
  // ==========================================
  const step1Complete = fullName.trim().length >= 2;
  const step2Complete = emailVerified;
  const step3Complete = mobileVerified;
  const step4Complete = gender !== null && password.length >= 6;
  const canSubmit = step1Complete && step2Complete && step3Complete && step4Complete;

  // --- FIREBASE: GOOGLE AUTH ---
  const handleGoogleSignIn = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      await setDoc(doc(db, "users", result.user.uid), {
        fullName: result.user.displayName,
        email: result.user.email,
        role: "client",
        createdAt: new Date().toISOString()
      }, { merge: true });
      router.push("/");
    } catch (error) {
      console.error("Google Sign In Error:", error);
    }
  };

  // --- CUSTOM EMAIL OTP LOGIC ---
  const handleSendEmailOtp = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return alert("Please enter a valid email address.");

    try {
      const res = await fetch('/api/email-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', email })
      });
      const data = await res.json();
      
      if (data.success) {
         setEmailHash(data.hash);
         setEmailOtpSent(true);
         alert("OTP Generated! Check your VS Code Terminal."); 
      } else {
         alert("Error from server: " + data.message);
      }
    } catch(err) {
       console.error("Error sending Email OTP:", err);
       alert("Failed to connect to the backend API.");
    }
  };

  const handleVerifyEmail = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!emailOtp || !emailHash) return;

    try {
      const res = await fetch('/api/email-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', email, otp: emailOtp, hash: emailHash })
      });
      const data = await res.json();
      
      if (data.success) {
         setEmailVerified(true);
      } else {
         alert("Invalid OTP code. Please try again.");
      }
    } catch(err) {
       console.error("Error verifying Email OTP:", err);
    }
  };

  // --- FIREBASE: SEND SMS OTP (UPDATED FOR NEXT.JS STRICT MODE) ---
  const handleSendMobileOtp = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!mobileNumber) return alert("Please enter a valid mobile number.");
    
    try {
      const formattedNumber = mobileNumber.startsWith('+') ? mobileNumber : `+91${mobileNumber}`;
      
      // 1. Clear any ghost reCAPTCHA instances from React rendering twice
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = null;
      }

      // 2. Initialize a perfectly fresh reCAPTCHA exactly when the user clicks
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
      });

      const appVerifier = window.recaptchaVerifier;
      
      // 3. Send the SMS
      const confirmation = await signInWithPhoneNumber(auth, formattedNumber, appVerifier);
      setConfirmationResult(confirmation);
      setMobileOtpSent(true);
      
    } catch (error: any) {
      console.error("Detailed SMS Error:", error.code, error.message);
      
      // 4. Clean up the broken reCAPTCHA so the user can try again immediately
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = null;
      }
      
      alert(`Failed to send SMS: ${error.message}`);
    }
  };

  const handleVerifyMobile = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!confirmationResult || !mobileOtp) return;
    try {
      await confirmationResult.confirm(mobileOtp);
      setMobileVerified(true);
    } catch (error) {
      console.error("Error verifying OTP:", error);
      alert("Invalid OTP.");
    }
  };

  // --- CREATE MASTER ACCOUNT LOGIC ---
  const handleCreateAccount = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setIsSubmitting(true);

    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Authentication missing. Please verify your mobile number again.");

      const credential = EmailAuthProvider.credential(email, password);
      await linkWithCredential(user, credential);
      await updateProfile(user, { displayName: fullName });

      await setDoc(doc(db, "users", user.uid), {
        fullName: fullName,
        email: email,
        mobileNumber: mobileNumber,
        gender: gender,
        role: "client",
        createdAt: new Date().toISOString()
      });

      router.push("/");
      
    } catch (error: any) {
      console.error("Error creating account:", error);
      if (error.code === 'auth/credential-already-in-use' || error.code === 'auth/email-already-in-use') {
        alert("An account with this email already exists. Please Log In instead.");
      } else {
        alert("Failed to create account. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />
      <div id="recaptcha-container"></div>
      
      <div className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-32">
        
        <div className="flex flex-col justify-center">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6">
            The Inner Circle
          </span>
          <h1 className="text-5xl lg:text-6xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1]">
            Create Your <br /> Private Account.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-md mb-12">
            Join the Harisha Designers atelier. Manage your bespoke orders, save your precise measurements to your digital profile, and receive exclusive invitations to our seasonal couture drops.
          </p>
          <div className="hidden lg:block w-full h-[1px] bg-[#0A0A0A]/10 mt-auto"></div>
        </div>

        <div className="bg-white p-8 md:p-12 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-[#0A0A0A]/5 rounded-sm">
          <h2 className="text-lg font-bold tracking-widest text-[#0A0A0A] uppercase mb-10 border-b border-[#0A0A0A]/10 pb-4">
            Client Details
          </h2>

          <div className="flex flex-col gap-8">
            
            {/* STEP 1: FULL NAME */}
            <input 
              type="text" 
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="FULL NAME" 
              className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-[0.15em] text-[#0A0A0A] placeholder-[#0A0A0A]/40 focus:border-[#0A0A0A] outline-none transition-colors" 
            />
            
            {/* STEP 2: EMAIL */}
            <div className={`transition-all duration-700 ease-out ${step1Complete ? 'opacity-100 translate-y-0' : 'opacity-30 pointer-events-none translate-y-2 grayscale'}`}>
              <div className="relative flex items-center">
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="EMAIL ADDRESS" 
                  disabled={emailVerified} 
                  className={`w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 pr-16 text-xs font-bold tracking-[0.15em] placeholder-[#0A0A0A]/40 outline-none transition-colors ${emailVerified ? 'text-[#0A0A0A]/50' : 'text-[#0A0A0A] focus:border-[#0A0A0A]'}`} 
                />
                {!emailVerified && !emailOtpSent && (
                  <button onClick={handleSendEmailOtp} className="absolute right-0 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] hover:text-[#0A0A0A]/50 transition-colors">Verify</button>
                )}
                {emailVerified && (
                  <div className="absolute right-0 flex items-center gap-1.5 text-green-700">
                    <Check size={14} strokeWidth={3} />
                    <span className="text-[9px] font-bold uppercase tracking-[0.2em]">Verified</span>
                  </div>
                )}
              </div>
              <AnimatePresence>
                {emailOtpSent && !emailVerified && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="relative flex items-end pt-4">
                      <input 
                        type="text" 
                        maxLength={6} 
                        value={emailOtp}
                        onChange={(e) => setEmailOtp(e.target.value)}
                        placeholder="EMAIL OTP" 
                        className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-2 pr-24 text-xs font-bold tracking-[0.5em] text-[#0A0A0A] placeholder-[#0A0A0A]/30 focus:border-[#0A0A0A] outline-none transition-colors" 
                      />
                      <button onClick={handleVerifyEmail} className="absolute right-0 bottom-1.5 px-4 py-2 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] rounded-sm hover:bg-[#1A1A1A] transition-colors">Confirm</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* STEP 3: MOBILE */}
            <div className={`transition-all duration-700 ease-out ${step2Complete ? 'opacity-100 translate-y-0' : 'opacity-30 pointer-events-none translate-y-2 grayscale'}`}>
              <div className="relative flex items-center">
                <input type="tel" value={mobileNumber} onChange={(e) => setMobileNumber(e.target.value)} placeholder="MOBILE NUMBER" disabled={mobileVerified || mobileOtpSent} className={`w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 pr-16 text-xs font-bold tracking-[0.15em] placeholder-[#0A0A0A]/40 outline-none transition-colors ${mobileVerified ? 'text-[#0A0A0A]/50' : 'text-[#0A0A0A] focus:border-[#0A0A0A]'}`} />
                {!mobileVerified && !mobileOtpSent && (
                  <button onClick={handleSendMobileOtp} className="absolute right-0 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] hover:text-[#0A0A0A]/50 transition-colors">Verify</button>
                )}
                {mobileVerified && (
                  <div className="absolute right-0 flex items-center gap-1.5 text-green-700">
                    <Check size={14} strokeWidth={3} />
                    <span className="text-[9px] font-bold uppercase tracking-[0.2em]">Verified</span>
                  </div>
                )}
              </div>
              <AnimatePresence>
                {mobileOtpSent && !mobileVerified && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="relative flex items-end pt-4">
                      <input type="text" maxLength={6} value={mobileOtp} onChange={(e) => setMobileOtp(e.target.value)} placeholder="SMS OTP" className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-2 pr-24 text-xs font-bold tracking-[0.5em] text-[#0A0A0A] placeholder-[#0A0A0A]/30 focus:border-[#0A0A0A] outline-none transition-colors" />
                      <button onClick={handleVerifyMobile} className="absolute right-0 bottom-1.5 px-4 py-2 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] rounded-sm hover:bg-[#1A1A1A] transition-colors">Confirm</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
              
            {/* STEP 4: GENDER & PASSWORD */}
            <div className={`flex flex-col gap-8 transition-all duration-700 ease-out ${step3Complete ? 'opacity-100 translate-y-0' : 'opacity-30 pointer-events-none translate-y-2 grayscale'}`}>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 block mb-4">Select Gender</label>
                <div className="flex gap-4">
                  {["Female", "Male", "Other"].map((g) => (
                    <button key={g} onClick={() => setGender(g)} className={`flex-1 py-3 border rounded-sm text-[11px] font-bold uppercase tracking-[0.2em] transition-all ${gender === g ? "border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFAFA]" : "border-[#0A0A0A]/10 hover:border-[#0A0A0A]/40 text-[#0A0A0A]"}`}>{g}</button>
                  ))}
                </div>
              </div>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="CREATE PASSWORD (MIN 6 CHARS)" 
                className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-[0.15em] text-[#0A0A0A] placeholder-[#0A0A0A]/40 focus:border-[#0A0A0A] outline-none transition-colors" 
              />
            </div>

            {/* MAIN SUBMIT BUTTON */}
            <motion.button 
              onClick={handleCreateAccount}
              whileHover={canSubmit ? { scale: 1.01 } : {}} 
              whileTap={canSubmit ? { scale: 0.98 } : {}} 
              disabled={!canSubmit || isSubmitting} 
              className={`w-full mt-4 py-5 text-xs font-bold uppercase tracking-[0.25em] rounded-sm transition-colors duration-500 ${canSubmit ? "bg-[#0A0A0A] text-[#FAFAFA] hover:bg-[#1A1A1A] cursor-pointer shadow-xl" : "bg-[#0A0A0A]/10 text-[#0A0A0A]/40 cursor-not-allowed"}`}
            >
              {isSubmitting ? "Creating Account..." : canSubmit ? "Create Account" : "Verification Required"}
            </motion.button>

            {/* Elegant Divider */}
            <div className="flex items-center gap-4 py-1">
              <div className="h-[1px] flex-1 bg-[#0A0A0A]/10"></div>
              <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Or</span>
              <div className="h-[1px] flex-1 bg-[#0A0A0A]/10"></div>
            </div>

            {/* Google Sign Up Button */}
            <button 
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

            {/* Login Redirect */}
            <p className="text-center text-xs font-medium text-[#0A0A0A]/60 mt-2">
              Already have an account? <a href="/login" className="text-[#0A0A0A] border-b border-[#0A0A0A] pb-0.5 ml-1 hover:text-[#0A0A0A]/60 transition-colors">Log In</a>
            </p>

          </div>
        </div>
      </div>
    </main>
  );
}