import Navbar from "@/components/Navbar";
import PremiumButton from "@/components/PremiumButton";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Navbar />
      
      {/* Hero Content */}
      <div className="flex flex-col items-center justify-center min-h-[100vh] text-center px-6">
        <h1 className="text-5xl md:text-7xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1]">
          The New Standard of <br /> Indian Couture.
        </h1>
        
        {/* High Contrast Subtitle */}
        <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.3em] text-[#0A0A0A]/80 mb-12">
          Handcrafted. Bespoke. Delivered.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-6">
          <PremiumButton text="Enter Boutique" isPrimary={true} />
          <PremiumButton text="Custom Studio" isPrimary={false} />
        </div>
      </div>
    </main>
  );
}