"use client";

import KidsForm from "./forms/KidsForm";
import WomenForm from "./forms/WomenForm";
import MenForm from "./forms/MenForm";
import DesignerForm from "./forms/DesignerForm";
import AccessoriesForm from "./forms/AccessoriesForm";

interface FactoryProps {
  department: string;
  category: string;
  collabName?: string; // <-- ADDED: Optional prop for B2B logic
}

export default function ProductFormFactory({ department, category, collabName }: FactoryProps) {
  // Routes the user to the correct modular form based on the URL department
  switch (department.toLowerCase()) {
    case 'kids': 
      return <KidsForm category={category} collabName={collabName} />; // Passed down!
    case 'women': 
      return <WomenForm category={category} collabName={collabName} />; // Passed down!
    case 'men': 
      return <MenForm category={category} collabName={collabName} />; // Passed down!
    case 'designer': 
      return <DesignerForm category={category} collabName={collabName} />; // Passed down!
    case 'accessories': 
      return <AccessoriesForm category={category} collabName={collabName} />; // Passed down!
    default:
      // Safe fallback if a department form isn't built yet
      return (
        <div className="flex flex-col items-center justify-center py-32 border border-dashed border-[#0A0A0A]/20 bg-[#0A0A0A]/[0.02] m-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            The {department} upload module is currently under construction.
          </p>
        </div>
      );
  }
}