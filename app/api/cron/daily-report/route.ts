import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

// --- HELPER FUNCTION: Generates A-Z Detailed HTML Card for an Order ---
const generateDetailedOrderCard = (order: any) => {
  const name = order.customerName || order.customer || "Unknown Client";
  const phone = order.whatsapp || order.phone || "N/A";
  const total = Number(order.totalAmount ?? order.total ?? 0);
  const advance = Number(order.advancePaid ?? order.advance ?? 0);
  const pending = total - advance;
  
  const specs = order.designSpecifications || order.specs || "No specific design details provided.";
  const artisan = order.artisan || "PENDING ASSIGNMENT";
  
  // Extract Bill Breakdown
  const itemsArray = order.items || order.billBreakdown || [];
  let itemsHtml = '';
  if (itemsArray.length > 0) {
    itemsHtml = `<table style="width: 100%; font-size: 12px; color: #444; border-collapse: collapse; margin-top: 5px;">`;
    itemsArray.forEach((item: any) => {
      const itemName = item.name || item.description || "Item";
      const itemPrice = Number(item.price || item.amount || 0).toLocaleString('en-IN');
      itemsHtml += `
        <tr>
          <td style="padding: 4px 0; border-bottom: 1px solid #f0f0f0;">${itemName}</td>
          <td style="padding: 4px 0; border-bottom: 1px solid #f0f0f0; text-align: right;">₹${itemPrice}</td>
        </tr>`;
    });
    itemsHtml += `</table>`;
  } else {
    itemsHtml = `<p style="font-size: 12px; color: #888; font-style: italic; margin: 5px 0;">No bill breakdown available.</p>`;
  }

  return `
    <div style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-bottom: 20px; background-color: #FAF8F5;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; margin-bottom: 10px;">
        <h4 style="margin: 0; color: #0A0A0A; font-size: 16px; text-transform: uppercase;">👤 ${name}</h4>
        <span style="background-color: ${order.status === 'Delivered' ? '#dcfce7' : '#fee2e2'}; color: ${order.status === 'Delivered' ? '#166534' : '#991b1b'}; padding: 4px 8px; border-radius: 4px; font-size: 10px; font-weight: bold; text-transform: uppercase;">
          ${order.status || 'PENDING'}
        </span>
      </div>
      
      <p style="margin: 4px 0; font-size: 13px; color: #333;"><strong>🆔 Order ID:</strong> #${order.id}</p>
      <p style="margin: 4px 0; font-size: 13px; color: #333;"><strong>📞 Contact:</strong> ${phone}</p>
      <p style="margin: 4px 0; font-size: 13px; color: #333;"><strong>🧵 Artisan Assigned:</strong> ${artisan}</p>
      
      <div style="margin-top: 12px;">
        <p style="margin: 0 0 4px 0; font-size: 11px; font-weight: bold; color: #666; text-transform: uppercase; letter-spacing: 1px;">Design Specifications</p>
        <div style="background-color: #fff; border: 1px solid #e5e7eb; padding: 10px; border-radius: 4px; font-size: 13px; color: #333; white-space: pre-wrap;">${specs}</div>
      </div>

      <div style="margin-top: 12px;">
        <p style="margin: 0 0 4px 0; font-size: 11px; font-weight: bold; color: #666; text-transform: uppercase; letter-spacing: 1px;">Bill Breakdown</p>
        <div style="background-color: #fff; border: 1px solid #e5e7eb; padding: 10px; border-radius: 4px;">
          ${itemsHtml}
        </div>
      </div>

      <div style="margin-top: 12px; padding-top: 12px; border-top: 1px dashed #ccc; font-size: 13px; text-align: right;">
        <span style="color: #666;">Total: <strong style="color: #0A0A0A;">₹${total.toLocaleString('en-IN')}</strong></span> &nbsp;|&nbsp; 
        <span style="color: #666;">Advance: <strong style="color: #0A3622;">₹${advance.toLocaleString('en-IN')}</strong></span> &nbsp;|&nbsp; 
        <span style="color: #666;">Pending: <strong style="color: #dc2626;">₹${pending.toLocaleString('en-IN')}</strong></span>
      </div>
    </div>
  `;
};

