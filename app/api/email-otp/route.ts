import { NextResponse } from "next/server";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { buildAtelierEmail, getHarishaLogoAsset } from "@/lib/emailTemplate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SECRET_KEY = process.env.OTP_SECRET || "fallback-secret-key";

export async function POST(request: Request) {
  try {
    const { action, email, otp, hash } = await request.json();
    const normalizedEmail = String(email || "").trim().toLowerCase();

    // ==========================================
    // ACTION: SEND OTP EMAIL
    // ==========================================
    if (action === "send") {
      if (!normalizedEmail || !normalizedEmail.includes("@")) {
        return NextResponse.json(
          { success: false, message: "A valid email address is required." },
          { status: 400 }
        );
      }

      // 1. Generate a cryptographically secure 4-digit OTP
      const generatedOtp = crypto.randomInt(1000, 10000).toString();

      // 2. Create the secure cryptographic hash
      const dataToHash = `${normalizedEmail}.${generatedOtp}`;
      const newHash = crypto
        .createHmac("sha256", SECRET_KEY)
        .update(dataToHash)
        .digest("hex");

      // 3. Configure the Nodemailer Email Server for Google Workspace
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_APP_PASSWORD,
        },
      });

      // 4. Load Harisha Designers logo (`public/harisha-logo.*`) & master Atelier template
      const { logoSrc, attachments } = getHarishaLogoAsset();

      const html = buildAtelierEmail({
        badge: "Verification Required",
        title: "Private Access Code",
        otpCode: generatedOtp,
        message:
          "Please enter this precise security code to authenticate your Harisha Designers session.",
        footnote:
          "For your security, never share this code with anyone. If you did not initiate this request, you may safely ignore this message.",
        logoSrc,
      });

      const mailOptions = {
        from: `"Harisha Designers" <${process.env.EMAIL_USER}>`,
        to: normalizedEmail,
        subject: "Your Private Access Code — Harisha Designers",
        html,
        attachments,
      };

      // 5. Dispatch the email
      await transporter.sendMail(mailOptions);

      return NextResponse.json({ success: true, hash: newHash });
    }

    // ==========================================
    // ACTION: VERIFY OTP HASH
    // ==========================================
    if (action === "verify") {
      if (!normalizedEmail || !otp || !hash) {
        return NextResponse.json(
          { success: false, message: "Missing verification details." },
          { status: 400 }
        );
      }

      const dataToHash = `${normalizedEmail}.${String(otp).trim()}`;
      const computedHash = crypto
        .createHmac("sha256", SECRET_KEY)
        .update(dataToHash)
        .digest("hex");

      if (computedHash === hash) {
        return NextResponse.json({ success: true, message: "Email Verified!" });
      } else {
        return NextResponse.json(
          { success: false, message: "Invalid OTP code." },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { success: false, message: "Invalid action" },
      { status: 400 }
    );
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}