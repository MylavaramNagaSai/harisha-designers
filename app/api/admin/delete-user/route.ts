import { NextResponse } from 'next/server';
import * as admin from 'firebase-admin';

// 1. Force Vercel to treat this as a live server route, preventing static build crashes
export const dynamic = 'force-dynamic';

// 2. Wrap initialization in a function so it ONLY runs at runtime, never during the build
function initFirebaseAdmin() {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // The .replace handles Vercel's tendency to break newline characters in environment variables
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });
  }
}

export async function POST(request: Request) {
  try {
    // 3. Initialize Firebase securely right when the request happens
    initFirebaseAdmin();

    const { uid } = await request.json();

    if (!uid) {
      return NextResponse.json({ success: false, message: "No User ID provided." }, { status: 400 });
    }

    // This permanently deletes their ability to log in with that email
    await admin.auth().deleteUser(uid);

    return NextResponse.json({ success: true, message: "User authentication wiped." });

  } catch (error: any) {
    console.error("Admin Delete User Error:", error);
    
    // If the user is already deleted from Auth but exists in Firestore, we still want to return success so the frontend cleans up the Firestore document.
    if (error.code === 'auth/user-not-found') {
       return NextResponse.json({ success: true, message: "User auth not found, proceeding with database cleanup." });
    }

    return NextResponse.json({ success: false, message: "Server error during deletion." }, { status: 500 });
  }
}