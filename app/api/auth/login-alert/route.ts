import { NextResponse } from "next/server";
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

const escapeHtml = (str: string) =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const parseBrowserName = (ua: string) => {
  if (/Edg\//i.test(ua)) return "Microsoft Edge";
  if (/OPR\//i.test(ua) || /Opera/i.test(ua)) return "Opera";
  if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) return "Google Chrome";
  if (/Firefox\//i.test(ua)) return "Mozilla Firefox";
  if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) return "Safari";
  return "Web Browser";
};

const parsePlatformName = (ua: string) => {
  if (/Windows/i.test(ua)) return "Windows";
  if (/Android/i.test(ua)) return "Android Browser";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iOS Browser";
  if (/Mac OS X/i.test(ua)) return "macOS";
  if (/Linux/i.test(ua)) return "Linux";
  return "Web Storefront";
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, device, userAgent, authMethod } = body;
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      return NextResponse.json(
        { error: "A valid email address is required" },
        { status: 400 }
      );
    }

    const forwardedFor = req.headers.get("x-forwarded-for");
    const realIp = req.headers.get("x-real-ip");
    const rawIp = forwardedFor
      ? forwardedFor.split(",")[0].trim()
      : realIp?.trim() || "Local / Private IP";

    const uaString = String(userAgent || req.headers.get("user-agent") || "");
    const deviceLabel = String(device || "Web Browser").trim();
    const browserLabel = parseBrowserName(uaString);
    const platformLabel = parsePlatformName(uaString);
    const methodLabel = String(authMethod || "Web Portal Sign-In").trim();

    const nowMs = Date.now();
    const time = new Date(nowMs).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "full",
      timeStyle: "medium",
    });

    // 1. Push real-time login event to Firestore so the Android app fires an instant notification
    try {
      initFirebaseAdmin();
      const db = admin.firestore();
      const eventId = `WEB_${nowMs}`;
      await db.collection("login_events").doc(eventId).set({
        email: normalizedEmail,
        device: deviceLabel,
        browser: browserLabel,
        platform: platformLabel,
        authMethod: methodLabel,
        ipAddress: rawIp,
        timestampLabel: time,
        createdAtMs: nowMs,
        source: "web",
      });
    } catch (firestoreErr) {
      console.error("Failed writing login_events to Firestore:", firestoreErr);
    }

    // 2. Dispatch branded Atelier security alert email
    const safeTime = escapeHtml(time);
    const safeDevice = escapeHtml(`${deviceLabel} (${browserLabel})`);
    const safeMethod = escapeHtml(methodLabel);
    const safeIp = escapeHtml(rawIp);

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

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
                    Device &amp; Browser
                  </span>
                  <span style="display: block; font-size: 13px; font-weight: 600; color: #0A0A0A; line-height: 1.5;">
                    ${safeDevice}
                  </span>
                </td>
              </tr>
              <tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #EFEAE0;">
                  <span style="display: block; font-size: 9px; font-weight: 700; letter-spacing: 0.2em; color: #8A8175; text-transform: uppercase; margin-bottom: 4px;">
                    Auth Method
                  </span>
                  <span style="display: block; font-size: 13px; font-weight: 600; color: #0A3622; line-height: 1.5;">
                    ${safeMethod}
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

    await transporter.sendMail({
      from: `"Harisha Designers Security" <${process.env.EMAIL_USER}>`,
      to: normalizedEmail,
      subject: "Security Alert: New Login to Your Atelier Account",
      html,
      attachments,
    });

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