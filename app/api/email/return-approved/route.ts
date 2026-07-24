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
      return NextResponse.json({ error: 'Missing required approval details' }, { status: 400 });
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

    // --- STRICT LUXURY EMAIL TEMPLATE ---
    const mailOptions = {
      from: `"Harisha Designers Client Care" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Action Required: Return Approved - Harisha Designers (#${orderId})`,
      html: `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background-color: #FAFAFA; border: 1px solid #EAEAEA;">
          
          <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="font-weight: 300; letter-spacing: 4px; text-transform: uppercase; color: #0A0A0A; margin: 0;">Harisha Designers</h1>
            <p style="font-size: 10px; letter-spacing: 2px; color: #888888; text-transform: uppercase; margin-top: 5px;">The Atelier</p>
          </div>

          <h2 style="font-weight: 300; letter-spacing: 2px; text-transform: uppercase; color: #0A3622; border-bottom: 1px solid #EAEAEA; padding-bottom: 15px;">
            Return Approved (Pending Inspection)
          </h2>
          
          <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6; margin-top: 30px;">
            Hello ${customerName || 'Client'},
          </p>
          <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6;">
            Your request for a replacement regarding order <strong>#${orderId}</strong> (${itemsSummary}) has been preliminarily approved. Please prepare the package for reverse pickup.
          </p>

          <div style="background-color: #FFFFFF; border: 1px solid #EAEAEA; border-left: 4px solid #0A3622; padding: 25px; margin: 30px 0;">
            <p style="margin: 0 0 15px 0; font-size: 11px; font-weight: bold; color: #0A0A0A; text-transform: uppercase; letter-spacing: 1.5px;">Mandatory Dispatch Protocols</p>
            <p style="color: #4A4A4A; font-size: 13px; line-height: 1.6;">Your replacement is strictly contingent upon passing our warehouse physical inspection. You must adhere to the following:</p>
            <ul style="color: #0A0A0A; font-size: 13px; line-height: 1.8; padding-left: 20px;">
              <li><strong>Original Tags:</strong> All security tags and brand labels must remain completely intact and uncut.</li>
              <li><strong>Pristine Condition:</strong> The garment must be unwashed, unworn, and entirely free of liquid damage, perfume, or makeup stains.</li>
              <li><strong>Original Packaging:</strong> The item must be securely packed in its original Atelier packaging bag and box.</li>
              <li><strong>Invoice:</strong> The original physical bill/invoice must be included inside the package.</li>
            </ul>
          </div>

          <div style="background-color: #FFF5F5; border: 1px solid #FEE2E2; border-left: 4px solid #DC2626; padding: 25px; margin: 30px 0;">
            <p style="margin: 0 0 10px 0; font-size: 11px; font-weight: bold; color: #DC2626; text-transform: uppercase; letter-spacing: 1px;">Legal Notice & Anti-Fraud Policy</p>
            <p style="margin: 0; color: #4A4A4A; font-size: 12px; line-height: 1.6;">
              Harisha Designers is committed to providing premium quality products to our clients. All returned items undergo a rigorous, camera-recorded forensic inspection upon arrival at our facility.<br><br>
              If we determine that a product has been <strong>intentionally damaged, altered, or manipulated</strong> to falsify a return claim:<br><br>
              1. Your exchange request will be permanently voided.<br>
              2. No monetary refunds or exchanges will be provided at any cost.<br>
              3. Your account will be permanently blacklisted from our network.<br><br>
              <strong>Furthermore, Harisha Designers reserves the strict right to initiate legal proceedings against individuals committing online order fraud under Section 415/420 of the Indian Penal Code (IPC) / Section 318 of the BNS (Cheating and Dishonestly Inducing Delivery of Property) and Section 66D of the Information Technology Act, 2000.</strong>
            </p>
          </div>

          <p style="color: #4A4A4A; font-size: 12px; line-height: 1.6; text-align: center; margin-top: 40px;">
            A courier executive will contact you shortly for the reverse pickup. Hand over the securely sealed package only.
          </p>
          
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true, message: 'Approval email sent successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error sending approval email:', error);
    return NextResponse.json({ error: 'Failed to send approval email' }, { status: 500 });
  }
}