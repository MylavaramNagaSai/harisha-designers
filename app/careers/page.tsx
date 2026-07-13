"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { ArrowRight, Scissors, Laptop, Globe, Users, Mail } from "lucide-react";

export default function CareersPage() {
  
  const values = [
    {
      title: "Preserving Craftsmanship",
      description: "We are committed to the meticulous art of bespoke tailoring and handloom traditions, elevating them for the modern era.",
      icon: <Scissors size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    },
    {
      title: "Digital Innovation",
      description: "From our VIP Client Portal to our scalable backend architecture, we blend high fashion with high-performance technology.",
      icon: <Laptop size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    },
    {
      title: "Global Vision",
      description: "While our roots are in India, our perspective is global. We are building a luxury house designed for the world stage.",
      icon: <Globe size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    },
    {
      title: "The Atelier Family",
      description: "We foster an environment of extreme collaboration, where master artisans and software engineers work toward a singular vision.",
      icon: <Users size={20} strokeWidth={1.5} className="text-[#0A0A0A]" />
    }
  ];

  const openRoles = [
    {
      department: "The Atelier",
      title: "Master Artisan / Pattern Maker",
      location: "Flagship Studio, Andhra Pradesh",
      type: "Full-Time",
    },
    {
      department: "Technology & Engineering",
      title: "Backend Systems Engineer (FastAPI / Python)",
      location: "Remote / Hybrid",
      type: "Full-Time",
    },
    {
      department: "Digital & E-Commerce",
      title: "Global E-Commerce Director",
      location: "Mumbai, India",
      type: "Full-Time",
    },
    {
      department: "Client Services",
      title: "VIP Client Advisor",
      location: "Flagship Studio, Andhra Pradesh",
      type: "Part-Time",
    }
  ];

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-3xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            Careers at Harisha Designers
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            Join The House.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            We are always seeking exceptional talent—from master tailors and visionary designers to brilliant engineers and digital strategists. Build the future of luxury with us.
          </p>
        </motion.div>
      </section>

      {/* Our Values Grid */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-12 border-b border-[#0A0A0A]/10 pb-4">
          Our Core Pillars
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-6">
          {values.map((value, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="flex flex-col"
            >
              <div className="w-12 h-12 bg-white border border-[#0A0A0A]/10 rounded-full flex items-center justify-center mb-6 shadow-sm">
                {value.icon}
              </div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A] mb-4">
                {value.title}
              </h3>
              <p className="text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide">
                {value.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Open Positions List */}
      <section className="py-20 px-6 lg:px-12 max-w-[1400px] mx-auto bg-white border-y border-[#0A0A0A]/5">
        <div className="flex items-center justify-between mb-12 border-b border-[#0A0A0A]/10 pb-4">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
            Current Opportunities
          </h2>
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            {openRoles.length} Openings
          </span>
        </div>
        
        <div className="flex flex-col">
          {openRoles.map((role, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05, duration: 0.4 }}
              className="group flex flex-col md:flex-row md:items-center justify-between p-8 border-b border-[#0A0A0A]/5 hover:bg-[#FAFAFA] transition-colors cursor-pointer"
            >
              <div className="flex flex-col gap-2 mb-6 md:mb-0">
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">
                  {role.department}
                </span>
                <h3 className="text-lg font-medium tracking-wide text-[#0A0A0A] group-hover:text-[#0A0A0A]/60 transition-colors">
                  {role.title}
                </h3>
              </div>
              
              <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-12">
                <div className="flex flex-col gap-1 md:text-right">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
                    {role.location}
                  </span>
                  <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                    {role.type}
                  </span>
                </div>
                <div className="w-10 h-10 rounded-full border border-[#0A0A0A]/10 flex items-center justify-center group-hover:bg-[#0A0A0A] group-hover:text-white transition-all hidden md:flex">
                  <ArrowRight size={14} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* General Application CTA */}
      <section className="py-32 px-6 lg:px-12 max-w-[1400px] mx-auto text-center flex flex-col items-center">
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-6">
          Don't see a perfect fit?
        </h2>
        <p className="text-xs text-[#0A0A0A]/60 max-w-lg mx-auto leading-relaxed mb-10">
          We are always looking to connect with brilliant minds. Submit your resume and portfolio for future consideration, and our talent team will reach out if a relevant opportunity arises.
        </p>
        <a 
          href="mailto:careers@harishadesigners.com" 
          className="px-10 py-5 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-xl flex items-center gap-3"
        >
          <Mail size={16} strokeWidth={1.5} /> Submit General Application
        </a>
      </section>

    </main>
  );
}