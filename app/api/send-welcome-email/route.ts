import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { buildAtelierEmail, getHarishaLogoAsset } from "@/lib/emailTemplate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const escapeHtml = (str: string) =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export async function POST(request: Request) {
  try {
    const { email, name } = await request.json();
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      return NextResponse.json(
        { success: false, message: "A valid email address is required." },
        { status: 400 }
      );
    }

    const safeName = escapeHtml(String(name || "").trim());
    const greetingTitle = safeName ? `Welcome, ${safeName}` : "Welcome to the Atelier";

    // Configure Nodemailer using your existing environment variables
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    // Load Harisha Designers logo (`public/harisha-logo.*`) & master Atelier template
    const { logoSrc, attachments } = getHarishaLogoAsset();

    const html = buildAtelierEmail({
      badge: "Welcome to Harisha Designers",
      title: greetingTitle,
      message:
        "Your private Harisha Designers account is now ready. You can effortlessly save your measurements, track bespoke and online orders, and explore our newest atelier collections.",
      ctaLabel: "Shop Collection",
      ctaUrl: "https://www.harishadesigners.com/shop",
      footnote:
        "If you need any assistance with sizing, orders, or consultations, simply reply to this email. Our atelier team is always here for you.",
      logoSrc,
    });

    const mailOptions = {
      from: `"Harisha Designers" <${process.env.EMAIL_USER}>`,
      to: normalizedEmail,
      subject: "Welcome to Harisha Designers",
      html,
      attachments,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({
      success: true,
      message: "Welcome email dispatched.",
    });
  } catch (error) {
    console.error("Welcome Email API Error:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}