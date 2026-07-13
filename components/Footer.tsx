"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import Link from "next/link";

export default function Footer() {
  const pathname = usePathname();

  // Hides the footer completely on all admin routes
  if (pathname?.startsWith("/admin")) return null;

  const footerLinks = {
    "Collections": [
      "Spring/Summer '26", "Autumn/Winter '26", "Bridal Archive", 
      "Resort Wear", "The Handloom Edit"
    ],
    "Client Services": [
      "Contact Atelier", "Track Your Order", "Returns & Exchanges", 
      "Bespoke Alterations", "Book a Consultation", "FAQ"
    ],
    "Exclusive Services": [
      "Virtual Styling", "Corporate Gifting", "VIP Membership", 
      "Atelier Appointments", "Fabric Care"
    ],
    "The House": [
      "About Harisha Designers", "Our Craftsmanship", "Sustainability", 
      "Careers", "Press & Media", "Investor Relations"
    ],
    "Legal & Privacy": [
      "Terms & Conditions", "Privacy Policy", "Cookie Policy", 
      "Accessibility Statement"
    ],
    "Connect": [
      "Instagram", "Pinterest", "YouTube", "Twitter / X", "LinkedIn"
    ],
    "Access": [
      "Collab Login", "Admin Login", "Developer Login", "Collab Registration" 
    ],
    // --- ADDED: Service Areas to trigger Google indexing for the 50 cities ---
    "Service Areas": [
      "Hyderabad", "Vijayawada", "Visakhapatnam", "Nellore", "Tirupati"
    ]
  };

  // Vercel-Proof TypeScript Animation Types
  const marqueeVariants = {
    animate: {
      x: ["0%", "-50%"],
      transition: {
        x: { 
          repeat: Infinity, 
          repeatType: "loop" as const, 
          duration: 50, 
          ease: "linear" as const 
        },
      },
    },
  };

  const repeatedText = [...Array(4)].map((_, i) => (
    <span key={i} className="text-[16vw] leading-none font-extralight tracking-tighter text-[#0A0A0A]/[0.03] uppercase select-none pr-12">
      Harisha Designers
    </span>
  ));

  const getSocialIcon = (name: string) => {
    const iconClass = "w-4 h-4 flex-shrink-0 opacity-70 group-hover:opacity-100 transition-opacity duration-300";
    switch (name) {
      case "Instagram":
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
          </svg>
        );
      case "Pinterest":
        return (
          <svg className={iconClass} fill="currentColor" stroke="none" viewBox="0 0 24 24">
            <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345l-.288 1.203c-.045.189-.156.229-.355.136-1.325-.615-2.155-2.544-2.155-4.093 0-3.33 2.42-6.388 6.985-6.388 3.655 0 6.5 2.607 6.5 6.091 0 3.636-2.292 6.564-5.474 6.564-1.07 0-2.076-.556-2.42-1.214l-.66 2.518c-.238.905-.884 2.039-1.318 2.731A11.954 11.954 0 0 0 12.017 24c6.62 0 11.985-5.365 11.985-11.987C24.002 5.367 18.637 0 12.017 0z"/>
          </svg>
        );
      case "YouTube":
        return (
          <svg className={iconClass} fill="currentColor" stroke="none" viewBox="0 0 24 24">
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
          </svg>
        );
      case "Twitter / X":
        return (
          <svg className={iconClass} fill="currentColor" stroke="none" viewBox="0 0 24 24">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
        );
      case "LinkedIn":
        return (
          <svg className={iconClass} fill="currentColor" stroke="none" viewBox="0 0 24 24">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
          </svg>
        );
      default:
        return null;
    }
  };

  const getLinkUrl = (name: string) => {
    if (name === "Admin Login") return "/admin/login";
    if (name === "Developer Login") return "/developer/login"; 
    if (name === "Collab Registration") return "/collab/register";
    if (name === "Collab Login") return "/collab/login";
    if (name === "Terms & Conditions") return "/terms";
    if (name === "Privacy Policy") return "/privacy";
    if (name === "Cookie Policy") return "/cookie-policy";
    if (name === "Accessibility Statement") return "/accessibility";
    if (name === "Investor Relations") return "/investors"; 
    if (name === "Press & Media") return "/press";
    if (name === "Careers") return "/careers";
    if (name === "Sustainability") return "/sustainability";
    if (name === "Our Craftsmanship") return "/craftsmanship";
    if (name === "About Harisha Designers") return "/about";
    if (name === "Fabric Care") return "/fabric-care";
    if (name === "Atelier Appointments") return "/appointments";
    if (name === "VIP Membership") return "/vip";
    if (name === "Corporate Gifting") return "/corporate-gifting";
    if (name === "Virtual Styling") return "/virtual-styling";
    if (name === "FAQ") return "/faq";
    if (name === "Book a Consultation") return "/book-consult";
    if (name === "Bespoke Alterations") return "/alterations";
    if (name === "Returns & Exchanges") return "/returns";
    if (name === "Track Your Order") return "/track-order";
    if (name === "Contact Atelier") return "/contact";
    if (name === "The Handloom Edit") return "/collections/handloom-edit";
    if (name === "Resort Wear") return "/collections/resort-wear";
    if (name === "Bridal Archive") return "/collections/bridal-archive";
    if (name === "Autumn/Winter '26") return "/collections/autumn-winter-26";
    if (name === "Spring/Summer '26") return "/collections/spring-summer-26";
    
    // --- ADDED: Route handler for the new location links ---
    if (name === "Hyderabad") return "/locations/hyderabad";
    if (name === "Vijayawada") return "/locations/vijayawada";
    if (name === "Visakhapatnam") return "/locations/visakhapatnam";
    if (name === "Nellore") return "/locations/nellore";
    if (name === "Tirupati") return "/locations/tirupati";

    return "#"; 
  };

  return (
    <footer className="bg-[#FAFAFA] pt-16 pb-12 relative overflow-hidden flex flex-col z-0">
      
      <div className="max-w-[1500px] mx-auto w-full px-6 lg:px-12 z-10 relative">
        
        <div className="flex flex-col lg:flex-row justify-between items-start gap-16 mb-16">
          <div className="w-full lg:w-1/2 max-w-md">
            <h3 className="text-2xl font-light tracking-wide text-[#0A0A0A] mb-5">
              Join The Atelier
            </h3>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] leading-[2] mb-10">
              Subscribe to receive exclusive invitations, early access to collections, and bespoke editorial content.
            </p>
            <form className="relative flex items-center border-b border-[#0A0A0A]/50 pb-2.5 group">
              <input 
                type="email" 
                placeholder="YOUR EMAIL ADDRESS" 
                className="w-full bg-transparent text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] placeholder-[#0A0A0A]/50 outline-none"
              />
              <button type="submit" className="text-[#0A0A0A]/60 group-hover:text-[#0A0A0A] group-hover:translate-x-1 transition-all duration-300">
                <ArrowRight size={18} strokeWidth={1.2} />
              </button>
            </form>
          </div>

          <div className="w-full lg:w-1/3">
            <p className="text-sm font-light text-[#0A0A0A] leading-loose text-justify lg:text-right">
              Harisha Designers represents the pinnacle of modern craftsmanship. Every piece is a dialogue between traditional artistry and contemporary vision, meticulously handcrafted to design your dreams.
            </p>
          </div>
        </div>

        {/* --- MODIFIED GRID: Adjusted to xl:grid-cols-8 to fit the new Service Areas column --- */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-8 gap-x-10 gap-y-16 xl:gap-x-10 mb-12">
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title} className="flex flex-col">
              <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-8 border-b border-[#0A0A0A]/10 pb-3 whitespace-nowrap">
                {title}
              </h4>
              <ul className="flex flex-col gap-4">
                {links.map((link) => (
                  <li key={link}>
                    <Link href={getLinkUrl(link)} className="group text-sm font-medium text-[#0A0A0A] hover:text-[#0A0A0A]/60 hover:translate-x-1.5 transition-all flex items-center gap-3 w-fit">
                      {getSocialIcon(link)}
                      <span className="whitespace-nowrap">{link}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="w-full max-w-[1500px] mx-auto px-6 lg:px-12 flex flex-col xl:flex-row justify-between items-center gap-4 xl:gap-0 mt-32 z-10 relative">
        <div className="xl:w-1/3 text-center xl:text-left text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/60">
          © 2026 Harisha Designers.
        </div>
        <div className="xl:w-1/3 flex justify-center items-center text-[10px] font-bold uppercase tracking-[0.2em] text-center">
          <span className="text-[#0A0A0A]/70">
            Designed & Developed by <span className="text-[#0A0A0A] hover:text-[#0A0A0A]/70 transition-colors cursor-default">Mylavaram Naga Sai</span>
          </span>
        </div>
        <div className="xl:w-1/3 text-center xl:text-right text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/60">
          Worldwide Atelier Delivery
        </div>
      </div>

      <div className="absolute bottom-10 left-0 w-[200vw] overflow-hidden pointer-events-none -z-10 flex items-center">
        <motion.div
          className="flex whitespace-nowrap min-w-max"
          variants={marqueeVariants}
          animate="animate"
        >
          {repeatedText}
          {repeatedText} 
        </motion.div>
      </div>
      
    </footer>
  );
}