const fs = require('fs');
const path = require('path');

// The exact data extracted from your Men's mega menu screenshot
const menMenuData = {
  "Indian & Festive Wear": [
    "Kurtas & Kurta Sets", "Sherwanis", "Nehru Jackets", "Dhotis", "Ethnic Bottoms"
  ],
  "Topwear & Tailoring": [
    "T-Shirts", "Casual Shirts", "Formal Shirts", "Sweaters & Sweatshirts",
    "Jackets", "Blazers & Coats", "Suits"
  ],
  "Bottomwear": [
    "Jeans", "Casual Trousers", "Formal Trousers", "Shorts", "Track Pants & Joggers"
  ],
  "Lounge & Activewear": [
    "Briefs & Trunks", "Boxers & Vests", "Sleepwear & Loungewear", 
    "Active T-Shirts", "Tracksuits", "Swimwear", "Plus Size"
  ]
};

// Helper: Formats "Indian & Festive Wear" -> "indian-and-festive-wear" for folders/files
const formatUrlName = (str) => {
  return str.toLowerCase().replace(/&/g, 'and').replace(/,/g, '').replace(/\s+/g, '-');
};

// Helper: Formats "T-Shirts" -> "TShirts" for React Components
const formatComponentName = (str) => {
  return str.replace(/&/g, 'And').replace(/,/g, '').split(/\s|-/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');
};

// Target directory (Creating this inside an 'app/men' folder)
const baseDir = path.join(__dirname, 'app', 'men');

// Create the main men directory if it doesn't exist
if (!fs.existsSync(baseDir)) {
  fs.mkdirSync(baseDir, { recursive: true });
}

// Loop through the data and create folders and files
Object.entries(menMenuData).forEach(([columnName, items]) => {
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

    // High-End Harisha Designers Boilerplate Code (Updated for Men)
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
    console.log(`✅ Created Route: /men/${folderName}/${itemFolderName}`);
  });
});

console.log("\n🚀 All 24 Men's pages generated successfully!");