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

const formatINR = (amount: number) =>
  `₹${Math.max(0, Math.round(amount)).toLocaleString("en-IN")}`;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      email,
      orderId,
      customerName,
      items,
      totalAmount,
      shippingCost,
      paymentMethod,
      shippingAddress,
    } = body;

    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!normalizedEmail || !normalizedEmail.includes("@") || !orderId) {
      return NextResponse.json(
        { error: "Missing required order details" },
        { status: 400 }
      );
    }

    const safeItems = Array.isArray(items) ? items : [];
    const safeOrderId = escapeHtml(String(orderId).trim());
    const safeCustomerName = escapeHtml(String(customerName || "Client").trim());
    const safePaymentMethod = escapeHtml(
      String(paymentMethod || "Razorpay Secure (Prepaid)").trim()
    );

    const parsedShipping = Number(shippingCost || 0);
    const parsedTotal = Number(totalAmount || 0);
    const computedItemsSubtotal = safeItems.reduce(
      (sum: number, item: any) =>
        sum + Number(item?.price || 0) * Number(item?.quantity || 1),
      0
    );
    const displaySubtotal =
      computedItemsSubtotal > 0
        ? computedItemsSubtotal
        : Math.max(0, parsedTotal - parsedShipping);
    const pointsDiscount = Math.max(
      0,
      Math.round(displaySubtotal + parsedShipping - parsedTotal)
    );

    const formattedOrderDate = new Date().toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    // --- EMAIL-SAFE TABLE ROWS FOR ORDERED ITEMS ---
    const itemsRowsHtml = safeItems
      .map((item: any, index: number) => {
        const title = escapeHtml(item?.title || item?.name || "Bespoke Piece");
        const size = escapeHtml(item?.size || "STD");
        const shade = escapeHtml(item?.color || item?.shade || "Standard");
        const qty = Number(item?.quantity || 1);
        const lineTotal = Number(item?.price || 0) * qty;
        const imageUrl =
          typeof item?.image === "string" && /^https?:\/\//i.test(item.image)
            ? escapeHtml(item.image)
            : "";
        const borderStyle =
          index < safeItems.length - 1
            ? "border-bottom: 1px solid #EFEAE0;"
            : "";

        return `
          <tr>
            <td style="padding: 14px 0; ${borderStyle}">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  ${
                    imageUrl
                      ? `<td width="52" valign="top" style="padding-right: 12px;">
                          <img
                            src="${imageUrl}"
                            alt="${title}"
                            width="44"
                            height="58"
                            style="display: block; width: 44px; height: 58px; object-fit: cover; border-radius: 3px; border: 1px solid #EAE4D9;"
                          />
                        </td>`
                      : ""
                  }
                  <td valign="top" style="padding-right: 10px;">
                    <span style="display: block; font-size: 12px; font-weight: 700; color: #0A0A0A; text-transform: uppercase; letter-spacing: 0.08em; line-height: 1.4;">
                      ${title}
                    </span>
                    <span style="display: block; font-size: 10px; color: #8A8175; text-transform: uppercase; letter-spacing: 0.08em; margin-top: 4px; line-height: 1.5;">
                      Size: ${size} &bull; Shade: ${shade} &bull; Qty: ${qty}
                    </span>
                  </td>
                  <td valign="top" align="right" style="white-space: nowrap;">
                    <span style="font-size: 12px; font-weight: 700; color: #0A0A0A;">
                      ${formatINR(lineTotal)}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        `;
      })
      .join("");

    // --- FORMAT DELIVERY ADDRESS CLEANLY ---
    const recipientName = escapeHtml(
      shippingAddress?.fullName || customerName || "Client"
    );
    const addressLine1 = [
      shippingAddress?.houseNumber,
      shippingAddress?.street,
    ]
      .filter(Boolean)
      .map(escapeHtml)
      .join(", ");
    const addressLine2 = [
      shippingAddress?.district || shippingAddress?.city,
      shippingAddress?.state,
      shippingAddress?.pincode,
    ]
      .filter(Boolean)
      .map(escapeHtml)
      .join(", ");
    const rawPhone = String(shippingAddress?.mobileNumber || "").trim();
    const formattedPhone = rawPhone
      ? escapeHtml(rawPhone.startsWith("+") ? rawPhone : `+91 ${rawPhone}`)
      : "";

    // --- UNIFIED ATELIER RECEIPT CARDS ---
    const orderReceiptHtml = `
      <!-- ORDER DETAILS & ITEMS CARD -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FAF8F5; border: 1px solid #EAE4D9; border-radius: 6px; overflow: hidden; margin-bottom: 18px;">
        <tr>
          <td style="padding: 14px 20px; border-bottom: 1px solid #EAE4D9; background-color: #F4F0E8;">
            <span style="font-size: 9px; font-weight: 700; letter-spacing: 0.25em; color: #0A3622; text-transform: uppercase;">
              Order Summary
            </span>
          </td>
        </tr>
        <tr>
          <td style="padding: 18px 20px;">
            <!-- ORDER METADATA -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 14px; border-bottom: 1px solid #EAE4D9; padding-bottom: 12px;">
              <tr>
                <td style="padding: 0 0 8px 0;">
                  <span style="font-size: 9px; font-weight: 700; letter-spacing: 0.2em; color: #8A8175; text-transform: uppercase;">Order ID</span>
                </td>
                <td align="right" style="padding: 0 0 8px 0;">
                  <span style="font-size: 11px; font-weight: 700; color: #0A0A0A; font-family: 'Courier New', Courier, monospace;">#${safeOrderId}</span>
                </td>
              </tr>
              <tr>
                <td style="padding: 0 0 8px 0;">
                  <span style="font-size: 9px; font-weight: 700; letter-spacing: 0.2em; color: #8A8175; text-transform: uppercase;">Date</span>
                </td>
                <td align="right" style="padding: 0 0 8px 0;">
                  <span style="font-size: 12px; font-weight: 600; color: #0A0A0A;">${escapeHtml(formattedOrderDate)}</span>
                </td>
              </tr>
              <tr>
                <td style="padding: 0 0 4px 0;">
                  <span style="font-size: 9px; font-weight: 700; letter-spacing: 0.2em; color: #8A8175; text-transform: uppercase;">Payment</span>
                </td>
                <td align="right" style="padding: 0 0 4px 0;">
                  <span style="font-size: 11px; font-weight: 600; color: #0A3622;">${safePaymentMethod}</span>
                </td>
              </tr>
            </table>

            <!-- ORDERED ITEMS -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              ${itemsRowsHtml}
            </table>

            <!-- PRICE BREAKDOWN -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 14px; padding-top: 14px; border-top: 1px solid #EAE4D9;">
              <tr>
                <td style="padding: 4px 0; font-size: 11px; color: #6B655D; text-transform: uppercase; letter-spacing: 0.12em;">
                  Subtotal
                </td>
                <td align="right" style="padding: 4px 0; font-size: 12px; color: #0A0A0A; font-weight: 600;">
                  ${formatINR(displaySubtotal)}
                </td>
              </tr>
              <tr>
                <td style="padding: 4px 0; font-size: 11px; color: #6B655D; text-transform: uppercase; letter-spacing: 0.12em;">
                  Shipping (Delhivery)
                </td>
                <td align="right" style="padding: 4px 0; font-size: 12px; color: #0A0A0A; font-weight: 600;">
                  ${parsedShipping > 0 ? formatINR(parsedShipping) : "Complimentary"}
                </td>
              </tr>
              ${
                pointsDiscount > 0
                  ? `<tr>
                      <td style="padding: 4px 0; font-size: 11px; color: #B8860B; text-transform: uppercase; letter-spacing: 0.12em; font-weight: 700;">
                        Atelier Points Redeemed
                      </td>
                      <td align="right" style="padding: 4px 0; font-size: 12px; color: #B8860B; font-weight: 700;">
                        - ${formatINR(pointsDiscount)}
                      </td>
                    </tr>`
                  : ""
              }
              <tr>
                <td style="padding: 12px 0 0 0; border-top: 1px solid #DDD6CA; font-size: 11px; font-weight: 700; color: #0A0A0A; text-transform: uppercase; letter-spacing: 0.18em;">
                  Total Paid
                </td>
                <td align="right" style="padding: 12px 0 0 0; border-top: 1px solid #DDD6CA; font-size: 17px; font-weight: 700; color: #0A3622;">
                  ${formatINR(parsedTotal)}
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <!-- DELIVERY DESTINATION CARD -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FAF8F5; border: 1px solid #EAE4D9; border-radius: 6px; overflow: hidden;">
        <tr>
          <td style="padding: 14px 20px; border-bottom: 1px solid #EAE4D9; background-color: #F4F0E8;">
            <span style="font-size: 9px; font-weight: 700; letter-spacing: 0.25em; color: #0A3622; text-transform: uppercase;">
              Delivery Destination
            </span>
          </td>
        </tr>
        <tr>
          <td style="padding: 16px 20px;">
            <p style="margin: 0 0 4px 0; font-size: 12px; font-weight: 700; color: #0A0A0A; text-transform: uppercase; letter-spacing: 0.1em;">
              ${recipientName}
            </p>
            ${
              addressLine1
                ? `<p style="margin: 0 0 3px 0; font-size: 12px; color: #4A4A4A; line-height: 1.6; text-transform: uppercase;">${addressLine1}</p>`
                : ""
            }
            ${
              addressLine2
                ? `<p style="margin: 0 0 3px 0; font-size: 12px; color: #4A4A4A; line-height: 1.6; text-transform: uppercase;">${addressLine2}</p>`
                : ""
            }
            ${
              formattedPhone
                ? `<p style="margin: 6px 0 0 0; font-size: 11px; font-weight: 600; color: #0A3622; letter-spacing: 0.08em;">Contact: ${formattedPhone}</p>`
                : ""
            }
          </td>
        </tr>
      </table>
    `;

    const { logoSrc, attachments } = getHarishaLogoAsset();

    const html = buildAtelierEmail({
      badge: "Order Confirmed",
      title: `Thank You, ${safeCustomerName}`,
      message:
        "We have received your order and our atelier is now carefully preparing your pieces for dispatch.",
      bodyHtml: orderReceiptHtml,
      ctaLabel: "View Order History",
      ctaUrl: "https://www.harishadesigners.com/account/orders",
      footnote:
        "You will receive another email with your Delhivery tracking details as soon as your order leaves our atelier.",
      logoSrc,
    });

    const mailOptions = {
      from: `"Harisha Designers" <${process.env.EMAIL_USER}>`,
      to: normalizedEmail,
      subject: `Order Confirmed — Harisha Designers (#${String(orderId).trim()})`,
      html,
      attachments,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json(
      { success: true, message: "Receipt sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error sending order confirmation:", error);
    return NextResponse.json(
      { error: "Failed to send receipt" },
      { status: 500 }
    );
  }
}