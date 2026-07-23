"use client";

import Link from "next/link";
import { ChevronLeft, X, Minus, Plus, ShoppingBag, ShieldCheck, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { useCart } from "@/context/CartContext"; // Corrected to the new root context folder

export default function ShoppingBagPage() {
  // Pull live data directly from our global Firebase Context
  const { cartItems: cart, removeFromCart, updateQuantity, cartCount, cartTotal, isLoading } = useCart();

  return (
    <main className="min-h-screen bg-[#FDFDFB] pb-24">
      <Navbar />

      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 pt-32">
        
        {/* Header */}
        <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-[#0A0A0A]/10 pb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-light tracking-[0.1em] text-[#0A0A0A] uppercase">
              Shopping Bag
            </h1>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">
              {isLoading ? "Syncing..." : `${cartCount} ${cartCount === 1 ? 'Item' : 'Items'} secured in your bag`}
            </p>
          </div>
          <Link href="/shop" className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] hover:text-[#0A3622] transition-colors border-b border-[#0A0A0A] pb-0.5 flex items-center gap-2">
            <ChevronLeft size={12} /> Continue Shopping
          </Link>
        </div>

        {/* LOADING STATE - Prevents flashing empty bag while Firebase fetches */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32 text-center bg-white border border-[#0A0A0A]/10 shadow-sm">
            <Loader2 size={32} className="animate-spin text-[#0A0A0A]/20 mb-6" />
            <h2 className="text-sm font-bold tracking-widest text-[#0A0A0A] uppercase">
              Syncing your bag...
            </h2>
          </div>
        ) : cart.length === 0 ? (
          /* EMPTY STATE */
          <div className="flex flex-col items-center justify-center py-32 text-center bg-white border border-[#0A0A0A]/10 shadow-sm">
            <ShoppingBag size={32} strokeWidth={1} className="text-[#0A0A0A]/20 mb-6" />
            <h2 className="text-lg font-light tracking-widest text-[#0A0A0A] uppercase mb-2">Your Bag is Empty</h2>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-8">
              Explore our collections to discover your next statement piece.
            </p>
            <Link href="/" className="px-10 py-4 bg-[#0A0A0A] text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm">
              Discover Collections
            </Link>
          </div>
        ) : (
          /* POPULATED CART STATE */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
            
            {/* Left: Item List */}
            <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-8">
              {cart.map((item, index) => (
                  <div key={`${item.id}-${item.size}-${item.shade}-${index}`} className="flex gap-6 pb-8 border-b border-[#0A0A0A]/10 relative group">
                  
                  {/* Image */}
                  <div className="w-32 md:w-40 aspect-[3/4] bg-[#FAFAFA] rounded-sm border border-[#0A0A0A]/5 overflow-hidden flex-shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover mix-blend-multiply" />
                  </div>

                  {/* Details */}
                  <div className="flex flex-col flex-1 justify-between py-1">
                    <div>
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-1.5">
                            Harisha Designers
                          </p>
                          <Link href={`/product/${item.productId}`} className="text-sm md:text-base font-medium text-[#0A0A0A] uppercase tracking-wide hover:underline">
                            {item.name}
                          </Link>
                        </div>
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="text-[#0A0A0A]/30 hover:text-red-500 transition-colors"
                          title="Remove item"
                        >
                          <X size={18} strokeWidth={1.5} />
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-4 mt-3 text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/60">
                        <p>Size: <span className="text-[#0A0A0A]">{item.size || "Standard"}</span></p>
                        <p>Shade: <span className="text-[#0A0A0A]">{item.shade || "Standard"}</span></p>
                      </div>
                    </div>

                    <div className="flex justify-between items-end mt-6">
                      {/* Quantity Selector */}
                      <div className="flex items-center border border-[#0A0A0A]/20 rounded-sm overflow-hidden h-9">
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-9 h-full flex items-center justify-center text-[#0A0A0A]/60 hover:text-[#0A0A0A] hover:bg-[#0A0A0A]/5 transition-colors"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="w-8 text-center text-[11px] font-bold text-[#0A0A0A]">
                          {item.quantity}
                        </span>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-9 h-full flex items-center justify-center text-[#0A0A0A]/60 hover:text-[#0A0A0A] hover:bg-[#0A0A0A]/5 transition-colors"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      {/* Price */}
                      <span className="text-lg font-light text-[#0A0A0A]">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Right: Order Summary */}
            <div className="lg:col-span-5 xl:col-span-4 sticky top-32">
              <div className="bg-white border border-[#0A0A0A]/10 p-8 shadow-[0_20px_40px_rgba(10,10,10,0.02)] rounded-sm">
                <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-8">
                  Order Summary
                </h2>

                <div className="flex flex-col gap-4 mb-8">
                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest text-[#0A0A0A]/60">
                    <span>Subtotal</span>
                    <span className="text-[#0A0A0A]">₹{cartTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest text-[#0A0A0A]/60">
                    <span>Estimated Shipping</span>
                    <span className="text-[#0A0A0A]">Calculated at Checkout</span>
                  </div>
                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest text-[#0A0A0A]/60">
                    <span>Taxes</span>
                    <span className="text-[#0A0A0A]">Included</span>
                  </div>
                </div>

                <div className="flex justify-between items-end border-t border-[#0A0A0A]/10 pt-6 mb-8">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Estimated Total</span>
                  <span className="text-2xl font-light text-[#0A0A0A]">
                    ₹{cartTotal.toLocaleString('en-IN')}
                  </span>
                </div>

                <Link 
                  href="/checkout" 
                  className="w-full bg-[#0A0A0A] text-white py-5 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center justify-center gap-3 rounded-sm shadow-lg mb-4"
                >
                  <ShieldCheck size={16} /> Proceed to Checkout
                </Link>
                <p className="text-[9px] text-center uppercase tracking-widest text-[#0A0A0A]/40 font-bold">
                  Shipping & taxes calculated during checkout
                </p>
              </div>
            </div>

          </div>
        )}
      </div>
    </main>
  );
}