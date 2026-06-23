const fs = require('fs');
const path = require('path');

// The exact data from your Harisha Designers mega menu
const womenMenuData = {
  "Indian & Fusion Wear": [
    "Kurtas & Suits", "Kurtis, Tunics & Tops", "Sarees", "Ethnic Wear",
    "Leggings & Churidars", "Skirts & Palazzos", "Lehenga Cholis",
    "Dupattas & Shawls", "Jackets"
  ],
  "Western Wear": [
    "Dresses", "Tops", "Jeans", "Trousers & Capris", "Shorts & Skirts",
    "Co-ords", "Playsuits & Jumpsuits", "Sweaters & Sweatshirts", "Blazers & Coats"
  ],
  "Lingerie & Lounge": [
    "Bras & Briefs", "Shapewear", "Sleepwear & Loungewear", 
    "Swimwear", "Camisoles & Thermals"
  ],
  "Special Collections": [
    "Maternity Wear", "Plus Size", "Sports & Active Clothing"
  ]
};

// Helper: Formats "Indian & Fusion Wear" -> "indian-and-fusion-wear" for folders/files
const formatUrlName = (str) => {
  return str.toLowerCase().replace(/&/g, 'and').replace(/,/g, '').replace(/\s+/g, '-');
};

// Helper: Formats "Kurtas & Suits" -> "KurtasAndSuits" for React Components
const formatComponentName = (str) => {
  return str.replace(/&/g, 'And').replace(/,/g, '').split(/\s|-/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');
};

// Target directory (Creating this inside an 'app/women' folder)
const baseDir = path.join(__dirname, 'app', 'women');

// Create the main women directory if it doesn't exist
if (!fs.existsSync(baseDir)) {
  fs.mkdirSync(baseDir, { recursive: true });
}

// Loop through the data and create folders and files
Object.entries(womenMenuData).forEach(([columnName, items]) => {
  const folderName = formatUrlName(columnName);
  const folderPath = path.join(baseDir, folderName);

  // Create the Column Folder
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }

  items.forEach(item => {
    // We create a folder for the item and put a page.tsx inside it 
    // This is the standard for Next.js App Router to create valid routes
    const itemFolderName = formatUrlName(item);
    const itemFolderPath = path.join(folderPath, itemFolderName);
    const filePath = path.join(itemFolderPath, 'page.tsx');
    const componentName = formatComponentName(item);

    if (!fs.existsSync(itemFolderPath)) {
      fs.mkdirSync(itemFolderPath, { recursive: true });
    }

    // High-End Harisha Designers Boilerplate Code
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
    console.log(`✅ Created Route: /women/${folderName}/${itemFolderName}`);
  });
});

console.log("\n🚀 All 26 Women's pages generated successfully!");