import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // 1. Extract pincode AND dynamic weight sent from your Checkout page
    // Defaults to 500g if for some reason the frontend doesn't send a weight
    const { pincode, weightInGrams = 500 } = body;

    if (!pincode || pincode.length < 6) {
      return NextResponse.json({ success: false, error: "Invalid Pincode" }, { status: 400 });
    }

    // 2. CONSTRUCT DELHIVERY PRICING API URL
    const url = new URL("https://track.delhivery.com/api/kinko/v1/invoice/charges/.json");
    url.searchParams.append("md", "S"); // "S" = Surface, "E" = Express
    url.searchParams.append("ss", "Delivered"); 
    url.searchParams.append("d_pin", pincode); // Customer's Pincode
    url.searchParams.append("o_pin", "523301"); // Your Martur Boutique Origin Pincode
    
    // Delhivery requires BOTH Grams (cgm) and Kilos (wt) to calculate accurately
    url.searchParams.append("cgm", weightInGrams.toString()); 
    url.searchParams.append("wt", (weightInGrams / 1000).toString()); 
    url.searchParams.append("pt", "Pre-paid");

    // Grab the token (Checks both common naming conventions so it doesn't fail)
    const apiKey = process.env.DELHIVERY_API_TOKEN || process.env.DELHIVERY_API_KEY;

    // 3. FETCH LIVE RATES
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "Authorization": `Token ${apiKey}`,
        "Content-Type": "application/json"
      },
      cache: "no-store" // Ensure Next.js doesn't cache an old price
    });

    const data = await response.json();

    // 4. HANDLE RESPONSE & EXTRACT TOTAL
    if (Array.isArray(data) && data[0] && data[0].total_amount) {
      // Round up the float value to the nearest Rupee for a clean checkout UI
      const finalCost = Math.ceil(data[0].total_amount);
      return NextResponse.json({ success: true, cost: finalCost });
    } else {
      // If Delhivery returns an error (e.g. unserviceable pincode)
      console.warn("Delhivery Pricing Warn:", data);
      return NextResponse.json({ success: true, cost: 95 });
    }

  } catch (error: any) {
    console.error("Shipping Calculation Exception:", error);
    // Fallback: If Delhivery's server goes down, apply a safe flat-rate fee
    // so your customer can still successfully check out.
    return NextResponse.json({ success: true, cost: 95 }); 
  }
}