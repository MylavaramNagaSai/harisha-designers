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

// --- HELPER FUNCTION: Extracts A to Z details from Firestore Document ---
const generateDetailedOrderCard = (order: any) => {
  // 1. Client Details
  const name = order.customerName || order.customer || order.name || "Unknown Client";
  const phone = order.whatsapp || order.phone || order.contactNumber || "N/A";
  const firstOrderBadge = order.isFirstOrder ? `<span style="background-color: #fdf2f8; color: #db2777; border: 1px solid #fbcfe8; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: bold; margin-left: 8px; letter-spacing: 0.5px;">1ST ORDER</span>` : '';

  // 2. Timeline
  const intakeDate = order.intakeDate || (order.createdAt ? order.createdAt.split('T')[0] : "N/A");
  const deliveryDate = order.targetDelivery || order.deliveryDate || "N/A";

  // 3. Financials
  const total = Number(order.totalAmount ?? order.total ?? order.grandTotal ?? 0);
  const advance = Number(order.advancePaid ?? order.advance ?? 0);
  const pending = total - advance;

  // 4. Production & Specs
  const artisan = order.artisan || order.assignedArtisan || "PENDING ASSIGNMENT";
  const artisanContact = order.artisanContact || order.artisanPhone || "+91";
  const specs = order.designSpecifications || order.designSpecs || order.specifications || order.notes || order.description || "No specific design details provided.";
  const measurements = order.measurements || order.size || order.dimensions || null;

  // 5. Build the Bill Breakdown Table exhaustively
  let itemsArray: any[] = [];
  if (Array.isArray(order.billBreakdown)) itemsArray = order.billBreakdown;
  else if (Array.isArray(order.items)) itemsArray = order.items;
  else if (Array.isArray(order.billItems)) itemsArray = order.billItems;
  else if (typeof order.billBreakdown === 'string') {
    try { itemsArray = JSON.parse(order.billBreakdown); } catch(e) {}
  }

  let itemsHtml = '';
  if (itemsArray.length > 0) {
    itemsHtml = `<table style="width: 100%; font-size: 12px; color: #444; border-collapse: collapse; margin-top: 5px;">`;
    itemsArray.forEach((item: any) => {
      const itemName = typeof item === 'string' ? item : (item.name || item.description || item.itemName || "Item");
      const itemPrice = typeof item === 'string' ? '' : Number(item.price || item.amount || item.cost || 0).toLocaleString('en-IN');
      itemsHtml += `
        <tr>
          <td style="padding: 6px 0; border-bottom: 1px solid #f0f0f0;">${itemName}</td>
          <td style="padding: 6px 0; border-bottom: 1px solid #f0f0f0; text-align: right; font-weight: 500;">₹${itemPrice}</td>
        </tr>`;
    });
    itemsHtml += `</table>`;
  } else {
    itemsHtml = `<p style="font-size: 12px; color: #888; font-style: italic; margin: 5px 0;">No bill breakdown registered.</p>`;
  }

  // 6. Look for Reference Images
  let imagesHtml = '';
  const references = order.designReferences || order.images || order.referenceImages || [];
  if (Array.isArray(references) && references.length > 0) {
    imagesHtml = `
      <div style="margin-top: 12px;">
        <p style="margin: 0 0 4px 0; font-size: 10px; font-weight: bold; color: #888; text-transform: uppercase; letter-spacing: 1px;">Design References</p>
        <div style="display: flex; gap: 8px;">
          ${references.map(img => typeof img === 'string' ? `<img src="${img}" style="width: 45px; height: 45px; object-fit: cover; border-radius: 4px; border: 1px solid #ddd;" />` : '').join('')}
        </div>
      </div>
    `;
  }

  return `
    <div style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 18px; margin-bottom: 24px; background-color: #fafafa; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
      
      <!-- HEADER -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #e5e7eb; padding-bottom: 12px; margin-bottom: 12px;">
        <h4 style="margin: 0; color: #0A0A0A; font-size: 16px; text-transform: uppercase; display: flex; align-items: center;">
          👤 ${name} ${firstOrderBadge}
        </h4>
        <span style="background-color: ${order.status === 'Delivered' ? '#dcfce7' : '#fee2e2'}; color: ${order.status === 'Delivered' ? '#166534' : '#991b1b'}; padding: 4px 10px; border-radius: 4px; font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px;">
          ${order.status || 'PENDING'}
        </span>
      </div>
      
      <!-- CORE DETAILS -->
      <table style="width: 100%; font-size: 13px; color: #333; margin-bottom: 12px; border-collapse: collapse;">
        <tr>
          <td style="padding: 3px 0;"><strong>🆔 Order ID:</strong> #${order.id}</td>
          <td style="padding: 3px 0; text-align: right;"><strong>📞 Contact:</strong> ${phone}</td>
        </tr>
        <tr>
          <td style="padding: 3px 0;"><strong>📅 Intake:</strong> ${intakeDate}</td>
          <td style="padding: 3px 0; text-align: right; color: #ea580c;"><strong>🎯 Due:</strong> ${deliveryDate}</td>
        </tr>
      </table>

      <!-- PRODUCTION TRACKING -->
      <div style="background-color: #f3f4f6; border-radius: 4px; padding: 10px; margin-bottom: 14px; font-size: 12px;">
        <span style="color: #666; font-weight: bold; text-transform: uppercase; font-size: 10px; letter-spacing: 1px; display: block; margin-bottom: 4px;">Production Tracking</span>
        <strong style="color: #111;">Artisan:</strong> ${artisan} &nbsp;|&nbsp; <strong style="color: #111;">Contact:</strong> ${artisanContact}
      </div>
      
      <!-- SPECS & MEASUREMENTS -->
      <div style="margin-top: 12px;">
        <p style="margin: 0 0 4px 0; font-size: 10px; font-weight: bold; color: #888; text-transform: uppercase; letter-spacing: 1px;">Design Specifications</p>
        <div style="background-color: #fff; border: 1px solid #e5e7eb; padding: 10px; border-radius: 4px; font-size: 13px; color: #111; white-space: pre-wrap;">${specs}</div>
      </div>

      ${measurements ? `
      <div style="margin-top: 12px;">
        <p style="margin: 0 0 4px 0; font-size: 10px; font-weight: bold; color: #888; text-transform: uppercase; letter-spacing: 1px;">Measurements</p>
        <div style="background-color: #fff; border: 1px dashed #cbd5e1; padding: 10px; border-radius: 4px; font-size: 12px; color: #444; white-space: pre-wrap;">${measurements}</div>
      </div>` : ''}

      ${imagesHtml}

      <!-- BILLING -->
      <div style="margin-top: 16px;">
        <p style="margin: 0 0 4px 0; font-size: 10px; font-weight: bold; color: #888; text-transform: uppercase; letter-spacing: 1px;">Bill Breakdown</p>
        <div style="background-color: #fff; border: 1px solid #e5e7eb; padding: 10px; border-radius: 4px;">
          ${itemsHtml}
        </div>
      </div>

      <!-- TOTALS -->
      <div style="margin-top: 14px; padding-top: 14px; border-top: 1px dashed #cbd5e1; font-size: 14px; text-align: right; background-color: #f8fafc; padding: 10px; border-radius: 4px;">
        <span style="color: #64748b;">Total: <strong style="color: #0f172a; font-size: 15px;">₹${total.toLocaleString('en-IN')}</strong></span> &nbsp;&nbsp;|&nbsp;&nbsp; 
        <span style="color: #64748b;">Advance: <strong style="color: #16a34a;">₹${advance.toLocaleString('en-IN')}</strong></span> &nbsp;&nbsp;|&nbsp;&nbsp; 
        <span style="color: #64748b;">Pending: <strong style="color: #dc2626; font-size: 15px;">₹${pending.toLocaleString('en-IN')}</strong></span>
      </div>
    </div>
  `;
};

