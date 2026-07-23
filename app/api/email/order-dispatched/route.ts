import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { 
      email, 
      orderId, 
      customerName, 
      awb, 
      expectedDelivery, 
      items 
    } = body;

    if (!email || !orderId || !awb) {
      return NextResponse.json({ error: 'Missing required dispatch details' }, { status: 400 });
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

    const formattedETA = new Date(expectedDelivery).toLocaleDateString('en-IN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    const itemsSummary = items.map((item: any) => item.title || item.name || "Couture Piece").join(", ");

    // --- LUXURY EMAIL TEMPLATE WITH PROGRESS BAR ---
    const mailOptions = {
      from: `"Harisha Designers Logistics" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Your Order is on its way! - Harisha Designers (#${orderId})`,
      html: `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background-color: #FAFAFA; border: 1px solid #EAEAEA;">
          
          <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="font-weight: 300; letter-spacing: 4px; text-transform: uppercase; color: #0A0A0A; margin: 0;">Harisha Designers</h1>
            <p style="font-size: 10px; letter-spacing: 2px; color: #888888; text-transform: uppercase; margin-top: 5px;">The Atelier</p>
          </div>

          <h2 style="font-weight: 300; letter-spacing: 2px; text-transform: uppercase; color: #0A3622; border-bottom: 1px solid #EAEAEA; padding-bottom: 15px;">
            Order Dispatched
          </h2>
          
          <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6; margin-top: 30px;">
            Great news, ${customerName || 'Client'}! 
          </p>
          <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6;">
            Your bespoke order (<strong>${itemsSummary}</strong>) has been meticulously packaged and is now in transit.
          </p>

          <!-- GREEN PROGRESS BAR -->
          <div style="margin: 40px 0;">
            <div style="width: 100%; background-color: #EAEAEA; border-radius: 4px; height: 6px; position: relative;">
              <div style="width: 66%; background-color: #0A3622; height: 100%; border-radius: 4px;"></div>
            </div>
            <table width="100%" style="margin-top: 10px; font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">
              <tr>
                <td align="left" style="color: #888888;">Confirmed</td>
                <td align="center" style="color: #0A3622;">In Transit</td>
                <td align="right" style="color: #888888;">Delivered</td>
              </tr>
            </table>
          </div>

          <!-- TRACKING DETAILS -->
          <div style="background-color: #FFFFFF; border: 1px solid #0A3622; border-left: 4px solid #0A3622; padding: 25px; margin: 30px 0;">
            <p style="margin: 0 0 15px 0; font-size: 10px; color: #888888; text-transform: uppercase; letter-spacing: 1.5px;">Tracking Information</p>
            <p style="margin: 5px 0; color: #0A0A0A; font-size: 14px;"><strong>Logistics Partner:</strong> Delhivery Surface</p>
            <p style="margin: 5px 0; color: #0A0A0A; font-size: 14px;"><strong>AWB Number:</strong> ${awb}</p>
            <p style="margin: 5px 0; color: #0A0A0A; font-size: 14px;"><strong>Expected Delivery:</strong> ${formattedETA}</p>
            
            <div style="margin-top: 25px;">
              <a href="https://www.delhivery.com/tracking/?id=${awb}" style="background-color: #0A3622; color: #FFFFFF; text-decoration: none; padding: 12px 24px; font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; display: inline-block;">
                Track Package
              </a>
            </div>
          </div>

          <p style="color: #4A4A4A; font-size: 12px; line-height: 1.6; text-align: center; margin-top: 40px;">
            If you have any questions regarding your delivery, please contact our client care team.
          </p>
          
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true, message: 'Dispatch alert sent successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error sending dispatch alert:', error);
    return NextResponse.json({ error: 'Failed to send dispatch alert' }, { status: 500 });
  }
}