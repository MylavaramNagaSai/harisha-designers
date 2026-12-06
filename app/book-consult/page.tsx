"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Clock, CheckCircle2, AlertTriangle } from "lucide-react";

// FIREBASE INTEGRATION (auth kept for client-side state listener, db dynamically imported)
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { collection, addDoc } from "firebase/firestore";

export default function BookConsultPage() {
  const router = useRouter();

  // Authentication State
  const [user, setUser] = useState<User | null>(null);

  // Form State
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [gender, setGender] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  
  // Submission & Error State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Generate the next 14 days for the calendar
  const next14Days = Array.from({ length: 14 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i + 1); 
    return date;
  });

  const timeSlots = ["10:00 AM", "11:30 AM", "01:00 PM", "03:00 PM", "05:00 PM", "06:30 PM"];

  // 1. Listen for Logged-In User
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // 2. Handle Form Submission
  const handleConfirmReservation = async () => {
    setErrorMessage(null); 

    // If not logged in, force redirect to login
    if (!user) {
      router.push("/login?redirect=/book-consult");
      return;
    }

    // Validation
    if (selectedDate === null || !selectedTime || !fullName || !mobileNumber || !gender) {
      setErrorMessage("Please complete all details to confirm your reservation.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Dynamically import db to bypass strict static type checking
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const dateObj = next14Days[selectedDate];
      const formattedDate = `${dateObj.getDate()} ${dateObj.toLocaleDateString("en-US", { month: "short" })} ${dateObj.getFullYear()}`;

      // 1. Save directly to Firestore
      await addDoc(collection(db, "consultations"), {
        userId: user.uid,
        email: user.email, 
        fullName: fullName,
        mobileNumber: mobileNumber,
        date: formattedDate,
        time: selectedTime,
        demographic: gender,
        status: "Pending",
        createdAt: new Date().toISOString()
      });

      // 2. Trigger the Email API
      const emailResponse = await fetch("/api/send-booking-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          fullName: fullName,
          date: formattedDate,
          time: selectedTime,
        }),
      });

      // Ensure the email actually sent
      if (!emailResponse.ok) {
        throw new Error("Database saved, but the email engine failed to send. Check your .env setup!");
      }

      setSuccess(true);
    } catch (error: any) {
      console.error("Error booking consultation:", error);
      setErrorMessage(error.message || "Something went wrong with our servers. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- SUCCESS SCREEN ---
  if (success) {
    return (
      <main className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center text-center px-4 sm:px-6">
        <Navbar />
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-16 h-16 sm:w-20 sm:h-20 bg-[#0A0A0A] rounded-full flex items-center justify-center text-[#FAF8F5] mb-6 sm:mb-8 shadow-xl"
        >
          <CheckCircle2 size={32} strokeWidth={1.5} className="sm:w-10 sm:h-10" />
        </motion.div>
        <h1 className="text-2xl sm:text-3xl font-light tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">Reservation Confirmed</h1>
        <p className="text-xs sm:text-sm text-[#0A0A0A]/60 mb-8 max-w-md leading-relaxed px-4">
          Thank you, {fullName}. Your private fitting has been scheduled for {next14Days[selectedDate!].toLocaleDateString("en-US", { month: "short", day: "numeric" })} at {selectedTime}. A confirmation email has been sent to <strong className="text-[#0A0A0A]">{user?.email}</strong>.
        </p>
        <button 
          onClick={() => router.push("/")} 
          className="px-8 sm:px-10 py-4 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm shadow-md"
        >
          Return to Boutique
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      
      {/* FIX APPLIED: Dramatically reduced top padding (pt-8/lg:pt-20) and gaps to optimize for mobile */}
      <div className="pt-8 sm:pt-12 lg:pt-20 pb-32 px-4 sm:px-6 lg:px-12 max-w-[1400px] mx-auto flex flex-col lg:grid lg:grid-cols-2 gap-10 lg:gap-16 xl:gap-24">
        
        {/* Left Column: Editorial Copy */}
        <div className="flex flex-col justify-center mt-4 lg:mt-0">
          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4 sm:mb-6">
            The Virtual Atelier
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight text-[#0A0A0A] mb-6 sm:mb-8 leading-[1.15] lg:leading-[1.1]">
            Reserve Your <br className="hidden sm:block" /> Private Fitting.
          </h1>
          <p className="text-xs sm:text-sm text-[#0A0A0A]/70 leading-relaxed max-w-md mb-8 sm:mb-12">
            Connect directly with our master tailors and lead designers from the comfort of your home. Whether you are planning a bridal trousseau or require precise measurements for a bespoke suit, our team is dedicated to bringing your vision to life.
          </p>
          
          <div className="hidden lg:block w-full h-[1px] bg-[#0A0A0A]/10 mt-auto"></div>
        </div>

        {/* Right Column: Interactive Booking Form */}
        {/* FIX APPLIED: Reduced padding on mobile (p-6) so elements fit beautifully on small screens */}
        <div className="bg-white p-6 sm:p-8 lg:p-12 shadow-[0_10px_40px_rgba(0,0,0,0.04)] border border-[#0A0A0A]/5 rounded-sm">
          <h2 className="text-sm sm:text-lg font-bold tracking-widest text-[#0A0A0A] uppercase mb-8 sm:mb-10 border-b border-[#0A0A0A]/10 pb-4">
            Appointment Details
          </h2>

          <div className="flex flex-col gap-8 sm:gap-10">
            
            {/* 1. Date Selection */}
            <div>
              <div className="flex items-center gap-2 sm:gap-3 mb-4">
                <Calendar size={14} className="text-[#0A0A0A]/50 sm:w-4 sm:h-4" />
                <label className="text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Select Date</label>
              </div>
              {/* FIX APPLIED: Adjusted grid to fit mobile screens perfectly (grid-cols-3 to 4) */}
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-3">
                {next14Days.map((date, idx) => (
                  <button
                    key={idx}
                    onClick={() => { setSelectedDate(idx); setErrorMessage(null); }}
                    className={`py-2.5 sm:py-3 px-1 sm:px-2 border rounded-sm text-center transition-all ${
                      selectedDate === idx 
                        ? "border-[#0A3622] bg-[#0A3622] text-[#FAF8F5] shadow-sm" 
                        : "border-[#0A0A0A]/10 hover:border-[#0A3622]/50 text-[#0A0A0A]"
                    }`}
                  >
                    <div className="text-[8px] sm:text-[10px] uppercase tracking-widest mb-0.5 sm:mb-1 opacity-70">
                      {date.toLocaleDateString("en-US", { weekday: "short" })}
                    </div>
                    <div className="text-xs sm:text-sm font-bold">
                      {date.getDate()} {date.toLocaleDateString("en-US", { month: "short" })}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Time Selection */}
            <AnimatePresence>
              {selectedDate !== null && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="flex items-center gap-2 sm:gap-3 mb-4 pt-2">
                    <Clock size={14} className="text-[#0A0A0A]/50 sm:w-4 sm:h-4" />
                    <label className="text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Select Time</label>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                    {timeSlots.map((time) => (
                      <button
                        key={time}
                        onClick={() => { setSelectedTime(time); setErrorMessage(null); }}
                        className={`py-2.5 sm:py-3 border rounded-sm text-[10px] sm:text-xs font-bold tracking-widest transition-all ${
                          selectedTime === time 
                            ? "border-[#0A3622] bg-[#0A3622] text-[#FAF8F5] shadow-sm" 
                            : "border-[#0A0A0A]/10 hover:border-[#0A3622]/50 text-[#0A0A0A]"
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 3. Personal Details */}
            <div className="flex flex-col gap-5 sm:gap-6 pt-2 sm:pt-4 border-t border-[#0A0A0A]/10">
              <input 
                type="text" 
                placeholder="FULL NAME"
                value={fullName}
                onChange={(e) => { setFullName(e.target.value); setErrorMessage(null); }}
                className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-2.5 sm:py-3 text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#0A0A0A] placeholder-[#0A0A0A]/40 focus:border-[#0A3622] outline-none transition-colors"
              />
              <input 
                type="tel" 
                placeholder="MOBILE NUMBER"
                value={mobileNumber}
                onChange={(e) => { setMobileNumber(e.target.value); setErrorMessage(null); }}
                className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-2.5 sm:py-3 text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#0A0A0A] placeholder-[#0A0A0A]/40 focus:border-[#0A3622] outline-none transition-colors"
              />
              
              {/* Gender Selection */}
              <div className="pt-2 sm:pt-4">
                <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 block mb-3 sm:mb-4">Focus Demographic</label>
                <div className="flex gap-2 sm:gap-4">
                  {["Women", "Men", "Kids"].map((g) => (
                    <button
                      key={g}
                      onClick={() => { setGender(g); setErrorMessage(null); }}
                      className={`flex-1 py-2.5 sm:py-3 border rounded-sm text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.2em] transition-all ${
                        gender === g 
                          ? "border-[#0A3622] bg-[#0A3622] text-[#FAF8F5] shadow-sm" 
                          : "border-[#0A0A0A]/10 hover:border-[#0A3622]/50 text-[#0A0A0A]"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. Action Area (Error & Submit) */}
            <div className="flex flex-col gap-3 sm:gap-4 mt-2">
              <AnimatePresence>
                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="py-2.5 sm:py-3 px-3 sm:px-4 bg-red-50 border border-red-100 text-red-600 text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.2em] flex items-center gap-2 sm:gap-3 rounded-sm">
                      <AlertTriangle size={14} className="shrink-0 sm:w-4 sm:h-4" />
                      <span>{errorMessage}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                onClick={handleConfirmReservation}
                disabled={isSubmitting}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-4 sm:py-5 bg-[#0A0A0A] text-[#FAF8F5] text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] rounded-sm hover:bg-[#1A1A1A] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
              >
                {isSubmitting ? "Processing..." : (!user ? "Login to Reserve" : "Confirm Reservation")}
              </motion.button>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}