import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
  try {
    const { email, name } = await request.json();

    if (!email) {
      return NextResponse.json({ success: false, message: "Email required." }, { status: 400 });
    }

    // Configure Nodemailer using your existing environment variables
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    // Ultra-Premium, Minimalist HTML Welcome Template with Simple English
    const mailOptions = {
      from: `"Harisha Designers" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Welcome to Harisha Designers',
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to Harisha Designers</title>
        </head>
        <body style="margin: 0; padding: 0; background-color: #FAFAFA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FAFAFA; padding: 60px 20px;">
            <tr>
              <td align="center">
                <!-- Main Card (Sharp corners for a high-fashion look) -->
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 500px; background-color: #FFFFFF; border: 1px solid #EAEAEA; overflow: hidden;">
                  
                  <!-- Logo Area -->
                  <tr>
                    <td align="center" style="padding: 50px 40px 30px;">
                      <a href="https://www.harishadesigners.com" style="font-family: 'Didot', 'Bodoni MT', 'Times New Roman', serif; font-size: 22px; font-weight: 400; letter-spacing: 0.2em; color: #000000; text-transform: uppercase; text-decoration: none;">
                        Harisha Designers
                      </a>
                    </td>
                  </tr>

                  <!-- Delicate Divider -->
                  <tr>
                    <td align="center" style="padding: 0 40px;">
                      <div style="height: 1px; width: 40px; background-color: #E0E0E0; margin: 0 auto;"></div>
                    </td>
                  </tr>

                  <!-- Body Content -->
                  <tr>
                    <td align="center" style="padding: 40px 40px 60px;">
                      <h1 style="font-family: 'Didot', 'Bodoni MT', 'Times New Roman', serif; font-size: 26px; font-weight: 400; color: #111111; margin: 0 0 20px 0; letter-spacing: 0.05em;">
                        Welcome, ${name || 'there'}.
                      </h1>
                      
                      <p style="font-size: 13px; line-height: 1.8; color: #666666; margin: 0 0 40px 0; font-weight: 300;">
                        Your account is now ready. You can easily save your sizes, track your orders, and shop our newest collections.
                      </p>

                      <div style="margin: 0 0 40px 0;">
                        <a href="https://www.harishadesigners.com/shop" style="display: inline-block; padding: 14px 36px; background-color: #111111; color: #FFFFFF; font-size: 11px; font-weight: 600; letter-spacing: 0.2em; text-transform: uppercase; text-decoration: none;">
                          Shop Collection
                        </a>
                      </div>
                      
                      <p style="font-size: 12px; line-height: 1.6; color: #999999; margin: 0; font-style: italic;">
                        If you need any help, simply reply to this email. We are here for you.
                      </p>
                    </td>
                  </tr>

                  <!-- Clean Footer -->
                  <tr>
                    <td align="center" style="padding: 30px 40px; background-color: #F9F9F9; border-top: 1px solid #EEEEEE;">
                      <p style="font-size: 9px; color: #AAAAAA; letter-spacing: 0.15em; line-height: 1.8; margin: 0 0 15px 0; text-transform: uppercase;">
                        © 2026 Harisha Designers.<br>All Rights Reserved.
                      </p>
                      <p style="font-size: 8px; color: #AAAAAA; letter-spacing: 0.2em; text-transform: uppercase; margin: 0;">
                        Engineered & Crafted By<br>
                        <span style="color: #666666; font-weight: 600; font-size: 10px; display: inline-block; margin-top: 4px;">Mylavaram Naga Sai</span>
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
    return NextResponse.json({ success: true, message: "Welcome email dispatched." });

  } catch (error) {
    console.error("Welcome Email API Error:", error);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}