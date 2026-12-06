"use client";

import { useState, useEffect, useMemo } from "react";
import {
  collection,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import {
  Send,
  Gift,
  Copy,
  Mail,
  Phone,
  User,
  Plus,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Clock,
  Loader2,
  Unlock,
  Ban,
  Trash2,
  Search,
  X,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  FilterX,
  Download,
  Printer,
  MessageCircle,
  Ticket,
  IndianRupee,
  RotateCcw,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface UserDirectoryEntry {
  uid: string;
  name: string;
  phone: string;
}

type CouponStatus = "ACTIVE" | "REDEEMED" | "REVOKED" | "EXPIRED";
type StatusFilter = "all" | CouponStatus;
type SortOption = "newest" | "oldest" | "highest" | "lowest";

interface EnrichedCoupon extends Record<string, any> {
  id: string;
  _value: number;
  _status: CouponStatus;
  _dispatchedEmail: string;
  _recipientName: string;
  _recipientPhone: string;
  _redeemedEmail: string;
  _redeemerName: string;
  _redeemerPhone: string;
}

const STATUS_LABELS: Record<StatusFilter, string> = {
  all: "All",
  ACTIVE: "Active",
  REDEEMED: "Redeemed",
  REVOKED: "Revoked",
  EXPIRED: "Expired",
};

const SORT_LABELS: Record<SortOption, string> = {
  newest: "Newest First",
  oldest: "Oldest First",
  highest: "Highest ₹",
  lowest: "Lowest ₹",
};

// Known balance & coupon array fields on user documents
const USER_POINTS_FIELDS = [
  "atelierPoints",
  "points",
  "loyaltyPoints",
  "walletPoints",
  "pointsBalance",
  "rewardPoints",
  "walletBalance",
  "creditBalance",
];

const USER_COUPON_ARRAY_FIELDS = [
  "coupons",
  "redeemedCoupons",
  "claimedCoupons",
  "vouchers",
  "pointsHistory",
  "couponHistory",
];

const USER_COUPON_SUBCOLLECTIONS = ["coupons", "vouchers", "redeemed_coupons", "points_history"];

const formatDate = (iso?: string) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getEffectiveStatus = (coupon: any): CouponStatus => {
  const raw = String(coupon.status || "ACTIVE").toUpperCase();
  if (raw === "REDEEMED") return "REDEEMED";
  if (raw === "REVOKED") return "REVOKED";
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) return "EXPIRED";
  return "ACTIVE";
};

const buildWhatsAppShare = (
  phoneRaw: string,
  name: string,
  code: string,
  points: number,
  expiresAt: string
) => {
  const digits = phoneRaw.replace(/\D/g, "");
  if (!digits) return null;
  const fullPhone = digits.length === 10 ? `91${digits}` : digits;
  const greeting = name ? `Namaste ${name}` : "Namaste";
  const msg = `${greeting}, here is your exclusive Harisha Designers Atelier voucher!\n\nCode: ${code}\nValue: ₹${points.toLocaleString("en-IN")} (${points} Atelier Points)\nValid Until: ${formatDate(expiresAt)}\n\nUse this code on harishadesigners.com. Thank you!`;
  return `https://wa.me/${fullPhone}?text=${encodeURIComponent(msg)}`;
};

export default function IssueCouponsPage() {
  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [email, setEmail] = useState("");
  const [points, setPoints] = useState("");
  const [note, setNote] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Data State
  const [issuedCoupons, setIssuedCoupons] = useState<any[]>([]);
  const [userDirectory, setUserDirectory] = useState<Record<string, UserDirectoryEntry>>({});
  const [loadingHistory, setLoadingHistory] = useState(true);

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [minPoints, setMinPoints] = useState("");
  const [maxPoints, setMaxPoints] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  // Revoke Modal State
  const [revokeTarget, setRevokeTarget] = useState<EnrichedCoupon | null>(null);
  const [revokeReason, setRevokeReason] = useState("");
  const [isRevoking, setIsRevoking] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  // Permanent Delete Modal State (Deletes from DB + User Account)
  const [deleteTarget, setDeleteTarget] = useState<EnrichedCoupon | null>(null);
  const [deductFromAccount, setDeductFromAccount] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast State
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  // Fetch Coupons + Cross-Reference Users Directory
  const fetchCouponsAndUsers = async () => {
    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;

      const q = query(collection(db, "coupons"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setIssuedCoupons(data);

      try {
        const usersSnap = await getDocs(collection(db, "users"));
        const map: Record<string, UserDirectoryEntry> = {};
        usersSnap.docs.forEach((uDoc) => {
          const u = uDoc.data() as any;
          const uEmail = String(u.email || "").trim().toLowerCase();
          if (!uEmail) return;
          const resolvedName = String(
            u.name || u.fullName || u.displayName || u.customerName || ""
          ).trim();
          const resolvedPhone = String(
            u.phone || u.phoneNumber || u.mobile || u.whatsapp || ""
          ).trim();
          map[uEmail] = { uid: uDoc.id, name: resolvedName, phone: resolvedPhone };
        });
        setUserDirectory(map);
      } catch (userErr) {
        console.warn("User directory lookup skipped:", userErr);
      }
    } catch (error) {
      console.error("Error fetching coupons:", error);
      showToast("Failed to load coupons ledger.", "error");
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchCouponsAndUsers();
  }, []);

  // Enrich coupons with resolved recipient & redeemer Name + Phone + Status
  const enrichedCoupons = useMemo<EnrichedCoupon[]>(() => {
    return issuedCoupons.map((c) => {
      const dispatchedEmail = String(c.dispatchedTo || c.assignedEmail || "").trim().toLowerCase();
      const redeemedEmail = String(c.redeemedBy || "").trim().toLowerCase();

      const dispatchedProfile = dispatchedEmail ? userDirectory[dispatchedEmail] : undefined;
      const redeemedProfile = redeemedEmail ? userDirectory[redeemedEmail] : undefined;

      const resolvedRecipientName = String(
        c.recipientName || c.customerName || dispatchedProfile?.name || ""
      ).trim();
      const resolvedRecipientPhone = String(
        c.recipientPhone || c.phone || c.mobile || dispatchedProfile?.phone || ""
      ).trim();

      const resolvedRedeemerName = String(
        c.redeemedByName ||
          redeemedProfile?.name ||
          (redeemedEmail === dispatchedEmail ? resolvedRecipientName : "")
      ).trim();
      const resolvedRedeemerPhone = String(
        c.redeemedByPhone ||
          redeemedProfile?.phone ||
          (redeemedEmail === dispatchedEmail ? resolvedRecipientPhone : "")
      ).trim();

      const effectiveStatus = getEffectiveStatus(c);
      const val = Number(c.pointsValue || 0);

      return {
        ...c,
        id: String(c.id || ""),
        _value: val,
        _status: effectiveStatus,
        _dispatchedEmail: dispatchedEmail,
        _recipientName: resolvedRecipientName,
        _recipientPhone: resolvedRecipientPhone,
        _redeemedEmail: redeemedEmail,
        _redeemerName: resolvedRedeemerName,
        _redeemerPhone: resolvedRedeemerPhone,
      };
    });
  }, [issuedCoupons, userDirectory]);

  // Real-Time Financial & Usage Stats
  const stats = useMemo(() => {
    let totalIssuedValue = 0;
    let totalIssuedCount = 0;
    let redeemedValue = 0;
    let redeemedCount = 0;
    let activeValue = 0;
    let activeCount = 0;
    let revokedValue = 0;
    let revokedCount = 0;
    let expiredValue = 0;
    let expiredCount = 0;

    enrichedCoupons.forEach((c) => {
      totalIssuedValue += c._value;
      totalIssuedCount += 1;

      if (c._status === "REDEEMED") {
        redeemedValue += c._value;
        redeemedCount += 1;
      } else if (c._status === "ACTIVE") {
        activeValue += c._value;
        activeCount += 1;
      } else if (c._status === "REVOKED") {
        revokedValue += c._value;
        revokedCount += 1;
      } else if (c._status === "EXPIRED") {
        expiredValue += c._value;
        expiredCount += 1;
      }
    });

    const netValidCount = totalIssuedCount - revokedCount;
    const redemptionRate =
      netValidCount > 0 ? Math.round((redeemedCount / netValidCount) * 100) : 0;

    return {
      totalIssuedValue,
      totalIssuedCount,
      redeemedValue,
      redeemedCount,
      activeValue,
      activeCount,
      revokedValue,
      revokedCount,
      expiredValue,
      expiredCount,
      redemptionRate,
    };
  }, [enrichedCoupons]);

  // Filtered & Sorted Coupons
  const filteredCoupons = useMemo<EnrichedCoupon[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    const minVal = minPoints !== "" ? Number(minPoints) : null;
    const maxVal = maxPoints !== "" ? Number(maxPoints) : null;

    return enrichedCoupons
      .filter((c) => {
        if (statusFilter !== "all" && c._status !== statusFilter) return false;
        if (minVal !== null && !Number.isNaN(minVal) && c._value < minVal) return false;
        if (maxVal !== null && !Number.isNaN(maxVal) && c._value > maxVal) return false;

        if (q) {
          const haystack = [
            c.code,
            c._recipientName,
            c._recipientPhone,
            c._dispatchedEmail,
            c._redeemerName,
            c._redeemerPhone,
            c._redeemedEmail,
            c.note || "",
            String(c._value),
          ]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "oldest")
          return String(a.createdAt || "").localeCompare(String(b.createdAt || ""));
        if (sortBy === "highest") return b._value - a._value;
        if (sortBy === "lowest") return a._value - b._value;
        return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
      });
  }, [enrichedCoupons, searchQuery, statusFilter, minPoints, maxPoints, sortBy]);

  const filteredValueSum = useMemo(
    () => filteredCoupons.reduce((sum, c) => sum + c._value, 0),
    [filteredCoupons]
  );

  const panelFilterCount =
    (minPoints !== "" || maxPoints !== "" ? 1 : 0) + (sortBy !== "newest" ? 1 : 0);

  const isFiltering =
    searchQuery.trim() !== "" || statusFilter !== "all" || panelFilterCount > 0;

  const clearAllFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setMinPoints("");
    setMaxPoints("");
    setSortBy("newest");
  };

  // Issue New Coupon
  const handleGenerateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPoints = parseInt(points, 10);
    if (
      !email.trim() ||
      !recipientName.trim() ||
      !recipientPhone.trim() ||
      !parsedPoints ||
      parsedPoints <= 0
    ) {
      showToast("Please fill in name, mobile number, email, and coupon amount.", "error");
      return;
    }

    setIsGenerating(true);

    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;

      const code =
        "HD-" +
        Math.random().toString(36).substring(2, 6).toUpperCase() +
        "-" +
        Math.random().toString(36).substring(2, 6).toUpperCase();

      const expiryDate = new Date();
      expiryDate.setFullYear(expiryDate.getFullYear() + 1);

      const cleanEmail = email.trim().toLowerCase();
      const cleanName = recipientName.trim();
      const cleanPhone = recipientPhone.trim();

      const couponPayload = {
        code,
        recipientName: cleanName,
        recipientPhone: cleanPhone,
        dispatchedTo: cleanEmail,
        pointsValue: parsedPoints,
        status: "ACTIVE",
        expiresAt: expiryDate.toISOString(),
        createdAt: new Date().toISOString(),
        isTransferable: true,
        note: note.trim(),
      };

      await addDoc(collection(db, "coupons"), couponPayload);

      try {
        fetch("/api/email/send-coupon", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: cleanEmail,
            name: cleanName,
            code,
            points: String(parsedPoints),
            expiresAt: expiryDate.toISOString(),
          }),
        });
      } catch (err) {
        console.error("Email trigger failed", err);
      }

      showToast(
        `Coupon ${code} (₹${parsedPoints.toLocaleString("en-IN")}) dispatched to ${cleanName}.`
      );
      setRecipientName("");
      setRecipientPhone("");
      setEmail("");
      setPoints("");
      setNote("");
      setIsFormOpen(false);
      await fetchCouponsAndUsers();
    } catch (error) {
      console.error("Error generating coupon:", error);
      showToast("Failed to generate coupon.", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  // Revoke Active Coupon
  const handleConfirmRevoke = async () => {
    if (!revokeTarget) return;
    setIsRevoking(true);
    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;

      await updateDoc(doc(db, "coupons", revokeTarget.id), {
        status: "REVOKED",
        isRevoked: true,
        revokedAt: new Date().toISOString(),
        revokeReason: revokeReason.trim() || "Revoked by Admin",
      });

      showToast(`Coupon ${revokeTarget.code} has been revoked.`);
      setRevokeTarget(null);
      setRevokeReason("");
      await fetchCouponsAndUsers();
    } catch (error) {
      console.error("Error revoking coupon:", error);
      showToast("Failed to revoke coupon.", "error");
    } finally {
      setIsRevoking(false);
    }
  };

  // Restore Revoked Coupon
  const handleRestoreCoupon = async (coupon: EnrichedCoupon) => {
    setRestoringId(coupon.id);
    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;

      await updateDoc(doc(db, "coupons", coupon.id), {
        status: "ACTIVE",
        isRevoked: false,
        revokedAt: null,
        revokeReason: null,
        restoredAt: new Date().toISOString(),
      });

      showToast(`Coupon ${coupon.code} restored to Active.`);
      await fetchCouponsAndUsers();
    } catch (error) {
      console.error("Error restoring coupon:", error);
      showToast("Failed to restore coupon.", "error");
    } finally {
      setRestoringId(null);
    }
  };

  // Open Permanent Delete Modal
  const openDeleteModal = (coupon: EnrichedCoupon) => {
    setDeleteTarget(coupon);
    setDeductFromAccount(true);
  };

  // Permanent Delete from Entire Database + Linked User Account(s)
  const handleConfirmPermanentDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);

    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const db = firebaseModule.db;

      const couponCode = String(deleteTarget.code || "").trim();
      const couponId = deleteTarget.id;
      const couponPoints = Number(deleteTarget._value || deleteTarget.pointsValue || 0);
      const wasRedeemed = deleteTarget._status === "REDEEMED";

      // 1. Collect all candidate user documents linked to this coupon
      const matchedUserDocs = new Map<string, any>();

      const candidateEmails = Array.from(
        new Set(
          [deleteTarget._redeemedEmail, deleteTarget._dispatchedEmail]
            .map((e) => String(e || "").trim().toLowerCase())
            .filter(Boolean)
        )
      );

      const candidateUids = Array.from(
        new Set(
          [
            deleteTarget.redeemedByUid,
            deleteTarget.userId,
            deleteTarget.uid,
            deleteTarget._redeemedEmail ? userDirectory[deleteTarget._redeemedEmail]?.uid : "",
            deleteTarget._dispatchedEmail ? userDirectory[deleteTarget._dispatchedEmail]?.uid : "",
          ].filter(Boolean)
        )
      );

      // Lookup by UID directly
      for (const uid of candidateUids) {
        try {
          const snap = await getDoc(doc(db, "users", uid));
          if (snap.exists()) {
            matchedUserDocs.set(snap.id, snap.data());
          }
        } catch (err) {
          console.warn("UID lookup skipped:", uid, err);
        }
      }

      // Lookup by email field in `users`
      for (const targetEmail of candidateEmails) {
        try {
          const qUsers = query(collection(db, "users"), where("email", "==", targetEmail));
          const qSnap = await getDocs(qUsers);
          qSnap.docs.forEach((uDoc) => matchedUserDocs.set(uDoc.id, uDoc.data()));
        } catch (err) {
          console.warn("Email query lookup skipped:", targetEmail, err);
        }
      }

      // Determine primary redeemer email/uid so points are only deducted from the account that actually claimed it
      const redeemerEmail = deleteTarget._redeemedEmail || deleteTarget._dispatchedEmail;
      let accountsUpdated = 0;
      let pointsDeducted = false;

      // 2. Scrub coupon references & deduct points from matched user accounts
      for (const [uid, userData] of Array.from(matchedUserDocs.entries())) {
        const updates: Record<string, any> = {};
        const userEmail = String(userData.email || "").trim().toLowerCase();
        const isRedeemerAccount =
          Boolean(deleteTarget.redeemedByUid && uid === deleteTarget.redeemedByUid) ||
          (Boolean(redeemerEmail) && userEmail === redeemerEmail);

        // Remove coupon from any array fields stored on the user doc
        for (const arrField of USER_COUPON_ARRAY_FIELDS) {
          if (Array.isArray(userData[arrField])) {
            const original = userData[arrField];
            const filtered = original.filter((entry: any) => {
              if (typeof entry === "string") {
                return entry !== couponCode && entry !== couponId;
              }
              if (entry && typeof entry === "object") {
                return (
                  entry.code !== couponCode &&
                  entry.couponCode !== couponCode &&
                  entry.id !== couponId &&
                  entry.couponId !== couponId
                );
              }
              return true;
            });
            if (filtered.length !== original.length) {
              updates[arrField] = filtered;
            }
          }
        }

        // Deduct points balance from the account that redeemed it
        if (wasRedeemed && deductFromAccount && isRedeemerAccount && couponPoints > 0 && !pointsDeducted) {
          for (const ptField of USER_POINTS_FIELDS) {
            if (typeof userData[ptField] === "number") {
              updates[ptField] = Math.max(0, userData[ptField] - couponPoints);
              pointsDeducted = true;
            }
          }
        }

        if (Object.keys(updates).length > 0) {
          updates.updatedAt = new Date().toISOString();
          await updateDoc(doc(db, "users", uid), updates);
          accountsUpdated += 1;
        }

        // Clean up any coupon documents inside user subcollections
        for (const subName of USER_COUPON_SUBCOLLECTIONS) {
          try {
            const subSnap = await getDocs(collection(db, "users", uid, subName));
            const matchingSubDocs = subSnap.docs.filter((sd) => {
              const d = sd.data() as any;
              return (
                sd.id === couponId ||
                sd.id === couponCode ||
                d.code === couponCode ||
                d.couponCode === couponCode ||
                d.couponId === couponId
              );
            });
            if (matchingSubDocs.length > 0) {
              await Promise.all(
                matchingSubDocs.map((sd) => deleteDoc(doc(db, "users", uid, subName, sd.id)))
              );
              accountsUpdated = Math.max(accountsUpdated, 1);
            }
          } catch {
            // Subcollection does not exist or has no entries
          }
        }
      }

      // 3. Permanently delete the coupon document from the `coupons` collection
      await deleteDoc(doc(db, "coupons", couponId));

      setDeleteTarget(null);
      await fetchCouponsAndUsers();

      if (pointsDeducted) {
        showToast(
          `Deleted ${couponCode} permanently & deducted ₹${couponPoints.toLocaleString("en-IN")} from user account.`
        );
      } else if (accountsUpdated > 0) {
        showToast(`Deleted ${couponCode} from database & removed it from user account.`);
      } else {
        showToast(`Deleted ${couponCode} permanently from database.`);
      }
    } catch (error) {
      console.error("Error permanently deleting coupon:", error);
      showToast("Failed to delete coupon completely.", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    showToast(`${code} copied to clipboard.`);
  };

  const handleExportCSV = () => {
    const escapeCSV = (val: any) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const headers = [
      "Code",
      "Status",
      "Amount (INR)",
      "Issued To Name",
      "Issued To Mobile",
      "Issued To Email",
      "Redeemed By Name",
      "Redeemed By Mobile",
      "Redeemed By Email",
      "Issued Date",
      "Expiry Date",
      "Note / Revoke Reason",
    ];

    const rows = filteredCoupons.map((c) => [
      c.code,
      c._status,
      c._value,
      c._recipientName,
      c._recipientPhone,
      c._dispatchedEmail,
      c._status === "REDEEMED" ? c._redeemerName : "",
      c._status === "REDEEMED" ? c._redeemerPhone : "",
      c._status === "REDEEMED" ? c._redeemedEmail || c._dispatchedEmail : "",
      formatDate(c.createdAt),
      formatDate(c.expiresAt),
      c._status === "REVOKED" ? c.revokeReason || "Revoked" : c.note || "",
    ]);

    const csv = [headers, ...rows].map((r) => r.map(escapeCSV).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `harisha-coupons-report-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Coupons CSV report downloaded.");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="pb-20 w-full max-w-[1600px] 2xl:max-w-[2000px] mx-auto mt-4 md:mt-8 relative"
    >
      {/* CONSISTENT ATELIER TOAST */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            className={`fixed bottom-8 right-8 z-[600] flex items-center gap-3 px-6 py-4 rounded-sm shadow-2xl text-xs font-bold uppercase tracking-wider text-white print:hidden ${
              toast.type === "success" ? "bg-[#0A3622]" : "bg-red-600"
            }`}
          >
            {toast.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* PRINT HEADER */}
      <div className="hidden print:block mb-8 pb-4 border-b-2 border-[#0A0A0A]">
        <div className="flex justify-between items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#0A0A0A]/60">
              Harisha Designers • Atelier Vouchers
            </p>
            <h1 className="text-3xl font-medium uppercase tracking-wider text-[#0A0A0A] mt-1">
              Coupons &amp; Discounts Report
            </h1>
          </div>
          <div className="text-right text-xs text-[#0A0A0A]/70">
            <p>Generated: {new Date().toLocaleString("en-IN")}</p>
            <p>Showing {filteredCoupons.length} Vouchers</p>
          </div>
        </div>
      </div>

      {/* HEADER */}
      <header className="mb-8 flex flex-col xl:flex-row xl:items-end justify-between gap-5 print:hidden">
        <div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-light tracking-[0.14em] uppercase text-[#0A0A0A] mb-2">
            Issue Coupons
          </h1>
          <p className="text-sm font-medium text-[#0A0A0A]/60 flex flex-wrap items-center gap-2">
            <span>Mint, track, revoke, or permanently delete Atelier discount vouchers (1 Point = ₹1).</span>
            <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#0A3622] bg-[#0A3622]/10 px-2.5 py-0.5 rounded-sm">
              <Unlock size={12} /> Transferable
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filteredCoupons.length === 0}
            className="px-4 py-3 bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] text-xs font-bold uppercase tracking-wider hover:border-[#0A0A0A] transition-colors flex items-center gap-2 rounded-sm shadow-sm disabled:opacity-40"
          >
            <Download size={15} /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-3 bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] text-xs font-bold uppercase tracking-wider hover:border-[#0A0A0A] transition-colors flex items-center gap-2 rounded-sm shadow-sm"
          >
            <Printer size={15} /> Print
          </button>
          <button
            type="button"
            onClick={() => setIsFormOpen((prev) => !prev)}
            className="px-6 py-3 bg-[#0A3622] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#062115] transition-colors flex items-center gap-2 rounded-sm shadow-md"
          >
            {isFormOpen ? (
              <>
                <X size={16} /> Close Form
              </>
            ) : (
              <>
                <Plus size={16} /> Issue New Coupon
              </>
            )}
          </button>
        </div>
      </header>

      {/* REAL-TIME COUPON STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-5 mb-8">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={`text-left border p-6 rounded-sm shadow-sm transition-all flex flex-col justify-between ${
            statusFilter === "all"
              ? "bg-white border-[#0A0A0A] ring-1 ring-[#0A0A0A]"
              : "bg-white border-[#0A0A0A]/10 hover:border-[#0A0A0A]/40"
          }`}
        >
          <div className="flex items-center justify-between w-full mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65 flex items-center gap-2">
              <Gift size={16} className="text-[#0A0A0A]" /> Total Given in Coupons
            </span>
            <span className="text-xs font-bold px-2 py-0.5 bg-[#FAF8F5] border border-[#0A0A0A]/10 rounded-sm text-[#0A0A0A]">
              {stats.totalIssuedCount}
            </span>
          </div>
          <span className="text-3xl font-semibold text-[#0A0A0A] tracking-tight">
            {loadingHistory ? "..." : `₹ ${stats.totalIssuedValue.toLocaleString("en-IN")}`}
          </span>
          <span className="text-xs font-medium text-[#0A0A0A]/55 mt-2">
            Total value minted across {stats.totalIssuedCount}{" "}
            {stats.totalIssuedCount === 1 ? "voucher" : "vouchers"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === "REDEEMED" ? "all" : "REDEEMED")}
          className={`text-left border p-6 rounded-sm shadow-sm transition-all flex flex-col justify-between ${
            statusFilter === "REDEEMED"
              ? "bg-green-50 border-[#0A3622] ring-1 ring-[#0A3622]"
              : "bg-white border-[#0A0A0A]/10 hover:border-[#0A3622]/50"
          }`}
        >
          <div className="flex items-center justify-between w-full mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0A3622] flex items-center gap-2">
              <CheckCircle2 size={16} /> Redeemed / Used
            </span>
            <span className="text-xs font-bold px-2 py-0.5 bg-[#0A3622]/10 rounded-sm text-[#0A3622]">
              {stats.redemptionRate}% Used
            </span>
          </div>
          <span className="text-3xl font-semibold text-[#0A3622] tracking-tight">
            {loadingHistory ? "..." : `₹ ${stats.redeemedValue.toLocaleString("en-IN")}`}
          </span>
          <span className="text-xs font-medium text-[#0A0A0A]/55 mt-2">
            {stats.redeemedCount} {stats.redeemedCount === 1 ? "coupon" : "coupons"} redeemed by
            clients
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === "ACTIVE" ? "all" : "ACTIVE")}
          className={`text-left border p-6 rounded-sm shadow-sm transition-all flex flex-col justify-between ${
            statusFilter === "ACTIVE"
              ? "bg-amber-50 border-amber-600 ring-1 ring-amber-600"
              : "bg-white border-[#0A0A0A]/10 hover:border-amber-400"
          }`}
        >
          <div className="flex items-center justify-between w-full mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700 flex items-center gap-2">
              <Ticket size={16} /> Active Unclaimed
            </span>
            <span className="text-xs font-bold px-2 py-0.5 bg-amber-100 rounded-sm text-amber-800">
              {stats.activeCount} Live
            </span>
          </div>
          <span className="text-3xl font-semibold text-amber-700 tracking-tight">
            {loadingHistory ? "..." : `₹ ${stats.activeValue.toLocaleString("en-IN")}`}
          </span>
          <span className="text-xs font-medium text-[#0A0A0A]/55 mt-2">
            Outstanding balance redeemable right now
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === "REVOKED" ? "all" : "REVOKED")}
          className={`text-left border p-6 rounded-sm shadow-sm transition-all flex flex-col justify-between ${
            statusFilter === "REVOKED"
              ? "bg-red-50 border-red-600 ring-1 ring-red-600"
              : "bg-white border-[#0A0A0A]/10 hover:border-red-300"
          }`}
        >
          <div className="flex items-center justify-between w-full mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-red-600 flex items-center gap-2">
              <Ban size={16} /> Revoked &amp; Expired
            </span>
            <span className="text-xs font-bold px-2 py-0.5 bg-red-50 border border-red-200 rounded-sm text-red-600">
              {stats.revokedCount + stats.expiredCount} Void
            </span>
          </div>
          <span className="text-3xl font-semibold text-red-600 tracking-tight">
            {loadingHistory
              ? "..."
              : `₹ ${(stats.revokedValue + stats.expiredValue).toLocaleString("en-IN")}`}
          </span>
          <span className="text-xs font-medium text-[#0A0A0A]/55 mt-2">
            {stats.revokedCount} Revoked (₹{stats.revokedValue.toLocaleString("en-IN")}) •{" "}
            {stats.expiredCount} Expired
          </span>
        </button>
      </div>

      {/* ISSUE NEW COUPON COLLAPSIBLE PANEL */}
      <AnimatePresence>
        {isFormOpen && (
          <motion.form
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={handleGenerateCoupon}
            className="bg-white border border-[#0A0A0A]/15 shadow-md rounded-sm overflow-hidden mb-8 print:hidden"
          >
            <div className="bg-[#FAF8F5] border-b border-[#0A0A0A]/10 px-6 py-4 flex justify-between items-center">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#0A0A0A]">
                  Generate &amp; Dispatch Voucher
                </h2>
                <p className="text-xs text-[#0A0A0A]/55 mt-0.5">
                  Strict 1-year validity. Code is automatically emailed and ready for WhatsApp share.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 text-[#0A0A0A]/45 hover:text-[#0A0A0A] rounded-sm"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/70">
                    Recipient Name *
                  </label>
                  <div className="relative">
                    <User
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0A0A0A]/40"
                    />
                    <input
                      required
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="e.g. Swathi Reddy"
                      className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/15 py-3 pl-10 pr-4 text-sm font-medium outline-none focus:border-[#0A3622] rounded-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/70">
                    Mobile Number *
                  </label>
                  <div className="relative">
                    <Phone
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0A0A0A]/40"
                    />
                    <input
                      required
                      type="tel"
                      value={recipientPhone}
                      onChange={(e) => setRecipientPhone(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/15 py-3 pl-10 pr-4 text-sm font-medium outline-none focus:border-[#0A3622] rounded-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/70">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0A0A0A]/40"
                    />
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="client@example.com"
                      className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/15 py-3 pl-10 pr-4 text-sm font-medium outline-none focus:border-[#0A3622] rounded-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/70">
                    Coupon Amount (₹ / Points) *
                  </label>
                  <div className="relative">
                    <IndianRupee
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0A0A0A]/40"
                    />
                    <input
                      required
                      type="number"
                      min="1"
                      value={points}
                      onChange={(e) => setPoints(e.target.value)}
                      placeholder="e.g. 500"
                      className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/15 py-3 pl-10 pr-4 text-sm font-bold outline-none focus:border-[#0A3622] rounded-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65">
                  Occasion / Internal Note (Optional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Festive gift, VIP loyalty credit, alteration goodwill..."
                  className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/15 py-3 px-4 text-sm font-medium outline-none focus:border-[#0A3622] rounded-sm"
                />
              </div>
            </div>

            <div className="bg-[#FAF8F5] border-t border-[#0A0A0A]/10 px-6 py-4 flex flex-col-reverse sm:flex-row justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-6 py-3 bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] text-xs font-bold uppercase tracking-wider hover:bg-[#FAF8F5] transition-colors rounded-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isGenerating}
                className="px-7 py-3 bg-[#0A3622] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#062115] transition-colors flex items-center justify-center gap-2 rounded-sm shadow-sm disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Loader2 size={15} className="animate-spin" /> Dispatching...
                  </>
                ) : (
                  <>
                    <Send size={15} /> Mint &amp; Dispatch
                  </>
                )}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* COMPACT SEARCH & ON-DEMAND FILTERS BAR */}
      <div className="bg-white border border-[#0A0A0A]/10 rounded-sm shadow-sm mb-6 overflow-hidden print:hidden">
        <div className="p-4 md:p-5 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/45"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search code, client name, mobile number, or email..."
              className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/15 py-3 pl-11 pr-10 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#0A0A0A]/45 hover:text-[#0A0A0A]"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center bg-[#FAF8F5] border border-[#0A0A0A]/15 p-1 rounded-sm shrink-0">
            {(["all", "ACTIVE", "REDEEMED", "REVOKED", "EXPIRED"] as StatusFilter[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 text-xs font-bold uppercase tracking-wider rounded-sm transition-all ${
                  statusFilter === st
                    ? st === "REDEEMED"
                      ? "bg-[#0A3622] text-white"
                      : st === "REVOKED" || st === "EXPIRED"
                      ? "bg-red-600 text-white"
                      : "bg-[#0A0A0A] text-white"
                    : "text-[#0A0A0A]/65 hover:text-[#0A0A0A]"
                }`}
              >
                {STATUS_LABELS[st]}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className={`px-4 py-3 rounded-sm border text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shrink-0 ${
              showFilters || panelFilterCount > 0
                ? "bg-[#0A3622] border-[#0A3622] text-white"
                : "bg-[#FAF8F5] border-[#0A0A0A]/15 text-[#0A0A0A] hover:border-[#0A0A0A]"
            }`}
          >
            <SlidersHorizontal size={15} />
            <span>Filters</span>
            {panelFilterCount > 0 && (
              <span className="px-1.5 py-0.5 bg-white text-[#0A3622] rounded-sm text-[10px] font-bold leading-none">
                {panelFilterCount}
              </span>
            )}
            {showFilters ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>

          {isFiltering && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="px-4 py-3 bg-red-50 border border-red-200 text-red-600 hover:bg-red-600 hover:text-white text-xs font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center justify-center gap-1.5 shrink-0"
            >
              <FilterX size={15} /> Reset
            </button>
          )}
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-[#0A0A0A]/10 bg-[#FAF8F5]"
            >
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65 block">
                    Coupon Value Range (₹)
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      value={minPoints}
                      onChange={(e) => setMinPoints(e.target.value)}
                      placeholder="Min ₹"
                      className="w-full bg-white border border-[#0A0A0A]/20 py-2.5 px-3 text-sm font-medium outline-none focus:border-[#0A3622] rounded-sm"
                    />
                    <span className="text-[#0A0A0A]/40 font-bold">—</span>
                    <input
                      type="number"
                      min="0"
                      value={maxPoints}
                      onChange={(e) => setMaxPoints(e.target.value)}
                      placeholder="Max ₹"
                      className="w-full bg-white border border-[#0A0A0A]/20 py-2.5 px-3 text-sm font-medium outline-none focus:border-[#0A3622] rounded-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65 block">
                    Sort Coupons
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSortBy(key)}
                        className={`px-3.5 py-2.5 rounded-sm text-xs font-bold uppercase border transition-colors ${
                          sortBy === key
                            ? "bg-[#0A3622] border-[#0A3622] text-white"
                            : "bg-white border-[#0A0A0A]/15 text-[#0A0A0A]/75 hover:border-[#0A3622]"
                        }`}
                      >
                        {SORT_LABELS[key]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* FULL-WIDTH COUPONS LEDGER TABLE */}
      <div className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[#0A0A0A]/10 bg-[#FAF8F5] flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-2.5">
            <Clock size={16} className="text-[#0A0A0A]/55" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#0A0A0A]">
              Issued Vouchers Ledger
            </h2>
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65 bg-white border border-[#0A0A0A]/10 px-3 py-1 rounded-sm">
            {filteredCoupons.length} Vouchers • ₹{filteredValueSum.toLocaleString("en-IN")}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[980px]">
            <thead>
              <tr className="border-b border-[#0A0A0A]/15 bg-[#FAF8F5] text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65">
                <th className="py-4 px-6">Coupon Code</th>
                <th className="py-4 px-5">Issued To (Name &amp; Mobile)</th>
                <th className="py-4 px-5">Used / Claimed By</th>
                <th className="py-4 px-5 text-right">Amount (₹)</th>
                <th className="py-4 px-5">Status &amp; Validity</th>
                <th className="py-4 px-6 text-right print:hidden">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A0A0A]/10">
              {loadingHistory ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <Loader2 className="animate-spin mx-auto text-[#0A3622] w-7 h-7" />
                  </td>
                </tr>
              ) : filteredCoupons.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-16 text-center text-sm font-semibold text-[#0A0A0A]/50 bg-[#FAF8F5]"
                  >
                    No coupons match the current filters.
                  </td>
                </tr>
              ) : (
                filteredCoupons.map((coupon) => {
                  const status: CouponStatus = coupon._status;
                  const isExpired = coupon.expiresAt && new Date(coupon.expiresAt) < new Date();
                  const badgeStyle =
                    status === "REDEEMED"
                      ? "bg-[#0A3622]/10 text-[#0A3622] border-[#0A3622]/25"
                      : status === "REVOKED"
                      ? "bg-red-50 text-red-600 border-red-200"
                      : status === "EXPIRED"
                      ? "bg-[#0A0A0A]/5 text-[#0A0A0A]/55 border-[#0A0A0A]/15"
                      : "bg-amber-50 text-amber-700 border-amber-200";

                  const waShareUrl =
                    status === "ACTIVE" && coupon._recipientPhone
                      ? buildWhatsAppShare(
                          coupon._recipientPhone,
                          coupon._recipientName,
                          coupon.code,
                          coupon._value,
                          coupon.expiresAt
                        )
                      : null;

                  return (
                    <tr
                      key={coupon.id}
                      className={`hover:bg-[#FAF8F5]/80 transition-colors align-top ${
                        status === "REVOKED" ? "opacity-75" : ""
                      }`}
                    >
                      {/* Coupon Code */}
                      <td className="py-5 px-6">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-sm font-bold font-mono tracking-wider ${
                              status === "REVOKED"
                                ? "line-through text-[#0A0A0A]/45"
                                : "text-[#0A0A0A]"
                            }`}
                          >
                            {coupon.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyCode(coupon.code)}
                            title="Copy code"
                            className="p-1.5 text-[#0A0A0A]/40 hover:text-[#0A0A0A] hover:bg-[#0A0A0A]/5 rounded-sm transition-colors print:hidden"
                          >
                            <Copy size={14} />
                          </button>
                        </div>
                        <span className="block text-xs text-[#0A0A0A]/50 mt-1">
                          Issued: {formatDate(coupon.createdAt)}
                        </span>
                        {coupon.note && (
                          <span className="block text-xs text-[#0A0A0A]/65 mt-1 italic">
                            &ldquo;{coupon.note}&rdquo;
                          </span>
                        )}
                      </td>

                      {/* Issued To (Name, Mobile, Email) */}
                      <td className="py-5 px-5">
                        <div className="flex flex-col gap-1">
                          <span className="text-sm font-bold text-[#0A0A0A]">
                            {coupon._recipientName || "Name not saved"}
                          </span>
                          {coupon._recipientPhone && (
                            <span className="text-sm font-medium text-[#0A0A0A]/75 flex items-center gap-1.5">
                              <Phone size={12} className="text-[#0A3622]" />
                              {coupon._recipientPhone}
                            </span>
                          )}
                          <span className="text-xs text-[#0A0A0A]/55 break-all">
                            {coupon._dispatchedEmail || "—"}
                          </span>
                        </div>
                      </td>

                      {/* Used / Claimed By */}
                      <td className="py-5 px-5">
                        {status === "REDEEMED" ? (
                          <div className="flex flex-col gap-1">
                            <span className="text-sm font-bold text-[#0A3622]">
                              {coupon._redeemerName || coupon._recipientName || "Client Account"}
                            </span>
                            {(coupon._redeemerPhone || coupon._recipientPhone) && (
                              <span className="text-sm font-medium text-[#0A0A0A]/75 flex items-center gap-1.5">
                                <Phone size={12} className="text-[#0A3622]" />
                                {coupon._redeemerPhone || coupon._recipientPhone}
                              </span>
                            )}
                            <span className="text-xs text-[#0A0A0A]/60 break-all">
                              {coupon._redeemedEmail || coupon._dispatchedEmail}
                            </span>
                            {coupon.redeemedAt && (
                              <span className="text-xs text-[#0A0A0A]/45">
                                Used: {formatDate(coupon.redeemedAt)}
                              </span>
                            )}
                          </div>
                        ) : status === "REVOKED" ? (
                          <div className="text-xs text-red-600/85">
                            <span className="font-bold block">Revoked</span>
                            {coupon.revokeReason && (
                              <span className="block mt-0.5 text-[#0A0A0A]/60">
                                {coupon.revokeReason}
                              </span>
                            )}
                            {coupon.revokedAt && (
                              <span className="block text-[#0A0A0A]/45 mt-0.5">
                                {formatDate(coupon.revokedAt)}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs font-medium text-[#0A0A0A]/45">
                            Not used yet
                          </span>
                        )}
                      </td>

                      {/* Value (₹) */}
                      <td className="py-5 px-5 text-right whitespace-nowrap">
                        <span
                          className={`text-base font-bold ${
                            status === "REVOKED"
                              ? "text-[#0A0A0A]/40 line-through"
                              : "text-[#0A3622]"
                          }`}
                        >
                          ₹{coupon._value.toLocaleString("en-IN")}
                        </span>
                        <span className="block text-xs text-[#0A0A0A]/45 mt-0.5">
                          +{coupon._value} pts
                        </span>
                      </td>

                      {/* Status & Expiry */}
                      <td className="py-5 px-5">
                        <div className="flex flex-col items-start gap-1.5">
                          <span
                            className={`px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded-sm border ${badgeStyle}`}
                          >
                            {STATUS_LABELS[status]}
                          </span>
                          <span className="text-xs font-medium text-[#0A0A0A]/55 whitespace-nowrap">
                            Exp: {formatDate(coupon.expiresAt)}
                          </span>
                        </div>
                      </td>

                      {/* Actions (Always includes Delete once coupon is issued) */}
                      <td className="py-5 px-6 text-right print:hidden">
                        <div className="flex items-center justify-end gap-2">
                          {waShareUrl && (
                            <a
                              href={waShareUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Send coupon via WhatsApp"
                              className="p-2.5 border border-green-200 bg-green-50 text-green-700 hover:bg-green-600 hover:text-white transition-colors rounded-sm"
                            >
                              <MessageCircle size={15} />
                            </a>
                          )}

                          {status === "ACTIVE" && (
                            <button
                              type="button"
                              onClick={() => {
                                setRevokeTarget(coupon);
                                setRevokeReason("");
                              }}
                              className="px-3 py-2 bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-600 hover:text-white text-xs font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1.5"
                              title="Block code without deleting record"
                            >
                              <Ban size={13} /> Revoke
                            </button>
                          )}

                          {status === "REVOKED" && !isExpired && (
                            <button
                              type="button"
                              disabled={restoringId === coupon.id}
                              onClick={() => handleRestoreCoupon(coupon)}
                              className="px-3 py-2 bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] hover:border-[#0A3622] hover:text-[#0A3622] text-xs font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1.5 disabled:opacity-50"
                            >
                              {restoringId === coupon.id ? (
                                <Loader2 size={13} className="animate-spin" />
                              ) : (
                                <RotateCcw size={13} />
                              )}
                              Restore
                            </button>
                          )}

                          {/* Permanent Delete Button (Always Available on Every Issued Coupon) */}
                          <button
                            type="button"
                            onClick={() => openDeleteModal(coupon)}
                            title="Permanently delete coupon from database & user account"
                            className="px-3 py-2 bg-red-50 border border-red-200 text-red-600 hover:bg-red-600 hover:text-white text-xs font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1.5"
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>

            {/* TOTALS FOOTER */}
            {filteredCoupons.length > 0 && (
              <tfoot>
                <tr className="bg-[#FAF8F5] border-t-2 border-[#0A0A0A]/15 font-bold">
                  <td
                    colSpan={3}
                    className="py-4 px-6 text-xs uppercase tracking-wider text-[#0A0A0A]/75"
                  >
                    Showing {filteredCoupons.length} of {enrichedCoupons.length} Coupons
                  </td>
                  <td className="py-4 px-5 text-right text-base text-[#0A3622] whitespace-nowrap">
                    ₹{filteredValueSum.toLocaleString("en-IN")}
                  </td>
                  <td colSpan={2} className="py-4 px-6" />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* MODAL 1: REVOKE CONFIRMATION MODAL */}
      <AnimatePresence>
        {revokeTarget && (
          <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-4 print:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isRevoking && setRevokeTarget(null)}
              className="absolute inset-0 bg-[#0A0A0A]/60 backdrop-blur-sm cursor-pointer"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 40 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative bg-white w-full max-w-md shadow-2xl border border-[#0A0A0A]/10 z-10 flex flex-col rounded-sm overflow-hidden mb-4 sm:mb-0"
            >
              <div className="px-6 py-4 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-[#FAF8F5]">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#0A0A0A]">
                    Revoke Coupon
                  </h2>
                  <p className="text-xs font-mono font-bold text-amber-700 mt-0.5">
                    {revokeTarget.code} • ₹{revokeTarget._value.toLocaleString("en-IN")}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isRevoking}
                  onClick={() => setRevokeTarget(null)}
                  className="text-[#0A0A0A]/45 hover:text-[#0A0A0A] p-1 rounded-sm disabled:opacity-40"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex items-start gap-3.5 p-4 bg-amber-50 border border-amber-200 rounded-sm">
                  <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Ban size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-800 mb-1 flex items-center gap-1.5">
                      <AlertTriangle size={13} /> Deactivate Voucher
                    </p>
                    <p className="text-xs text-[#0A0A0A]/80 leading-relaxed">
                      Revoking{" "}
                      <strong className="text-[#0A0A0A] font-mono">{revokeTarget.code}</strong> will
                      block redemption while keeping this voucher in your history log.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/65">
                    Reason for Revoking (Optional)
                  </label>
                  <input
                    type="text"
                    value={revokeReason}
                    onChange={(e) => setRevokeReason(e.target.value)}
                    placeholder="e.g. Issued by mistake, duplicate voucher..."
                    className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/20 py-2.5 px-3.5 text-sm outline-none focus:border-amber-600 rounded-sm"
                  />
                </div>
              </div>

              <div className="p-4 border-t border-[#0A0A0A]/10 bg-[#FAF8F5] flex flex-col-reverse sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={isRevoking}
                  onClick={() => setRevokeTarget(null)}
                  className="w-full sm:flex-1 py-3 bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] text-xs font-bold uppercase tracking-wider hover:bg-[#FAF8F5] transition-colors rounded-sm disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRevoke}
                  disabled={isRevoking}
                  className="w-full sm:flex-1 py-3 bg-amber-600 text-white text-xs font-bold uppercase tracking-wider hover:bg-amber-700 transition-colors flex justify-center items-center gap-2 disabled:opacity-50 rounded-sm shadow-md"
                >
                  {isRevoking ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <>
                      <Ban size={14} /> Confirm Revoke
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: PERMANENT DELETE FROM DATABASE & USER ACCOUNT */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-[130] flex items-end sm:items-center justify-center p-4 print:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isDeleting && setDeleteTarget(null)}
              className="absolute inset-0 bg-[#0A0A0A]/60 backdrop-blur-sm cursor-pointer"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 40 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative bg-white w-full max-w-md shadow-2xl border border-[#0A0A0A]/10 z-10 flex flex-col rounded-sm overflow-hidden mb-4 sm:mb-0"
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-[#FAF8F5]">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#0A0A0A]">
                    Delete Coupon Permanently
                  </h2>
                  <p className="text-xs font-mono font-bold text-red-600 mt-0.5">
                    {deleteTarget.code} • ₹{deleteTarget._value.toLocaleString("en-IN")}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setDeleteTarget(null)}
                  className="text-[#0A0A0A]/45 hover:text-[#0A0A0A] p-1 rounded-sm disabled:opacity-40"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-4">
                <div className="flex items-start gap-3.5 p-4 bg-red-50/70 border border-red-200 rounded-sm">
                  <div className="w-9 h-9 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Trash2 size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-red-600 mb-1 flex items-center gap-1.5">
                      <AlertTriangle size={13} /> Permanent Database &amp; Account Wipe
                    </p>
                    <p className="text-xs text-[#0A0A0A]/80 leading-relaxed">
                      This will permanently erase{" "}
                      <strong className="text-[#0A0A0A] font-mono">{deleteTarget.code}</strong>{" "}
                      (assigned to{" "}
                      <strong className="text-[#0A0A0A]">
                        {deleteTarget._recipientName || deleteTarget._dispatchedEmail}
                      </strong>
                      ) from the entire database and strip it from their account. This cannot be
                      undone.
                    </p>
                  </div>
                </div>

                {deleteTarget._status === "REDEEMED" && (
                  <label className="flex items-start gap-3 p-3.5 bg-[#FAF8F5] border border-[#0A0A0A]/15 rounded-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={deductFromAccount}
                      onChange={(e) => setDeductFromAccount(e.target.checked)}
                      className="mt-0.5 accent-red-600"
                    />
                    <div className="text-xs leading-relaxed">
                      <span className="font-bold text-[#0A0A0A] block">
                        Deduct ₹{deleteTarget._value.toLocaleString("en-IN")} points from user&apos;s
                        account
                      </span>
                      <span className="text-[#0A0A0A]/60 block mt-0.5">
                        Reverses the redeemed points on{" "}
                        <strong>
                          {deleteTarget._redeemedEmail || deleteTarget._dispatchedEmail}
                        </strong>{" "}
                        so they can no longer spend them.
                      </span>
                    </div>
                  </label>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-[#0A0A0A]/10 bg-[#FAF8F5] flex flex-col-reverse sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setDeleteTarget(null)}
                  className="w-full sm:flex-1 py-3 bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] text-xs font-bold uppercase tracking-wider hover:bg-[#FAF8F5] transition-colors rounded-sm disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPermanentDelete}
                  disabled={isDeleting}
                  className="w-full sm:flex-1 py-3 bg-red-600 text-white text-xs font-bold uppercase tracking-wider hover:bg-red-700 transition-colors flex justify-center items-center gap-2 disabled:opacity-50 rounded-sm shadow-md shadow-red-600/20"
                >
                  {isDeleting ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <>
                      <Trash2 size={14} /> Delete Forever
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}