import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, productName, productImage, price } = body;

    if (!email || !productName) {
      return NextResponse.json({ error: 'Missing details' }, { status: 400 });
    }

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER, 
        pass: process.env.EMAIL_APP_PASSWORD, 
      },
    });

    const mailOptions = {
      from: `"Harisha Designers Atelier" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Saved: ${productName}`,
      html: `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background-color: #FAFAFA; border: 1px solid #EAEAEA;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="font-weight: 300; letter-spacing: 4px; text-transform: uppercase; color: #0A0A0A; margin: 0;">Harisha Designers</h1>
            <p style="font-size: 10px; letter-spacing: 2px; color: #888888; text-transform: uppercase; margin-top: 5px;">Wishlist Updated</p>
          </div>
          
          <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6; text-align: center;">
            You have excellent taste. We have securely saved this couture piece to your personal wishlist for future consideration.
          </p>

          <div style="background-color: #FFFFFF; border: 1px solid #EAEAEA; padding: 20px; margin: 30px 0; text-align: center;">
            <img src="${productImage}" alt="${productName}" style="max-width: 150px; border-radius: 2px; margin-bottom: 15px;" />
            <h3 style="font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: #0A0A0A; margin: 0 0 5px 0;">${productName}</h3>
            <p style="font-size: 12px; font-weight: bold; color: #0A3622; margin: 0;">₹${price.toLocaleString('en-IN')}</p>
          </div>

          <div style="text-align: center; margin-top: 30px;">
            <a href="https://yourwebsite.com/bag" style="background-color: #0A0A0A; color: #FFFFFF; text-decoration: none; padding: 14px 28px; font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; display: inline-block;">
              Move to Bag
            </a>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Error sending wishlist email:', error);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}