export async function GET() {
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
          title: `Atelier ${timeGreeting} Alert (TEST)`,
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
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 650px; margin: 0 auto; padding: 20px; background-color: #ffffff;">
        <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #0A0A0A; padding-bottom: 15px;">
          <h2 style="color: #0A0A0A; text-transform: uppercase; letter-spacing: 4px; margin-bottom: 5px; font-size: 22px;">Bespoke Atelier</h2>
          <h3 style="color: #ea580c; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 5px; font-size: 16px;">${timeGreeting} Dispatch</h3>
          <p style="color: #666; font-size: 13px; margin-top: 5px;">Generated for: <strong>${today}</strong></p>
        </div>
    `;

    // Today's Deliveries 
    htmlContent += `<h3 style="color: #ea580c; text-transform: uppercase; font-size: 15px; letter-spacing: 1px; border-bottom: 2px solid #ea580c; padding-bottom: 5px;">📦 Deliveries Due Today (${todayDeliveries.length})</h3>`;
    if (todayDeliveries.length === 0) {
      htmlContent += `<p style="color: #888; font-style: italic; margin-bottom: 30px; background: #f9fafb; padding: 15px; border-radius: 4px; text-align: center;">All caught up! No active deliveries pending for today.</p>`;
    } else {
      htmlContent += todayDeliveries.map(generateDetailedOrderCard).join('');
    }

    // Tomorrow's Deliveries
    htmlContent += `<h3 style="color: #2563eb; text-transform: uppercase; font-size: 15px; letter-spacing: 1px; border-bottom: 2px solid #2563eb; padding-bottom: 5px; margin-top: 40px;">🚀 Scheduled For Tomorrow - ${tomorrow} (${tomorrowDeliveries.length})</h3>`;
    if (tomorrowDeliveries.length === 0) {
      htmlContent += `<p style="color: #888; font-style: italic; background: #f9fafb; padding: 15px; border-radius: 4px; text-align: center;">No active deliveries scheduled for tomorrow yet.</p>`;
    } else {
      htmlContent += tomorrowDeliveries.map(generateDetailedOrderCard).join('');
    }

    htmlContent += `
        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eaeaea; text-align: center;">
          <p style="font-size: 11px; color: #999; text-transform: uppercase; letter-spacing: 1px;">Harisha Designers Internal Security System</p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"Harisha Admin" <${process.env.EMAIL_USER}>`, 
      to: process.env.EMAIL_USER,                          
      subject: `🚨 [TEST] Atelier ${timeGreeting} Report - ${todayDeliveries.length} Due Today`,
      html: htmlContent,
    });

    return NextResponse.json({ success: true, message: "A to Z Test Email sent successfully! Check your inbox." }, { status: 200 });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Failed to dispatch test report' }, { status: 500 });
  }
}