"use client";

import { useParams } from "next/navigation";
import ProductFormFactory from "@/components/admin/ProductFormFactory";

export default function ProductUploadPage() {
  const params = useParams();
  
  // Safely extract all three URL parameters from your deep folder structure
  const department = typeof params.department === 'string' ? params.department : "";
  const category = typeof params.category === 'string' ? params.category : "";
  const item = typeof params.item === 'string' ? params.item : "";

  return (
    <div className="pb-20">
      <ProductFormFactory 
        department={department} 
        category={category} 
        item={item} 
      />
    </div>
  );
}