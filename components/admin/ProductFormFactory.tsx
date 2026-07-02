"use client";

import KidsForm from "./forms/KidsForm";
import ProductForm from "./ProductForm"; // Your original monolithic form serves as a fallback

interface FactoryProps {
  department: string;
  category: string;
}

export default function ProductFormFactory({ department, category }: FactoryProps) {
  // Routes the user to the correct modular form based on the department
  switch (department.toLowerCase()) {
    case 'kids': 
      return <KidsForm category={category} />;
    
    // As you build these, just uncomment them and import them at the top!
    // case 'women': return <WomenForm category={category} />;
    // case 'men': return <MenForm category={category} />;
    // case 'designer': return <DesignerForm category={category} />;
    
    default: 
      // Fallback to your original hybrid form for departments you haven't split yet
      return <ProductForm department={department} category={category} />;
  }
}