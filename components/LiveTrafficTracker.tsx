"use client";

import { useEffect, useRef } from "react";
import { doc, setDoc, increment, serverTimestamp, deleteDoc } from "firebase/firestore";

export default function LiveTrafficTracker() {
  // Guard to prevent React Strict Mode from double-firing in development
  const hasTracked = useRef(false);

  useEffect(() => {
    if (hasTracked.current) return;
    hasTracked.current = true;

    const trackVisit = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        // Check if this specific tab already has an active session
        let sessionId = sessionStorage.getItem("harisha_live_session");
        const isNewSession = !sessionId;

        if (isNewSession) {
          sessionId = Math.random().toString(36).substring(2, 15);
          sessionStorage.setItem("harisha_live_session", sessionId);
        }

        // 1. Determine Device Type
        const ua = navigator.userAgent;
        let device = "desktop";
        if (/mobile/i.test(ua)) device = "mobile";
        else if (/ipad|tablet/i.test(ua)) device = "tablet";
        else if (/macintosh.*rv:.*|windows|linux/i.test(ua) && !/mobile/i.test(ua)) {
          // Basic assumption: smaller screens are laptops, massive are desktops
          device = window.innerWidth < 1440 ? "laptop" : "desktop"; 
        }

        // 2. Increment aggregate counts ONLY if it's a completely new session/tab
        if (isNewSession) {
          const trafficRef = doc(db, "analytics", "traffic");
          await setDoc(trafficRef, {
            totalViews: increment(1),
            todayViews: increment(1), 
            [device]: increment(1)
          }, { merge: true });
        }

        // 3. Register or Update as a Live User
        const liveUserRef = doc(db, "live_visitors", sessionId!);
        await setDoc(liveUserRef, {
          lastActive: serverTimestamp(),
          device: device
        });

        // 4. Clean up and remove user from Live stats when they close the tab
        const handleUnload = () => {
          deleteDoc(liveUserRef).catch(() => {});
        };
        window.addEventListener("beforeunload", handleUnload);

        // Heartbeat every 4 minutes to keep session alive while they browse
        const heartbeat = setInterval(() => {
          setDoc(liveUserRef, { lastActive: serverTimestamp() }, { merge: true });
        }, 4 * 60 * 1000);

        return () => {
          window.removeEventListener("beforeunload", handleUnload);
          clearInterval(heartbeat);
          deleteDoc(liveUserRef).catch(() => {});
        };
      } catch (error) {
        console.error("Tracker error (silent):", error);
      }
    };

    // Delay tracking slightly so it doesn't block initial page load performance
    const timeout = setTimeout(() => {
      trackVisit();
    }, 1500);

    return () => clearTimeout(timeout);
  }, []);

  return null; // This component renders absolutely nothing on the screen!
}