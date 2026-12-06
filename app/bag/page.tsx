"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronLeft, X, Minus, Plus, ShoppingBag, ShieldCheck, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar"; // Navbar is kept as requested
import { useCart } from "@/context/CartContext";

// --- HIGH-END PHYSICS VARIANTS ---
const pageStagger: any = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 }
  }
};

const springItem: any = {
  hidden: { opacity: 0, y: 15 },
  show: { 
    opacity: 1, 
    y: 0, 
    transition: { type: "spring", mass: 0.8, stiffness: 80, damping: 20 } 
  }
};

export default function ShoppingBagPage() {
  const { cartItems: cart, removeFromCart, updateQuantity, cartCount, cartTotal, isLoading } = useCart();

  return (
    <>
      {/* GLOBAL NAVBAR COMPONENT */}
      <Navbar />
      
      <main className="flex-grow bg-[#FAF8F5] relative overflow-hidden flex flex-col perspective-1000">
        
        {/* --- LUXURY ATMOSPHERE (Orbs) --- */}
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-[#0A3622]/[0.02] blur-[120px] rounded-full pointer-events-none -z-10"></div>
        <div className="absolute top-[40%] right-[-10%] w-[500px] h-[500px] bg-[#B76E79]/[0.02] blur-[100px] rounded-full pointer-events-none -z-10"></div>

        <div className="w-full pt-6 sm:pt-12 lg:pt-16 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-12 max-w-[1400px] mx-auto z-10 flex-1 flex flex-col">
          
          {/* Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="mb-8 sm:mb-12 flex flex-col md:flex-row justify-between items-center md:items-end gap-6 border-b border-[#0A0A0A]/10 pb-6"
          >
            <div className="text-center md:text-left w-full md:w-auto">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-light tracking-[0.15em] sm:tracking-[0.2em] text-[#0A0A0A] uppercase">
                Shopping Bag
              </h1>
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.25em] text-[#0A0A0A]/40 mt-2 sm:mt-3">
                {isLoading ? "Syncing..." : `${cartCount} ${cartCount === 1 ? 'Item' : 'Items'} secured in your bag`}
              </p>
            </div>
            
            <Link 
              href="/" 
              className="group text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 hover:text-[#0A3622] transition-colors flex items-center gap-2 w-full md:w-auto justify-center md:justify-end pt-2 md:pt-0"
            >
              <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> 
              <span className="border-b border-transparent group-hover:border-[#0A3622] transition-colors pb-0.5">
                Continue Shopping
              </span>
            </Link>
          </motion.div>

          {/* CONTENT AREA */}
          <div className="flex-1 flex flex-col">
            
            {/* LOADING STATE */}
            {isLoading ? (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex-1 flex flex-col items-center justify-center py-24 sm:py-32 text-center bg-white border border-[#0A0A0A]/5 shadow-sm rounded-sm"
              >
                <Loader2 size={32} className="animate-spin text-[#0A3622] mb-6" />
                <h2 className="text-xs sm:text-sm font-bold tracking-widest text-[#0A0A0A] uppercase">
                  Syncing your bag...
                </h2>
              </motion.div>
            ) : cart.length === 0 ? (
              
              /* EMPTY STATE */
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}
                className="flex-1 flex flex-col items-center justify-center py-16 sm:py-24 px-4 text-center bg-white border border-[#0A0A0A]/5 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.03)] rounded-sm"
              >
                <div className="w-16 h-16 rounded-full bg-[#FAF8F5] flex items-center justify-center mb-6 border border-[#0A0A0A]/5">
                  <ShoppingBag size={24} strokeWidth={1.5} className="text-[#0A0A0A]/40" />
                </div>
                <h2 className="text-base sm:text-lg font-medium tracking-widest text-[#0A0A0A] uppercase mb-3">Your Bag is Empty</h2>
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.15em] sm:tracking-[0.2em] text-[#0A0A0A]/40 mb-8 max-w-sm leading-relaxed">
                  Explore our collections to discover your next statement piece.
                </p>
                <Link 
                  href="/women" 
                  className="px-8 sm:px-10 py-3.5 sm:py-4 bg-[#0A0A0A] text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A3622] hover:shadow-lg transition-all duration-300 rounded-sm"
                >
                  Discover Collections
                </Link>
              </motion.div>
            ) : (
              
              /* POPULATED CART STATE */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 xl:gap-20 items-start">
                
                {/* Left: Animated Item List */}
                <motion.div 
                  variants={pageStagger} initial="hidden" animate="show"
                  className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6 sm:gap-8"
                >
                  {cart.map((item, index) => (
                    <motion.div 
                      variants={springItem}
                      key={`${item.id}-${item.size}-${item.shade}-${index}`} 
                      className="flex gap-4 sm:gap-6 pb-6 sm:pb-8 border-b border-[#0A0A0A]/10 relative group"
                    >
                      
                      {/* Image */}
                      <Link href={`/product/${item.productId}`} className="w-24 sm:w-32 md:w-40 aspect-[3/4] bg-[#F5F5F5] rounded-sm border border-[#0A0A0A]/5 overflow-hidden flex-shrink-0 relative">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-700" />
                      </Link>

                      {/* Details */}
                      <div className="flex flex-col flex-1 justify-between py-0.5 sm:py-1">
                        <div>
                          <div className="flex justify-between items-start gap-2 sm:gap-4">
                            <div className="pr-4">
                              <p className="text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-1 sm:mb-1.5">
                                Harisha Designers
                              </p>
                              <Link href={`/product/${item.productId}`} className="text-xs sm:text-sm md:text-base font-medium text-[#0A0A0A] uppercase tracking-wide hover:text-[#0A3622] transition-colors line-clamp-2">
                                {item.name}
                              </Link>
                            </div>
                            <button 
                              onClick={() => removeFromCart(item.id)}
                              className="text-[#0A0A0A]/30 hover:text-[#B76E79] transition-colors p-1 -mr-1"
                              title="Remove item"
                            >
                              <X size={16} strokeWidth={1.5} className="sm:w-[18px] sm:h-[18px]" />
                            </button>
                          </div>

                          {/* Variant Badges */}
                          <div className="flex flex-wrap gap-2 sm:gap-4 mt-2 sm:mt-3">
                            <div className="px-2 py-1 bg-[#FAF8F5] border border-[#0A0A0A]/5 rounded-sm text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/60 flex items-center gap-1.5">
                              <span className="text-[#0A0A0A]/40">Size:</span> <span className="text-[#0A0A0A]">{item.size || "STD"}</span>
                            </div>
                            <div className="px-2 py-1 bg-[#FAF8F5] border border-[#0A0A0A]/5 rounded-sm text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/60 flex items-center gap-1.5">
                              <span className="text-[#0A0A0A]/40">Shade:</span> <span className="text-[#0A0A0A]">{item.shade || "STD"}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-between items-end mt-4 sm:mt-6">
                          {/* Quantity Selector */}
                          <div className="flex items-center border border-[#0A0A0A]/15 rounded-sm overflow-hidden h-8 sm:h-9 bg-white">
                            <button 
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-8 sm:w-9 h-full flex items-center justify-center text-[#0A0A0A]/50 hover:text-[#0A0A0A] hover:bg-[#0A0A0A]/5 transition-colors"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-6 sm:w-8 text-center text-[10px] sm:text-[11px] font-bold text-[#0A0A0A]">
                              {item.quantity}
                            </span>
                            <button 
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-8 sm:w-9 h-full flex items-center justify-center text-[#0A0A0A]/50 hover:text-[#0A0A0A] hover:bg-[#0A0A0A]/5 transition-colors"
                            >
                              <Plus size={12} />
                            </button>
                          </div>

                          {/* Price */}
                          <span className="text-sm sm:text-base md:text-lg font-medium text-[#0A0A0A]">
                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>

                {/* Right: Order Summary */}
                <motion.div 
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-5 xl:col-span-4 sticky top-24 sm:top-32"
                >
                  <div className="bg-white border border-[#0A0A0A]/10 p-6 sm:p-8 shadow-[0_20px_40px_rgba(10,10,10,0.03)] rounded-sm">
                    <h2 className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 sm:mb-8">
                      Order Summary
                    </h2>

                    <div className="flex flex-col gap-3 sm:gap-4 mb-6 sm:mb-8">
                      <div className="flex justify-between text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#0A0A0A]/60">
                        <span>Subtotal</span>
                        <span className="text-[#0A0A0A]">₹{cartTotal.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#0A0A0A]/60">
                        <span>Shipping</span>
                        <span className="text-[#0A0A0A]">Calculated at Checkout</span>
                      </div>
                      <div className="flex justify-between text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#0A0A0A]/60">
                        <span>Taxes</span>
                        <span className="text-[#0A0A0A]">Included</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-end border-t border-[#0A0A0A]/10 pt-5 sm:pt-6 mb-6 sm:mb-8">
                      <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Estimated Total</span>
                      <span className="text-xl sm:text-2xl font-light text-[#0A0A0A]">
                        ₹{cartTotal.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <Link 
                      href="/checkout" 
                      className="w-full bg-[#0A0A0A] text-white py-4 sm:py-5 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A3622] hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-3 rounded-sm mb-4"
                    >
                      <ShieldCheck size={16} /> Proceed to Checkout
                    </Link>
                    
                    <div className="flex items-center justify-center gap-2 text-[8px] sm:text-[9px] uppercase tracking-widest text-[#0A0A0A]/40 font-bold">
                      <span>Secure Checkout</span>
                      <span className="w-1 h-1 rounded-full bg-[#0A0A0A]/20"></span>
                      <span>Free Returns</span>
                    </div>
                  </div>
                </motion.div>

              </div>
            )}
          </div>
        </div>
      </main>
      {/* FOOTER HAS BEEN INTENTIONALLY REMOVED HERE TO PREVENT DOUBLE RENDERING */}
    </>
  );
}