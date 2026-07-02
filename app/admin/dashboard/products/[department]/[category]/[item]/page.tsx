"use client";

import { useParams } from "next/navigation";
import ProductFormFactory from "@/components/admin/ProductFormFactory";

export default function ProductUploadPage() {
  const params = useParams();
  
  // Safely extract the URL parameters
  const department = typeof params.department === 'string' ? params.department : "";
  const category = typeof params.category === 'string' ? params.category : "";

  return (
    <div className="pb-20">
      <ProductFormFactory 
        department={department} 
        category={category} 
      />
    </div>
  );
}