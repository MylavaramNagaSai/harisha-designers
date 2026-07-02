"use client";

import { motion } from "framer-motion";

export default function PrivacyPolicy() {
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
            Privacy Policy
          </h1>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Effective Date: June 2026
          </p>
        </header>

        <div className="flex flex-col gap-12 text-sm md:text-base font-light leading-relaxed text-[#0A0A0A]/80 text-justify">
          
          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">1. Information We Collect</h2>
            <p className="mb-4">
              At Harisha Designers, we prioritize the confidentiality of our clientele. We collect personal information necessary to provide our bespoke services, including but not limited to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm">
              <li>Contact details (Name, Email, Mobile Number, Shipping/Billing Addresses).</li>
              <li>Physical measurements and sizing references provided during consultation.</li>
              <li>Transaction data, excluding highly sensitive payment gateway routing numbers which are encrypted and handled by third-party processors.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">2. How We Use Your Data</h2>
            <p>
              Your personal data and physical measurements are used exclusively for the fulfillment of your orders, bespoke tailoring, and delivering a highly personalized atelier experience. We may also use your contact information to send automated logistics updates (e.g., WhatsApp tracking pings) and exclusive invitations to preview upcoming collections, provided you have opted into our communications.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">3. Data Sharing & Third-Party Sellers</h2>
            <p>
              Harisha Designers acts as a collaborative platform for exclusive third-party designers. If you purchase an item fulfilled by a partner brand, your shipping information and order details will be shared securely with that specific collaborator to facilitate dispatch. We do not sell, rent, or trade your personal information to external marketing agencies under any circumstances.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">4. Security Protocols</h2>
            <p>
              We implement enterprise-grade security measures to maintain the safety of your personal information. All sensitive/credit information you supply is transmitted via Secure Socket Layer (SSL) technology and encrypted into our payment gateway providers' databases, accessible only by those authorized with special access rights to such systems.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">5. Cookies and Tracking</h2>
            <p>
              Our platform uses cookies to maintain session states, remember your cart preferences, and analyze site traffic to improve our UI/UX. You may choose to disable cookies through your browser settings; however, doing so may limit your ability to use certain features of the Harisha Designers website.
            </p>
          </section>

          <section className="bg-gray-100/50 p-6 md:p-8 border-l-2 border-[#0A0A0A]">
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">6. Contact Our Data Officer</h2>
            <p>
              If you have any questions regarding this Privacy Policy, wish to request a copy of the data we hold about you, or request the deletion of your account and associated measurements, please contact our administrative team at:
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