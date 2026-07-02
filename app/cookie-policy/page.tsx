"use client";

import { motion } from "framer-motion";

export default function CookiePolicy() {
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
            Cookie Policy
          </h1>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Effective Date: June 2026
          </p>
        </header>

        <div className="flex flex-col gap-12 text-sm md:text-base font-light leading-relaxed text-[#0A0A0A]/80 text-justify">
          
          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">1. What Are Cookies?</h2>
            <p>
              Cookies are small text files stored on your device (computer, tablet, or mobile) when you visit the Harisha Designers platform. They allow our website to recognize your device, remember your preferences, and provide a seamless, bespoke browsing experience tailored to your interactions with our atelier.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">2. Types of Cookies We Use</h2>
            <ul className="list-disc pl-6 space-y-4 text-sm">
              <li>
                <strong className="font-medium text-[#0A0A0A]">Strictly Necessary Cookies:</strong> Essential for the operation of our platform. These include cookies that enable you to log into secure areas, use the shopping bag, and process transactions safely.
              </li>
              <li>
                <strong className="font-medium text-[#0A0A0A]">Performance & Analytics Cookies:</strong> Allow us to recognize and count the number of visitors and see how they navigate our collections. This helps us improve the architecture and UX of our website.
              </li>
              <li>
                <strong className="font-medium text-[#0A0A0A]">Functionality Cookies:</strong> Used to recognize you when you return to our platform. This enables us to personalize our content for you, greet you by name, and remember your preferences (e.g., your choice of language or region).
              </li>
              <li>
                <strong className="font-medium text-[#0A0A0A]">Targeting & Advertising Cookies:</strong> Record your visit, the pages you have visited, and the links you have followed. We may use this data alongside third-party collaborator tools to make our platform and advertising more relevant to your sartorial interests.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">3. Third-Party Cookies</h2>
            <p>
              Please note that third parties (including, for example, our payment gateways, exclusive designer collaborators, and external service providers like web traffic analytics) may also use cookies, over which we have no control. These are likely to be analytical/performance cookies or targeting cookies.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">4. Managing Your Preferences</h2>
            <p>
              You block cookies by activating the setting on your browser that allows you to refuse the setting of all or some cookies. However, if you use your browser settings to block all cookies (including essential cookies), you may not be able to access all or parts of the Harisha Designers platform, including the bespoke intake forms and secure checkout.
            </p>
          </section>

          <section className="bg-gray-100/50 p-6 md:p-8 border-l-2 border-[#0A0A0A]">
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] lowercase mb-4">5. Updates to This Policy</h2>
            <p>
              We may update this Cookie Policy periodically to reflect changes in technology, legislation, or our operations. Any updates will be posted on this page with a revised effective date. For further clarification, please contact our administrative team at:
            </p>
            <p className="mt-4 font-medium text-[#0A0A0A] tracking-wider">
              CONTACT@HARISHADESIGNERS.COM
            </p>
          </section>

        </div>
      </motion.div>
    </main>
  );
}