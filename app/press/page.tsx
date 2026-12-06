"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { ArrowRight, Download, Camera, Newspaper, Mail } from "lucide-react";

export default function PressMediaPage() {
  
  // Fictional Editorial Data
  const editorials = [
    {
      publication: "VOGUE",
      date: "September 2026",
      title: "The New Vanguard of Indian Couture",
      category: "Cover Story",
    },
    {
      publication: "HARPER'S BAZAAR",
      date: "July 2026",
      title: "Harisha Designers: A Masterclass in Modern Silhouette",
      category: "Feature",
    },
    {
      publication: "GQ",
      date: "May 2026",
      title: "Redefining the Bespoke Suit for the 21st Century",
      category: "Editorial",
    }
  ];

  // Fictional Press Releases
  const pressReleases = [
    {
      date: "AUGUST 12, 2026",
      title: "Harisha Designers Unveils Autumn/Winter '26 Collection at Paris Fashion Week",
    },
    {
      date: "JUNE 05, 2026",
      title: "The Handloom Edit: A Commitment to Sustainable, Zero-Waste Craftsmanship",
    },
    {
      date: "APRIL 18, 2026",
      title: "Harisha Designers Announces Exclusive Flagship Studio Opening in Mumbai",
    }
  ];

  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-3xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            The PR Office
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            Press & Media
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            Explore the latest editorials, runway reviews, and official brand announcements. For journalists and stylists, our digital press kit and high-resolution runway assets are available for global publication.
          </p>
        </motion.div>
      </section>

      {/* Featured Editorials Grid */}
      <section className="py-20 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="flex items-center justify-between mb-10 border-b border-[#0A0A0A]/10 pb-4">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
            Selected Editorials
          </h2>
          <button className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] hover:text-[#0A0A0A]/50 transition-colors flex items-center gap-2">
            View All <ArrowRight size={12} />
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {editorials.map((item, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="group cursor-pointer flex flex-col"
            >
              {/* Image Placeholder (Looks like a magazine cover) */}
              <div className="aspect-[3/4] bg-[#0A0A0A]/5 border border-[#0A0A0A]/10 relative overflow-hidden mb-6 flex items-center justify-center">
                <Camera size={24} className="text-[#0A0A0A]/20 group-hover:scale-110 transition-transform duration-700" strokeWidth={1} />
                <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </div>
              
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">
                  <span>{item.publication}</span>
                  <span>{item.category}</span>
                </div>
                <h3 className="text-lg font-medium tracking-wide text-[#0A0A0A] group-hover:text-[#0A0A0A]/60 transition-colors leading-snug">
                  {item.title}
                </h3>
                <span className="text-xs text-[#0A0A0A]/40 mt-1">{item.date}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Press Releases & Press Kit */}
      <section className="py-20 px-6 lg:px-12 max-w-[1400px] mx-auto bg-white border-y border-[#0A0A0A]/5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
          
          {/* Brand News / Press Releases */}
          <div>
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-10 border-b border-[#0A0A0A]/10 pb-4">
              Brand Announcements
            </h2>
            <div className="flex flex-col">
              {pressReleases.map((press, idx) => (
                <div key={idx} className="py-6 border-b border-[#0A0A0A]/10 group cursor-pointer flex gap-6 items-start">
                  <Newspaper size={16} className="text-[#0A0A0A]/30 mt-1 flex-shrink-0 group-hover:text-[#0A0A0A] transition-colors" strokeWidth={1.5} />
                  <div>
                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-2 block">
                      {press.date}
                    </span>
                    <h4 className="text-sm font-medium tracking-wide text-[#0A0A0A] leading-relaxed group-hover:text-[#0A0A0A]/60 transition-colors">
                      {press.title}
                    </h4>
                  </div>
                </div>
              ))}
            </div>
            <button className="mt-8 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A] pb-0.5 hover:text-[#0A0A0A]/50 transition-colors">
              Read All Announcements
            </button>
          </div>

          {/* Press Kit & Contact */}
          <div className="flex flex-col gap-10">
            <div>
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-8 border-b border-[#0A0A0A]/10 pb-4">
                Digital Press Kit
              </h2>
              <div className="bg-[#FAF8F5] p-8 border border-[#0A0A0A]/5 flex flex-col gap-6">
                <p className="text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide">
                  Access official Harisha Designers logotypes, brand guidelines, executive portraits, and high-resolution runway photography.
                </p>
                <button className="w-max px-6 py-3 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center gap-3">
                  <Download size={14} /> Download Press Assets (ZIP)
                </button>
              </div>
            </div>

            <div>
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-8 border-b border-[#0A0A0A]/10 pb-4">
                PR & Media Contact
              </h2>
              <div className="flex flex-col gap-4">
                <p className="text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide mb-2">
                  For sample requests, stylist pulls, or interview scheduling, please direct all inquiries to our global press office.
                </p>
                <a href="mailto:press@harishadesigners.com" className="flex items-center gap-3 text-sm font-medium tracking-widest text-[#0A0A0A] hover:text-[#0A0A0A]/60 transition-colors w-max">
                  <Mail size={16} strokeWidth={1.5} /> press@harishadesigners.com
                </a>
              </div>
            </div>
          </div>

        </div>
      </section>

    </main>
  );
}