import { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { MapPin, ArrowRight } from "lucide-react";

// --- YOUR 50 TARGET CITIES ---
export const targetCities = [
  "hyderabad", "vijayawada", "visakhapatnam", "guntur", "nellore", 
  "kurnool", "kakinada", "rajahmundry", "tirupati", "kadapa", 
  "anantapur", "vizianagaram", "eluru", "ongole", "nandyal",
  "machilipatnam", "tenali", "proddatur", "chittoor", "hindupur",
  "bhimavaram", "madanapalle", "srikakulam", "narasaraopet", "tadepalligudem",
  "warangal", "nizamabad", "karimnagar", "ramagundam", "khammam",
  "mahbubnagar", "nalgonda", "adilabad", "suryapet", "miryalaguda",
  "secunderabad", "siddipet", "jagtial", "mancherial", "kothagudem",
  "bodhan", "palwancha", "mandamarri", "koratla", "sircilla",
  "nirmal", "kamareddy", "sangareddy", "wanaparthy", "gadwal"
];

// 1. Tell Next.js to pre-build all 50 pages during deployment for maximum speed
export function generateStaticParams() {
  return targetCities.map((city) => ({
    city: city,
  }));
}

// 2. Generate perfect, city-specific SEO Metadata for Google
// --- CRITICAL BUILD FIX: Await the params Promise ---
export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const formattedCity = resolvedParams.city.charAt(0).toUpperCase() + resolvedParams.city.slice(1).replace(/-/g, " ");

  return {
    title: `Premium Designer Boutiques in ${formattedCity} | Harisha Designers`,
    description: `Discover exclusive ethnic fashion, bespoke bridal lehengas, and luxury tailoring in ${formattedCity}. Book your custom atelier appointment with Harisha Designers today.`,
    keywords: [`Designer boutique ${formattedCity}`, `Bridal wear ${formattedCity}`, `Bespoke tailors ${formattedCity}`, `Ethnic wear in ${formattedCity}`],
    openGraph: {
      title: `Luxury Ethnic Fashion in ${formattedCity}`,
      description: `Harisha Designers brings premium couture and bespoke tailoring to ${formattedCity}.`,
      url: `https://www.harishadesigners.com/locations/${resolvedParams.city}`,
    }
  };
}

// 3. The actual page UI that customers see
// --- CRITICAL BUILD FIX: Make component async and await params ---
export default async function LocationPage({ params }: { params: Promise<{ city: string }> }) {
  const resolvedParams = await params;
  const formattedCity = resolvedParams.city.charAt(0).toUpperCase() + resolvedParams.city.slice(1).replace(/-/g, " ");

  return (
    <main className="min-h-screen bg-[#FAFAFA] flex flex-col">
      <Navbar />
      
      <div className="flex-grow pt-40 pb-24 px-6 md:px-12 max-w-[1200px] mx-auto w-full text-center">
        <div className="w-16 h-16 bg-[#0A0A0A]/5 rounded-full flex items-center justify-center mx-auto mb-8 text-[#0A0A0A]">
          <MapPin size={24} strokeWidth={1.5} />
        </div>
        
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
          Harisha Designers • {formattedCity}
        </span>
        
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-light tracking-[0.1em] text-[#0A0A0A] mb-8 leading-tight uppercase">
          Premium Couture <br /> in {formattedCity}
        </h1>
        
        <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-2xl mx-auto mb-12">
          Experience the pinnacle of Indian ethnic fashion. Whether you are looking for hand-embroidered bridal wear or sharp, bespoke menswear, we provide uncompromising elegance to our clients in <strong>{formattedCity}</strong> and across Andhra Pradesh and Telangana.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <Link 
            href="/women"
            className="px-10 py-5 bg-[#0A0A0A] text-[#FAFAFA] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center gap-3 w-full sm:w-auto justify-center"
          >
            Explore Collections <ArrowRight size={14} />
          </Link>
          <Link 
            href="/studio"
            className="px-10 py-5 bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A0A0A]/5 transition-colors w-full sm:w-auto text-center"
          >
            Book Virtual Consultation
          </Link>
        </div>
      </div>

      <Footer />
    </main>
  );
}