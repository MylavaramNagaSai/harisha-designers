import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { doc, getDoc } from "firebase/firestore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cleanEnv = (val?: string) => (val || "").trim().replace(/^["']|["']$/g, "");

export async function POST(request: Request) {
  const keyId = cleanEnv(
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID
  );
  const keySecret = cleanEnv(process.env.RAZORPAY_KEY_SECRET);

  // --- CRITICAL BUILD FIX: Check for keys to prevent Vercel build crashes ---
  if (!keyId || !keySecret) {
    console.warn("Razorpay keys are missing. Skipping initialization.");
    return NextResponse.json(
      { error: "Payment gateway is not configured on the server." },
      { status: 500 }
    );
  }

  // --- CRITICAL BUILD FIX: Initialize Razorpay INSIDE the POST function ---
  const razorpay = new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });

  try {
    const body = await request.json();

    // Accept the pre-calculated amount and items array from the unified checkout
    const { productId, amount } = body;

    let finalAmountInINR = 0;

    // --- SCENARIO 1: UNIFIED CHECKOUT (Buy Now OR Cart) ---
    // The frontend has already calculated the subtotal + dynamic Delhivery shipping
    if (amount && Number(amount) > 0) {
      finalAmountInINR = Number(amount);
    }

    // --- SCENARIO 2: LEGACY FALLBACK (Just in case old components hit this API) ---
    else if (productId && productId !== "cart_checkout") {
      // Dynamically import db to bypass strict static type checking
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;

      const productRef = doc(db, "products", productId);
      const productSnap = await getDoc(productRef);

      if (!productSnap.exists()) {
        return NextResponse.json({ error: "Product not found" }, { status: 404 });
      }

      const productData = productSnap.data();
      const offerPrice = Number(productData.pricing?.offerPrice || 0);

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
    const amountInPaise = Math.round(finalAmountInINR * 100);
    if (amountInPaise < 100) {
      return NextResponse.json(
        { error: "Order total must be at least ₹1 to process via Razorpay." },
        { status: 400 }
      );
    }

    const options = {
      amount: amountInPaise,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      keyId,
    });
  } catch (error: any) {
    console.error("Backend Razorpay Error:", error);
    const description =
      error?.error?.description || error?.message || "Payment gateway error";
    const status = error?.statusCode === 401 ? 500 : error?.statusCode || 500;

    return NextResponse.json(
      {
        error:
          error?.statusCode === 401
            ? "Razorpay authentication failed. Verify NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local."
            : description,
      },
      { status }
    );
  }
}