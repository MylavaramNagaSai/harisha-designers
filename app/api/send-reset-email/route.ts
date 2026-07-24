import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import * as admin from 'firebase-admin';

// 1. Force Vercel to treat this as a live server route, preventing static build crashes
export const dynamic = 'force-dynamic';

// 2. Wrap initialization in a function so it ONLY runs at runtime
function initFirebaseAdmin() {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // The .replace handles Vercel's tendency to break newline characters in environment variables
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });
  }
}

export async function POST(request: Request) {
  try {
    // 3. Initialize Firebase securely right when the request happens
    initFirebaseAdmin();

    const { email } = await request.json();

    // 1. Generate the raw Firebase Reset Link
    const firebaseGeneratedLink = await admin.auth().generatePasswordResetLink(email);

    // 2. Intercept the link, extract the secret token, and build our own custom URL!
    // (When deploying to Vercel, change localhost:3000 to https://www.harishadesigners.com)
    const urlObj = new URL(firebaseGeneratedLink);
    const oobCode = urlObj.searchParams.get("oobCode");
    const customResetLink = `https://www.harishadesigners.com/reset-password?oobCode=${oobCode}`; // Updated to your live domain!

    // 3. Configure Nodemailer
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    // 4. Premium HTML Template
    const mailOptions = {
      from: `"Harisha Designers" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Reset Your Harisha Designers Credentials',
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Harisha Designers - Reset Credentials</title>
        </head>
        <body style="margin: 0; padding: 0; background-color: #F7F7F7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F7F7F7; padding: 60px 20px;">
            <tr>
              <td align="center">
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 480px; background-color: #FFFFFF; border-radius: 6px; border: 1px solid #EFEFEF; box-shadow: 0 16px 40px rgba(0, 0, 0, 0.04); overflow: hidden;">
                  <tr>
                    <td align="center" style="padding: 48px 40px 0px;">
                      <a href="https://www.harishadesigners.com" style="font-size: 16px; font-weight: 800; letter-spacing: 0.35em; color: #0A0A0A; text-transform: uppercase; text-decoration: none;">
                        Harisha Designers
                      </a>
                    </td>
                  </tr>
                  <tr>
                    <td align="center" style="padding: 32px 40px 48px;">
                      <p style="font-size: 10px; font-weight: 700; letter-spacing: 0.25em; color: #888888; text-transform: uppercase; margin: 0 0 24px 0;">
                        Account Recovery
                      </p>
                      
                      <div style="margin: 32px 0;">
                        <a href="${customResetLink}" style="display: inline-block; padding: 18px 36px; background-color: #0A0A0A; color: #FFFFFF; font-size: 11px; font-weight: 700; letter-spacing: 0.25em; text-transform: uppercase; text-decoration: none; border-radius: 2px;">
                          Reset Credentials
                        </a>
                      </div>
                      
                      <p style="font-size: 12px; line-height: 1.8; color: #555555; margin: 0;">
                        Click the button above to securely reset your atelier access credentials. If you did not initiate this request, you may safely ignore this message.
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <td align="center" style="padding: 32px 40px; background-color: #FAFAFA; border-top: 1px solid #F0F0F0;">
                      <p style="font-size: 9px; color: #A1A1AA; letter-spacing: 0.15em; line-height: 1.6; margin: 0 0 20px 0; text-transform: uppercase;">
                        © 2026 Harisha Designers.<br>All Rights Reserved.
                      </p>
                      <table width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td align="center">
                            <span style="display: block; font-size: 8px; color: #A1A1AA; letter-spacing: 0.2em; text-transform: uppercase; margin-bottom: 6px;">Engineered & Crafted By</span>
                            <span style="display: block; font-size: 11px; font-weight: 800; color: #0A0A0A; letter-spacing: 0.2em; text-transform: uppercase;">Mylavaram Naga Sai</span>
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

    await transporter.sendMail(mailOptions);
    return NextResponse.json({ success: true, message: "Email dispatched." });

  } catch (error) {
    console.error("Reset API Error:", error);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}