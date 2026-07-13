"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { Download, TrendingUp, Globe, Building2, ArrowRight, FileText } from "lucide-react";
import Link from "next/link";

export default function InvestorRelationsPage() {
  
  // Fictional Corporate Data for Luxury Enterprise Aesthetics
  const financialHighlights = [
    { label: "FY26 Revenue (Est.)", value: "₹142.5 Cr", icon: <TrendingUp size={18} strokeWidth={1.5} /> },
    { label: "YoY Global Growth", value: "+28.4%", icon: <Globe size={18} strokeWidth={1.5} /> },
    { label: "Flagship Boutiques", value: "12", icon: <Building2 size={18} strokeWidth={1.5} /> },
  ];

  const corporateReports = [
    { title: "FY2026 Annual Corporate Report", date: "July 2026", size: "4.2 MB", type: "PDF" },
    { title: "Q2 2026 Earnings Presentation", date: "June 2026", size: "2.8 MB", type: "PDF" },
    { title: "2026 Sustainability & ESG Statement", date: "April 2026", size: "5.1 MB", type: "PDF" },
  ];

  const pressReleases = [
    { date: "JULY 01, 2026", title: "Harisha Designers Announces Q2 Revenue Exceeding Analyst Expectations" },
    { date: "MAY 15, 2026", title: "Global Expansion: New Flagship Atelier Secured in Milan's Quadrilatero della Moda" },
    { date: "MARCH 22, 2026", title: "Harisha Designers Appoints New Board Member to Lead APAC Strategy" },
  ];

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-3xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            Corporate Governance
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            Investor Relations
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            Harisha Designers represents the pinnacle of modern craftsmanship and enterprise scaling. We are committed to delivering sustainable, long-term value to our shareholders while fiercely protecting our luxury brand equity across global markets.
          </p>
        </motion.div>
      </section>

      {/* Financial Highlights Grid */}
      <section className="py-20 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-10 border-b border-[#0A0A0A]/10 pb-4">
          Financial Highlights
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10">
          {financialHighlights.map((stat, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="bg-white border border-[#0A0A0A]/5 p-8 shadow-[0_10px_30px_rgba(0,0,0,0.02)] hover:border-[#0A0A0A]/20 transition-colors"
            >
              <div className="w-10 h-10 bg-[#FAFAFA] rounded-full flex items-center justify-center border border-[#0A0A0A]/5 mb-6 text-[#0A0A0A]">
                {stat.icon}
              </div>
              <h3 className="text-3xl font-light tracking-widest text-[#0A0A0A] mb-2">{stat.value}</h3>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Two-Column Layout: Reports & Press */}
      <section className="py-20 px-6 lg:px-12 max-w-[1400px] mx-auto bg-white border-y border-[#0A0A0A]/5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
          
          {/* SEC Filings / Reports */}
          <div>
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-10 border-b border-[#0A0A0A]/10 pb-4">
              Reports & Presentations
            </h2>
            <div className="flex flex-col gap-4">
              {corporateReports.map((report, idx) => (
                <div key={idx} className="group flex items-center justify-between p-6 border border-[#0A0A0A]/10 hover:bg-[#0A0A0A] hover:text-[#FAFAFA] transition-all cursor-pointer">
                  <div className="flex items-center gap-4">
                    <FileText size={18} strokeWidth={1.5} className="text-[#0A0A0A]/40 group-hover:text-[#FAFAFA]/60" />
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-[0.1em] mb-1">{report.title}</h4>
                      <p className="text-[9px] tracking-[0.2em] text-[#0A0A0A]/50 group-hover:text-[#FAFAFA]/50 uppercase">
                        {report.date} — {report.size} {report.type}
                      </p>
                    </div>
                  </div>
                  <Download size={16} className="text-[#0A0A0A]/30 group-hover:text-[#FAFAFA] transition-colors" />
                </div>
              ))}
            </div>
            <button className="mt-8 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A] pb-0.5 hover:text-[#0A0A0A]/50 transition-colors">
              View Document Archive
            </button>
          </div>

          {/* Press Releases */}
          <div>
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-10 border-b border-[#0A0A0A]/10 pb-4">
              Financial Press Releases
            </h2>
            <div className="flex flex-col">
              {pressReleases.map((press, idx) => (
                <div key={idx} className="py-6 border-b border-[#0A0A0A]/10 group cursor-pointer">
                  <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-3 block">
                    {press.date}
                  </span>
                  <h4 className="text-sm font-medium tracking-wide text-[#0A0A0A] leading-relaxed group-hover:text-[#0A0A0A]/60 transition-colors">
                    {press.title}
                  </h4>
                </div>
              ))}
            </div>
            <button className="mt-8 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A] pb-0.5 hover:text-[#0A0A0A]/50 transition-colors">
              Read All Press Releases
            </button>
          </div>

        </div>
      </section>

      {/* IR Contact Block */}
      <section className="py-24 px-6 lg:px-12 max-w-[1400px] mx-auto text-center flex flex-col items-center">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-4">
          Institutional Stakeholder Contact
        </h2>
        <p className="text-xs text-[#0A0A0A]/60 max-w-md mx-auto leading-relaxed mb-8">
          For inquiries regarding corporate governance, equity research, or scheduled earnings calls, please contact our dedicated Investor Relations team.
        </p>
        <a 
          href="mailto:investors@harishadesigners.com" 
          className="px-8 py-4 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-lg flex items-center gap-3"
        >
          Contact IR Desk <ArrowRight size={14} />
        </a>
      </section>

    </main>
  );
}