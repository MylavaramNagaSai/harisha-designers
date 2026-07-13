import type { Metadata } from "next";
import "./globals.css";
import Footer from "@/components/Footer";

// --- IMPORT THE GLOBAL CONTEXT ENGINES ---
import { CartProvider } from "@/app/context/CartContext";
import { WishlistProvider } from "@/app/context/WishlistContext";

// --- ADVANCED SEO METADATA ---
export const metadata: Metadata = {
  metadataBase: new URL("https://www.harishadesigners.com"), 
  title: {
    default: "Harisha Designers | Premium Ethnic Fashion & Bespoke Atelier",
    template: "%s | Harisha Designers"
  },
  description: "Discover premium Indian ethnic wear, bridal lehengas, bespoke tailoring, and luxury accessories at Harisha Designers in Andhra Pradesh.",
  keywords: ["Designer Sarees", "Bespoke Tailoring", "Ethnic Wear", "Bridal Lehengas", "Vijayawada Boutiques", "Harisha Designers"],
  
  // --- UPDATED: Matches your exact filenames ---
  icons: {
    icon: '/icon.jpg', 
    shortcut: '/icon.jpg',
    apple: '/apple-icon.png', 
  },

  openGraph: {
    title: "Harisha Designers | Premium Ethnic Fashion",
    description: "Discover premium Indian ethnic wear and bespoke tailoring.",
    url: "https://www.harishadesigners.com",
    siteName: "Harisha Designers",
    images: [
      {
        url: "/og-image.jpg", // Create your 1200x630 banner and name it this
        width: 1200,
        height: 630,
        alt: "Harisha Designers Storefront",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  // --- JSON-LD FOR GOOGLE SITELINKS & LOCAL SEO ---
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Harisha Designers",
    "url": "https://www.harishadesigners.com", 
    "logo": "https://www.harishadesigners.com/icon.jpg", // Updated to use your new icon
    "description": "Premium ethnic fashion and bespoke atelier.",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Nellore",
      "addressRegion": "Andhra Pradesh",
      "addressCountry": "IN"
    },
    "sameAs": [
      "https://www.instagram.com/harishadesigners", 
      "https://www.facebook.com/harishadesigners"
    ]
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="antialiased bg-[#FAFAFA] text-[#0A0A0A] flex flex-col min-h-screen">
        
        <CartProvider>
          <WishlistProvider>
            
            <div className="flex-grow">
              {children}
            </div>

            <Footer />
            
          </WishlistProvider>
        </CartProvider>
        
      </body>
    </html>
  );
}