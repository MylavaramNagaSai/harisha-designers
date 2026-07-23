import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { 
      email, 
      orderId, 
      customerName, 
      items 
    } = body;

    if (!email || !orderId) {
      return NextResponse.json({ error: 'Missing required delivery details' }, { status: 400 });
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

    // --- LUXURY EMAIL TEMPLATE WITH 100% FULL PROGRESS BAR ---
    const mailOptions = {
      from: `"Harisha Designers Logistics" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Delivered: Your Harisha Designers Order (#${orderId})`,
      html: `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background-color: #FAFAFA; border: 1px solid #EAEAEA;">
          
          <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="font-weight: 300; letter-spacing: 4px; text-transform: uppercase; color: #0A0A0A; margin: 0;">Harisha Designers</h1>
            <p style="font-size: 10px; letter-spacing: 2px; color: #888888; text-transform: uppercase; margin-top: 5px;">The Atelier</p>
          </div>

          <h2 style="font-weight: 300; letter-spacing: 2px; text-transform: uppercase; color: #0A3622; border-bottom: 1px solid #EAEAEA; padding-bottom: 15px;">
            Package Delivered
          </h2>
          
          <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6; margin-top: 30px;">
            Hello ${customerName || 'Client'},
          </p>
          <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6;">
            We are pleased to inform you that your bespoke order (<strong>${itemsSummary}</strong>) has been successfully delivered to your destination.
          </p>

          <!-- GREEN PROGRESS BAR (100% COMPLETE) -->
          <div style="margin: 40px 0;">
            <div style="width: 100%; background-color: #EAEAEA; border-radius: 4px; height: 6px; position: relative;">
              <div style="width: 100%; background-color: #0A3622; height: 100%; border-radius: 4px;"></div>
            </div>
            <table width="100%" style="margin-top: 10px; font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">
              <tr>
                <td align="left" style="color: #888888;">Confirmed</td>
                <td align="center" style="color: #888888;">In Transit</td>
                <td align="right" style="color: #0A3622;">Delivered</td>
              </tr>
            </table>
          </div>

          <div style="background-color: #FFFFFF; border: 1px solid #EAEAEA; padding: 25px; margin: 30px 0; text-align: center;">
            <p style="margin: 0; color: #0A0A0A; font-size: 14px; font-style: italic;">
              "We hope this piece brings as much joy to you as it brought us in creating it."
            </p>
          </div>

          <p style="color: #4A4A4A; font-size: 12px; line-height: 1.6; text-align: center; margin-top: 40px;">
            If you have any feedback or require assistance with returns/exchanges, please visit your Client Portal or contact our care team.
          </p>
          
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true, message: 'Delivery alert sent successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error sending delivery alert:', error);
    return NextResponse.json({ error: 'Failed to send delivery alert' }, { status: 500 });
  }
}