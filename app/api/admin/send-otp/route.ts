import { NextResponse } from 'next/server';
import * as admin from 'firebase-admin';
import nodemailer from 'nodemailer';

export const dynamic = 'force-dynamic';

function initFirebaseAdmin() {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });
  }
}

export async function POST() {
  try {
    // 1. STRICT CREDENTIAL CHECK (Now using your exact .env variables)
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
      console.error("CRITICAL ERROR: EMAIL_USER or EMAIL_APP_PASSWORD is missing in .env.local");
      return NextResponse.json({ success: false, error: "Server missing email credentials. Check .env.local" }, { status: 500 });
    }

    initFirebaseAdmin();
    const db = admin.firestore();

    // 2. Generate a secure 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // 3. Save to Firestore with a 5-minute expiration
    await db.collection('admin_auth').doc('current_otp').set({
      code: otp,
      expiresAt: Date.now() + 5 * 60 * 1000, 
    });

    console.log("OTP GENERATED & SAVED TO DB:", otp);

    // 4. Configure Email Transporter (Hardcoded to Gmail SMTP, using your env vars)
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com", 
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER, 
        pass: process.env.EMAIL_APP_PASSWORD, 
      },
    });

    // 5. Send the Email
    await transporter.sendMail({
      from: `"Harisha Admin System" <${process.env.EMAIL_USER}>`,
      to: "support@harishadesigners.com",
      subject: "Your Admin Access Protocol (OTP)",
      html: `
        <div style="font-family: sans-serif; text-align: center; padding: 40px; background: #FAFAFA;">
          <h2 style="color: #0A0A0A; letter-spacing: 2px; text-transform: uppercase;">Admin Login Request</h2>
          <p style="color: #666; font-size: 14px;">Your 6-digit access code is:</p>
          <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #0A3622; margin: 20px 0;">${otp}</div>
          <p style="color: #999; font-size: 12px;">This code will expire in 5 minutes. Do not share it.</p>
        </div>
      `,
    });

    return NextResponse.json({ success: true, message: "OTP sent successfully." });
  } catch (error: any) {
    console.error("Failed to send OTP:", error);
    return NextResponse.json({ success: false, error: "Failed to send OTP. Check terminal logs." }, { status: 500 });
  }
}