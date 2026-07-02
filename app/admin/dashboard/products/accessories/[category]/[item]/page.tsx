"use client";

import { useParams } from "next/navigation";
// Changed the import path to your new modular file!
import AccessoriesForm from "@/components/admin/forms/AccessoriesForm"; 

export default function AccessoryProductUploadPage() {
  const params = useParams();
  
  const formatText = (text: string) => {
    if (!text) return "";
    return decodeURIComponent(text).replace(/-/g, ' ').replace(/\band\b/g, '&');
  };

  const categoryName = typeof params.category === "string" ? formatText(params.category) : "Accessories";
  const itemName = typeof params.item === "string" ? formatText(params.item) : "Item";

  return (
    <div className="pb-20">
      <AccessoriesForm 
        category={`${categoryName} / ${itemName}`} 
      />
    </div>
  );
}