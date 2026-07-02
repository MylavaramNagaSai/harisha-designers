"use client";

import { motion } from "framer-motion";
import { useParams } from "next/navigation";
import Navbar from "@/components/Navbar";

export default function AccessoriesPlaceholderPage() {
  const params = useParams();
  
  // Extract the URL path array
  const slug = Array.isArray(params?.slug) ? params.slug : [];

  // Helper function to decode URL artifacts and format text
  const formatText = (text: string) => {
    if (!text) return "";
    return decodeURIComponent(text).replace(/-/g, ' ').replace(/\band\b/g, '&');
  };
  
  const category = slug.length > 0 ? formatText(slug[0]) : "";
  const itemTitle = slug.length > 1 ? formatText(slug[1]) : "ACCESSORIES";

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col font-sans selection:bg-[#0A0A0A] selection:text-white">
      
      <Navbar />

      {/* Main Content Wrapper: pt-32 clears the navbar, pb-12 gives bottom padding */}
      <div className="flex-1 flex flex-col pt-32 pb-12">
        
        {/* 1. Header Area (Left Aligned with exact spacing) */}
        <div className="w-full max-w-[1400px] mx-auto px-6 md:px-16 lg:px-32">
          <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-6">
            ACCESSORIES {category && `/ ${category}`}
          </p>
          <h1 className="text-4xl md:text-5xl font-light uppercase tracking-[0.15em] text-[#0A0A0A] mb-12">
            {itemTitle}
          </h1>
          {/* Divider Line: Now placed perfectly under the title */}
          <div className="w-full h-[1px] bg-[#0A0A0A]/10" />
        </div>

        {/* 2. Center Area: flex-1 ensures it pushes the footer to the bottom while staying centered */}
        <div className="flex-1 flex flex-col items-center justify-center text-center mt-12 mb-12">
          
          <div className="relative w-64 h-64 flex items-center justify-center mb-16">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border border-[#0A0A0A]/[0.03]"
            />
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-8 rounded-full border border-[#0A0A0A]/[0.02]"
            />
            <div className="w-[1px] h-16 bg-[#0A0A0A]/70" />
          </div>

          <h2 className="text-3xl md:text-5xl font-light uppercase tracking-[0.2em] text-[#0A0A0A] mb-8">
            Curating the Collection
          </h2>
          <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/60 leading-relaxed max-w-lg">
            Sit back and relax. We are handcrafting this page for you.
            <br className="hidden md:block mt-2"/>
            Thank you for your patience.
          </p>
        </div>

        {/* 3. Footer Mark: Pushed to the bottom by the flex-1 container above it */}
        <div className="w-full flex items-center justify-center gap-6 px-6">
          <div className="w-16 h-[1px] bg-[#0A0A0A]/10" />
          <span className="text-[8px] font-bold uppercase tracking-[0.4em] text-[#0A0A0A]/30">
            Harisha Designers Atelier
          </span>
          <div className="w-16 h-[1px] bg-[#0A0A0A]/10" />
        </div>

      </div>
    </div>
  );
}