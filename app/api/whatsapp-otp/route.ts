import { NextResponse } from 'next/server';
import crypto from 'crypto';

// A secret key for hashing OTPs (You should put this in your .env.local later: process.env.OTP_SECRET)
const OTP_SECRET = process.env.OTP_SECRET || "harisha_super_secret_key_2026";

export async function POST(req: Request) {
  try {
    const { action, phone, otp, hash } = await req.json();

    // 1. Clean the phone number
    const cleanPhone = phone.replace(/\D/g, '');

    // ==========================================
    // ACTION: SEND OTP
    // ==========================================
    if (action === 'send') {
      // Generate a 6-digit random code
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Create a secure hash (OTP + Phone + Secret) expiring in 10 minutes
      const expires = Date.now() + 10 * 60 * 1000;
      const dataToHash = `${cleanPhone}.${generatedOtp}.${expires}`;
      const secureHash = crypto.createHmac('sha256', OTP_SECRET).update(dataToHash).digest('hex');
      const finalHash = `${secureHash}.${expires}`;

      // Load Meta Credentials
      const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
      const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;

      if (WHATSAPP_ACCESS_TOKEN && WHATSAPP_PHONE_NUMBER_ID) {
        // Send via Meta Graph API
        const apiUrl = `https://graph.facebook.com/v20.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`;
        
        await fetch(apiUrl, {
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
              name: "harisha_auth_otp", // YOU MUST CREATE THIS TEMPLATE IN META
              language: { code: "en_US" },
              components: [
                {
                  type: "body",
                  parameters: [{ type: "text", text: generatedOtp }] // Injects into {{1}}
                },
                {
                  type: "button",
                  sub_type: "url",
                  index: "0",
                  parameters: [{ type: "text", text: generatedOtp }] // Optional: If you use a copy code button
                }
              ]
            }
          }),
        });
      } else {
        console.warn("WhatsApp credentials missing. Simulated OTP:", generatedOtp);
      }

      return NextResponse.json({ success: true, hash: finalHash });
    }

    // ==========================================
    // ACTION: VERIFY OTP
    // ==========================================
    if (action === 'verify') {
      if (!hash) return NextResponse.json({ success: false, message: "Missing hash" });

      const [hashValue, expires] = hash.split('.');
      
      // Check if expired
      if (Date.now() > parseInt(expires)) {
        return NextResponse.json({ success: false, message: "OTP has expired" });
      }

      // Re-calculate hash to verify
      const dataToHash = `${cleanPhone}.${otp}.${expires}`;
      const calculatedHash = crypto.createHmac('sha256', OTP_SECRET).update(dataToHash).digest('hex');

      if (calculatedHash === hashValue) {
        return NextResponse.json({ success: true, message: "Phone verified successfully" });
      } else {
        return NextResponse.json({ success: false, message: "Invalid OTP" });
      }
    }

    return NextResponse.json({ success: false, message: "Invalid action" }, { status: 400 });

  } catch (error) {
    console.error("WhatsApp OTP Error:", error);
    return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
  }
}