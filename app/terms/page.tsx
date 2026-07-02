"use client";

import { motion } from "framer-motion";

export default function TermsAndConditions() {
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
            Terms & Conditions
          </h1>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Effective Date: June 2026
          </p>
        </header>

        <div className="flex flex-col gap-12 text-sm md:text-base font-light leading-relaxed text-[#0A0A0A]/80 text-justify">
          
          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">1. Introduction</h2>
            <p>
              Welcome to Harisha Designers. By accessing our website, placing an order, or utilizing our bespoke services, you agree to be bound by these Terms and Conditions. These terms govern your use of the platform, your interactions with our atelier, and any purchases made herein.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">2. Bespoke & Custom Orders</h2>
            <p className="mb-4">
              Due to the personalized nature of our bespoke and custom-tailored garments, all custom orders require a non-refundable advance payment as stipulated during the intake process. 
            </p>
            <p>
              Once fabric has been cut or hand-embroidery has commenced, the design specifications cannot be altered. Harisha Designers guarantees the craftsmanship and measurements strictly as provided and agreed upon during the consultation phase.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">3. Third-Party Collaborators</h2>
            <p>
              Independent designers and sellers operating through the Harisha Designers Collaborative Platform are responsible for the fulfillment of their own inventory. While Harisha Designers ensures a rigorous vetting process for all partners, any disputes regarding third-party merchandise will be mediated by our platform according to our standard vendor agreements.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">4. Returns & Exchanges</h2>
            <p>
              Ready-to-wear items may be returned within 5 days of delivery, provided the security tags remain attached and the garment is unworn. Custom-fitted garments, bespoke bridal wear, and altered pieces are strictly non-refundable and not eligible for exchange.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">5. Intellectual Property</h2>
            <p>
              All content, designs, sketches, logos, and imagery displayed on this platform are the exclusive intellectual property of Harisha Designers. Unauthorized reproduction, distribution, or commercial exploitation of our designs is strictly prohibited and will be met with immediate legal action.
            </p>
          </section>

          <section className="bg-gray-100/50 p-6 md:p-8 border-l-2 border-[#0A0A0A]">
            <h2 className="text-lg font-medium tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">6. Governing Law & Jurisdiction</h2>
            <p>
              These Terms and Conditions, and any separate agreements whereby we provide you services, shall be governed by and construed in accordance with the laws of India. 
            </p>
            <p className="mt-4 font-medium text-[#0A0A0A]">
              Any dispute, claim, or legal proceedings arising out of or relating to this platform, its services, or these Terms shall be subject to the exclusive legal jurisdiction of the courts located in Bapatla District, Andhra Pradesh, India.
            </p>
          </section>

        </div>
      </motion.div>
    </main>
  );
}