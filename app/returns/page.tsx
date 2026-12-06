"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { RefreshCcw, ShieldAlert, Globe, ArrowRight, Box } from "lucide-react";
import Link from "next/link";

export default function PublicReturnsPage() {
  const policies = [
    {
      title: "Ready-To-Wear Returns",
      icon: <RefreshCcw size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />,
      desc: "Ready-to-wear garments and accessories may be returned within 14 days of the delivery date. Items must be returned in flawless, unworn condition with all Harisha Designers tags and hygiene seals perfectly intact. Footwear must be returned in the original, undamaged packaging bags and box."
    },
    {
      title: "Bespoke & Couture",
      icon: <ShieldAlert size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />,
      desc: "Due to the highly personalized nature of our atelier, bespoke commissions, customized items, and monogrammed pieces are strictly final sale and cannot be returned or exchanged. However, we offer complimentary in-studio alterations within 14 days of receipt to guarantee a flawless drape."
    },
    {
      title: "International Returns",
      icon: <Globe size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />,
      desc: "For global clients, a flat return shipping fee will be deducted from your refund to cover priority DHL/FedEx logistics. Original import duties and taxes paid at checkout are non-refundable through our platform, but may be recoverable through your local customs bureau."
    }
  ];

  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-4xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            Client Policies
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            Returns & <br /> Exchanges.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            We hold our craftsmanship to the highest standard. If your acquisition does not meet your expectations, our concierge team is dedicated to facilitating a seamless return or exchange process.
          </p>
        </motion.div>
      </section>

      {/* Policy Grid */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-8">
          {policies.map((policy, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="bg-white border border-[#0A0A0A]/10 p-10 flex flex-col hover:border-[#0A0A0A]/30 transition-colors shadow-sm"
            >
              <div className="w-12 h-12 bg-[#FAF8F5] rounded-full flex items-center justify-center border border-[#0A0A0A]/10 mb-8">
                {policy.icon}
              </div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A] mb-4">
                {policy.title}
              </h3>
              <p className="text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide">
                {policy.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Action Section */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto bg-white border-y border-[#0A0A0A]/5 text-center flex flex-col items-center">
        <div className="w-16 h-16 bg-[#FAF8F5] border border-[#0A0A0A]/10 rounded-full flex items-center justify-center text-[#0A0A0A] mb-8">
          <Box size={24} strokeWidth={1.5} />
        </div>
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.1em] text-[#0A0A0A] uppercase mb-6">
          Initiate a Return
        </h2>
        <p className="text-xs text-[#0A0A0A]/60 max-w-md mx-auto leading-relaxed mb-10">
          To begin the return process, please access your secure Client Portal. You will be able to generate a Return Merchandise Authorization (RMA) number and print your shipping labels.
        </p>
        <Link 
          href="/login" 
          className="px-10 py-5 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-xl flex items-center gap-3"
        >
          Login to Client Portal <ArrowRight size={14} />
        </Link>
      </section>

    </main>
  );
}