import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import * as admin from 'firebase-admin';

// Initialize Firebase Admin securely for serverless architecture
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      // .replace fixes the Vercel literal \n parsing issue in private keys
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

export async function GET(req: Request) {
  // Ensure this request is only triggered by Vercel Cron using the secure CRON_SECRET
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    const db = admin.firestore();

    const snapshot = await db.collection("custom_orders").get();
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];

    // --- FORCE IST DATE CALCULATION FOR TODAY & TOMORROW ---
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    
    const istTodayDate = new Date(now.getTime() + istOffset);
    const today = istTodayDate.toISOString().split('T')[0];

    const istTomorrowDate = new Date(istTodayDate.getTime() + (24 * 60 * 60 * 1000));
    const tomorrow = istTomorrowDate.toISOString().split('T')[0];

    // Filter Data for Categories
    const todayIntakes = data.filter(o => {
      const iDate = o.intakeDate || (o.createdAt ? o.createdAt.split('T')[0] : "");
      return iDate === today;
    });

    const todayDeliveries = data.filter(o => {
      const tDate = o.targetDelivery || o.deliveryDate;
      return tDate === today && o.status !== "Delivered";
    });

    const tomorrowDeliveries = data.filter(o => {
      const tDate = o.targetDelivery || o.deliveryDate;
      return tDate === tomorrow && o.status !== "Delivered";
    });

    // ===============================================
    // 1. TRIGGER BACKGROUND BROWSER PUSH NOTIFICATION
    // ===============================================
    const devicesSnap = await db.collection("admin_devices").get();
    const tokens = devicesSnap.docs.map(doc => doc.id);

    if (tokens.length > 0) {
      await admin.messaging().sendEachForMulticast({
        tokens,
        notification: {
          title: "Daily Atelier Report",
          body: `📥 Intakes: ${todayIntakes.length} | 📦 Due Today: ${todayDeliveries.length} | 🚀 Tomorrow: ${tomorrowDeliveries.length}`
        }
      }).catch(err => console.error("FCM Push Error:", err));
    }

    // ===============================================
    // 2. DISPATCH FULL HTML EMAIL
    // ===============================================
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465, 
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,         
        pass: process.env.EMAIL_APP_PASSWORD, 
      },
    });

    let htmlContent = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 8px;">
        <h2 style="color: #0A0A0A; text-transform: uppercase; letter-spacing: 2px;">Daily Atelier Report</h2>
        <p style="color: #666; font-size: 14px;">Report generated for: <strong>${today}</strong></p>
        <hr style="border: 0; border-top: 1px solid #eaeaea; margin: 20px 0;" />
    `;

    // Today's Deliveries Section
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

    // Tomorrow's Deliveries Section
    htmlContent += `<h3 style="color: #1d4ed8; text-transform: uppercase; font-size: 14px; letter-spacing: 1px;">🚀 Deliveries Scheduled For Tomorrow - ${tomorrow} (${tomorrowDeliveries.length})</h3>`;
    if (tomorrowDeliveries.length === 0) {
      htmlContent += `<p style="color: #888; font-style: italic;">No orders are scheduled for delivery tomorrow.</p>`;
    } else {
      htmlContent += `<ul style="padding-left: 20px;">`;
      tomorrowDeliveries.forEach(order => {
        const name = order.customerName || order.customer || "Unknown Client";
        htmlContent += `<li style="margin-bottom: 10px; color: #333;"><strong>${name}</strong> (ID: #${order.id.slice(0,8)}) - Status: ${order.status || 'Pending'}</li>`;
      });
      htmlContent += `</ul>`;
    }

    htmlContent += `<hr style="border: 0; border-top: 1px dotted #eaeaea; margin: 20px 0;" />`;

    // New Intakes Section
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
      from: `"Harisha Admin" <${process.env.EMAIL_USER}>`, 
      to: process.env.EMAIL_USER,                          
      subject: `Daily Atelier Report - ${today}`,
      html: htmlContent,
    });

    return NextResponse.json({ success: true, message: 'Daily report with push notifications and tomorrow deliveries dispatched successfully.' }, { status: 200 });

  } catch (error) {
    console.error('Email API Error:', error);
    return NextResponse.json({ error: 'Failed to dispatch daily report' }, { status: 500 });
  }
}