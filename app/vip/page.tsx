"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { Crown, Sparkles, Key, ArrowRight, ShieldCheck, Gift, Plane } from "lucide-react";
import Link from "next/link";

export default function VIPMembershipPage() {
  
  const membershipTiers = [
    {
      name: "The Noir Tier",
      requirement: "Complimentary upon account creation",
      benefits: [
        "Curated monthly editorial newsletter",
        "Digital wishlisting and measurement profile",
        "Complimentary standard shipping on all orders",
        "Early notification for seasonal sales"
      ],
      isPremium: false,
      icon: <Key size={24} strokeWidth={1.5} />
    },
    {
      name: "The Privé Tier",
      requirement: "Annual spend of ₹5,00,000",
      benefits: [
        "All Noir Tier benefits",
        "48-hour early access to new collections",
        "Complimentary express worldwide shipping",
        "Priority booking for flagship consultations",
        "Annual birthday gifting experience"
      ],
      isPremium: false,
      icon: <Sparkles size={24} strokeWidth={1.5} />
    },
    {
      name: "The Couture Circle",
      requirement: "By Private Invitation Only",
      benefits: [
        "All Privé Tier benefits",
        "Direct WhatsApp line to a dedicated Senior Stylist",
        "Front-row invitations to seasonal runway shows",
        "Exclusive access to the Bridal & Bespoke Archive",
        "Complimentary in-studio alterations for life"
      ],
      isPremium: true,
      icon: <Crown size={24} strokeWidth={1.5} />
    }
  ];

  const globalPerks = [
    { label: "Global Concierge", desc: "Priority assistance for international sourcing and styling.", icon: <Plane size={20} strokeWidth={1.5} /> },
    { label: "Secure Archiving", desc: "Your bespoke measurements are safely vaulted in our database.", icon: <ShieldCheck size={20} strokeWidth={1.5} /> },
    { label: "Surprise Gifting", desc: "Unannounced luxury gifts delivered to our top-tier clients.", icon: <Gift size={20} strokeWidth={1.5} /> },
  ];

  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-4xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            Exclusive Services
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            Harisha Designers <br /> Team.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            Membership at Harisha Designers is an invitation into a world of unparalleled sartorial privilege. Elevate your wardrobe with priority access, dedicated styling, and bespoke experiences reserved strictly for our most discerning clients.
          </p>
        </motion.div>
      </section>

      {/* The Tiers Section */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="flex items-center justify-between mb-16 border-b border-[#0A0A0A]/10 pb-4">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
            Membership Tiers
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {membershipTiers.map((tier, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className={`flex flex-col p-8 lg:p-10 border transition-all duration-500 ${
                tier.isPremium 
                  ? "bg-[#0A0A0A] border-[#0A0A0A] text-[#FAF8F5] shadow-2xl scale-100 md:scale-105 z-10" 
                  : "bg-white border-[#0A0A0A]/10 hover:border-[#0A0A0A]/30 text-[#0A0A0A]"
              }`}
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-8 border ${
                tier.isPremium ? "bg-[#1A1A1A] border-white/10 text-white" : "bg-[#FAF8F5] border-[#0A0A0A]/10 text-[#0A0A0A]"
              }`}>
                {tier.icon}
              </div>
              
              <h3 className="text-2xl font-light tracking-widest uppercase mb-2">
                {tier.name}
              </h3>
              <p className={`text-[9px] font-bold uppercase tracking-[0.2em] pb-6 border-b mb-6 ${
                tier.isPremium ? "text-white/50 border-white/20" : "text-[#0A0A0A]/40 border-[#0A0A0A]/10"
              }`}>
                {tier.requirement}
              </p>
              
              <ul className="flex flex-col gap-5 flex-grow">
                {tier.benefits.map((benefit, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className={`text-[8px] mt-1 ${tier.isPremium ? "text-white/40" : "text-[#0A0A0A]/30"}`}>✦</span>
                    <p className={`text-xs leading-relaxed tracking-wide ${tier.isPremium ? "text-white/80" : "text-[#0A0A0A]/70"}`}>
                      {benefit}
                    </p>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Global Perks Section */}
      <section className="py-20 px-6 lg:px-12 max-w-[1400px] mx-auto bg-white border-y border-[#0A0A0A]/5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-24 text-center">
          {globalPerks.map((perk, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <div className="w-12 h-12 bg-[#FAF8F5] rounded-full flex items-center justify-center border border-[#0A0A0A]/10 mb-6 text-[#0A0A0A]">
                {perk.icon}
              </div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-[#0A0A0A] mb-3">{perk.label}</h4>
              <p className="text-[11px] text-[#0A0A0A]/60 leading-relaxed tracking-wide max-w-xs">{perk.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA to Join/Login */}
      <section className="py-32 px-6 lg:px-12 max-w-[1400px] mx-auto text-center flex flex-col items-center">
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-6">
          Claim Your Privilege
        </h2>
        <p className="text-xs text-[#0A0A0A]/60 max-w-lg mx-auto leading-relaxed mb-10">
          Begin your journey in the Noir Tier today. Create your private account to unlock complimentary shipping and track your trajectory toward the Couture Circle.
        </p>
        <Link 
          href="/signup" 
          className="px-10 py-5 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-xl flex items-center gap-3"
        >
          Create Private Account <ArrowRight size={14} />
        </Link>
        <Link href="/login" className="mt-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A] pb-0.5 hover:text-[#0A0A0A]/50 transition-colors">
          Already a member? Sign In
        </Link>
      </section>

    </main>
  );
}