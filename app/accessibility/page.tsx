"use client";

import { motion } from "framer-motion";

export default function AccessibilityStatement() {
  return (
    <main className="min-h-screen w-full bg-[#FAFAFA] text-[#0A0A0A] py-24 px-6 md:px-12 selection:bg-[#0A0A0A] selection:text-[#FAFAFA]">
      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-4xl mx-auto"
      >
        <header className="mb-16 border-b border-[#0A0A0A]/10 pb-10 text-center md:text-left">
          <h1 className="text-3xl md:text-5xl font-light tracking-[0.2em] uppercase mb-4 text-[#0A0A0A]">
            Accessibility Statement
          </h1>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Effective Date: June 2026
          </p>
        </header>

        <div className="flex flex-col gap-12 text-sm md:text-base font-light leading-relaxed text-[#0A0A0A]/80 text-justify">
          
          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">1. Our Commitment</h2>
            <p>
              Harisha Designers is committed to ensuring digital accessibility for all individuals, regardless of ability. We believe that the luxury atelier experience should be universally inclusive. We are continually improving the user experience for everyone and applying the relevant accessibility standards to our platform.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">2. Conformance Status</h2>
            <p>
              We strive to adhere to the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA. These guidelines explain how to make web content more accessible for people with disabilities and more user-friendly for everyone. 
            </p>
            <p className="mt-4">
              Our ongoing efforts include optimizing color contrast, ensuring keyboard navigability across our bespoke intake forms, and providing semantic HTML for screen readers.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">3. Assistive Technologies</h2>
            <p>
              The Harisha Designers platform is designed to be compatible with standard assistive technologies. We recommend using the most up-to-date versions of web browsers and screen readers to ensure the best possible browsing and shopping experience.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">4. Ongoing Improvements</h2>
            <p>
              Digital accessibility is a fluid and ongoing pursuit. While we strive to make all pages and content on our website fully accessible, some elements, particularly complex visual media or highly customized interactive forms, may not yet fully adapt to the strictest accessibility standards. We are actively working to audit and resolve these areas.
            </p>
          </section>

          <section className="bg-gray-100/50 p-6 md:p-8 border-l-2 border-[#0A0A0A]">
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">5. Feedback & Support</h2>
            <p>
              We welcome your feedback on the accessibility of Harisha Designers. If you encounter any barriers while browsing our collections or attempting to book a consultation, please let us know so we can assist you directly and improve our platform.
            </p>
            <p className="mt-4 font-medium text-[#0A0A0A] tracking-wider">
              ACCESSIBILITY@HARISHADESIGNERS.COM
            </p>
          </section>

        </div>
      </motion.div>
    </main>
  );
}