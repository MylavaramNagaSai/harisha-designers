const fs = require('fs');
const path = require('path');

const boilerplate = `"use client";

import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";

export default function StudioPage() {
  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />
      
      <section className="pt-40 pb-20 px-6 lg:px-12 max-w-[1600px] mx-auto flex flex-col items-center justify-center text-center min-h-[70vh]">
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.8 }}
          className="flex flex-col items-center gap-6"
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A3622]">
            Harisha Designers Studio
          </span>
          <h1 className="text-4xl md:text-5xl font-light tracking-[0.1em] uppercase text-[#0A0A0A]">
            Page Under Construction
          </h1>
          <p className="text-sm font-medium text-[#0A0A0A]/60 max-w-md leading-relaxed mt-4">
            We are currently crafting a bespoke digital experience for this section. Please check back shortly.
          </p>
        </motion.div>
      </section>
    </main>
  );
}
`;

// The exact 16 folders mapped out
const directories = [
  "app/studio/the-process/sketch-to-reality",
  "app/studio/the-process/fabric-sourcing",
  "app/studio/the-process/hand-embroidery",
  "app/studio/the-process/the-fitting-room",
  "app/studio/virtual-atelier/book-consultation",
  "app/studio/virtual-atelier/stylist-chat",
  "app/studio/virtual-atelier/digital-measurements",
  "app/studio/virtual-atelier/style-profile",
  "app/studio/lookbooks/spring-summer-26",
  "app/studio/lookbooks/bridal-archive",
  "app/studio/lookbooks/editorial-campaigns",
  "app/studio/lookbooks/runway-highlights",
  "app/studio/client-care/garment-care-guide",
  "app/studio/client-care/alterations-policy",
  "app/studio/client-care/bespoke-faq",
  "app/studio/client-care/contact-atelier"
];

// Loop through and write the files
directories.forEach(dir => {
  const fullPath = path.join(__dirname, dir);
  
  // Create folder if it somehow doesn't exist yet
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
  
  // Create page.tsx and inject the code
  fs.writeFileSync(path.join(fullPath, 'page.tsx'), boilerplate);
  console.log(`✅ Generated: ${dir}/page.tsx`);
});

console.log("\\n🚀 Success! All 16 Studio pages have been created and populated.");