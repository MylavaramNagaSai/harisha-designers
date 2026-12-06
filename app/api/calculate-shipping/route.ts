import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FALLBACK_SHIPPING_COST = 95;
const cleanEnv = (val?: string) => (val || "").trim().replace(/^["']|["']$/g, "");

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // 1. Extract pincode AND dynamic weight sent from your Checkout page
    // Defaults to 500g if for some reason the frontend doesn't send a weight
    const rawPincode = body.pincode || body.destinationPincode || "";
    const pincode = String(rawPincode).trim();
    const weightInGrams = Number(body.weightInGrams) || 500;

    if (!pincode || pincode.length < 6) {
      return NextResponse.json(
        { success: false, error: "Invalid Pincode" },
        { status: 400 }
      );
    }

    // Grab the token (checks both common naming conventions and strips stray quotes/spaces)
    const apiKey = cleanEnv(
      process.env.DELHIVERY_API_TOKEN || process.env.DELHIVERY_API_KEY
    );

    if (!apiKey) {
      console.warn("Delhivery API token missing. Returning fallback shipping rate.");
      return NextResponse.json({
        success: true,
        cost: FALLBACK_SHIPPING_COST,
        fallback: true,
      });
    }

    // 2. CONSTRUCT DELHIVERY PRICING API URL
    const url = new URL("https://track.delhivery.com/api/kinko/v1/invoice/charges/.json");
    url.searchParams.append("md", "S"); // "S" = Surface, "E" = Express
    url.searchParams.append("ss", "Delivered");
    url.searchParams.append("d_pin", pincode); // Customer's Pincode
    url.searchParams.append("o_pin", "523301"); // Martur Boutique Origin Pincode

    // Delhivery requires BOTH Grams (cgm) and Kilos (wt) to calculate accurately
    url.searchParams.append("cgm", String(weightInGrams));
    url.searchParams.append("wt", String(weightInGrams / 1000));
    url.searchParams.append("pt", "Pre-paid");

    // 3. FETCH LIVE RATES
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: `Token ${apiKey}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      cache: "no-store", // Ensure Next.js doesn't cache an old price
    });

    // Guard against XML/HTML error responses before parsing JSON
    const contentType = response.headers.get("content-type") || "";
    if (!response.ok || !contentType.includes("application/json")) {
      console.warn(
        `Delhivery returned status ${response.status} (${contentType}). Using fallback.`
      );
      return NextResponse.json({
        success: true,
        cost: FALLBACK_SHIPPING_COST,
        fallback: true,
      });
    }

    const data = await response.json();

    // 4. HANDLE RESPONSE & EXTRACT TOTAL
    if (Array.isArray(data) && data[0] && data[0].total_amount) {
      // Round up the float value to the nearest Rupee for a clean checkout UI
      const finalCost = Math.ceil(Number(data[0].total_amount));
      return NextResponse.json({ success: true, cost: finalCost });
    }

    // If Delhivery returns an error (e.g. unserviceable pincode)
    console.warn("Delhivery Pricing Warn:", data);
    return NextResponse.json({
      success: true,
      cost: FALLBACK_SHIPPING_COST,
      fallback: true,
    });
  } catch (error: any) {
    console.error("Shipping Calculation Exception:", error);
    // Fallback: If Delhivery's server goes down, apply a safe flat-rate fee
    // so your customer can still successfully check out.
    return NextResponse.json({
      success: true,
      cost: FALLBACK_SHIPPING_COST,
      fallback: true,
    });
  }
}