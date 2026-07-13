import type { Metadata } from "next";
import "./globals.css";
import Footer from "@/components/Footer";

// --- IMPORT THE GLOBAL CONTEXT ENGINES ---
import { CartProvider } from "@/app/context/CartContext";
import { WishlistProvider } from "@/app/context/WishlistContext";

export const metadata: Metadata = {
  title: "Harisha Designers | Premium Couture",
  description: "The absolute pinnacle of handcrafted Indian couture.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#FAFAFA] text-[#0A0A0A] flex flex-col min-h-screen">
        
        {/* ENTIRE APP WRAPPED IN GLOBAL PROVIDERS */}
        <CartProvider>
          <WishlistProvider>
            
            {/* Main page content grows to fill available space */}
            <div className="flex-grow">
              {children}
            </div>

            {/* Global Footer anchors perfectly to the bottom */}
            <Footer />
            
          </WishlistProvider>
        </CartProvider>
        
      </body>
    </html>
  );
}