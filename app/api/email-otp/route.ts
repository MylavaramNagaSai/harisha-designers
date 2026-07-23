import { NextResponse } from 'next/server';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

const SECRET_KEY = process.env.OTP_SECRET || "fallback-secret-key";

export async function POST(request: Request) {
  try {
    const { action, email, otp, hash } = await request.json();

    // ==========================================
    // ACTION: SEND OTP EMAIL
    // ==========================================
    if (action === 'send') {
      // 1. Generate a secure 4-digit OTP (Synced with your frontend)
      const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();

      // 2. Create the secure cryptographic hash
      const dataToHash = `${email}.${generatedOtp}`;
      const newHash = crypto.createHmac('sha256', SECRET_KEY).update(dataToHash).digest('hex');

      // 3. Configure the Nodemailer Email Server
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_APP_PASSWORD,
        },
      });
// 4. Ultra-Premium Table-Based HTML Email Template
      const mailOptions = {
        from: `"Harisha Designers" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Your Private Access Code',
        html: `
          <!DOCTYPE html>
          <html lang="en">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Harisha Designers - Verification</title>
          </head>
          <body style="margin: 0; padding: 0; background-color: #F7F7F7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
            
            <!-- Main Background Wrapper -->
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F7F7F7; padding: 60px 20px;">
              <tr>
                <td align="center">
                  
                  <!-- Central Content Card -->
                  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 480px; background-color: #FFFFFF; border-radius: 6px; border: 1px solid #EFEFEF; box-shadow: 0 16px 40px rgba(0, 0, 0, 0.04); overflow: hidden;">
                    
                    <!-- Luxury Brand Header -->
                    <tr>
                      <td align="center" style="padding: 48px 40px 0px;">
                        <a href="https://www.harishadesigners.com" style="font-size: 16px; font-weight: 800; letter-spacing: 0.35em; color: #0A0A0A; text-transform: uppercase; text-decoration: none;">
                          Harisha Designers
                        </a>
                      </td>
                    </tr>
                    
                    <!-- Core Verification Content -->
                    <tr>
                      <td align="center" style="padding: 32px 40px 48px;">
                        <p style="font-size: 10px; font-weight: 700; letter-spacing: 0.25em; color: #888888; text-transform: uppercase; margin: 0 0 24px 0;">
                          Verification Required
                        </p>
                        
                        <!-- Premium OTP Component Box -->
                        <div style="background-color: #FAFAFA; border: 1px solid #EEEEEE; border-radius: 4px; padding: 24px 0; margin-bottom: 32px;">
                          <p style="font-size: 44px; font-weight: 300; letter-spacing: 0.4em; color: #0A0A0A; margin: 0; padding-left: 0.4em;">
                            ${generatedOtp}
                          </p>
                        </div>
                        
                        <p style="font-size: 12px; line-height: 1.8; color: #555555; margin: 0;">
                          Please enter this precise security code to authenticate your session. If you did not initiate this request, you may safely ignore this message.
                        </p>
                      </td>
                    </tr>
                    
                    <!-- Footer with Copyright & Unique Artisan Signature -->
                    <tr>
                      <td align="center" style="padding: 32px 40px; background-color: #FAFAFA; border-top: 1px solid #F0F0F0;">
                        <p style="font-size: 9px; color: #A1A1AA; letter-spacing: 0.15em; line-height: 1.6; margin: 0 0 20px 0; text-transform: uppercase;">
                          © 2026 Harisha Designers.<br>All Rights Reserved.
                        </p>
                        
                        <!-- The Creator Stamp -->
                        <table width="100%" cellpadding="0" cellspacing="0" border="0">
                          <tr>
                            <td align="center">
                              <span style="display: block; font-size: 8px; color: #A1A1AA; letter-spacing: 0.2em; text-transform: uppercase; margin-bottom: 6px;">
                                Designed & Crafted by
                              </span>
                              <span style="display: block; font-size: 11px; font-weight: 800; color: #0A0A0A; letter-spacing: 0.2em; text-transform: uppercase;">
                                Mylavaram Sai
                              </span>
                            </td>
                          </tr>
                        </table>
                        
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

      // 5. Dispatch the email
      await transporter.sendMail(mailOptions);

      return NextResponse.json({ success: true, hash: newHash });
    }

    // ==========================================
    // ACTION: VERIFY OTP HASH
    // ==========================================
    if (action === 'verify') {
      const dataToHash = `${email}.${otp}`;
      const computedHash = crypto.createHmac('sha256', SECRET_KEY).update(dataToHash).digest('hex');

      if (computedHash === hash) {
        return NextResponse.json({ success: true, message: "Email Verified!" });
      } else {
        return NextResponse.json({ success: false, message: "Invalid OTP code." }, { status: 400 });
      }
    }

    return NextResponse.json({ success: false, message: "Invalid action" }, { status: 400 });

  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}