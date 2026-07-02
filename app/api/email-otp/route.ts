import { NextResponse } from 'next/server';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

const SECRET_KEY = process.env.OTP_SECRET || "fallback-secret-key";

export async function POST(request: Request) {
  try {
    const { action, email, otp, hash } = await request.json();

    // --- REAL EMAIL LOGIC ---
    if (action === 'send') {
      // 1. Generate a random 6-digit OTP
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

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

      // 4. Premium HTML Email Template
      const mailOptions = {
        from: `"Harisha Designers" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Your Private Access Code',
        html: `
          <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 60px 20px; text-align: center; background-color: #FAFAFA;">
            <h2 style="color: #0A0A0A; text-transform: uppercase; letter-spacing: 0.3em; font-weight: 300; margin-bottom: 40px; font-size: 14px;">
              Harisha Designers
            </h2>
            <div style="background-color: #FFFFFF; padding: 50px 40px; border: 1px solid #EAEAEA; max-width: 480px; margin: 0 auto; box-shadow: 0 10px 30px rgba(0,0,0,0.02);">
              <p style="color: #0A0A0A; font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; font-weight: bold; margin-bottom: 30px;">
                Verification Required
              </p>
              <h1 style="font-size: 42px; letter-spacing: 0.25em; color: #0A0A0A; margin: 0; font-weight: 300; margin-left: 0.25em;">
                ${generatedOtp}
              </h1>
              <div style="width: 40px; height: 1px; background-color: #0A0A0A; opacity: 0.2; margin: 40px auto;"></div>
              <p style="color: #666; font-size: 11px; line-height: 1.6; max-width: 300px; margin: 0 auto;">
                Please enter this precise security code on the portal to continue your session. If you did not request this code, please ignore this communication.
              </p>
            </div>
          </div>
        `
      };

      // 5. Dispatch the email
      await transporter.sendMail(mailOptions);

      return NextResponse.json({ success: true, hash: newHash });
    }

    // --- VERIFY LOGIC ---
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