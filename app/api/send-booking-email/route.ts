import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(request: Request) {
  try {
    const { email, fullName, date, time } = await request.json();

    // 1. Configure the "Mailman" (Uses your Gmail)
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    // 2. Design the Email (With your custom developer signature!)
    const mailOptions = {
      from: `"Harisha Designers" <${process.env.EMAIL_USER}>`,
      to: email, 
      subject: "Your Private Fitting is Confirmed - Harisha Designers",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #eaeaea; background-color: #FAFAFA;">
          
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #0A0A0A; letter-spacing: 4px; font-weight: 300; text-transform: uppercase; margin: 0;">Harisha Designers</h1>
            <p style="color: #666; font-size: 10px; letter-spacing: 2px; text-transform: uppercase; margin-top: 5px;">The Virtual Atelier</p>
          </div>
          
          <div style="background-color: #FFFFFF; padding: 30px; border: 1px solid #f0f0f0;">
            <h2 style="color: #0A0A0A; font-size: 16px; font-weight: 400; letter-spacing: 1px; text-transform: uppercase;">Reservation Confirmed</h2>
            <p style="color: #333; line-height: 1.6; font-size: 14px;">Dear ${fullName},</p>
            <p style="color: #333; line-height: 1.6; font-size: 14px;">Thank you for choosing Harisha Designers. Your private fitting has been securely scheduled in our system.</p>
            
            <div style="background-color: #FAFAFA; padding: 20px; border-left: 2px solid #0A0A0A; margin: 25px 0;">
              <p style="margin: 0 0 10px 0; color: #0A0A0A; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;"><strong>Date:</strong> ${date}</p>
              <p style="margin: 0; color: #0A0A0A; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;"><strong>Time:</strong> ${time}</p>
            </div>
            
            <p style="color: #333; line-height: 1.6; font-size: 14px;">Our master tailors look forward to meeting with you to bring your vision to life.</p>
            <p style="color: #666; font-size: 12px; margin-top: 30px;">Warm regards,<br>The Harisha Designers Team</p>
          </div>

          <!-- YOUR DEVELOPER SIGNATURE -->
          <div style="text-align: center; margin-top: 30px;">
            <p style="color: #999999; font-size: 9px; letter-spacing: 2px; text-transform: uppercase; margin: 0;">
              Designed & Developed by Mylavaram Sai
            </p>
          </div>

        </div>
      `,
    };

    // 3. Send it!
    await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Email API Error:", error);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}