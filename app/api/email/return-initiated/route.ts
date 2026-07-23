import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { 
      email, 
      orderId, 
      customerName, 
      reason,
      items 
    } = body;

    if (!email || !orderId) {
      return NextResponse.json({ error: 'Missing required return details' }, { status: 400 });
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

    const itemsSummary = items.map((item: any) => item.title || item.name || "Couture Piece").join(", ");

    // --- LUXURY EMAIL TEMPLATE FOR RETURNS ---
    const mailOptions = {
      from: `"Harisha Designers Client Care" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Return Request Received - Harisha Designers (#${orderId})`,
      html: `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background-color: #FAFAFA; border: 1px solid #EAEAEA;">
          
          <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="font-weight: 300; letter-spacing: 4px; text-transform: uppercase; color: #0A0A0A; margin: 0;">Harisha Designers</h1>
            <p style="font-size: 10px; letter-spacing: 2px; color: #888888; text-transform: uppercase; margin-top: 5px;">The Atelier</p>
          </div>

          <h2 style="font-weight: 300; letter-spacing: 2px; text-transform: uppercase; color: #F2A900; border-bottom: 1px solid #EAEAEA; padding-bottom: 15px;">
            Return Request Initiated
          </h2>
          
          <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6; margin-top: 30px;">
            Hello ${customerName || 'Client'},
          </p>
          <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6;">
            We have successfully received your return/replacement request for your recent order. Our quality assurance team is currently reviewing your submission.
          </p>

          <div style="background-color: #FFFFFF; border: 1px solid #EAEAEA; padding: 25px; margin: 30px 0;">
            <p style="margin: 0 0 15px 0; font-size: 10px; color: #888888; text-transform: uppercase; letter-spacing: 1.5px;">Request Details</p>
            <p style="margin: 5px 0; color: #0A0A0A; font-size: 13px;"><strong>Order ID:</strong> ${orderId}</p>
            <p style="margin: 5px 0; color: #0A0A0A; font-size: 13px;"><strong>Item(s):</strong> ${itemsSummary}</p>
            <p style="margin: 5px 0; color: #0A0A0A; font-size: 13px;"><strong>Reason Provided:</strong> ${reason || 'Not specified'}</p>
            <p style="margin: 5px 0; color: #0A0A0A; font-size: 13px;"><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
          </div>

          <div style="background-color: #FAFAFA; border-left: 4px solid #0A0A0A; padding: 20px; margin: 30px 0;">
            <p style="margin: 0 0 10px 0; font-size: 11px; font-weight: bold; color: #0A0A0A; text-transform: uppercase; letter-spacing: 1px;">What Happens Next?</p>
            <p style="margin: 0; color: #4A4A4A; font-size: 13px; line-height: 1.6;">
              Please allow 24-48 hours for our team to process your request. If approved, you will receive a follow-up email with instructions on how to dispatch the item back to our atelier. As per our policy, monetary refunds are not provided; we process replacements exclusively.
            </p>
          </div>

          <p style="color: #4A4A4A; font-size: 12px; line-height: 1.6; text-align: center; margin-top: 40px;">
            Track the live status of your request directly through your Client Portal.
          </p>
          
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true, message: 'Return receipt sent successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error sending return receipt:', error);
    return NextResponse.json({ error: 'Failed to send return receipt' }, { status: 500 });
  }
}