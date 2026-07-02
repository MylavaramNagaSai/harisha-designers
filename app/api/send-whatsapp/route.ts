// app/api/send-whatsapp/route.ts
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { phone, customerName, orderId } = await req.json();

    // 1. Clean the phone number (Meta requires just the country code + number, e.g., 919876543210)
    const cleanPhone = phone.replace(/\D/g, '');

    // 2. Load Meta Credentials from .env.local
    const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
    const WHATSAPP_PHONE_ID = process.env.WHATSAPP_PHONE_ID;

    if (!WHATSAPP_ACCESS_TOKEN || !WHATSAPP_PHONE_ID) {
      console.warn("WhatsApp API bypassed: Credentials missing in .env.local");
      return NextResponse.json({ success: true, warning: "Credentials missing, WhatsApp simulated." });
    }

    const apiUrl = `https://graph.facebook.com/v17.0/${WHATSAPP_PHONE_ID}/messages`;

    // 3. The "Amazon-Tier" Template Payload
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: cleanPhone,
        type: "template",
        template: {
          name: "harisha_order_initiation", // The exact name of your template in Meta Dashboard
          language: {
            code: "en_US" // Or en_GB, depending on your setup
          },
          components: [
            {
              type: "body",
              parameters: [
                { type: "text", text: customerName }, // Injects into {{1}}
                { type: "text", text: orderId }       // Injects into {{2}}
              ]
            }
          ]
        }
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to send WhatsApp message');
    }

    return NextResponse.json({ success: true, messageId: data.messages[0].id });

  } catch (error) {
    console.error("WhatsApp API Error:", error);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}