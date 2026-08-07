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

    const body = await request.json();
    const targetUserId = body.userId || body.uid;

    if (!targetUserId) {
      return NextResponse.json({ success: false, error: "No User ID provided." }, { status: 400 });
    }

    const auth = admin.auth();
    const db = admin.firestore();
    const userRef = db.collection("users").doc(targetUserId);

    // 1. Delete from Firebase Authentication
    try {
      await auth.deleteUser(targetUserId);
    } catch (authError: any) {
      console.log("Auth user not found. Proceeding to database wipe.");
    }

    // 2. EXPLICIT PURGE (Targeting the exact folders from your screenshots)
    const knownSubcollections = [
      "addresses", 
      "cart", 
      "orders", 
      "redeemed_coupons", 
      "reviews", 
      "wishlist", 
      "notifications"
    ];
    
    for (const sub of knownSubcollections) {
      const snapshot = await userRef.collection(sub).get();
      if (!snapshot.empty) {
        const batch = db.batch();
        snapshot.docs.forEach((doc) => batch.delete(doc.ref));
        await batch.commit();
        console.log(`Explicitly wiped subcollection: ${sub} for user ${targetUserId}`);
      }
    }

    // 3. NUCLEAR BACKUP (Hunts down anything else)
    try {
      await db.recursiveDelete(userRef);
    } catch (recursiveError) {
      console.warn("Recursive delete encountered an issue, relying on explicit purge.", recursiveError);
    }

    // 4. Final Document Execution
    await userRef.delete();

    return NextResponse.json({ success: true, message: "User completely wiped from Auth and Database." });

  } catch (error: any) {
    console.error("Admin Delete User Error:", error);
    return NextResponse.json({ success: false, error: error.message || "Server error during deletion." }, { status: 500 });
  }
}