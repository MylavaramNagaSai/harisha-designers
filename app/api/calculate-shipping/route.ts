import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { pincode } = await request.json();

    if (!pincode || pincode.length < 6) {
      return NextResponse.json({ success: false, error: "Invalid Pincode" }, { status: 400 });
    }

    // 1. CONSTRUCT DELHIVERY PRICING API URL
    // Using Delhivery's Kinko API for exact freight and tax calculations
    const url = new URL("https://track.delhivery.com/api/kinko/v1/invoice/charges/.json");
    url.searchParams.append("md", "S"); // "S" = Surface (Standard). Use "E" for Express.
    url.searchParams.append("ss", "Delivered"); 
    url.searchParams.append("d_pin", pincode); // The Customer's Pincode
    url.searchParams.append("o_pin", "523301"); // Your Martur Boutique Origin Pincode
    url.searchParams.append("cgm", "500"); // Package Weight in Grams (500g)

    // 2. FETCH LIVE RATES
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "Authorization": `Token ${process.env.DELHIVERY_API_TOKEN}`,
        "Content-Type": "application/json"
      }
    });

    const data = await response.json();

    // 3. HANDLE RESPONSE & EXTRACT TOTAL
    // Delhivery returns an array with detailed tax breakdowns. We just need the final 'total_amount'.
    if (!response.ok || !data || data.length === 0 || !data[0].total_amount) {
      console.error("Delhivery Pricing Error:", data);
      throw new Error("Could not calculate exact rate from Delhivery");
    }

    // Round up the float value to the nearest Rupee for clean UI
    const finalCost = Math.ceil(data[0].total_amount);

    return NextResponse.json({ success: true, cost: finalCost });

  } catch (error: any) {
    console.error("Shipping Calculation Exception:", error);
    // Fallback: If Delhivery's server is down, apply a safe flat-rate Pan-India fee
    // so the customer can still successfully check out.
    return NextResponse.json({ success: true, cost: 95 }); 
  }
}