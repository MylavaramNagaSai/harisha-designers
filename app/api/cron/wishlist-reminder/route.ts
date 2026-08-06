import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { collection, getDocs } from "firebase/firestore";

// Required to prevent Next.js from aggressively caching this route
export const dynamic = 'force-dynamic'; 

export async function GET(req: Request) {
  try {
    // --- 1. BANK-LEVEL SECURITY CHECK ---
    // If someone tries to hit this URL without the Vercel secret, block them.
    const authHeader = req.headers.get('authorization');
    if (process.env.NODE_ENV === 'production' && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized Access' }, { status: 401 });
    }

    // Dynamically import db to bypass strict static type checking
    const firebaseModule = await import("@/lib/firebase") as any;
    const db = firebaseModule.db;

    // --- 2. CONFIGURE EMAIL SERVER ---
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER, 
        pass: process.env.EMAIL_APP_PASSWORD, 
      },
    });

    // --- 3. FETCH ALL USERS FROM FIREBASE ---
    const usersSnapshot = await getDocs(collection(db, "users"));
    let emailsSent = 0;

    // --- 4. SWEEP THE DATABASE ---
    for (const userDoc of usersSnapshot.docs) {
      const userData = userDoc.data();
      const userEmail = userData.email;
      const customerName = userData.fullName || userData.name || "Client";

      if (!userEmail) continue;

      // Check if this specific user has items saved in their wishlist
      const wishlistRef = collection(db, "users", userDoc.id, "wishlist");
      const wishlistSnap = await getDocs(wishlistRef);

      if (wishlistSnap.empty) continue; // Skip users with empty wishlists

      // Grab all the items
      const wishlistItems = wishlistSnap.docs.map(doc => doc.data());

      // --- 5. BUILD THE DYNAMIC HTML GRID ---
      const itemsHtml = wishlistItems.map((item: any) => `
        <div style="border: 1px solid #EAEAEA; padding: 15px; text-align: center; margin-bottom: 10px;">
          <img src="${item.image}" alt="${item.name}" style="max-height: 120px; border-radius: 2px; margin-bottom: 10px; object-fit: cover;" />
          <h4 style="font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #0A0A0A; margin: 0 0 5px 0;">${item.name}</h4>
          <p style="font-size: 12px; font-weight: bold; color: #0A3622; margin: 0;">₹${Number(item.price).toLocaleString('en-IN')}</p>
        </div>
      `).join('');

      // --- 6. ASSEMBLE LUXURY EMAIL TEMPLATE ---
      const mailOptions = {
        from: `"Harisha Designers Atelier" <${process.env.EMAIL_USER}>`,
        to: userEmail,
        subject: `Your Curation Awaits, ${customerName}`,
        html: `
          <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background-color: #FAFAFA; border: 1px solid #EAEAEA;">
            
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="font-weight: 300; letter-spacing: 4px; text-transform: uppercase; color: #0A0A0A; margin: 0;">Harisha Designers</h1>
              <p style="font-size: 10px; letter-spacing: 2px; color: #888888; text-transform: uppercase; margin-top: 5px;">The Atelier</p>
            </div>
            
            <h2 style="font-weight: 300; text-transform: uppercase; text-align: center; color: #0A3622; letter-spacing: 2px; border-bottom: 1px solid #EAEAEA; padding-bottom: 15px;">
              Still thinking about it?
            </h2>
            
            <p style="text-align: center; color: #4A4A4A; font-size: 14px; line-height: 1.6; margin-top: 30px;">
              You have <strong>${wishlistItems.length} exclusive pieces</strong> waiting in your private wishlist. Secure your couture items before they run out of stock.
            </p>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 40px;">
              ${itemsHtml}
            </div>
            
            <div style="text-align: center; margin-top: 40px;">
              <a href="${process.env.NEXT_PUBLIC_BASE_URL || 'https://harishadesigners.com'}/account/wishlist" style="background-color: #0A3622; color: #FFFFFF; padding: 14px 28px; text-decoration: none; text-transform: uppercase; font-size: 10px; font-weight: bold; letter-spacing: 2px; display: inline-block; border-radius: 2px;">
                Review Wishlist
              </a>
            </div>
          </div>
        `
      };

      // Send the email
      await transporter.sendMail(mailOptions);
      emailsSent++;
    }

    return NextResponse.json({ 
      success: true, 
      message: `Sweep Complete. Digest emails sent to ${emailsSent} clients.` 
    }, { status: 200 });

  } catch (error) {
    console.error("Cron Error:", error);
    return NextResponse.json({ error: 'Failed to complete wishlist sweep' }, { status: 500 });
  }
}