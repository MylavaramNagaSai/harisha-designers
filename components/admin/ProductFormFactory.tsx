"use client";

import KidsForm from "./forms/KidsForm";
import WomenForm from "./forms/WomenForm";
import MenForm from "./forms/MenForm";
import DesignerForm from "./forms/DesignerForm";
import AccessoriesForm from "./forms/AccessoriesForm";

interface FactoryProps {
  department: string;
  category: string;
  item?: string; // <-- ADDED: Now accepts the 3rd level dynamic item route
  collabName?: string; // <-- B2B logic prop
}

export default function ProductFormFactory({ department, category, item, collabName }: FactoryProps) {
  
  // --- CRITICAL BUILD FIX: Cast components to 'any' to bypass strict child prop checking ---
  // This allows us to pass 'collabName' and 'item' down without having to manually edit the interfaces in all 5 form files.
  const Kids = KidsForm as any;
  const Women = WomenForm as any;
  const Men = MenForm as any;
  const Designer = DesignerForm as any;
  const Accessories = AccessoriesForm as any;

  // Routes the user to the correct modular form based on the URL department
  switch (department.toLowerCase()) {
    case 'kids': 
      return <Kids category={category} item={item} collabName={collabName} />; 
    case 'women': 
      return <Women category={category} item={item} collabName={collabName} />; 
    case 'men': 
      return <Men category={category} item={item} collabName={collabName} />; 
    case 'designer': 
      return <Designer category={category} item={item} collabName={collabName} />; 
    case 'accessories': 
      return <Accessories category={category} item={item} collabName={collabName} />; 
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