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
    const { email, orderId, customerName, items } = body;

    const normalizedEmail = String(email || "").trim().toLowerCase();
    const rawOrderId = String(orderId || "").trim();

    if (!normalizedEmail || !normalizedEmail.includes("@") || !rawOrderId) {
      return NextResponse.json(
        { error: "Missing required delivery details" },
        { status: 400 }
      );
    }

    const safeOrderId = escapeHtml(rawOrderId);
    const safeCustomerName = escapeHtml(String(customerName || "Client").trim());

    // Dynamically match localhost in dev and harishadesigners.com in production
    const requestOrigin = req.headers.get("origin");
    const baseUrl = (
      requestOrigin ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://www.harishadesigners.com"
    ).replace(/\/+$/, "");

    const orderPortalUrl = `${baseUrl}/account/orders/${encodeURIComponent(rawOrderId)}`;

    // Safely build delivered items summary
    const safeItems = Array.isArray(items) ? items : [];
    const itemsSummary =
      safeItems.length > 0
        ? safeItems
            .map((item: any) => item?.title || item?.name || "Couture Piece")
            .join(", ")
        : "Your Bespoke Couture Order";
    const safeItemsSummary = escapeHtml(itemsSummary);

    const deliveredDate = new Date().toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    const safeDeliveredDate = escapeHtml(deliveredDate);

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    // --- EMAIL-SAFE 100% COMPLETED PROGRESS BAR + ORDER SUMMARY + ATELIER NOTE ---
    const deliveryBodyHtml = `
      <!-- 3-STAGE EMERALD PROGRESS BAR (100% COMPLETE) -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 24px 0;">
        <tr>
          <td style="padding: 18px 20px; background-color: #FAF8F5; border: 1px solid #EAE4D9; border-radius: 6px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #0A3622; border-radius: 999px; overflow: hidden;">
              <tr>
                <td width="100%" height="6" bgcolor="#0A3622" style="height: 6px; background-color: #0A3622; background: linear-gradient(90deg, #0A3622 0%, #185A3B 75%, #C5A059 100%); font-size: 0; line-height: 0;">&nbsp;</td>
              </tr>
            </table>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 12px;">
              <tr>
                <td align="left" width="33%" style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.16em; color: #8A8175;">
                  &#10003; Confirmed
                </td>
                <td align="center" width="34%" style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.16em; color: #8A8175;">
                  &#10003; In Transit
                </td>
                <td align="right" width="33%" style="font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.16em; color: #0A3622;">
                  &#10003; Delivered
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <!-- DELIVERY SUMMARY CARD -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FAF8F5; border: 1px solid #EAE4D9; border-left: 3px solid #0A3622; border-radius: 6px; overflow: hidden; margin-bottom: 22px;">
        <tr>
          <td style="padding: 14px 20px; border-bottom: 1px solid #EAE4D9; background-color: #F4F0E8;">
            <span style="font-size: 9px; font-weight: 700; letter-spacing: 0.25em; color: #0A3622; text-transform: uppercase;">
              Delivery Confirmation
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
                    Items Delivered
                  </span>
                  <span style="display: block; font-size: 13px; font-weight: 600; color: #0A0A0A; line-height: 1.5;">
                    ${safeItemsSummary}
                  </span>
                </td>
              </tr>
              <tr>
                <td style="padding: 12px 0 0 0;">
                  <span style="display: block; font-size: 9px; font-weight: 700; letter-spacing: 0.2em; color: #8A8175; text-transform: uppercase; margin-bottom: 4px;">
                    Delivered On
                  </span>
                  <span style="display: block; font-size: 13px; font-weight: 600; color: #0A3622;">
                    ${safeDeliveredDate}
                  </span>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <!-- ATELIER SIGNATURE NOTE -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FFFFFF; border: 1px solid #EAE4D9; border-top: 2px solid #C5A059; border-radius: 6px;">
        <tr>
          <td align="center" style="padding: 22px 24px;">
            <p style="margin: 0; font-family: 'Georgia', 'Times New Roman', serif; font-size: 14px; line-height: 1.75; color: #0A0A0A; font-style: italic;">
              &ldquo;We hope this piece brings as much joy to you as it brought us in creating it.&rdquo;
            </p>
            <p style="margin: 10px 0 0 0; font-size: 9px; font-weight: 700; letter-spacing: 0.25em; color: #8A8175; text-transform: uppercase;">
              &mdash; The Harisha Designers Atelier
            </p>
          </td>
        </tr>
      </table>
    `;

    const { logoSrc, attachments } = getHarishaLogoAsset();

    const html = buildAtelierEmail({
      badge: "Package Delivered",
      title: `Delivered, ${safeCustomerName}`,
      message:
        "We are delighted to inform you that your Harisha Designers order has been safely delivered to your destination.",
      bodyHtml: deliveryBodyHtml,
      ctaLabel: "View Order & Share Feedback",
      ctaUrl: orderPortalUrl,
      footnote:
        "If you have any feedback or require assistance with alterations, returns, or exchanges, please visit your Client Portal or reply directly to this email.",
      logoSrc,
    });

    const mailOptions = {
      from: `"Harisha Designers Logistics" <${process.env.EMAIL_USER}>`,
      to: normalizedEmail,
      subject: `Delivered: Your Harisha Designers Order (#${rawOrderId})`,
      html,
      attachments,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json(
      { success: true, message: "Delivery alert sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error sending delivery alert:", error);
    return NextResponse.json(
      { error: "Failed to send delivery alert" },
      { status: 500 }
    );
  }
}