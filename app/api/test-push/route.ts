import { NextResponse } from 'next/server';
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

export async function GET() {
  try {
    const db = admin.firestore();
    const devicesSnap = await db.collection("admin_devices").get();
    const tokens = devicesSnap.docs.map(doc => doc.id);

    if (tokens.length === 0) {
      return NextResponse.json({ error: 'No registered devices found in Firestore.' }, { status: 404 });
    }

    // Send test notification to your device
    await admin.messaging().sendEachForMulticast({
      tokens,
      notification: {
        title: "Harisha Designers Test",
        body: "📥 Intakes: 2 | 📦 Due Today: 0 (Live Push Test Successful!)"
      }
    });

    return NextResponse.json({ success: true, message: `Push notification sent to ${tokens.length} device(s)!` });
  } catch (error) {
    console.error('Test Push Error:', error);
    return NextResponse.json({ error: 'Failed to send test push' }, { status: 500 });
  }
}