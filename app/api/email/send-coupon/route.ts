import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const { email, code, points, expiresAt } = await req.json();

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    const formattedIssued = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const formattedExpiry = new Date(expiresAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    // --- MAGIC LINK GENERATOR ---
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const magicRedeemLink = `${baseUrl}/account/coupons?code=${code}`;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FAF8F5; margin: 0; padding: 40px 20px; }
          .container { max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #E5E5E5; }
          .content { padding: 40px; }
          .header { font-size: 14px; font-weight: 400; letter-spacing: 2px; color: #0A0A0A; text-transform: uppercase; padding-bottom: 20px; border-bottom: 1px solid #E5E5E5; margin-bottom: 30px; }
          .text { font-size: 13px; color: #333333; line-height: 1.6; margin-bottom: 20px; }
          .details-box { border: 1px solid #E5E5E5; padding: 25px; margin-bottom: 30px; background-color: #FFFFFF; }
          .details-title { font-size: 10px; font-weight: bold; color: #999999; letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 20px; }
          .detail-grid { display: table; width: 100%; margin-bottom: 25px; }
          .detail-row { display: table-row; font-size: 12px; color: #0A0A0A; }
          .detail-label { display: table-cell; font-weight: 600; padding: 4px 15px 4px 0; color: #555555; }
          .detail-value { display: table-cell; font-weight: 400; padding: 4px 0; }
          .coupon-container { border-top: 1px dashed #E5E5E5; padding-top: 25px; text-align: center; }
          .coupon-code { display: inline-block; font-size: 26px; font-weight: bold; color: #0A3622; letter-spacing: 4px; background-color: #F4F7F5; border: 1px solid #D0E0D8; padding: 15px 25px; margin-bottom: 20px; border-radius: 2px; }
          .action-button { display: inline-block; background-color: #0A0A0A; color: #FFFFFF !important; text-decoration: none; padding: 14px 28px; font-size: 10px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; border-radius: 2px; }
          .footer { font-size: 10px; color: #999999; letter-spacing: 1px; text-transform: uppercase; border-top: 1px solid #E5E5E5; padding-top: 20px; margin-top: 30px; }
          a { color: #0A0A0A; text-decoration: underline; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="content">
            <div class="header">Atelier Points Issued</div>
            <p class="text">Hello,</p>
            <p class="text">As a token of our appreciation for your recent visit, we have issued exclusive Atelier Points to your profile. You can apply these points to your wallet to be used as a bespoke discount during your next online checkout.</p>
            
            <div class="details-box">
              <div class="details-title">Points Summary</div>
              <div class="detail-grid">
                <div class="detail-row"><span class="detail-label">Issued Date:</span><span class="detail-value">${formattedIssued}</span></div>
                <div class="detail-row"><span class="detail-label">Expiration Date:</span><span class="detail-value">${formattedExpiry}</span></div>
                <div class="detail-row"><span class="detail-label">Points Awarded:</span><span class="detail-value">+${points} Points</span></div>
                <div class="detail-row"><span class="detail-label">Discount Value:</span><span class="detail-value">₹${points}</span></div>
              </div>
              <div class="coupon-container">
                <div class="coupon-code">${code}</div>
                <br>
                <!-- FIXED: Magic Link Injection -->
                <a href="${magicRedeemLink}" class="action-button">
                  Redeem Code Now
                </a>
              </div>
            </div>

            <!-- FIXED: Secondary Link Injection -->
            <p class="text">
              To claim your discount, simply copy the code above, log in to your Client Portal at <a href="${magicRedeemLink}">Harisha Designers</a>, and enter it into your <strong>My Coupons</strong> wallet.
            </p>
            <p class="text">If you have any questions, please contact client care.</p>
            <div class="footer">HARISHA DESIGNERS • THE ATELIER</div>
          </div>
        </div>
      </body>
      </html>
    `;

    await transporter.sendMail({
      from: `"Harisha Designers" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Atelier Points Issued - Harisha Designers",
      html: htmlContent,
    });

    return NextResponse.json({ success: true, message: "Coupon email sent successfully" });
  } catch (error: any) {
    console.error("Error sending coupon email:", error);
    return NextResponse.json({ error: error.message || "Failed to send email" }, { status: 500 });
  }
}