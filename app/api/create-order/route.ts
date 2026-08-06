import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { doc, getDoc } from "firebase/firestore";

export async function POST(request: Request) {
  // --- CRITICAL BUILD FIX: Check for keys to prevent Vercel build crashes ---
  if (!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    console.warn("Razorpay keys are missing during build phase. Skipping initialization.");
    return NextResponse.json({ error: "Payment gateway not configured" }, { status: 500 });
  }

  // --- CRITICAL BUILD FIX: Initialize Razorpay INSIDE the POST function ---
  const razorpay = new Razorpay({
    key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

  try {
    const body = await request.json();
    
    // We now accept the pre-calculated amount and items array from the unified checkout
    const { productId, amount, items } = body;

    let finalAmountInINR = 0;

    // --- SCENARIO 1: UNIFIED CHECKOUT (Buy Now OR Cart) ---
    // The frontend has already calculated the subtotal + dynamic Delhivery shipping
    if (amount) {
      finalAmountInINR = amount;
    } 
    
    // --- SCENARIO 2: LEGACY FALLBACK (Just in case old components hit this API) ---
    else if (productId && productId !== "cart_checkout") {
      // Dynamically import db to bypass strict static type checking
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      const productRef = doc(db, "products", productId);
      const productSnap = await getDoc(productRef);

      if (!productSnap.exists()) {
        return NextResponse.json({ error: "Product not found" }, { status: 404 });
      }

      const productData = productSnap.data();
      const offerPrice = productData.pricing?.offerPrice || 0;

      // Legacy Flat Ekart Logistics Fee
      const flatShippingCost = 45;
      finalAmountInINR = offerPrice + flatShippingCost;
    } 
    
    // --- ERROR CATCHER ---
    else {
      return NextResponse.json({ error: "Invalid checkout payload" }, { status: 400 });
    }

    // Razorpay strictly requires the amount in paise (multiply by 100)
    // Math.round() prevents floating-point decimal crashes
    const options = {
      amount: Math.round(finalAmountInINR * 100), 
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    return NextResponse.json({ 
      orderId: order.id, 
      amount: order.amount 
    });

  } catch (error: any) {
    console.error("Backend Razorpay Error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}