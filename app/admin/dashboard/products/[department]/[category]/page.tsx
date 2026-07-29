"use client";

import { useParams } from "next/navigation";
import ProductFormFactory from "@/components/admin/ProductFormFactory";

export default function CategoryProductUploadPage() {
  const params = useParams();
  
  // Safely extract the URL parameters (Only 2 levels deep here!)
  const department = typeof params.department === 'string' ? params.department : "";
  const category = typeof params.category === 'string' ? params.category : "";

  return (
    <div className="pb-20">
      <ProductFormFactory 
        department={department} 
        category={category} 
        // We do not pass 'item' here because this route stops at the category level
      />
    </div>
  );
}