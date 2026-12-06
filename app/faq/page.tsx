"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import { Plus, Minus, ArrowRight, HelpCircle } from "lucide-react";
import Link from "next/link";

export default function FAQPage() {
  // State to track which FAQ item is open
  const [openIndex, setOpenIndex] = useState<string | null>("0-0");

  const toggleFAQ = (id: string) => {
    setOpenIndex(openIndex === id ? null : id);
  };

  const faqCategories = [
    {
      title: "Orders & Shipping",
      items: [
        {
          q: "Does Harisha Designers ship internationally?",
          a: "Yes. We offer worldwide express shipping via our global logistics partners. Complimentary international shipping is automatically applied for Privé Tier and Couture Circle members."
        },
        {
          q: "How can I track my bespoke or ready-to-wear order?",
          a: "Once your garment leaves our atelier, you will receive an email with a secure tracking link. You may also track the live status of your order directly from your Client Portal under 'Order History'."
        },
        {
          q: "Will I be charged import duties and taxes?",
          a: "For international orders, duties and taxes are calculated directly at checkout. We operate on a DDP (Delivered Duty Paid) basis for most major regions, ensuring a seamless delivery with no hidden fees upon arrival."
        }
      ]
    },
    {
      title: "Returns & Exchanges",
      items: [
        {
          q: "What is your return policy for Ready-to-Wear?",
          a: "Ready-to-wear studio pieces and accessories may be returned within 14 days of delivery. Items must remain unworn, unwashed, and with all Harisha Designers security tags fully intact."
        },
        {
          q: "Can I return a bespoke or made-to-measure item?",
          a: "Due to the highly personalized nature of bespoke couture, these garments are strictly final sale and cannot be returned. However, we offer complimentary alterations within 14 days of delivery to guarantee a flawless fit."
        },
        {
          q: "How do I initiate a return?",
          a: "Please log into your Client Portal and navigate to 'Returns & Exchanges' to request a Return Merchandise Authorization (RMA) number. Our concierge will arrange a premium courier pickup from your address."
        }
      ]
    },
    {
      title: "Bespoke Services & Appointments",
      items: [
        {
          q: "How long does a bespoke commission take?",
          a: "A bespoke couture piece requires a minimum of 4 to 6 weeks for completion. This timeline allows for initial sketching, pattern drafting, multiple baste fittings, and the intricate hand-embroidery process."
        },
        {
          q: "Do you offer virtual consultations?",
          a: "Yes. We offer Virtual Styling and measurement consultations via secure video link for our international clients who cannot visit our Flagship Studio in Andhra Pradesh."
        }
      ]
    }
  ];

  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto border-b border-[#0A0A0A]/10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-4xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            Client Assistance
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1] uppercase">
            Frequently <br /> Asked.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-xl">
            Everything you need to know about our atelier processes, global shipping logistics, and bespoke policies. For highly specific inquiries, our Client Care team is always at your disposal.
          </p>
        </motion.div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="py-24 px-6 lg:px-12 max-w-[900px] mx-auto">
        
        {faqCategories.map((category, catIdx) => (
          <div key={catIdx} className="mb-16 last:mb-0">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-8 border-b border-[#0A0A0A]/10 pb-4">
              {category.title}
            </h2>
            
            <div className="flex flex-col">
              {category.items.map((item, itemIdx) => {
                const uniqueId = `${catIdx}-${itemIdx}`;
                const isOpen = openIndex === uniqueId;

                return (
                  <div key={itemIdx} className="border-b border-[#0A0A0A]/10 last:border-0">
                    <button 
                      onClick={() => toggleFAQ(uniqueId)}
                      className="w-full flex items-center justify-between py-6 text-left focus:outline-none group"
                    >
                      <h3 className="text-sm font-medium tracking-wide text-[#0A0A0A] group-hover:text-[#0A0A0A]/60 transition-colors pr-8">
                        {item.q}
                      </h3>
                      <div className="flex-shrink-0 text-[#0A0A0A]/40 group-hover:text-[#0A0A0A] transition-colors">
                        {isOpen ? <Minus size={18} strokeWidth={1.5} /> : <Plus size={18} strokeWidth={1.5} />}
                      </div>
                    </button>
                    
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <p className="text-xs text-[#0A0A0A]/60 leading-relaxed tracking-wide pb-8 pr-12">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

      </section>

      {/* Cross-Link to Client Care */}
      <section className="py-32 px-6 lg:px-12 max-w-[1400px] mx-auto text-center flex flex-col items-center border-t border-[#0A0A0A]/5">
        <div className="w-12 h-12 bg-white border border-[#0A0A0A]/10 rounded-full flex items-center justify-center text-[#0A0A0A] mb-6 shadow-sm">
          <HelpCircle size={18} strokeWidth={1.5} />
        </div>
        <h2 className="text-2xl md:text-3xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-6">
          Still Have Questions?
        </h2>
        <p className="text-xs text-[#0A0A0A]/60 max-w-lg mx-auto leading-relaxed mb-10">
          If you require further assistance, our dedicated Client Care team is available to help you with bespoke measurements, tracking, or fabric inquiries.
        </p>
        <Link 
          href="/account/support" 
          className="px-10 py-5 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-xl flex items-center gap-3"
        >
          Contact Client Care <ArrowRight size={14} />
        </Link>
      </section>

    </main>
  );
}