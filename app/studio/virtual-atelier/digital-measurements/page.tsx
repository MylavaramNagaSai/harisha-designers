"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { Ruler, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";

// --- MEASUREMENT DATA ---
const womensMeasurements = [
  { id: "bust", name: "Bust", instruction: "Measure around the fullest part of your bust. Ensure the tape is straight across your back and parallel to the floor. Keep your arms relaxed at your sides." },
  { id: "waist", name: "Natural Waist", instruction: "Find the narrowest part of your waist, typically just above your belly button and below your rib cage. Do not suck in your stomach; breathe naturally." },
  { id: "hips", name: "Hips", instruction: "Stand with your heels together. Measure around the fullest part of your hips and seat. This is usually 7-9 inches below your natural waist." },
  { id: "shoulder", name: "Shoulder to Shoulder", instruction: "Measure across your upper back from the tip of one shoulder bone to the tip of the other. The tape should follow the natural curve of your back." },
  { id: "sleeve", name: "Sleeve Length", instruction: "With your arm slightly bent, measure from the tip of your shoulder bone, down the outside of your arm, to your wrist bone." },
  { id: "length", name: "Hollow to Hem", instruction: "Measure from the hollow at the base of your neck (between your collarbones) straight down to where you want the hem of the garment to fall. Wear the shoes you intend to pair with the outfit." }
];

const mensMeasurements = [
  { id: "neck", name: "Neck", instruction: "Measure around the base of your neck where a shirt collar would naturally sit. Keep one finger between the tape and your neck for comfort." },
  { id: "chest", name: "Chest", instruction: "Measure around the fullest part of your chest, keeping the tape high up under your armpits and straight across your shoulder blades." },
  { id: "waist", name: "Waist", instruction: "Measure around your waistline where you normally wear your trousers. Keep the tape comfortably snug, not tight." },
  { id: "seat", name: "Seat / Hips", instruction: "Stand with your heels together and measure around the fullest part of your hips and buttocks." },
  { id: "shoulder", name: "Shoulder Width", instruction: "Measure across the top of the back from the end of the left shoulder bone to the end of the right shoulder bone." },
  { id: "sleeve", name: "Sleeve Length", instruction: "Place one end of the tape at the base of the back of your neck, measure across your shoulder, and down your arm to your wrist bone with your arm slightly bent." },
  { id: "inseam", name: "Inseam", instruction: "Measure from the highest point of your inner thigh down the inside of your leg to the bottom of your ankle bone, or where you want the trouser to break." }
];

