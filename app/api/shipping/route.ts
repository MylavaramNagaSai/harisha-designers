import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // 1. Extract pincode AND dynamic weight sent from your Checkout page
    const { destinationPincode, weightInGrams = 500 } = body;

    if (!destinationPincode || destinationPincode.length < 6) {
      return NextResponse.json({ success: false, shippingCost: 95, message: "Invalid Pincode" });
    }

    // 2. CONSTRUCT DELHIVERY PRICING API URL
    const url = new URL("https://track.delhivery.com/api/kinko/v1/invoice/charges/.json");
    url.searchParams.append("md", "S"); // "S" = Surface, "E" = Express
    url.searchParams.append("ss", "Delivered"); 
    url.searchParams.append("d_pin", destinationPincode); 
    // IMPORTANT: Make sure this is your dispatch pin
    url.searchParams.append("o_pin", process.env.DELHIVERY_ORIGIN_PINCODE || "524001"); 
    
    // Delhivery requires BOTH Grams (cgm) and Kilos (wt)
    url.searchParams.append("cgm", weightInGrams.toString()); 
    url.searchParams.append("wt", (weightInGrams / 1000).toString()); 
    url.searchParams.append("pt", "Pre-paid");

    // 3. THE TOKEN SUPER-CLEANER
    const rawKey = process.env.DELHIVERY_API_KEY || process.env.DELHIVERY_API_TOKEN || "";
    // This safely strips out accidental quotes "", trailing spaces, or the word "Token" if pasted by mistake
    const cleanApiKey = rawKey.replace(/^(Token|Bearer)\s+/i, '').replace(/['"]/g, '').trim();

    if (!cleanApiKey) {
      console.error("CRITICAL: Delhivery API Key is missing from .env.local");
      return NextResponse.json({ success: false, shippingCost: 95 });
    }

    // 4. FETCH LIVE RATES
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "Authorization": `Token ${cleanApiKey}`, // Delhivery requires exactly 'Token YOUR_KEY'
        "Content-Type": "application/json",
        "Accept": "application/json" 
      },
      cache: "no-store"
    });

    const rawText = await response.text();
    let data;
    try {
      data = JSON.parse(rawText);
    } catch (parseError) {
      console.error("Delhivery returned non-JSON response:", rawText);
      return NextResponse.json({ success: false, shippingCost: 95 });
    }

    // 5. EXTRACT EXACT SHIPPING RATE
    if (Array.isArray(data) && data[0] && data[0].total_amount) {
      const finalCost = Math.ceil(data[0].total_amount);
      return NextResponse.json({ success: true, shippingCost: finalCost });
    } else {
      console.warn("Delhivery API rejected the request:", data);
      return NextResponse.json({ success: false, shippingCost: 95 });
    }

  } catch (error: any) {
    console.error("Shipping Calculation Exception:", error);
    return NextResponse.json({ success: false, shippingCost: 95 }); 
  }
}