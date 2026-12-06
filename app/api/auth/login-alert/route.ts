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

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, device } = body;
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      return NextResponse.json(
        { error: "A valid email address is required" },
        { status: 400 }
      );
    }

    // --- SECURELY EXTRACT IP ADDRESS ---
    const forwardedFor = req.headers.get("x-forwarded-for");
    const realIp = req.headers.get("x-real-ip");
    const rawIp = forwardedFor
      ? forwardedFor.split(",")[0].trim()
      : realIp?.trim() || "Unknown IP Address";

    // Current time formatted for India Standard Time
    const time = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "full",
      timeStyle: "medium",
    });

    const safeTime = escapeHtml(time);
    const safeDevice = escapeHtml(String(device || "Web Browser").trim());
    const safeIp = escapeHtml(rawIp);

    // --- CONFIGURE EMAIL SMTP ---
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    // --- LOAD SHARED ATELIER LOGO & MASTER TEMPLATE ---
    const { logoSrc, attachments } = getHarishaLogoAsset();

    const loginDetailsHtml = `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FAF8F5; border: 1px solid #EAE4D9; border-radius: 6px; overflow: hidden;">
        <tr>
          <td style="padding: 14px 20px; border-bottom: 1px solid #EAE4D9; background-color: #F4F0E8;">
            <span style="font-size: 9px; font-weight: 700; letter-spacing: 0.25em; color: #0A3622; text-transform: uppercase;">
              Session Details
            </span>
          </td>
        </tr>
        <tr>
          <td style="padding: 18px 20px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="padding: 0 0 12px 0; border-bottom: 1px solid #EFEAE0;">
                  <span style="display: block; font-size: 9px; font-weight: 700; letter-spacing: 0.2em; color: #8A8175; text-transform: uppercase; margin-bottom: 4px;">
                    Date &amp; Time (IST)
                  </span>
                  <span style="display: block; font-size: 13px; font-weight: 600; color: #0A0A0A; line-height: 1.5;">
                    ${safeTime}
                  </span>
                </td>
              </tr>
              <tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #EFEAE0;">
                  <span style="display: block; font-size: 9px; font-weight: 700; letter-spacing: 0.2em; color: #8A8175; text-transform: uppercase; margin-bottom: 4px;">
                    Device
                  </span>
                  <span style="display: block; font-size: 13px; font-weight: 600; color: #0A0A0A; line-height: 1.5;">
                    ${safeDevice}
                  </span>
                </td>
              </tr>
              <tr>
                <td style="padding: 12px 0 0 0;">
                  <span style="display: block; font-size: 9px; font-weight: 700; letter-spacing: 0.2em; color: #8A8175; text-transform: uppercase; margin-bottom: 4px;">
                    IP Address
                  </span>
                  <span style="display: block; font-size: 13px; font-weight: 600; color: #0A0A0A; font-family: 'Courier New', Courier, monospace; letter-spacing: 0.05em;">
                    ${safeIp}
                  </span>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `;

    const html = buildAtelierEmail({
      badge: "Security Alert",
      title: "New Account Login",
      message:
        "We noticed a new sign-in to your Harisha Designers Atelier account. If this was you, no further action is needed.",
      bodyHtml: loginDetailsHtml,
      ctaLabel: "Contact Client Care",
      ctaUrl: "https://www.harishadesigners.com/account/support",
      footnote:
        "If you did not authorize this login, please secure your account immediately and reach out to our Atelier Client Care team.",
      logoSrc,
    });

    const mailOptions = {
      from: `"Harisha Designers Security" <${process.env.EMAIL_USER}>`,
      to: normalizedEmail,
      subject: "Security Alert: New Login to Your Atelier Account",
      html,
      attachments,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json(
      { success: true, message: "Alert sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error sending login alert:", error);
    return NextResponse.json(
      { error: "Failed to send alert" },
      { status: 500 }
    );
  }
}