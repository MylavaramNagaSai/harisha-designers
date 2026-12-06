import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { buildAtelierEmail, getHarishaLogoAsset } from "@/lib/emailTemplate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const escapeHtml = (val: unknown) =>
  String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      email,
      orderId,
      customerName,
      awb,
      expectedDelivery,
      items,
    } = body;

    const normalizedEmail = String(email || "").trim().toLowerCase();
    const rawOrderId = String(orderId || "").trim();
    const rawAwb = String(awb || "").trim();

    if (!normalizedEmail || !normalizedEmail.includes("@") || !rawOrderId || !rawAwb) {
      return NextResponse.json(
        { error: "Missing required dispatch details" },
        { status: 400 }
      );
    }

    const safeOrderId = escapeHtml(rawOrderId);
    const safeAwb = escapeHtml(rawAwb);
    const safeCustomerName = escapeHtml(String(customerName || "Client").trim());

    // Dynamically match localhost in dev and harishadesigners.com in production
    const requestOrigin = req.headers.get("origin");
    const baseUrl = (
      requestOrigin ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://www.harishadesigners.com"
    ).replace(/\/+$/, "");

    const websiteTrackingUrl = `${baseUrl}/account/orders/${encodeURIComponent(rawOrderId)}?track=1`;
    const delhiveryTrackingUrl = `https://www.delhivery.com/tracking/?id=${encodeURIComponent(rawAwb)}`;

    // Safely format ETA without ever printing "Invalid Date"
    let formattedETA = "3–5 Business Days";
    if (expectedDelivery) {
      const parsedDate = new Date(expectedDelivery);
      if (!isNaN(parsedDate.getTime())) {
        formattedETA = parsedDate.toLocaleDateString("en-IN", {
          timeZone: "Asia/Kolkata",
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        });
      }
    }
    const safeETA = escapeHtml(formattedETA);

    // Safely build ordered items summary
    const safeItems = Array.isArray(items) ? items : [];
    const itemsSummary =
      safeItems.length > 0
        ? safeItems
            .map((item: any) => item?.title || item?.name || "Couture Piece")
            .join(", ")
        : "Your Bespoke Couture Order";
    const safeItemsSummary = escapeHtml(itemsSummary);

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    // --- EMAIL-SAFE PROGRESS BAR + TRACKING DETAILS + DUAL TRACKING BUTTONS ---
    const dispatchBodyHtml = `
      <!-- 3-STAGE EMERALD PROGRESS BAR -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 24px 0;">
        <tr>
          <td style="padding: 18px 20px; background-color: #FAF8F5; border: 1px solid #EAE4D9; border-radius: 6px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #E5DFD5; border-radius: 999px; overflow: hidden;">
              <tr>
                <td width="66%" height="6" bgcolor="#0A3622" style="height: 6px; background-color: #0A3622; background: linear-gradient(90deg, #0A3622 0%, #185A3B 85%, #C5A059 100%); font-size: 0; line-height: 0;">&nbsp;</td>
                <td width="34%" height="6" style="height: 6px; font-size: 0; line-height: 0;">&nbsp;</td>
              </tr>
            </table>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 12px;">
              <tr>
                <td align="left" width="33%" style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.16em; color: #8A8175;">
                  &#10003; Confirmed
                </td>
                <td align="center" width="34%" style="font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.16em; color: #0A3622;">
                  &bull; In Transit
                </td>
                <td align="right" width="33%" style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.16em; color: #B5AEA4;">
                  Delivered
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <!-- TRACKING INFORMATION CARD -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FAF8F5; border: 1px solid #EAE4D9; border-left: 3px solid #0A3622; border-radius: 6px; overflow: hidden; margin-bottom: 24px;">
        <tr>
          <td style="padding: 14px 20px; border-bottom: 1px solid #EAE4D9; background-color: #F4F0E8;">
            <span style="font-size: 9px; font-weight: 700; letter-spacing: 0.25em; color: #0A3622; text-transform: uppercase;">
              Tracking Information
            </span>
          </td>
        </tr>
        <tr>
          <td style="padding: 18px 20px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="padding: 0 0 12px 0; border-bottom: 1px solid #EFEAE0;">
                  <span style="display: block; font-size: 9px; font-weight: 700; letter-spacing: 0.2em; color: #8A8175; text-transform: uppercase; margin-bottom: 4px;">
                    Order Reference
                  </span>
                  <span style="display: block; font-size: 12px; font-weight: 700; color: #0A0A0A; font-family: 'Courier New', Courier, monospace;">
                    #${safeOrderId}
                  </span>
                </td>
              </tr>
              <tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #EFEAE0;">
                  <span style="display: block; font-size: 9px; font-weight: 700; letter-spacing: 0.2em; color: #8A8175; text-transform: uppercase; margin-bottom: 4px;">
                    Items Dispatched
                  </span>
                  <span style="display: block; font-size: 13px; font-weight: 600; color: #0A0A0A; line-height: 1.5;">
                    ${safeItemsSummary}
                  </span>
                </td>
              </tr>
              <tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #EFEAE0;">
                  <span style="display: block; font-size: 9px; font-weight: 700; letter-spacing: 0.2em; color: #8A8175; text-transform: uppercase; margin-bottom: 4px;">
                    Logistics Partner
                  </span>
                  <span style="display: block; font-size: 13px; font-weight: 600; color: #0A0A0A;">
                    Delhivery Surface
                  </span>
                </td>
              </tr>
              <tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #EFEAE0;">
                  <span style="display: block; font-size: 9px; font-weight: 700; letter-spacing: 0.2em; color: #8A8175; text-transform: uppercase; margin-bottom: 4px;">
                    AWB Tracking Number
                  </span>
                  <span style="display: block; font-size: 14px; font-weight: 700; color: #0A3622; font-family: 'Courier New', Courier, monospace; letter-spacing: 0.08em;">
                    ${safeAwb}
                  </span>
                </td>
              </tr>
              <tr>
                <td style="padding: 12px 0 0 0;">
                  <span style="display: block; font-size: 9px; font-weight: 700; letter-spacing: 0.2em; color: #8A8175; text-transform: uppercase; margin-bottom: 4px;">
                    Expected Delivery
                  </span>
                  <span style="display: block; font-size: 13px; font-weight: 600; color: #0A0A0A;">
                    ${safeETA}
                  </span>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <!-- DUAL TRACKING ACTIONS -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 16px 0;">
        <tr>
          <td align="center" style="padding-bottom: 10px;">
            <a href="${websiteTrackingUrl}" target="_blank" class="atelier-btn" style="display: block; width: 100%; box-sizing: border-box; padding: 14px 24px; background-color: #0A3622; color: #FAF8F5; font-size: 10px; font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase; text-decoration: none; text-align: center; border-radius: 4px;">
              Track Package on Harisha Designers
            </a>
          </td>
        </tr>
        <tr>
          <td align="center">
            <a href="${delhiveryTrackingUrl}" target="_blank" style="display: block; width: 100%; box-sizing: border-box; padding: 13px 24px; background-color: #FFFFFF; color: #0A3622; border: 1px solid #0A3622; font-size: 10px; font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase; text-decoration: none; text-align: center; border-radius: 4px;">
              Track on Delhivery Website
            </a>
          </td>
        </tr>
      </table>

      <!-- REAL-TIME SYNC NOTE -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FAF8F5; border: 1px solid #EAE4D9; border-radius: 4px;">
        <tr>
          <td align="center" style="padding: 12px 16px;">
            <p style="margin: 0; font-size: 10px; line-height: 1.65; color: #7C756C;">
              <strong style="color: #0A3622; text-transform: uppercase; letter-spacing: 0.12em;">Live Tracking Notice:</strong>
              Our systems and courier partners work continuously to provide real-time tracking updates. Occasionally, scan updates may reflect after a brief sync delay.
            </p>
          </td>
        </tr>
      </table>
    `;

    const { logoSrc, attachments } = getHarishaLogoAsset();

    const html = buildAtelierEmail({
      badge: "Order Dispatched",
      title: `On Its Way, ${safeCustomerName}`,
      message:
        "Your bespoke order has been meticulously packaged at our atelier and is now in transit with Delhivery.",
      bodyHtml: dispatchBodyHtml,
      footnote:
        "If you have any questions regarding your delivery, please reply to this email or contact our Atelier Client Care team.",
      logoSrc,
    });

    const mailOptions = {
      from: `"Harisha Designers Logistics" <${process.env.EMAIL_USER}>`,
      to: normalizedEmail,
      subject: `Your Order Is On Its Way — Harisha Designers (#${rawOrderId})`,
      html,
      attachments,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json(
      { success: true, message: "Dispatch alert sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error sending dispatch alert:", error);
    return NextResponse.json(
      { error: "Failed to send dispatch alert" },
      { status: 500 }
    );
  }
}