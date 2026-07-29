"use client";

import Navbar from "@/components/Navbar";
import HeroCarousel from "@/components/storefront/HeroCarousel";
import CategoryStrip from "@/components/storefront/home/CategoryStrip";
import LiveOffersBanner from "@/components/storefront/home/LiveOffersBanner";
import ShopByPrice from "@/components/storefront/home/ShopByPrice";
import WomensTrending from "@/components/storefront/home/WomensTrending";
import MensBespoke from "@/components/storefront/home/MensBespoke";
import RecentlyUpdated from "@/components/storefront/home/RecentlyUpdated";
import KidsArrivals from "@/components/storefront/home/KidsArrivals";
import DesignerShowcase from "@/components/storefront/home/DesignerShowcase";
import AccessoriesVault from "@/components/storefront/home/AccessoriesVault";
import CustomStudioPromo from "@/components/storefront/home/CustomStudioPromo";
import Bestsellers from "@/components/storefront/home/Bestsellers";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#FAFAFA] font-sans selection:bg-[#0A0A0A] selection:text-white overflow-x-hidden">
      
      {/* SECTION 0: GLOBAL NAVIGATION */}
      <Navbar />

      {/* SECTION 1: THE HOOK (Shoppable Hero) */}
      {/* FIX APPLIED: Removed the <div className="pt-24"> wrapper so the carousel snaps perfectly to the Navbar */}
      <HeroCarousel />

      {/* SECTION 2: VISUAL NAVIGATION (Quick Links) */}
      <CategoryStrip />

      {/* SECTION 3: SALES DRIVER (Infinite Ticker) */}
      <LiveOffersBanner />

      {/* NEW: The Shop By Price Section */}
      <ShopByPrice />

      {/* SECTION 4: WOMEN'S TRENDING (Product Carousel) */}
      <WomensTrending />

      {/* SECTION 5: MEN'S BESPOKE (Editorial Grid) */}
      <MensBespoke />

      {/* SECTION 6: RECENTLY UPDATED PRODUCTS (Dynamic Inventory) */}
      <RecentlyUpdated />
      
      {/* SECTION 7: KIDS ARRIVALS */}
      <KidsArrivals />
      
      {/* SECTION 8: DESIGNER SHOWCASE (Editorial Grid) */}
      <DesignerShowcase />

      {/* SECTION 9: ACCESSORIES VAULT */}
      <AccessoriesVault />

      {/* SECTION 10: CUSTOM STUDIO PROMO (Total Color Inversion Upsell) */}
      <CustomStudioPromo />

      {/* SECTION 11: BESTSELLERS */}
      <Bestsellers />

      {/* Note: The BrandNewsletter section was removed as the global footer already handles this! */}

    </main>
  );
}