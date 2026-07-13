"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { use } from "react";

// Helper to turn "Kurtas & Suits" into "kurtas-and-suits" for the URL
const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

export default function DepartmentPage({ params }: { params: Promise<{ department: string }> }) {
  // Unwrap the async params using React.use()
  const resolvedParams = use(params);
  const departmentName = resolvedParams.department.toLowerCase();

  // The Master Dictionary
  const masterData: Record<string, { title: string, links: string[] }[]> = {
    women: [
      {
        title: "Indian & Fusion Wear",
        links: ["Kurtas & Suits", "Kurtis, Tunics & Tops", "Sarees", "Ethnic Wear", "Leggings & Churidars", "Skirts & Palazzos", "Lehenga Cholis", "Dupattas & Shawls", "Jackets"]
      },
      {
        title: "Western Wear",
        links: ["Dresses", "Tops", "Jeans", "Trousers & Capris", "Shorts & Skirts", "Co-ords", "Playsuits & Jumpsuits", "Sweaters & Sweatshirts", "Blazers & Coats"]
      },
      {
        title: "Lingerie & Lounge",
        links: ["Bras & Briefs", "Shapewear", "Sleepwear & Loungewear", "Swimwear", "Camisoles & Thermals"]
      },
      {
        title: "Special Collections",
        links: ["Maternity Wear", "Plus Size", "Sports & Active Clothing"]
      }
    ],
    men: [
      {
        title: "Indian & Festive Wear",
        links: ["Kurtas & Kurta Sets", "Sherwanis", "Nehru Jackets", "Dhotis", "Ethnic Bottoms"]
      },
      {
        title: "Topwear & Tailoring",
        links: ["T-Shirts", "Casual Shirts", "Formal Shirts", "Sweaters & Sweatshirts", "Jackets", "Blazers & Coats", "Suits"]
      },
      {
        title: "Bottomwear",
        links: ["Jeans", "Casual Trousers", "Formal Trousers", "Shorts", "Track Pants & Joggers"]
      },
      {
        title: "Lounge & Activewear",
        links: ["Briefs & Trunks", "Boxers & Vests", "Sleepwear & Loungewear", "Active T-Shirts", "Tracksuits", "Swimwear", "Plus Size"]
      }
    ],
    kids: [
      {
        title: "Girls Clothing",
        links: ["Dresses & Frocks", "Tops & T-Shirts", "Clothing Sets", "Party Wear", "Skirts & Shorts", "Jeans & Trousers", "Jackets & Sweaters", "Nightwear & Loungewear"]
      },
      {
        title: "Boys Clothing",
        links: ["T-Shirts & Polos", "Casual Shirts", "Jeans & Trousers", "Shorts", "Clothing Sets", "Jackets & Sweaters", "Track Pants", "Nightwear & Loungewear"]
      },
      {
        title: "Festive & Traditional",
        links: ["Lehenga Choli", "Kurta Sets", "Ethnic Dresses", "Sherwanis & Suits", "Dhotis", "Ethnic Bottoms", "Dupattas"]
      },
      {
        title: "Infants & Toddlers",
        links: ["Bodysuits & Onesies", "Rompers & Sleepsuits", "Clothing Sets", "Infant Dresses", "Winter Wear", "Innerwear"]
      }
    ],
    designer: [
      {
        title: "Bespoke Services",
        links: ["Custom Tailoring", "Bridal Trousseau", "Groom's Styling", "Family Matching Sets", "Express Alterations", "Personal Styling"]
      },
      {
        title: "Signature Edits",
        links: ["The Wedding Collection", "Festive Handlooms", "Modern Minimalism", "Pre-Wedding Shoots", "Luxury Resort Wear"]
      },
      {
        title: "By Demographic",
        links: ["Womenswear Couture", "Menswear Tailoring", "Kids & Teens Designer", "Infants & Toddlers", "Plus Size Specialists"]
      },
      {
        title: "Exclusive Couture",
        links: ["Bridal Lehengas", "Hand-Embroidered Sarees", "Red Carpet Gowns", "Indo-Western Fusion", "Concept Sarees", "Couture Jackets"]
      }
    ],
    accessories: [
      {
        title: "Women: Head & Neck",
        links: ["Matha Patti & Maang Tikka", "Bridal Hair Accessories", "Nath (Nose Rings)", "Statement Earrings & Jhumkas", "Bridal Chokers & Polki", "Designer Mangalsutras"]
      },
      {
        title: "Women: Hands To Toe",
        links: ["Bangles Kadas & Chooda", "Hathphool & Rings", "Waist Belts (Kamarbandh)", "Payal (Anklets) & Toe Rings", "Embellished Bridal Heels", "Designer Flats & Juttis"]
      },
      {
        title: "Men: Royal Accessories",
        links: ["Safas & Turbans", "Kalgi (Turban Brooches)", "Groom Pearl Malas", "Lapel Pins & Brooches", "Cufflinks & Signet Rings", "Traditional Mojaris"]
      },
      {
        title: "Handbags & Extras",
        links: ["Embroidered Potlis", "Bespoke Clutches", "Luxury Shawls & Stoles", "Silk Pocket Squares", "Atelier Fragrances", "Garment Care Kits"]
      }
    ]
  };

  const categoryData = masterData[departmentName] || [];

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="pb-20 max-w-[1400px]">
      <header className="mb-16 border-b border-[#0A0A0A]/10 pb-8">
        <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] uppercase mb-4 text-[#0A0A0A]">
          {departmentName} Directory
        </h2>
        <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
          Select a sub-category to add or manage inventory.
        </p>
      </header>

      {categoryData.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {categoryData.map((column, idx) => (
            <div key={idx} className="flex flex-col gap-6">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-3">
                {column.title}
              </h3>
              <ul className="flex flex-col gap-4">
                {column.links.map((link, linkIdx) => (
                  <li key={linkIdx}>
                    <Link 
                      href={`/admin/dashboard/products/${departmentName}/${slugify(link)}`}
                      className="text-xs font-medium text-[#0A0A0A]/50 hover:text-[#0A0A0A] hover:translate-x-1 transition-all inline-block"
                    >
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 border border-dashed border-[#0A0A0A]/20 bg-[#0A0A0A]/[0.02]">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            {departmentName} directory architecture pending configuration.
          </p>
        </div>
      )}
    </motion.div>
  );
}