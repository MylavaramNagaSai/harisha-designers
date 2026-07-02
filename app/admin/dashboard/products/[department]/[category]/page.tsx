"use client";

import { motion } from "framer-motion";
import { use } from "react";
import ProductFormFactory from "@/components/admin/ProductFormFactory";

export default function CategoryPage({ params }: { params: Promise<{ department: string, category: string }> }) {
  // Safely unwrap the async params (Next.js 15 pattern)
  const resolvedParams = use(params);
  
  // Format the URL slugs back into readable titles
  const formatName = (slug: string) => slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
      <ProductFormFactory 
        department={resolvedParams.department} 
        category={formatName(resolvedParams.category)} 
      />
    </motion.div>
  );
}