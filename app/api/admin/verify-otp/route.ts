import { NextResponse } from 'next/server';
import * as admin from 'firebase-admin';

export const dynamic = 'force-dynamic';

function initFirebaseAdmin() {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });
  }
}

export async function POST(request: Request) {
  try {
    initFirebaseAdmin();
    const { otp } = await request.json();
    const auth = admin.auth();
    const db = admin.firestore();

    if (!otp || otp.length !== 6) {
      return NextResponse.json({ success: false, error: "Invalid OTP format." }, { status: 400 });
    }

    // 1. Get the current OTP from Firestore
    const otpDoc = await db.collection('admin_auth').doc('current_otp').get();
    
    if (!otpDoc.exists) {
      return NextResponse.json({ success: false, error: "No active OTP request found." }, { status: 400 });
    }

    const otpData = otpDoc.data()!;

    // 2. Validate Code & Expiration
    if (Date.now() > otpData.expiresAt) {
      await db.collection('admin_auth').doc('current_otp').delete();
      return NextResponse.json({ success: false, error: "OTP has expired. Please request a new one." }, { status: 400 });
    }

    if (otpData.code !== otp) {
      return NextResponse.json({ success: false, error: "Incorrect OTP. Access Denied." }, { status: 401 });
    }

    // 3. OTP is Valid! Delete it so it can't be reused.
    await db.collection('admin_auth').doc('current_otp').delete();

    // 4. Ensure the Admin User exists in Firebase Auth
    const ADMIN_EMAIL = "support@harishadesigners.com";
    let adminUser;
    
    try {
      adminUser = await auth.getUserByEmail(ADMIN_EMAIL);
    } catch (e) {
      // If the user doesn't exist yet, create them seamlessly
      adminUser = await auth.createUser({
        email: ADMIN_EMAIL,
        emailVerified: true,
        displayName: "System Admin"
      });
    }

    // 5. Generate a Custom Token to log the frontend in
    const customToken = await auth.createCustomToken(adminUser.uid);

    return NextResponse.json({ success: true, token: customToken });
  } catch (error: any) {
    console.error("Verify OTP Error:", error);
    return NextResponse.json({ success: false, error: "Verification failed." }, { status: 500 });
  }
}