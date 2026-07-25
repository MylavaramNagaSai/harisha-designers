import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
  try {
    const { subject, message, imageUrl, emails } = await request.json();

    if (!emails || emails.length === 0) {
      return NextResponse.json({ success: false, message: "No recipients provided." }, { status: 400 });
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    // Formatting the message to preserve line breaks and wrap them in elegant paragraph tags
    const formattedMessage = message
      .split('\n')
      .map((line: string) => `<p style="margin: 0 0 16px 0;">${line}</p>`)
      .join('');

    // Ultra-Premium, Editorial HTML Template
    const mailOptions = {
      from: `"Harisha Designers" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER, // Send to yourself
      bcc: emails, // All clients hidden in BCC
      subject: subject,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; background-color: #EAEAEA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          
          <!-- Hidden Preheader Text for Inboxes -->
          <div style="display: none; max-height: 0px; overflow: hidden;">
            Exclusive update from Harisha Designers...
          </div>

          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #EAEAEA; padding: 40px 15px;">
            <tr>
              <td align="center">
                <!-- Master Card Container -->
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; background-color: #FFFFFF; box-shadow: 0 20px 40px rgba(0,0,0,0.08);">
                  
                  <!-- Minimalist Header -->
                  <tr>
                    <td align="center" style="padding: 40px 20px;">
                      <a href="https://www.harishadesigners.com" style="font-family: 'Didot', 'Bodoni MT', 'Times New Roman', serif; font-size: 24px; font-weight: 400; letter-spacing: 0.25em; color: #0A0A0A; text-transform: uppercase; text-decoration: none;">
                        Harisha Designers
                      </a>
                    </td>
                  </tr>

                  <!-- Edge-to-Edge Hero Image -->
                  ${imageUrl ? `
                  <tr>
                    <td align="center" style="padding: 0;">
                      <a href="https://www.harishadesigners.com/shop" style="display: block;">
                        <img src="${imageUrl}" alt="Harisha Designers Exclusive" style="width: 100%; max-width: 600px; height: auto; display: block; border: none;" />
                      </a>
                    </td>
                  </tr>
                  ` : ''}

                  <!-- Editorial Message Body -->
                  <tr>
                    <td align="center" style="padding: 50px 40px;">
                      <div style="font-size: 15px; font-weight: 300; line-height: 1.8; color: #1A1A1A; text-align: center; max-width: 480px; margin: 0 auto;">
                        ${formattedMessage}
                      </div>
                      
                      <!-- Prominent Call to Action Button -->
                      <div style="margin: 40px 0 0 0;">
                        <a href="https://www.harishadesigners.com/shop" style="display: inline-block; padding: 16px 48px; background-color: #0A0A0A; color: #FFFFFF; font-size: 11px; font-weight: 600; letter-spacing: 0.25em; text-transform: uppercase; text-decoration: none; border-radius: 2px;">
                          Explore The Collection
                        </a>
                      </div>
                    </td>
                  </tr>

                  <!-- Clean, Luxury Footer -->
                  <tr>
                    <td align="center" style="padding: 30px 40px; background-color: #F7F7F7; border-top: 1px solid #EFEFEF;">
                      <p style="font-size: 10px; color: #888888; letter-spacing: 0.2em; line-height: 1.8; margin: 0; text-transform: uppercase;">
                        © 2026 Harisha Designers.<br/>All Rights Reserved.
                      </p>
                    </td>
                  </tr>

                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `
    };

    await transporter.sendMail(mailOptions);
    return NextResponse.json({ success: true, message: "Broadcast dispatched successfully." });

  } catch (error) {
    console.error("Broadcast Error:", error);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}