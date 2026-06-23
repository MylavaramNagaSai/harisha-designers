const fs = require('fs');
const path = require('path');

// The exact data extracted from your Designer mega menu screenshot
const designerMenuData = {
  "Bespoke Services": [
    "Custom Tailoring", "Bridal Trousseau", "Groom's Styling", 
    "Family Matching Sets", "Express Alterations", "Personal Styling"
  ],
  "Signature Edits": [
    "The Wedding Collection", "Festive Handlooms", "Modern Minimalism", 
    "Pre-Wedding Shoots", "Luxury Resort Wear"
  ],
  "By Demographic": [
    "Womenswear Couture", "Menswear Tailoring", "Kids & Teens Designer", 
    "Infants & Toddlers", "Plus Size Specialists"
  ],
  "Exclusive Couture": [
    "Bridal Lehengas", "Hand-Embroidered Sarees", "Red Carpet Gowns", 
    "Indo-Western Fusion", "Concept Sarees", "Couture Jackets"
  ]
};

// Helper: Formats "Bespoke Services" -> "bespoke-services" for folders/files
const formatUrlName = (str) => {
  return str.toLowerCase().replace(/&/g, 'and').replace(/'/g, '').replace(/,/g, '').replace(/\s+/g, '-');
};

// Helper: Formats "Groom's Styling" -> "GroomsStyling" for React Components
const formatComponentName = (str) => {
  return str.replace(/&/g, 'And').replace(/'/g, '').replace(/,/g, '').split(/\s|-/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');
};

// Target directory (Creating this inside an 'app/designer' folder)
const baseDir = path.join(__dirname, 'app', 'designer');

// Create the main designer directory if it doesn't exist
if (!fs.existsSync(baseDir)) {
  fs.mkdirSync(baseDir, { recursive: true });
}

// Loop through the data and create folders and files
Object.entries(designerMenuData).forEach(([columnName, items]) => {
  const folderName = formatUrlName(columnName);
  const folderPath = path.join(baseDir, folderName);

  // Create the Column Folder
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }

  items.forEach(item => {
    // Create the individual item folder and page.tsx
    const itemFolderName = formatUrlName(item);
    const itemFolderPath = path.join(folderPath, itemFolderName);
    const filePath = path.join(itemFolderPath, 'page.tsx');
    const componentName = formatComponentName(item);

    if (!fs.existsSync(itemFolderPath)) {
      fs.mkdirSync(itemFolderPath, { recursive: true });
    }

    // High-End Harisha Designers Boilerplate Code (Updated for Designer Section)
    // High-End Harisha Designers Boilerplate Code (Updated with Animation)
    const fileContent = `"use client";

import Navbar from "@/components/Navbar";
import ComingSoon from "@/components/ComingSoon";

export default function ${componentName}Page() {
  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />
      
      <div className="pt-40 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto">
        <div className="flex flex-col justify-center border-b border-[#0A0A0A]/10 pb-12 mb-12">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-4">
            Collection / ${columnName}
          </span>
          <h1 className="text-4xl lg:text-5xl font-light tracking-tight text-[#0A0A0A] uppercase">
            ${item}
          </h1>
        </div>

        {/* Animated Handcrafting Placeholder */}
        <ComingSoon />
        
      </div>
    </main>
  );
}
`;

    // Write the file
    fs.writeFileSync(filePath, fileContent);
    console.log(`✅ Created Route: /designer/${folderName}/${itemFolderName}`);
  });
});

console.log("\n🚀 All 22 Designer pages generated successfully!");