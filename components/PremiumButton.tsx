"use client";

import { motion } from "framer-motion";

interface ButtonProps {
  text: string;
  onClick?: () => void;
  isPrimary?: boolean;
  className?: string;
}

export default function PremiumButton({ text, onClick, isPrimary = true, className = "" }: ButtonProps) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={`px-10 py-4 rounded-sm text-[11px] uppercase tracking-[0.25em] font-bold transition-colors duration-300 shadow-sm flex items-center justify-center ${
        isPrimary 
          ? "bg-[#0A0A0A] text-[#FAF8F5] hover:bg-[#1A1A1A]" 
          : "bg-transparent text-[#0A0A0A] border border-black/10 hover:border-black/30"
      } ${className}`}
    >
      {text}
    </motion.button>
  );
}