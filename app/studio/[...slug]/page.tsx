"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

// --- GLOBAL COMPONENTS ---
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function DynamicStudioPage() {
  const params = useParams();
  
  // Extract the URL parts (e.g., ['the-process', 'fabric-sourcing'])
  const slug = Array.isArray(params?.slug) ? params.slug : [];
  
  // Helper to turn URL slugs back into readable text
  const formatText = (text: string) => {
    if (!text) return "";
    return text
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
      .replace(/And/g, '&');
  };

  const categoryName = slug.length > 1 ? formatText(slug[0]) : "Studio";
  const pageTitle = slug.length > 0 ? formatText(slug[slug.length - 1]) : "Experience";

  return (
    <>
      <Navbar />
      
      <main className="min-h-screen bg-[#FAFAFA] relative overflow-hidden flex flex-col perspective-1000">
        
        {/* --- LUXURY ATMOSPHERE (Orbs) --- */}
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-[#0A3622]/[0.02] blur-[120px] rounded-full pointer-events-none -z-10"></div>
        <div className="absolute top-[40%] right-[-10%] w-[500px] h-[500px] bg-[#4A5568]/[0.03] blur-[100px] rounded-full pointer-events-none -z-10"></div>

        {/* --- DYNAMIC HERO SECTION --- */}
        <div className="w-full pt-32 pb-20 px-6 lg:px-12 flex flex-col items-center justify-center relative z-10 flex-1">
          <motion.div 
            initial={{ opacity: 0, y: 30, filter: "blur(5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="text-center max-w-4xl mx-auto flex flex-col items-center w-full"
          >
            
            {/* Back Button & Breadcrumbs */}
            <div className="w-full flex items-center justify-between mb-16">
              <Link 
                href="/studio" 
                className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 hover:text-[#0A3622] transition-colors group"
              >
                <ArrowLeft size={12} className="group-hover:-translate-x-1 transition-transform" />
                Back to Studio
              </Link>

              <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/30">
                <Link href="/" className="hover:text-[#0A3622] transition-colors">Home</Link>
                <span>/</span>
                <Link href="/studio" className="hover:text-[#0A3622] transition-colors">Studio</Link>
                <span>/</span>
                <span className="text-[#0A0A0A]/60">{categoryName}</span>
              </div>
            </div>

            {/* Dynamic Title (Reads from the URL!) */}
            <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#0A3622] mb-6">
              {categoryName}
            </h4>
            
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-light tracking-[0.2em] text-[#0A0A0A] uppercase mb-12 leading-tight">
              {pageTitle}
            </h1>
            
            <motion.div 
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.4, duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
              className="w-24 h-[1px] bg-[#0A0A0A]/20 mb-12"
            />
            
            <p className="text-[12px] md:text-[14px] tracking-[0.15em] text-[#0A0A0A]/50 max-w-2xl mx-auto leading-[2em] uppercase font-medium">
              This experiential space is currently being curated by our design team. 
              Please check back soon for the full interactive editorial on {pageTitle}.
            </p>

            {/* Action Buttons */}
            <div className="flex items-center gap-6 mt-16">
              <Link href="/book-consult" className="px-8 py-4 bg-[#0A0A0A] text-[#FAFAFA] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A3622] transition-colors rounded-sm shadow-xl hover:shadow-2xl">
                Book Consultation
              </Link>
              <Link href="/studio" className="px-8 py-4 border border-[#0A0A0A]/10 text-[#0A0A0A] text-[10px] font-bold uppercase tracking-[0.2em] hover:border-[#0A0A0A] transition-colors rounded-sm">
                Explore Directory
              </Link>
            </div>
            
          </motion.div>
        </div>

      </main>

      <Footer />
    </>
  );
}