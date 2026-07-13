import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { orderId, productTitle, deliveryAddress, customerName, contactNumber } = await request.json();

    // 1. DELHIVERY PAYLOAD
    const payloadData = {
      shipments: [
        {
          name: customerName,
          add: `${deliveryAddress.houseNumber}, ${deliveryAddress.street}`,
          pin: deliveryAddress.pincode,
          city: deliveryAddress.district,
          state: deliveryAddress.state,
          country: "India",
          phone: contactNumber,
          order: orderId,
          payment_mode: "Prepaid",
          // Return Address details to ensure failed deliveries route back to your boutique
          return_pin: "523301",
          return_city: "Martur",
          return_state: "Andhra Pradesh",
          return_add: process.env.DELHIVERY_WAREHOUSE_NAME,
          products_desc: productTitle,
          cod_amount: "0",
          shipping_mode: "Surface"
        }
      ],
      pickup_location: {
        name: process.env.DELHIVERY_WAREHOUSE_NAME
      }
    };

    // 2. LIVE DELHIVERY API REQUEST
    // Delhivery requires the payload to be sent as Form URL Encoded data
    const formBody = new URLSearchParams();
    formBody.append("format", "json");
    formBody.append("data", JSON.stringify(payloadData));

    const response = await fetch("https://track.delhivery.com/api/cmu/create.json", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Authorization": `Token ${process.env.DELHIVERY_API_TOKEN}`
      },
      body: formBody.toString()
    });

    const delhiveryData = await response.json();

    // Catch any errors sent back by Delhivery (like invalid pincodes)
    if (!response.ok || !delhiveryData.success) {
       console.error("Delhivery API Error:", delhiveryData);
       throw new Error(`Delhivery Shipment Failed: ${JSON.stringify(delhiveryData)}`);
    }

    // Extract the live Waybill (AWB) from Delhivery's successful response
    const generatedAwb = delhiveryData.packages[0].waybill; 
    
    // Calculate a standard 5-day ETA for your frontend UI
    const liveExpectedDate = new Date();
    liveExpectedDate.setDate(liveExpectedDate.getDate() + 5);

    return NextResponse.json({ 
      success: true, 
      awb: generatedAwb,
      expectedDelivery: liveExpectedDate.toISOString(),
      message: "Shipment created successfully" 
    });

  } catch (error: any) {
    console.error("Delhivery Generation Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to generate AWB" }, 
      { status: 500 }
    );
  }
}