import type { Metadata } from "next";
import "./globals.css";
import Footer from "@/components/Footer";
import LiveTrafficTracker from "@/components/LiveTrafficTracker";

// --- IMPORT THE GLOBAL CONTEXT ENGINES ---
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/app/context/WishlistContext";

// --- CRITICAL VERCEL CACHE OVERRIDE TO PREVENT GHOST SESSIONS ---
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.harishadesigners.com"),
  applicationName: "Harisha Designers", // <-- NEW: Tells Google your exact app/brand name
  title: {
    default: "Harisha Designers | Premium Ethnic Fashion & Bespoke Atelier",
    template: "%s | Harisha Designers"
  },
  description: "Discover premium Indian ethnic wear, bridal lehengas, bespoke tailoring, and luxury accessories at Harisha Designers in Andhra Pradesh.",
  keywords: ["Designer Sarees", "Bespoke Tailoring", "Ethnic Wear", "Bridal Lehengas", "Vijayawada Boutiques", "Harisha Designers"],
  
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
        url: "/og-image.jpg", 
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
  
  // Combine both Organization and WebSite schemas into one array
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "Harisha Designers",
      "url": "https://www.harishadesigners.com", 
      "logo": "https://www.harishadesigners.com/icon.jpg", 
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
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite", // <-- NEW: This specifically fixes the top line in Google Search
      "name": "Harisha Designers",
      "alternateName": "Harisha",
      "url": "https://www.harishadesigners.com/"
    }
  ];

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      {/* CRITICAL FIX: Removed overflow-y-scroll from here */}
      <body className="antialiased bg-[#FAFAFA] text-[#0A0A0A] flex flex-col min-h-screen">
        
        <LiveTrafficTracker />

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