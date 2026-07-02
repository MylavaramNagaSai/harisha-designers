"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

// --- FIREBASE IMPORTS ---
import { auth } from "@/lib/firebase";
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

export default function LoginPage() {
  const router = useRouter();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // --- STANDARD LOGIN LOGIC ---
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email || !password) {
      return setErrorMsg("Please enter both your email and password.");
    }

    setIsSubmitting(true);

    try {
      // Authenticate with Firebase Master Account
      await signInWithEmailAndPassword(auth, email, password);
      
      // Success! Redirect to home page where Navbar will instantly show Profile DP
      router.push("/");
      
    } catch (error: any) {
      console.error("Login Error:", error);
      // Clean up Firebase error messages for the user
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        setErrorMsg("Incorrect email or password. Please try again.");
      } else if (error.code === 'auth/invalid-email') {
        setErrorMsg("Please enter a valid email address.");
      } else if (error.code === 'auth/too-many-requests') {
        setErrorMsg("Too many failed attempts. Please try again later.");
      } else {
        setErrorMsg("Failed to log in. Please check your credentials.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- GOOGLE LOGIN LOGIC ---
  const handleGoogleSignIn = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      router.push("/");
    } catch (error) {
      console.error("Google Sign In Error:", error);
      setErrorMsg("Failed to sign in with Google.");
    }
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />
      
      <div className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-32 h-[calc(100vh-80px)] items-center">
        
        {/* Left Column: Branding */}
        <div className="flex flex-col justify-center">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6">
            Client Portal
          </span>
          <h1 className="text-5xl lg:text-6xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1]">
            Welcome Back <br /> To The Atelier.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-md">
            Access your private account to track bespoke orders, review your saved measurements, and continue your personal styling journey with Harisha Designers.
          </p>
        </div>

        {/* Right Column: Login Form */}
        <div className="bg-white p-8 md:p-12 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-[#0A0A0A]/5 rounded-sm">
          <h2 className="text-lg font-bold tracking-widest text-[#0A0A0A] uppercase mb-10 border-b border-[#0A0A0A]/10 pb-4">
            Account Access
          </h2>

          <form onSubmit={handleLogin} className="flex flex-col gap-8">
            
            {/* Error Message Banner */}
            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-[10px] font-bold uppercase tracking-[0.1em] rounded-sm text-center">
                {errorMsg}
              </div>
            )}

            {/* Email Input */}
            <input 
              type="email" 
              name="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="EMAIL ADDRESS" 
              className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-[0.15em] text-[#0A0A0A] placeholder-[#0A0A0A]/40 focus:border-[#0A0A0A] outline-none transition-colors" 
            />

            {/* Password Input & Forgot Password */}
            <div>
              <input 
                type="password" 
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="PASSWORD" 
                className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold tracking-[0.15em] text-[#0A0A0A] placeholder-[#0A0A0A]/40 focus:border-[#0A0A0A] outline-none transition-colors" 
              />
              <div className="flex justify-end mt-3">
                <a href="/forgot-password" className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#0A0A0A]/50 hover:text-[#0A0A0A] transition-colors">
                  Forgot Password?
                </a>
              </div>
            </div>

            {/* Submit Button */}
            <motion.button 
              type="submit"
              whileHover={{ scale: 1.01 }} 
              whileTap={{ scale: 0.98 }} 
              disabled={isSubmitting} 
              className={`w-full mt-2 py-5 text-xs font-bold uppercase tracking-[0.25em] rounded-sm transition-colors duration-500 ${isSubmitting ? "bg-[#0A0A0A]/80 text-[#FAFAFA] cursor-wait" : "bg-[#0A0A0A] text-[#FAFAFA] hover:bg-[#1A1A1A] cursor-pointer shadow-xl"}`}
            >
              {isSubmitting ? "Authenticating..." : "Log In"}
            </motion.button>

            {/* Elegant Divider */}
            <div className="flex items-center gap-4 py-1">
              <div className="h-[1px] flex-1 bg-[#0A0A0A]/10"></div>
              <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Or</span>
              <div className="h-[1px] flex-1 bg-[#0A0A0A]/10"></div>
            </div>

            {/* Google Login Button */}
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

            {/* Sign Up Redirect */}
            <p className="text-center text-xs font-medium text-[#0A0A0A]/60 mt-2">
              Don't have an account? <a href="/signup" className="text-[#0A0A0A] border-b border-[#0A0A0A] pb-0.5 ml-1 hover:text-[#0A0A0A]/60 transition-colors">Sign Up</a>
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}