export async function GET(req: Request) {
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    const db = admin.firestore();
    const snapshot = await db.collection("custom_orders").get();
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];

    // Calculate IST Time exactly
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istTodayDate = new Date(now.getTime() + istOffset);
    const today = istTodayDate.toISOString().split('T')[0];

    const istTomorrowDate = new Date(istTodayDate.getTime() + (24 * 60 * 60 * 1000));
    const tomorrow = istTomorrowDate.toISOString().split('T')[0];

    const currentHourIST = istTodayDate.getHours();
    let timeGreeting = "Morning";
    if (currentHourIST >= 12 && currentHourIST < 17) timeGreeting = "Afternoon";
    else if (currentHourIST >= 17) timeGreeting = "Evening";

    // Filter Data
    const todayDeliveries = data.filter(o => (o.targetDelivery || o.deliveryDate) === today && o.status !== "Delivered");
    const tomorrowDeliveries = data.filter(o => (o.targetDelivery || o.deliveryDate) === tomorrow && o.status !== "Delivered");

    // 1. Send Background Push
    const devicesSnap = await db.collection("admin_devices").get();
    const tokens = devicesSnap.docs.map(doc => doc.id);
    if (tokens.length > 0) {
      await admin.messaging().sendEachForMulticast({
        tokens,
        notification: {
          title: `Atelier ${timeGreeting} Alert`,
          body: `📦 Due Today: ${todayDeliveries.length} | 🚀 Tomorrow: ${tomorrowDeliveries.length}`
        }
      }).catch(console.error);
    }

    // 2. Dispatch Email
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465, 
      secure: true,
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_APP_PASSWORD },
    });

    let htmlContent = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 650px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h2 style="color: #0A0A0A; text-transform: uppercase; letter-spacing: 3px; margin-bottom: 5px;">Atelier ${timeGreeting} Alert</h2>
          <p style="color: #666; font-size: 14px; margin-top: 0;">Automated Dispatch: <strong>${today}</strong></p>
        </div>
    `;

    // Today's Deliveries 
    htmlContent += `<h3 style="color: #ea580c; text-transform: uppercase; font-size: 15px; letter-spacing: 1px; border-bottom: 2px solid #ea580c; padding-bottom: 5px;">📦 Deliveries Due Today (${todayDeliveries.length})</h3>`;
    if (todayDeliveries.length === 0) {
      htmlContent += `<p style="color: #888; font-style: italic; margin-bottom: 30px;">All caught up! No active deliveries pending for today.</p>`;
    } else {
      htmlContent += todayDeliveries.map(generateDetailedOrderCard).join('');
    }

    // Tomorrow's Deliveries
    htmlContent += `<h3 style="color: #2563eb; text-transform: uppercase; font-size: 15px; letter-spacing: 1px; border-bottom: 2px solid #2563eb; padding-bottom: 5px; margin-top: 40px;">🚀 Deliveries For Tomorrow - ${tomorrow} (${tomorrowDeliveries.length})</h3>`;
    if (tomorrowDeliveries.length === 0) {
      htmlContent += `<p style="color: #888; font-style: italic;">No active deliveries scheduled for tomorrow yet.</p>`;
    } else {
      htmlContent += tomorrowDeliveries.map(generateDetailedOrderCard).join('');
    }

    htmlContent += `
        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eaeaea; text-align: center;">
          <p style="font-size: 11px; color: #999; text-transform: uppercase; letter-spacing: 1px;">Harisha Designers • Secure Automated System</p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"Harisha Admin" <${process.env.EMAIL_USER}>`, 
      to: process.env.EMAIL_USER,                          
      subject: `🚨 Atelier ${timeGreeting} Alert - ${todayDeliveries.length} Due Today`,
      html: htmlContent,
    });

    return NextResponse.json({ success: true }, { status: 200 });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Failed to dispatch report' }, { status: 500 });
  }
}