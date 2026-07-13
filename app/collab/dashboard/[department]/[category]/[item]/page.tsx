"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProductFormFactory from "@/components/admin/ProductFormFactory";

export default function ProductUploadPage() {
  const params = useParams();
  const [collabName, setCollabName] = useState("");

  useEffect(() => {
    // 1. Grab the Collaborator's brand name securely from session
    const storedBrand = localStorage.getItem("collab_name");
    if (storedBrand) {
      setCollabName(storedBrand);
    }
  }, []);

  // Safely extract the URL parameters
  const department = typeof params.department === 'string' ? params.department : '';
  const category = typeof params.category === 'string' ? params.category : '';

  return (
    <div className="pb-20">
      {/* 2. Pass the collabName down into the Factory */}
      <ProductFormFactory 
        department={department} 
        category={category} 
        collabName={collabName} 
      />
    </div>
  );
}