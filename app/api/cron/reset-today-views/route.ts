import { NextResponse } from 'next/server';
import { db } from "@/lib/firebase";
import { doc, setDoc } from "firebase/firestore";

export async function GET(req: Request) {
  // Ensure request is authorized by Vercel Cron
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    // Reset todayViews to zero while keeping totalViews and device telemetry intact
    await setDoc(doc(db, "analytics", "traffic"), {
      todayViews: 0,
      lastResetDate: new Date().toISOString().split('T')[0]
    }, { merge: true });

    return NextResponse.json({ success: true, message: 'Today views reset to 0' }, { status: 200 });
  } catch (error) {
    console.error('Reset Cron Error:', error);
    return NextResponse.json({ error: 'Failed to reset views' }, { status: 500 });
  }
}