const fs = require('fs');
const path = require('path');

// The exact data extracted from your Kids mega menu screenshot
const kidsMenuData = {
  "Girls Clothing": [
    "Dresses & Frocks", "Tops & T-Shirts", "Clothing Sets", "Party Wear",
    "Skirts & Shorts", "Jeans & Trousers", "Jackets & Sweaters", "Nightwear & Loungewear"
  ],
  "Boys Clothing": [
    "T-Shirts & Polos", "Casual Shirts", "Jeans & Trousers", "Shorts",
    "Clothing Sets", "Jackets & Sweaters", "Track Pants", "Nightwear & Loungewear"
  ],
  "Festive & Traditional": [
    "Lehenga Choli", "Kurta Sets", "Ethnic Dresses", "Sherwanis & Suits",
    "Dhotis", "Ethnic Bottoms", "Dupattas"
  ],
  "Infants & Toddlers": [
    "Bodysuits & Onesies", "Rompers & Sleepsuits", "Clothing Sets", 
    "Infant Dresses", "Winter Wear", "Innerwear"
  ]
};

// Helper: Formats "Girls Clothing" -> "girls-clothing" for folders/files
const formatUrlName = (str) => {
  return str.toLowerCase().replace(/&/g, 'and').replace(/,/g, '').replace(/\s+/g, '-');
};

// Helper: Formats "T-Shirts & Polos" -> "TShirtsAndPolos" for React Components
const formatComponentName = (str) => {
  return str.replace(/&/g, 'And').replace(/,/g, '').split(/\s|-/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');
};

// Target directory (Creating this inside an 'app/kids' folder)
const baseDir = path.join(__dirname, 'app', 'kids');

// Create the main kids directory if it doesn't exist
if (!fs.existsSync(baseDir)) {
  fs.mkdirSync(baseDir, { recursive: true });
}

// Loop through the data and create folders and files
Object.entries(kidsMenuData).forEach(([columnName, items]) => {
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

    // High-End Harisha Designers Boilerplate Code (Updated for Kids)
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
    console.log(`✅ Created Route: /kids/${folderName}/${itemFolderName}`);
  });
});

console.log("\n🚀 All 29 Kids' pages generated successfully!");