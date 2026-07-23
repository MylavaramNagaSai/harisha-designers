import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, device, userAgent } = body;

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // --- SECURELY EXTRACT IP ADDRESS ---
    const forwardedFor = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const ipAddress = forwardedFor ? forwardedFor.split(',')[0] : (realIp || 'Unknown IP Address');

    // Get current time formatted beautifully for India Standard Time
    const time = new Date().toLocaleString('en-IN', { 
      timeZone: 'Asia/Kolkata', 
      dateStyle: 'full', 
      timeStyle: 'long' 
    });

    // --- CONFIGURE YOUR EMAIL SMTP ---
    // Updated to match your exact .env.local variable names!
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER, 
        pass: process.env.EMAIL_APP_PASSWORD, 
      },
    });

    // --- EMAIL TEMPLATE ---
    const mailOptions = {
      from: `"Harisha Designers Security" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Security Alert: New Login to Your Atelier Account',
      html: `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background-color: #FAFAFA; border: 1px solid #EAEAEA;">
          <h2 style="font-weight: 300; letter-spacing: 2px; text-transform: uppercase; color: #0A0A0A; border-bottom: 1px solid #EAEAEA; padding-bottom: 20px;">
            Security Alert
          </h2>
          <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6; margin-top: 30px;">
            Hello,
          </p>
          <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6;">
            We noticed a new login to your Harisha Designers Atelier account. If this was you, you can safely ignore this email.
          </p>
          
          <div style="background-color: #FFFFFF; border: 1px solid #EAEAEA; padding: 20px; margin: 30px 0;">
            <p style="margin: 0 0 10px 0; font-size: 12px; color: #888888; text-transform: uppercase; letter-spacing: 1px;">Login Details</p>
            <p style="margin: 5px 0; color: #0A0A0A; font-size: 14px;"><strong>Date & Time:</strong> ${time}</p>
            <p style="margin: 5px 0; color: #0A0A0A; font-size: 14px;"><strong>Device Type:</strong> ${device}</p>
            <p style="margin: 5px 0; color: #0A0A0A; font-size: 14px;"><strong>IP Address:</strong> ${ipAddress}</p>
          </div>

          <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6;">
            If you did not authorize this login, please secure your account immediately and contact client care.
          </p>
          
          <div style="margin-top: 50px; padding-top: 20px; border-top: 1px solid #EAEAEA;">
            <p style="font-size: 10px; color: #888888; text-transform: uppercase; letter-spacing: 1px;">
              Harisha Designers • The Atelier
            </p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true, message: 'Alert sent successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error sending login alert:', error);
    return NextResponse.json({ error: 'Failed to send alert' }, { status: 500 });
  }
}