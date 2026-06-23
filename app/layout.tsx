import type { Metadata } from "next";
import "./globals.css";
import Footer from "@/components/Footer";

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
        
        {/* Main page content grows to fill available space */}
        <div className="flex-grow">
          {children}
        </div>

        {/* Global Footer anchors perfectly to the bottom */}
        <Footer />
        
      </body>
    </html>
  );
}