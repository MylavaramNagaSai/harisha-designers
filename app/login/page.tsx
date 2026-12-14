"use client";

import { useState, useEffect, useRef } from "react";
import Navbar from "@/components/Navbar";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  Check,
  Loader2,
  Smartphone,
  ShieldCheck,
  Mail,
} from "lucide-react";

import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  setDoc,
  onSnapshot,
} from "firebase/firestore";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCustomToken,
  setPersistence,
  browserSessionPersistence,
} from "firebase/auth";

const getDeviceType = () => {
  if (typeof window === "undefined") return "Unknown Device";
  const ua = navigator.userAgent;
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua))
    return "Tablet";
  if (
    /Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(
      ua
    )
  ) {
    return "Mobile";
  }
  return "Desktop / Laptop";
};

const getBrowserName = () => {
  if (typeof navigator === "undefined") return "Web Browser";
  const ua = navigator.userAgent;
  if (/Edg\//i.test(ua)) return "Microsoft Edge";
  if (/OPR\//i.test(ua) || /Opera/i.test(ua)) return "Opera";
  if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) return "Google Chrome";
  if (/Firefox\//i.test(ua)) return "Mozilla Firefox";
  if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) return "Safari";
  return "Web Browser";
};

const getRedirectTarget = () => {
  if (typeof window === "undefined") return "/";
  const params = new URLSearchParams(window.location.search);
  const redirect = params.get("redirect");
  return redirect && redirect.startsWith("/") ? redirect : "/";
};

export default function LoginPage() {
  const router = useRouter();

  // Notification Banners
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);

  // Email & OTP States
  const [email, setEmail] = useState("");
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [emailOtp, setEmailOtp] = useState("");
  const [emailHash, setEmailHash] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // One-Tap Android App Approval States
  const [appApprovalPending, setAppApprovalPending] = useState(false);
  const [approvalRequestId, setApprovalRequestId] = useState<string | null>(
    null
  );
  const [approvalCode, setApprovalCode] = useState<string>("");
  const [approvalDeviceName, setApprovalDeviceName] = useState<string>(
    "your Android device"
  );
  const [approvalSecondsLeft, setApprovalSecondsLeft] = useState<number>(120);

  const requestUnsubRef = useRef<(() => void) | null>(null);
  const isFinalizingApprovalRef = useRef(false);

  // --- BANKING-LEVEL SECURITY SWEEP ---
  useEffect(() => {
    localStorage.clear();
    sessionStorage.clear();
    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
    });

    const forceFirebaseLogout = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase");
        const auth = firebaseModule.auth;
        const { signOut } = await import("firebase/auth");
        await signOut(auth);
      } catch (err) {
        console.error("Firebase logout sweep failed:", err);
      }
    };

    forceFirebaseLogout();

    return () => {
      if (requestUnsubRef.current) {
        requestUnsubRef.current();
        requestUnsubRef.current = null;
      }
    };
  }, []);

  // Countdown timer for active App Approval prompt
  useEffect(() => {
    if (!appApprovalPending) return;
    if (approvalSecondsLeft <= 0) {
      handleFallbackToEmailOtp(true);
      return;
    }
    const timer = setInterval(() => {
      setApprovalSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appApprovalPending, approvalSecondsLeft]);

  const clearNotifications = () => {
    setStatusError(null);
    setStatusSuccess(null);
  };

  const cleanupApprovalListener = () => {
    if (requestUnsubRef.current) {
      requestUnsubRef.current();
      requestUnsubRef.current = null;
    }
  };

  const cancelPendingRequestInDb = async (
    reqId: string | null,
    status: "cancelled" | "expired"
  ) => {
    if (!reqId) return;
    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;
      await setDoc(
        doc(db, "login_requests", reqId),
        { status, closedAtMs: Date.now() },
        { merge: true }
      );
    } catch (err) {
      console.error("Failed to close login request:", err);
    }
  };

  // --- SHARED: COMPLETE FIREBASE CUSTOM-TOKEN LOGIN ---
  const completeCustomTokenSignIn = async (
    standardizedEmail: string,
    authMethodLabel: string
  ) => {
    const firebaseModule = (await import("@/lib/firebase")) as any;
    const auth = firebaseModule.auth;

    const tokenRes = await fetch("/api/admin/generate-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: standardizedEmail }),
    });
    const tokenData = await tokenRes.json();

    if (!tokenData.success || !tokenData.token) {
      throw new Error("Authentication token failed. Please contact support.");
    }

    await setPersistence(auth, browserSessionPersistence);
    await signInWithCustomToken(auth, tokenData.token);

    // Trigger email + live Android app notification
    fetch("/api/auth/login-alert", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: standardizedEmail,
        device: getDeviceType(),
        userAgent: navigator.userAgent,
        authMethod: authMethodLabel,
      }),
    }).catch((err) => console.error("Login alert error:", err));

    router.replace(getRedirectTarget());
  };

  // --- DISPATCH 4-DIGIT EMAIL OTP ---
  const dispatchEmailOtpFlow = async (standardizedEmail: string) => {
    setIsCheckingEmail(true);
    try {
      const res = await fetch("/api/email-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", email: standardizedEmail }),
      });
      const data = await res.json();

      if (data.success) {
        setEmailHash(data.hash);
        setEmailOtpSent(true);
        setStatusSuccess(
          "Check your inbox or spam folder for the OTP. If not found, double check your mail ID and check your mail storage."
        );
      } else {
        setStatusError(data.message || "Unable to dispatch verification email.");
      }
    } catch (err) {
      console.error("Error sending Email OTP:", err);
      setStatusError("Failed to communicate with authorization servers.");
    } finally {
      setIsCheckingEmail(false);
    }
  };

  // --- FALLBACK: SWITCH FROM APP APPROVAL TO EMAIL OTP ---
  const handleFallbackToEmailOtp = async (wasExpired = false) => {
    const currentReqId = approvalRequestId;
    cleanupApprovalListener();
    setAppApprovalPending(false);
    setApprovalRequestId(null);
    setApprovalCode("");

    await cancelPendingRequestInDb(
      currentReqId,
      wasExpired ? "expired" : "cancelled"
    );

    const standardizedEmail = email.toLowerCase().trim();
    clearNotifications();
    if (wasExpired) {
      setStatusError(
        "App approval timed out. Sending a 4-digit verification code to your email instead..."
      );
    }
    if (standardizedEmail && standardizedEmail.includes("@")) {
      await dispatchEmailOtpFlow(standardizedEmail);
    }
  };

  // --- SECURE GOOGLE SIGN IN ---
  const handleGoogleSignIn = async (e: React.MouseEvent) => {
    e.preventDefault();
    clearNotifications();
    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const auth = firebaseModule.auth;

      await setPersistence(auth, browserSessionPersistence);

      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      if (result.user.email) {
        fetch("/api/auth/login-alert", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: result.user.email,
            device: getDeviceType(),
            userAgent: navigator.userAgent,
            authMethod: "Google Sign-In",
          }),
        }).catch((err) => console.error("Login alert error:", err));
      }

      router.replace(getRedirectTarget());
    } catch (error) {
      console.error("Google Sign In Error:", error);
      setStatusError("Failed to sign in with Google.");
    }
  };

  // --- PRIMARY CONTINUE HANDLER (APP APPROVAL FIRST, EMAIL OTP FALLBACK) ---
  const handleContinueEmail = async (e: React.MouseEvent) => {
    e.preventDefault();
    clearNotifications();

    const standardizedEmail = email.toLowerCase().trim();
    if (!standardizedEmail || !standardizedEmail.includes("@")) {
      return setStatusError("Please specify a valid email address.");
    }

    setIsCheckingEmail(true);

    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;

      // 1. Confirm account exists
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", standardizedEmail));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        setStatusError("No account found with this email. Please sign up.");
        setIsCheckingEmail(false);
        return;
      }

      // 2. Check if this email has an active Harisha Designers Android app session
      const appSessionSnap = await getDoc(
        doc(db, "app_sessions", standardizedEmail)
      );
      const appSessionData = appSessionSnap.exists()
        ? appSessionSnap.data()
        : null;

      if (appSessionData?.active === true) {
        const nowMs = Date.now();
        const requestId = `WEBREQ_${nowMs}_${Math.floor(1000 + Math.random() * 9000)}`;
        const verificationCode = String(Math.floor(10 + Math.random() * 90));
        const expiresAtMs = nowMs + 120_000;

        await setDoc(doc(db, "login_requests", requestId), {
          email: standardizedEmail,
          status: "pending",
          device: getDeviceType(),
          browser: getBrowserName(),
          ipAddress:
            typeof window !== "undefined"
              ? `Web Session (${window.location.host})`
              : "Web Portal",
          verificationCode,
          createdAtMs: nowMs,
          expiresAtMs,
        });

        setApprovalDeviceName(
          appSessionData.deviceName || "your Android device"
        );
        setApprovalCode(verificationCode);
        setApprovalRequestId(requestId);
        setApprovalSecondsLeft(120);
        setAppApprovalPending(true);
        setIsCheckingEmail(false);
        isFinalizingApprovalRef.current = false;

        // Listen live for Android app approval or denial
        cleanupApprovalListener();
        requestUnsubRef.current = onSnapshot(
          doc(db, "login_requests", requestId),
          async (snap) => {
            if (!snap.exists()) return;
            const reqData = snap.data();
            const status = String(reqData?.status || "").toLowerCase();

            if (status === "approved" && !isFinalizingApprovalRef.current) {
              isFinalizingApprovalRef.current = true;
              cleanupApprovalListener();
              setStatusSuccess(
                `Approved on ${reqData?.approvedByDevice || "Android App"}. Signing you in...`
              );
              setIsSubmitting(true);
              try {
                await completeCustomTokenSignIn(
                  standardizedEmail,
                  `One-Tap App Approval (${reqData?.approvedByDevice || "Android App"})`
                );
              } catch (err: any) {
                isFinalizingApprovalRef.current = false;
                setAppApprovalPending(false);
                setIsSubmitting(false);
                setStatusError(
                  err?.message || "Failed to finalize approved sign-in."
                );
              }
            } else if (status === "denied") {
              cleanupApprovalListener();
              setAppApprovalPending(false);
              setApprovalRequestId(null);
              setApprovalCode("");
              setStatusError(
                "Sign-in request was denied from your Harisha Designers Android app."
              );
            }
          }
        );

        return;
      }

      // 3. No active Android app session -> proceed straight to Email OTP
      await dispatchEmailOtpFlow(standardizedEmail);
    } catch (err) {
      console.error("Error checking account access:", err);
      setStatusError("Failed to communicate with authorization servers.");
      setIsCheckingEmail(false);
    }
  };

  // --- VERIFY 4-DIGIT EMAIL OTP ---
  const handleLoginWithOtp = async (e: React.MouseEvent) => {
    e.preventDefault();
    clearNotifications();

    if (!emailOtp || !emailHash) return;
    setIsSubmitting(true);

    try {
      const standardizedEmail = email.toLowerCase().trim();

      const res = await fetch("/api/email-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify",
          email: standardizedEmail,
          otp: emailOtp,
          hash: emailHash,
        }),
      });
      const data = await res.json();

      if (data.success) {
        await completeCustomTokenSignIn(
          standardizedEmail,
          "Passwordless Email OTP"
        );
      } else {
        setStatusError(
          "Invalid or expired code. Please verify and try again."
        );
      }
    } catch (err: any) {
      console.error("Login processing error:", err);
      setStatusError(
        err?.message || "An unexpected error occurred during login."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditEmail = async () => {
    if (appApprovalPending) {
      const currentReqId = approvalRequestId;
      cleanupApprovalListener();
      setAppApprovalPending(false);
      setApprovalRequestId(null);
      setApprovalCode("");
      await cancelPendingRequestInDb(currentReqId, "cancelled");
    }
    setEmailOtpSent(false);
    setEmailOtp("");
    setEmailHash("");
    clearNotifications();
  };

  const isEmailLocked = emailOtpSent || appApprovalPending || isCheckingEmail;

  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <Navbar />

      <div className="pt-12 md:pt-16 lg:pt-20 pb-20 px-6 lg:px-12 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-32 items-start">
        <div className="flex flex-col justify-center mt-4 md:mt-8 text-center lg:text-left">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-6 block">
            Client Portal
          </span>
          <h1 className="text-5xl lg:text-6xl font-light tracking-tight text-[#0A0A0A] mb-8 leading-[1.1]">
            Welcome Back <br className="hidden md:block" /> To The Atelier.
          </h1>
          <p className="text-sm text-[#0A0A0A]/70 leading-relaxed max-w-md mx-auto lg:mx-0">
            Access your private account to track bespoke orders, review your
            saved measurements, and continue your personal styling journey using
            secure passwordless authentication.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 md:p-12 shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-[#0A0A0A]/5 rounded-sm h-fit relative">
          <h2 className="text-base md:text-lg font-bold tracking-widest text-[#0A0A0A] uppercase mb-8 md:mb-10 border-b border-[#0A0A0A]/10 pb-4">
            Account Access
          </h2>

          <AnimatePresence mode="wait">
            {statusError && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-4 bg-red-50 border-l-2 border-red-600 text-red-900 flex items-start gap-3 rounded-sm"
              >
                <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                <span className="text-xs font-medium tracking-wide leading-relaxed">
                  {statusError}
                </span>
              </motion.div>
            )}

            {statusSuccess && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-4 bg-green-50 border-l-2 border-green-600 text-green-900 flex items-start gap-3 rounded-sm"
              >
                <Check size={16} className="mt-0.5 flex-shrink-0" />
                <span className="text-xs font-medium tracking-wide leading-relaxed">
                  {statusSuccess}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col gap-8">
            <div>
              {/* Non-overlapping Flex Row for Email + Action */}
              <div className="flex items-center gap-3 border-b border-[#0A0A0A]/20 focus-within:border-[#0A0A0A] transition-colors py-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="EMAIL ADDRESS"
                  disabled={isEmailLocked}
                  className={`flex-1 min-w-0 bg-transparent text-xs font-bold tracking-[0.15em] placeholder-[#0A0A0A]/40 outline-none ${
                    isEmailLocked
                      ? "text-[#0A0A0A]/50"
                      : "text-[#0A0A0A]"
                  }`}
                />
                {!emailOtpSent && !appApprovalPending ? (
                  <button
                    onClick={handleContinueEmail}
                    disabled={isCheckingEmail}
                    className={`shrink-0 text-[9px] font-bold uppercase tracking-[0.2em] transition-colors flex items-center gap-1.5 ${
                      isCheckingEmail
                        ? "text-[#0A3622]/60 cursor-wait"
                        : "text-[#0A3622] hover:text-[#0A0A0A]"
                    }`}
                  >
                    {isCheckingEmail && (
                      <Loader2 size={11} className="animate-spin" />
                    )}
                    {isCheckingEmail ? "Checking..." : "Continue"}
                  </button>
                ) : (
                  <button
                    onClick={handleEditEmail}
                    className="shrink-0 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/45 hover:text-[#0A0A0A] transition-colors"
                  >
                    Edit Email
                  </button>
                )}
              </div>

              {/* ONE-TAP ANDROID APP APPROVAL CARD */}
              <AnimatePresence>
                {appApprovalPending && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="mt-6 p-6 bg-[#FAF8F5] border border-[#0A3622]/25 rounded-sm flex flex-col items-center text-center"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#0A3622]/10 flex items-center justify-center text-[#0A3622] mb-3">
                      <Smartphone size={22} />
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#0A3622] mb-1">
                      Check Your Harisha Designers App
                    </span>
                    <p className="text-xs text-[#0A0A0A]/75 leading-relaxed max-w-sm mb-4">
                      We sent a sign-in prompt to{" "}
                      <strong className="text-[#0A0A0A]">
                        {approvalDeviceName}
                      </strong>
                      . Open the app and tap the matching number below to
                      approve browser access:
                    </p>

                    <div className="px-8 py-4 bg-white border-2 border-[#0A3622] rounded-md shadow-sm mb-4">
                      <span className="text-4xl font-bold tracking-[0.25em] text-[#0A3622] pl-2">
                        {approvalCode}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#0A3622] mb-5">
                      {isSubmitting ? (
                        <>
                          <Loader2 size={13} className="animate-spin" />
                          Signing You In...
                        </>
                      ) : (
                        <>
                          <ShieldCheck size={13} />
                          Waiting for Approval • {approvalSecondsLeft}s
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleFallbackToEmailOtp(false)}
                      disabled={isSubmitting}
                      className="w-full py-3 px-4 bg-white border border-[#0A0A0A]/20 hover:border-[#0A0A0A] text-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.18em] rounded-sm transition-colors flex items-center justify-center gap-2"
                    >
                      <Mail size={13} />
                      App Uninstalled or No Prompt? Use Email OTP Instead
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* EMAIL OTP INPUT */}
              <AnimatePresence>
                {emailOtpSent && !appApprovalPending && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="relative flex items-end pt-6 border-b border-[#0A0A0A]/20 focus-within:border-[#0A0A0A] transition-colors">
                      <input
                        type="text"
                        maxLength={4}
                        value={emailOtp}
                        onChange={(e) =>
                          setEmailOtp(e.target.value.replace(/\D/g, ""))
                        }
                        placeholder="ENTER 4-DIGIT SECURE CODE"
                        className="w-full bg-transparent py-2 text-xs font-bold tracking-[0.4em] text-[#0A0A0A] placeholder-[#0A0A0A]/30 outline-none"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {!appApprovalPending && (
              <motion.button
                onClick={handleLoginWithOtp}
                whileHover={
                  emailOtpSent && emailOtp.length === 4 ? { scale: 1.01 } : {}
                }
                whileTap={
                  emailOtpSent && emailOtp.length === 4 ? { scale: 0.98 } : {}
                }
                disabled={!emailOtpSent || emailOtp.length < 4 || isSubmitting}
                className={`w-full mt-2 py-4 text-xs font-bold uppercase tracking-[0.25em] rounded-sm transition-colors duration-500 flex items-center justify-center gap-3 ${
                  emailOtpSent && emailOtp.length === 4
                    ? "bg-[#0A0A0A] text-[#FAF8F5] hover:bg-[#1A1A1A] cursor-pointer shadow-xl"
                    : "bg-[#0A0A0A]/10 text-[#0A0A0A]/40 cursor-not-allowed"
                }`}
              >
                {isSubmitting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : null}
                {isSubmitting ? "Authenticating..." : "Secure Login"}
              </motion.button>
            )}

            <div className="flex items-center gap-4 py-1">
              <div className="h-[1px] flex-1 bg-[#0A0A0A]/10"></div>
              <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">
                Or
              </span>
              <div className="h-[1px] flex-1 bg-[#0A0A0A]/10"></div>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full py-4 border border-[#0A0A0A]/20 text-[#0A0A0A] text-xs font-bold uppercase tracking-[0.15em] rounded-sm hover:border-[#0A0A0A] transition-colors flex items-center justify-center gap-4"
            >
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g transform="matrix(1, 0, 0, 1, 27.009001, -39.238998)">
                  <path
                    fill="#4285F4"
                    d="M -3.264 51.509 C -3.264 50.719 -3.334 49.969 -3.454 49.239 L -14.754 49.239 L -14.754 53.749 L -8.284 53.749 C -8.574 55.229 -9.424 56.479 -10.684 57.329 L -10.684 60.329 L -6.824 60.329 C -4.564 58.239 -3.264 55.159 -3.264 51.509 Z"
                  />
                  <path
                    fill="#34A853"
                    d="M -14.754 63.239 C -11.514 63.239 -8.804 62.159 -6.824 60.329 L -10.684 57.329 C -11.764 58.049 -13.134 58.489 -14.754 58.489 C -17.884 58.489 -20.534 56.379 -21.484 53.529 L -25.464 53.529 L -25.464 56.619 C -23.494 60.539 -19.444 63.239 -14.754 63.239 Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M -21.484 53.529 C -21.734 52.809 -21.864 52.039 -21.864 51.239 C -21.864 50.439 -21.724 49.669 -21.484 48.949 L -21.484 45.859 L -25.464 45.859 C -26.284 47.479 -26.754 49.299 -26.754 51.239 C -26.754 53.179 -26.284 54.999 -25.464 56.619 L -21.484 53.529 Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M -14.754 43.989 C -12.984 43.989 -11.404 44.599 -10.154 45.789 L -6.734 42.369 C -8.804 40.429 -11.514 39.239 -14.754 39.239 C -19.444 39.239 -23.494 41.939 -25.464 45.859 L -21.484 48.949 C -20.534 46.099 -17.884 43.989 -14.754 43.989 Z"
                  />
                </g>
              </svg>
              Continue with Google
            </button>

            <p className="text-center text-xs font-medium text-[#0A0A0A]/60 mt-2">
              Don't have an account?{" "}
              <a
                href="/signup"
                className="text-[#0A0A0A] border-b border-[#0A0A0A] pb-0.5 ml-1 hover:text-[#0A0A0A]/60 transition-colors"
              >
                Sign Up
              </a>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}