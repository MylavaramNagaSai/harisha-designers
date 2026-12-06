import { NextResponse } from "next/server";
import crypto from "crypto";
import * as admin from "firebase-admin";
import nodemailer from "nodemailer";
import { buildAtelierEmail, getHarishaLogoAsset } from "@/lib/emailTemplate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function initFirebaseAdmin() {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      }),
    });
  }
}

export async function POST() {
  try {
    // 1. STRICT CREDENTIAL CHECK
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
      console.error(
        "CRITICAL ERROR: EMAIL_USER or EMAIL_APP_PASSWORD is missing in .env.local"
      );
      return NextResponse.json(
        {
          success: false,
          error: "Server missing email credentials. Check .env.local",
        },
        { status: 500 }
      );
    }

    initFirebaseAdmin();
    const db = admin.firestore();

    // 2. Generate a cryptographically secure 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // 3. Save to Firestore with a 5-minute expiration
    await db
      .collection("admin_auth")
      .doc("current_otp")
      .set({
        code: otp,
        expiresAt: Date.now() + 5 * 60 * 1000,
      });

    if (process.env.NODE_ENV !== "production") {
      console.log("ADMIN OTP GENERATED & SAVED TO DB:", otp);
    }

    // 4. Configure Email Transporter (Gmail SMTP)
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    // 5. Load Shared Harisha Designers Logo & Master Atelier Template
    const { logoSrc, attachments } = getHarishaLogoAsset();

    const html = buildAtelierEmail({
      badge: "Admin Gateway",
      title: "Admin Access Protocol",
      otpCode: otp,
      message:
        "A sign-in attempt was initiated for the Harisha Designers Admin Portal. Enter this 6-digit protocol code to authorize your session.",
      footnote:
        "This code will expire in 5 minutes and can only be used once. Do not share it with anyone.",
      logoSrc,
    });

    // 6. Send the Email
    await transporter.sendMail({
      from: `"Harisha Admin System" <${process.env.EMAIL_USER}>`,
      to: "support@harishadesigners.com",
      subject: "Your Admin Access Protocol (OTP) — Harisha Designers",
      html,
      attachments,
    });

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully.",
    });
  } catch (error: any) {
    console.error("Failed to send OTP:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to send OTP. Check terminal logs.",
      },
      { status: 500 }
    );
  }
}