import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { 
      email, 
      orderId, 
      customerName, 
      items, 
      totalAmount, 
      shippingCost, 
      paymentMethod, 
      shippingAddress 
    } = body;

    if (!email || !orderId) {
      return NextResponse.json({ error: 'Missing required order details' }, { status: 400 });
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

    // Generate the HTML for the ordered items dynamically
    const itemsHtml = items.map((item: any) => `
      <div style="display: flex; justify-content: space-between; padding: 15px 0; border-bottom: 1px solid #EAEAEA;">
        <div style="max-width: 70%;">
          <p style="margin: 0; font-size: 12px; font-weight: bold; color: #0A0A0A; text-transform: uppercase; letter-spacing: 1px;">${item.title || item.name}</p>
          <p style="margin: 5px 0 0 0; font-size: 11px; color: #888888; text-transform: uppercase; letter-spacing: 0.5px;">
            Size: ${item.size || 'STD'} | Shade: ${item.color || item.shade || 'Standard'} | Qty: ${item.quantity || 1}
          </p>
        </div>
        <div style="text-align: right;">
          <p style="margin: 0; font-size: 12px; font-weight: bold; color: #0A0A0A;">₹${Number(item.price * (item.quantity || 1)).toLocaleString('en-IN')}</p>
        </div>
      </div>
    `).join('');

    // --- LUXURY EMAIL TEMPLATE ---
    const mailOptions = {
      from: `"Harisha Designers" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Order Confirmation - Harisha Designers (#${orderId})`,
      html: `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background-color: #FAFAFA; border: 1px solid #EAEAEA;">
          
          <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="font-weight: 300; letter-spacing: 4px; text-transform: uppercase; color: #0A0A0A; margin: 0;">Harisha Designers</h1>
            <p style="font-size: 10px; letter-spacing: 2px; color: #888888; text-transform: uppercase; margin-top: 5px;">The Atelier</p>
          </div>

          <h2 style="font-weight: 300; letter-spacing: 2px; text-transform: uppercase; color: #0A0A0A; border-bottom: 1px solid #EAEAEA; padding-bottom: 15px;">
            Order Confirmed
          </h2>
          
          <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6; margin-top: 30px;">
            Dear ${customerName || 'Client'},
          </p>
          <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6;">
            Thank you for your purchase. We have successfully received your order and our atelier is now preparing it for dispatch. 
          </p>

          <div style="background-color: #FFFFFF; border: 1px solid #EAEAEA; padding: 25px; margin: 30px 0;">
            <p style="margin: 0 0 15px 0; font-size: 10px; color: #888888; text-transform: uppercase; letter-spacing: 1.5px;">Order Details</p>
            <p style="margin: 5px 0; color: #0A0A0A; font-size: 13px;"><strong>Order ID:</strong> ${orderId}</p>
            <p style="margin: 5px 0; color: #0A0A0A; font-size: 13px;"><strong>Payment Method:</strong> ${paymentMethod}</p>
            <p style="margin: 5px 0; color: #0A0A0A; font-size: 13px;"><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
            
            <div style="margin-top: 25px; border-top: 1px solid #EAEAEA;">
              ${itemsHtml}
            </div>

            <div style="margin-top: 20px; text-align: right;">
              <p style="margin: 5px 0; font-size: 12px; color: #4A4A4A;">Subtotal: ₹${Number(totalAmount - shippingCost).toLocaleString('en-IN')}</p>
              <p style="margin: 5px 0; font-size: 12px; color: #4A4A4A;">Shipping: ₹${Number(shippingCost).toLocaleString('en-IN')}</p>
              <p style="margin: 10px 0 0 0; font-size: 16px; font-weight: bold; color: #0A0A0A; border-top: 1px solid #EAEAEA; padding-top: 10px;">
                Total: ₹${Number(totalAmount).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div style="background-color: #FFFFFF; border: 1px solid #EAEAEA; padding: 25px; margin: 30px 0;">
            <p style="margin: 0 0 15px 0; font-size: 10px; color: #888888; text-transform: uppercase; letter-spacing: 1.5px;">Delivery Destination</p>
            <p style="margin: 3px 0; color: #0A0A0A; font-size: 13px; text-transform: uppercase;">${shippingAddress?.fullName || customerName}</p>
            <p style="margin: 3px 0; color: #0A0A0A; font-size: 13px; text-transform: uppercase;">${shippingAddress?.houseNumber || ''}, ${shippingAddress?.street || ''}</p>
            <p style="margin: 3px 0; color: #0A0A0A; font-size: 13px; text-transform: uppercase;">${shippingAddress?.district || shippingAddress?.city || ''}, ${shippingAddress?.pincode || ''}</p>
            <p style="margin: 3px 0; color: #0A0A0A; font-size: 13px; text-transform: uppercase;">Ph: +91 ${shippingAddress?.mobileNumber || ''}</p>
          </div>

          <p style="color: #4A4A4A; font-size: 12px; line-height: 1.6; text-align: center; margin-top: 40px;">
            You will receive another update with tracking details once your order has been dispatched.
          </p>
          
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true, message: 'Receipt sent successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error sending order confirmation:', error);
    return NextResponse.json({ error: 'Failed to send receipt' }, { status: 500 });
  }
}