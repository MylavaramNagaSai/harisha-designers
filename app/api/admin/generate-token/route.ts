import { NextResponse } from 'next/server';
import * as admin from 'firebase-admin';

// Initialize Firebase Admin securely
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ success: false, message: "Email required." }, { status: 400 });
    }

    // Lookup the user by their verified email
    const user = await admin.auth().getUserByEmail(email);
    
    // Mint a secure custom login token
    const token = await admin.auth().createCustomToken(user.uid);

    return NextResponse.json({ success: true, token });

  } catch (error: any) {
    console.error("Token Generation Error:", error);
    return NextResponse.json({ success: false, message: "Failed to generate authentication token." }, { status: 500 });
  }
}