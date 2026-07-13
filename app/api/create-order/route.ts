import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(request: Request) {
  try {
    const { productId } = await request.json();

    if (!productId) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
    }

    const productRef = doc(db, "products", productId);
    const productSnap = await getDoc(productRef);

    if (!productSnap.exists()) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const productData = productSnap.data();
    const offerPrice = productData.pricing?.offerPrice || 0;

    // Flat Ekart Logistics Fee
    const flatShippingCost = 45;
    const finalAmountInINR = offerPrice + flatShippingCost;

    // Razorpay requires the amount in paise (multiply by 100)
    const options = {
      amount: finalAmountInINR * 100, 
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