export default function DigitalMeasurementsPage() {
  const [activeTab, setActiveTab] = useState<"women" | "men">("women");

  return (
    <main className="min-h-screen bg-[#FAF8F5] font-sans selection:bg-[#0A0A0A] selection:text-[#FAF8F5]">
      <Navbar />

      {/* 1. EDITORIAL HERO SECTION */}
      <section className="pt-40 pb-16 px-6 lg:px-12 max-w-[1000px] mx-auto text-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex flex-col items-center"
        >
          <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-8">
            <span>Studio</span>
            <span>/</span>
            <span>Virtual Atelier</span>
            <span>/</span>
            <span className="text-[#0A0A0A]">Measurements</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-8">
            The Master Guide
          </h1>
          <p className="text-sm md:text-base font-medium text-[#0A0A0A]/60 max-w-2xl leading-relaxed">
            Flawless couture begins with millimeter precision. Use this comprehensive guide to capture your exact biometric data from the comfort of your home.
          </p>
        </motion.div>
      </section>

      {/* 2. PREPARATION & PRO TIPS */}
      <section className="px-6 lg:px-12 max-w-[1200px] mx-auto mb-20">
        <div className="bg-white border border-[#0A0A0A]/10 p-8 md:p-12 flex flex-col md:flex-row gap-12 rounded-sm shadow-sm">
          <div className="md:w-1/3 border-b md:border-b-0 md:border-r border-[#0A0A0A]/10 pb-8 md:pb-0 md:pr-8">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-4 flex items-center gap-2">
              <AlertCircle size={16} className="text-[#0A3622]" /> Before You Begin
            </h2>
            <p className="text-xs font-medium text-[#0A0A0A]/60 leading-relaxed">
              For the most accurate results, we highly recommend having a friend or family member assist you with the measuring process.
            </p>
          </div>
          <div className="md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="flex gap-4">
              <CheckCircle2 size={16} className="text-[#0A3622] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-2">Use a Soft Tape</h4>
                <p className="text-[11px] font-medium text-[#0A0A0A]/50 leading-relaxed">Always use a flexible, soft measuring tape. Never use metal construction tape.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <CheckCircle2 size={16} className="text-[#0A3622] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-2">Fitted Clothing</h4>
                <p className="text-[11px] font-medium text-[#0A0A0A]/50 leading-relaxed">Wear form-fitting undergarments or light clothing to avoid adding bulk to your measurements.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <CheckCircle2 size={16} className="text-[#0A3622] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-2">Keep It Level</h4>
                <p className="text-[11px] font-medium text-[#0A0A0A]/50 leading-relaxed">Ensure the tape measure remains parallel to the floor for all horizontal measurements.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <CheckCircle2 size={16} className="text-[#0A3622] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-2">Two Finger Rule</h4>
                <p className="text-[11px] font-medium text-[#0A0A0A]/50 leading-relaxed">Keep the tape snug against your body, but loose enough to slide two fingers underneath comfortably.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. THE MEASUREMENT GUIDE (TABS) */}
      <section className="px-6 lg:px-12 max-w-[1000px] mx-auto mb-32">
        
        {/* Toggle Switches */}
        <div className="flex justify-center border-b border-[#0A0A0A]/10 mb-12">
          <button
            onClick={() => setActiveTab("women")}
            className={`px-8 py-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-all relative ${
              activeTab === "women" ? "text-[#0A0A0A]" : "text-[#0A0A0A]/40 hover:text-[#0A0A0A]/70"
            }`}
          >
            Womenswear Guide
            {activeTab === "women" && (
              <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 w-full h-[2px] bg-[#0A3622]" />
            )}
          </button>
          <button
            onClick={() => setActiveTab("men")}
            className={`px-8 py-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-all relative ${
              activeTab === "men" ? "text-[#0A0A0A]" : "text-[#0A0A0A]/40 hover:text-[#0A0A0A]/70"
            }`}
          >
            Menswear Guide
            {activeTab === "men" && (
              <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 w-full h-[2px] bg-[#0A3622]" />
            )}
          </button>
        </div>

        {/* Dynamic Content List */}
        <div className="min-h-[500px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col gap-8"
            >
              {(activeTab === "women" ? womensMeasurements : mensMeasurements).map((item, index) => (
                <div key={item.id} className="flex flex-col md:flex-row gap-4 md:gap-12 pb-8 border-b border-[#0A0A0A]/5 last:border-0">
                  <div className="md:w-1/3 flex items-start gap-4">
                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622] pt-1">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3 className="text-sm font-bold tracking-[0.15em] text-[#0A0A0A] uppercase mt-0.5">
                      {item.name}
                    </h3>
                  </div>
                  <div className="md:w-2/3">
                    <p className="text-sm font-medium text-[#0A0A0A]/60 leading-relaxed">
                      {item.instruction}
                    </p>
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 4. CALL TO ACTION */}
      <section className="py-24 px-6 lg:px-12 max-w-[1000px] mx-auto text-center bg-[#FDFDFB] border border-[#0A0A0A]/5 mb-20 rounded-sm">
        <Ruler size={32} className="mx-auto text-[#0A0A0A]/20 mb-6" strokeWidth={1} />
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-6">
          Ready to Submit?
        </h2>
        <p className="text-sm font-medium text-[#0A0A0A]/60 leading-relaxed mb-12 max-w-xl mx-auto">
          If you have completed your measurements, you can submit them to our design team or book a consultation to review them with a master tailor.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <Link href="/account" className="px-10 py-5 w-full sm:w-auto flex items-center justify-center gap-4 bg-[#0A0A0A] text-[#FAF8F5] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm shadow-xl">
            Save to Profile
          </Link>
          <Link href="/book-consult" className="px-10 py-5 w-full sm:w-auto flex items-center justify-center gap-4 bg-transparent border border-[#0A0A0A] text-[#0A0A0A] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A0A0A]/5 transition-colors rounded-sm">
            Book Review Call <ArrowRight size={14} />
          </Link>
        </div>
      </section>

    </main>
  );
}