import { NextResponse } from 'next/server';
import { collection, getDocs } from "firebase/firestore";
import nodemailer from 'nodemailer';

export async function GET(req: Request) {
  // Ensure this request is only triggered by Vercel Cron using the secure CRON_SECRET
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    // Dynamically import db to bypass strict static type checking
    const firebaseModule = await import("@/lib/firebase") as any;
    const db = firebaseModule.db;

    const snapshot = await getDocs(collection(db, "custom_orders"));
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];

    // Calculate Today's Date
    const today = new Date().toISOString().split('T')[0];

    // Filter data for Today's Intakes and Today's Deliveries
    const todayIntakes = data.filter(o => {
      const iDate = o.intakeDate || (o.createdAt ? o.createdAt.split('T')[0] : "");
      return iDate === today;
    });

    const todayDeliveries = data.filter(o => {
      const tDate = o.targetDelivery || o.deliveryDate;
      return tDate === today && o.status !== "Delivered";
    });

    // 1. Configure Nodemailer with your EXACT .env variables
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com', // Forced to Gmail for App Passwords
      port: 465, 
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,         // Perfectly matches your .env
        pass: process.env.EMAIL_APP_PASSWORD, // Perfectly matches your .env
      },
    });

    // 2. Build the Email HTML Content
    let htmlContent = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 8px;">
        <h2 style="color: #0A0A0A; text-transform: uppercase; letter-spacing: 2px;">Daily Atelier Report</h2>
        <p style="color: #666; font-size: 14px;">Report generated for: <strong>${today}</strong></p>
        <hr style="border: 0; border-top: 1px solid #eaeaea; margin: 20px 0;" />
    `;

    // Deliveries Section
    htmlContent += `<h3 style="color: #0A3622; text-transform: uppercase; font-size: 14px; letter-spacing: 1px;">📦 Deliveries Due Today (${todayDeliveries.length})</h3>`;
    if (todayDeliveries.length === 0) {
      htmlContent += `<p style="color: #888; font-style: italic;">No orders are scheduled for delivery today.</p>`;
    } else {
      htmlContent += `<ul style="padding-left: 20px;">`;
      todayDeliveries.forEach(order => {
        const name = order.customerName || order.customer || "Unknown Client";
        htmlContent += `<li style="margin-bottom: 10px; color: #333;"><strong>${name}</strong> (ID: #${order.id.slice(0,8)}) - Status: ${order.status || 'Pending'}</li>`;
      });
      htmlContent += `</ul>`;
    }

    htmlContent += `<hr style="border: 0; border-top: 1px dotted #eaeaea; margin: 20px 0;" />`;

    // Intakes Section
    htmlContent += `<h3 style="color: #0A0A0A; text-transform: uppercase; font-size: 14px; letter-spacing: 1px;">📝 New Intakes Today (${todayIntakes.length})</h3>`;
    if (todayIntakes.length === 0) {
      htmlContent += `<p style="color: #888; font-style: italic;">No new bespoke orders were taken today.</p>`;
    } else {
      htmlContent += `<ul style="padding-left: 20px;">`;
      todayIntakes.forEach(order => {
        const name = order.customerName || order.customer || "Unknown Client";
        const total = order.totalAmount ?? order.total ?? 0;
        htmlContent += `<li style="margin-bottom: 10px; color: #333;"><strong>${name}</strong> (ID: #${order.id.slice(0,8)}) - Total: ₹${total.toLocaleString('en-IN')}</li>`;
      });
      htmlContent += `</ul>`;
    }

    htmlContent += `
        <hr style="border: 0; border-top: 1px solid #eaeaea; margin: 20px 0;" />
        <p style="font-size: 12px; color: #999; text-align: center;">Automated by Harisha Designers Internal System</p>
      </div>
    `;

    // 3. Dispatch the Email to the Admin
    await transporter.sendMail({
      from: `"Harisha Admin" <${process.env.EMAIL_USER}>`, // Sent from support@
      to: process.env.EMAIL_USER,                          // Delivered to support@
      subject: `Daily Atelier Report - ${today}`,
      html: htmlContent,
    });

    return NextResponse.json({ success: true, message: 'Daily report dispatched successfully.' }, { status: 200 });

  } catch (error) {
    console.error('Email API Error:', error);
    return NextResponse.json({ error: 'Failed to dispatch daily report' }, { status: 500 });
  }
}