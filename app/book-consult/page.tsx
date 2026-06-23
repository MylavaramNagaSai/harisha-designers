"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Clock } from "lucide-react";

export default function BookConsultPage() {
  // Form State
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [gender, setGender] = useState<string | null>(null);

  // Generate the next 14 days for the calendar
  const next14Days = Array.from({ length: 14 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i + 1); // Start from tomorrow
    return date;
  });

  const timeSlots = ["10:00 AM", "11:30 AM", "01:00 PM", "03:00 PM", "05:00 PM", "06:30 PM"];

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />
      
      <div className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-32">
        
        {/* Left Column: Editorial Copy */}
        <div className="flex flex-col justify-center">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6">
            The Virtual Atelier
          </span>
          <h1 className="text-5xl lg:text-6xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1]">
            Reserve Your <br /> Private Fitting.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-md mb-12">
            Connect directly with our master tailors and lead designers from the comfort of your home. Whether you are planning a bridal trousseau or require precise measurements for a bespoke suit, our team is dedicated to bringing your vision to life.
          </p>
          
          <div className="hidden lg:block w-full h-[1px] bg-[#0A0A0A]/10 mt-auto"></div>
        </div>

        {/* Right Column: Interactive Booking Form */}
        <div className="bg-white p-8 md:p-12 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-[#0A0A0A]/5 rounded-sm">
          <h2 className="text-lg font-bold tracking-widest text-[#0A0A0A] uppercase mb-10 border-b border-[#0A0A0A]/10 pb-4">
            Appointment Details
          </h2>

          <div className="flex flex-col gap-10">
            
            {/* 1. Date Selection */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Calendar size={16} className="text-[#0A0A0A]/50" />
                <label className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Select Date</label>
              </div>
              <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                {next14Days.map((date, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedDate(idx)}
                    className={`py-3 px-2 border rounded-sm text-center transition-all ${
                      selectedDate === idx 
                        ? "border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFAFA]" 
                        : "border-[#0A0A0A]/10 hover:border-[#0A0A0A]/40 text-[#0A0A0A]"
                    }`}
                  >
                    <div className="text-[10px] uppercase tracking-widest mb-1 opacity-70">
                      {date.toLocaleDateString("en-US", { weekday: "short" })}
                    </div>
                    <div className="text-sm font-bold">
                      {date.getDate()} {date.toLocaleDateString("en-US", { month: "short" })}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Time Selection (Reveals only after date is selected) */}
            <AnimatePresence>
              {selectedDate !== null && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="flex items-center gap-3 mb-4 pt-2">
                    <Clock size={16} className="text-[#0A0A0A]/50" />
                    <label className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Select Time</label>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {timeSlots.map((time) => (
                      <button
                        key={time}
                        onClick={() => setSelectedTime(time)}
                        className={`py-3 border rounded-sm text-xs font-bold tracking-widest transition-all ${
                          selectedTime === time 
                            ? "border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFAFA]" 
                            : "border-[#0A0A0A]/10 hover:border-[#0A0A0A]/40 text-[#0A0A0A]"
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
            <div className="flex flex-col gap-6 pt-4 border-t border-[#0A0A0A]/10">
              <input 
                type="text" 
                placeholder="FULL NAME" 
                className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold uppercase tracking-[0.15em] text-[#0A0A0A] placeholder-[#0A0A0A]/40 focus:border-[#0A0A0A] outline-none transition-colors"
              />
              <input 
                type="tel" 
                placeholder="MOBILE NUMBER" 
                className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold uppercase tracking-[0.15em] text-[#0A0A0A] placeholder-[#0A0A0A]/40 focus:border-[#0A0A0A] outline-none transition-colors"
              />
              
              {/* Gender Selection */}
              <div className="pt-2">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 block mb-4">Focus Demographic</label>
                <div className="flex gap-4">
                  {["Women", "Men", "Kids"].map((g) => (
                    <button
                      key={g}
                      onClick={() => setGender(g)}
                      className={`flex-1 py-3 border rounded-sm text-[11px] font-bold uppercase tracking-[0.2em] transition-all ${
                        gender === g 
                          ? "border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFAFA]" 
                          : "border-[#0A0A0A]/10 hover:border-[#0A0A0A]/40 text-[#0A0A0A]"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. Submit Button */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="w-full mt-4 py-5 bg-[#0A0A0A] text-[#FAFAFA] text-xs font-bold uppercase tracking-[0.25em] rounded-sm hover:bg-[#1A1A1A] transition-colors"
            >
              Confirm Reservation
            </motion.button>

          </div>
        </div>
      </div>
    </main>
  );
}