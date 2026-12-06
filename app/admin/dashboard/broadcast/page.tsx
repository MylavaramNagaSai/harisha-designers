"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Users,
  Image as ImageIcon,
  Type,
  Loader2,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  X,
  Mail,
  Search,
  Copy,
  ShieldCheck,
  Phone,
  CheckSquare,
  Square,
} from "lucide-react";
import { collection, query, onSnapshot } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

interface ActiveRecipient {
  id: string;
  email: string;
  name: string;
  phone: string;
}

const isUserActive = (data: any): boolean => {
  if (data.isDisabled === true || data.disabled === true) return false;
  if (data.isBlocked === true || data.blocked === true) return false;
  if (data.isDeleted === true || data.deleted === true) return false;
  if (data.unsubscribed === true || data.emailOptOut === true) return false;

  const status = String(data.status || "").trim().toLowerCase();
  if (["inactive", "disabled", "suspended", "blocked", "banned", "deleted"].includes(status)) {
    return false;
  }

  return true;
};

const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export default function BroadcastPage() {
  const [totalDocsCount, setTotalDocsCount] = useState(0);
  const [recipients, setRecipients] = useState<ActiveRecipient[]>([]);
  const [loadingAudience, setLoadingAudience] = useState(true);
  const [audienceSearch, setAudienceSearch] = useState("");
  const [excludedEmails, setExcludedEmails] = useState<Record<string, boolean>>({});

  // Composer State
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Delivery & UI State
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [progressText, setProgressText] = useState("");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToast({ message: text, type });
    setTimeout(() => setToast(null), 4500);
  };

  // 1. LIVE ACTIVE AUDIENCE LISTENER
  useEffect(() => {
    let unsubscribe: () => void = () => {};

    const initFetch = async () => {
      try {
        const firebaseModule = (await import("@/lib/firebase")) as any;
        const db = firebaseModule.db;

        const q = query(collection(db, "users"));

        unsubscribe = onSnapshot(
          q,
          (snapshot) => {
            setTotalDocsCount(snapshot.size);

            const seenEmails = new Set<string>();
            const activeList: ActiveRecipient[] = [];

            snapshot.forEach((docSnap) => {
              const data = docSnap.data() as any;
              const rawEmail = String(data.email || "").trim().toLowerCase();

              if (!rawEmail || !isValidEmail(rawEmail)) return;
              if (!isUserActive(data)) return;
              if (seenEmails.has(rawEmail)) return;

              seenEmails.add(rawEmail);

              const resolvedName = String(
                data.name || data.fullName || data.displayName || data.customerName || ""
              ).trim();

              const resolvedPhone = String(
                data.phone || data.phoneNumber || data.mobile || data.whatsapp || ""
              ).trim();

              activeList.push({
                id: docSnap.id,
                email: rawEmail,
                name: resolvedName,
                phone: resolvedPhone,
              });
            });

            activeList.sort((a, b) =>
              (a.name || a.email).localeCompare(b.name || b.email)
            );

            setRecipients(activeList);
            setLoadingAudience(false);
          },
          (error) => {
            console.error("Audience listener error:", error);
            setLoadingAudience(false);
            showToast("Failed to sync active email list.", "error");
          }
        );
      } catch (error) {
        console.error("Error initializing Firebase:", error);
        setLoadingAudience(false);
      }
    };

    initFetch();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Filtered audience for the directory panel
  const filteredRecipients = useMemo(() => {
    const q = audienceSearch.trim().toLowerCase();
    if (!q) return recipients;
    return recipients.filter(
      (r) =>
        r.email.includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q)
    );
  }, [recipients, audienceSearch]);

  // Selected target emails for broadcast
  const selectedEmails = useMemo(
    () => recipients.filter((r) => !excludedEmails[r.email]).map((r) => r.email),
    [recipients, excludedEmails]
  );

  const toggleRecipient = (email: string) => {
    setExcludedEmails((prev) => ({ ...prev, [email]: !prev[email] }));
  };

  const selectAllVisible = () => {
    setExcludedEmails((prev) => {
      const next = { ...prev };
      filteredRecipients.forEach((r) => {
        delete next[r.email];
      });
      return next;
    });
  };

  const deselectAllVisible = () => {
    setExcludedEmails((prev) => {
      const next = { ...prev };
      filteredRecipients.forEach((r) => {
        next[r.email] = true;
      });
      return next;
    });
  };

  const copyAllActiveEmails = () => {
    if (selectedEmails.length === 0) {
      showToast("No active emails selected to copy.", "error");
      return;
    }
    navigator.clipboard.writeText(selectedEmails.join(", "));
    showToast(
      `Copied ${selectedEmails.length} active ${selectedEmails.length === 1 ? "email" : "emails"} to clipboard.`
    );
  };

  // 2. HANDLE LOCAL IMAGE SELECTION
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (imagePreview) URL.revokeObjectURL(imagePreview);
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const clearImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview(null);
  };

  // 3. OPEN CONFIRMATION MODAL BEFORE SENDING
  const handleRequestBroadcast = (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedEmails.length === 0) {
      showToast("Select at least one active email recipient.", "error");
      return;
    }
    if (!subject.trim() || !message.trim()) {
      showToast("Subject and Message are required.", "error");
      return;
    }

    setShowConfirmModal(true);
  };

  // 4. MASTER BROADCAST EXECUTION
  const handleConfirmBroadcast = async () => {
    setIsSending(true);
    setProgressText("");

    try {
      const firebaseModule = (await import("@/lib/firebase")) as any;
      const storage = firebaseModule.storage;

      let finalImageUrl = "";

      if (imageFile) {
        setProgressText("Uploading banner image...");
        const fileRef = ref(storage, `broadcasts/${Date.now()}_${imageFile.name}`);
        const uploadResult = await uploadBytes(fileRef, imageFile);
        finalImageUrl = await getDownloadURL(uploadResult.ref);
      }

      setProgressText(`Transmitting to ${selectedEmails.length} clients...`);

      const res = await fetch("/api/send-broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subject.trim(),
          message: message.trim(),
          imageUrl: finalImageUrl,
          emails: selectedEmails,
        }),
      });

      const data = await res.json();

      if (data.success) {
        showToast(
          `Broadcast delivered to ${selectedEmails.length} active ${selectedEmails.length === 1 ? "client" : "clients"}.`
        );
        setSubject("");
        setMessage("");
        clearImage();
        setShowConfirmModal(false);
      } else {
        showToast(data.message || "Failed to send broadcast.", "error");
      }
    } catch (error) {
      console.error(error);
      showToast("A network error occurred while transmitting.", "error");
    } finally {
      setIsSending(false);
      setProgressText("");
    }
  };

  const skippedCount = Math.max(0, totalDocsCount - recipients.length);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0A0A0A] pb-20 w-full mx-auto max-w-[1600px] 2xl:max-w-[2000px] mt-4 md:mt-8 relative">
      {/* CONSISTENT ATELIER TOAST */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            className={`fixed bottom-8 right-8 z-[600] flex items-center gap-3 px-6 py-4 rounded-sm shadow-2xl text-xs font-bold uppercase tracking-wider text-white ${
              toast.type === "success" ? "bg-[#0A3622]" : "bg-red-600"
            }`}
          >
            {toast.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* PAGE HEADER */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#0A0A0A]/10 pb-6 md:pb-8 mb-8"
      >
        <div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-light tracking-[0.16em] uppercase text-[#0A0A0A] mb-2">
            Client Broadcast
          </h1>
          <p className="text-sm font-medium text-[#0A0A0A]/60">
            Review all registered active client emails and dispatch promotions via private BCC.
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 md:gap-8 w-full items-start">
        {/* LEFT COLUMN: AUDIENCE STATS + ACTIVE REGISTERED EMAILS LIST */}
        <div className="xl:col-span-5 flex flex-col gap-5">
          {/* Audience Reach Card */}
          <div className="bg-white p-6 md:p-7 border border-[#0A0A0A]/10 shadow-sm rounded-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-[#0A3622]" />

            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/60 flex items-center gap-2">
                <Users size={15} className="text-[#0A3622]" /> Active Email Reach
              </span>
              <span className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#0A3622]/10 text-[#0A3622] text-[11px] font-bold uppercase tracking-wider rounded-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0A3622] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0A3622]" />
                </span>
                Live Sync
              </span>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-5xl font-light tracking-tight text-[#0A0A0A]">
                {loadingAudience ? "..." : selectedEmails.length.toLocaleString("en-IN")}
              </span>
              <span className="text-sm font-semibold text-[#0A0A0A]/55">
                of {recipients.length.toLocaleString("en-IN")} active{" "}
                {recipients.length === 1 ? "email" : "emails"} selected
              </span>
            </div>

            <div className="mt-4 pt-4 border-t border-[#0A0A0A]/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#0A0A0A]/60">
              <span>
                Registered Users: <strong className="text-[#0A0A0A]">{totalDocsCount}</strong>
                {skippedCount > 0 && ` • ${skippedCount} without active email`}
              </span>
              <span className="font-semibold text-[#0A3622]">Private BCC Mode</span>
            </div>
          </div>

          {/* Active Registered Emails Directory */}
          <div className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-[#0A0A0A]/10 bg-[#FAF8F5] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Mail size={15} className="text-[#0A3622]" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]">
                  Registered Active Emails ({recipients.length})
                </h2>
              </div>

              <button
                type="button"
                onClick={copyAllActiveEmails}
                disabled={selectedEmails.length === 0}
                className="px-3 py-1.5 bg-white border border-[#0A0A0A]/15 hover:border-[#0A3622] text-[#0A0A0A] text-[11px] font-bold uppercase tracking-wider rounded-sm flex items-center gap-1.5 transition-colors disabled:opacity-40"
              >
                <Copy size={12} /> Copy Emails
              </button>
            </div>

            {/* Search & Quick Select Bar */}
            <div className="p-4 border-b border-[#0A0A0A]/10 space-y-3 bg-white">
              <div className="relative">
                <Search
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0A0A0A]/40"
                />
                <input
                  type="text"
                  value={audienceSearch}
                  onChange={(e) => setAudienceSearch(e.target.value)}
                  placeholder="Search client name, email, or phone..."
                  className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/15 py-2.5 pl-10 pr-9 text-sm font-medium text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm"
                />
                {audienceSearch && (
                  <button
                    type="button"
                    onClick={() => setAudienceSearch("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#0A0A0A]/45 hover:text-[#0A0A0A]"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {recipients.length > 0 && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#0A0A0A]/55 font-medium">
                    Showing {filteredRecipients.length} of {recipients.length}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={selectAllVisible}
                      className="font-bold text-[#0A3622] hover:underline uppercase tracking-wider text-[11px]"
                    >
                      Select All
                    </button>
                    <span className="text-[#0A0A0A]/20">|</span>
                    <button
                      type="button"
                      onClick={deselectAllVisible}
                      className="font-bold text-[#0A0A0A]/55 hover:text-red-600 uppercase tracking-wider text-[11px]"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Scrollable Active Emails List */}
            <div className="max-h-[420px] overflow-y-auto divide-y divide-[#0A0A0A]/10">
              {loadingAudience ? (
                <div className="py-14 flex flex-col items-center justify-center gap-2 text-xs font-semibold text-[#0A0A0A]/50">
                  <Loader2 size={22} className="animate-spin text-[#0A3622]" />
                  Loading registered emails...
                </div>
              ) : filteredRecipients.length === 0 ? (
                <div className="py-12 px-5 text-center text-sm font-medium text-[#0A0A0A]/50 bg-[#FAF8F5]">
                  {recipients.length === 0
                    ? "No registered active emails found."
                    : "No emails match your search."}
                </div>
              ) : (
                filteredRecipients.map((user) => {
                  const isSelected = !excludedEmails[user.email];
                  return (
                    <div
                      key={user.id}
                      onClick={() => toggleRecipient(user.email)}
                      className={`px-5 py-3.5 flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                        isSelected ? "hover:bg-[#FAF8F5]" : "bg-[#FAF8F5]/60 opacity-55"
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="mt-0.5 text-[#0A3622] shrink-0">
                          {isSelected ? (
                            <CheckSquare size={17} />
                          ) : (
                            <Square size={17} className="text-[#0A0A0A]/35" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0A0A0A] break-all leading-snug">
                            {user.email}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-xs text-[#0A0A0A]/60">
                            {user.name && <span className="font-medium">{user.name}</span>}
                            {user.phone && (
                              <span className="inline-flex items-center gap-1">
                                <Phone size={11} className="text-[#0A3622]" />
                                {user.phone}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-sm bg-[#0A3622]/10 text-[#0A3622] border border-[#0A3622]/20 shrink-0">
                        Active
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: COMPOSER FORM */}
        <div className="xl:col-span-7 bg-white p-6 md:p-8 lg:p-10 border border-[#0A0A0A]/10 shadow-sm rounded-sm">
          <form onSubmit={handleRequestBroadcast} className="flex flex-col gap-6 md:gap-7">
            {/* Subject Line */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/70 flex items-center gap-2">
                <Type size={14} className="text-[#0A3622]" /> Subject Line
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Exclusive Festive Offers Inside"
                className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/15 py-3.5 px-4 text-sm font-medium placeholder-[#0A0A0A]/35 focus:border-[#0A3622] outline-none transition-colors rounded-sm"
                required
              />
            </div>

            {/* Direct Image Upload Box */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/70 flex items-center gap-2">
                <ImageIcon size={14} className="text-[#0A3622]" /> Banner Image (Optional)
              </label>

              {imagePreview ? (
                <div className="relative w-full h-48 md:h-56 bg-[#FAF8F5] border border-[#0A0A0A]/15 rounded-sm overflow-hidden group">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-contain" />
                  <button
                    type="button"
                    onClick={clearImage}
                    title="Remove banner image"
                    className="absolute top-3 right-3 w-8 h-8 bg-white text-[#0A0A0A] border border-[#0A0A0A]/15 flex items-center justify-center rounded-full shadow-sm hover:bg-red-50 hover:text-red-600 transition-colors"
                  >
                    <X size={15} />
                  </button>
                </div>
              ) : (
                <label className="w-full h-32 border border-dashed border-[#0A0A0A]/25 hover:border-[#0A3622] bg-[#FAF8F5] flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors rounded-sm group">
                  <UploadCloud
                    size={22}
                    className="text-[#0A0A0A]/35 group-hover:text-[#0A3622] transition-colors"
                  />
                  <span className="text-sm font-medium text-[#0A0A0A]/70">
                    Click to upload banner image
                  </span>
                  <span className="text-xs uppercase tracking-wider text-[#0A0A0A]/40">
                    JPG, PNG, WEBP
                  </span>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              )}
            </div>

            {/* Message Body */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]/70 flex items-center gap-2">
                <Type size={14} className="text-[#0A3622]" /> Message Details
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your promotional message here..."
                rows={7}
                className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/15 py-3.5 px-4 text-sm font-medium placeholder-[#0A0A0A]/35 focus:border-[#0A3622] outline-none transition-colors rounded-sm resize-y leading-relaxed"
                required
              />
            </div>

            {/* Privacy Note */}
            <div className="p-4 bg-[#FAF8F5] border border-[#0A0A0A]/10 rounded-sm flex items-start gap-3">
              <ShieldCheck size={18} className="text-[#0A3622] shrink-0 mt-0.5" />
              <p className="text-xs leading-relaxed text-[#0A0A0A]/70">
                Delivered via <strong className="text-[#0A0A0A]">BCC (Blind Carbon Copy)</strong>{" "}
                so every recipient&apos;s email address stays strictly private and hidden from
                other clients.
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSending || selectedEmails.length === 0}
              className="w-full flex items-center justify-center gap-2.5 bg-[#0A0A0A] text-[#FAF8F5] py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-all disabled:opacity-50 disabled:cursor-not-allowed rounded-sm shadow-md"
            >
              <Send size={15} />
              Send Broadcast to {selectedEmails.length}{" "}
              {selectedEmails.length === 1 ? "Active Client" : "Active Clients"}
            </button>
          </form>
        </div>
      </div>

      {/* CONSISTENT ATELIER CONFIRM BROADCAST MODAL */}
      <AnimatePresence>
        {showConfirmModal && (
          <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isSending && setShowConfirmModal(false)}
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
                    Confirm Broadcast
                  </h2>
                  <p className="text-xs font-semibold text-[#0A3622] mt-0.5">
                    {selectedEmails.length}{" "}
                    {selectedEmails.length === 1 ? "Active Recipient" : "Active Recipients"}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isSending}
                  onClick={() => setShowConfirmModal(false)}
                  className="text-[#0A0A0A]/45 hover:text-[#0A0A0A] p-1 rounded-sm disabled:opacity-40"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="p-4 bg-[#0A3622]/5 border border-[#0A3622]/20 rounded-sm space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0A3622]">
                    Subject Preview
                  </p>
                  <p className="text-sm font-semibold text-[#0A0A0A] break-words">{subject}</p>
                  {imageFile && (
                    <p className="text-xs text-[#0A0A0A]/65">
                      Attachment: <strong>{imageFile.name}</strong>
                    </p>
                  )}
                </div>

                <p className="text-xs text-[#0A0A0A]/70 leading-relaxed">
                  Confirming will immediately send this email via private BCC to{" "}
                  <strong className="text-[#0A0A0A]">
                    {selectedEmails.length} active{" "}
                    {selectedEmails.length === 1 ? "email address" : "email addresses"}
                  </strong>
                  .
                </p>

                {isSending && progressText && (
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0A3622]">
                    <Loader2 size={14} className="animate-spin" />
                    {progressText}
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-[#0A0A0A]/10 bg-[#FAF8F5] flex flex-col-reverse sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={isSending}
                  onClick={() => setShowConfirmModal(false)}
                  className="w-full sm:flex-1 py-3 bg-white border border-[#0A0A0A]/20 text-[#0A0A0A] text-xs font-bold uppercase tracking-wider hover:bg-[#FAF8F5] transition-colors rounded-sm disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmBroadcast}
                  disabled={isSending}
                  className="w-full sm:flex-1 py-3 bg-[#0A3622] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#062115] transition-colors flex justify-center items-center gap-2 disabled:opacity-50 rounded-sm shadow-md"
                >
                  {isSending ? (
                    <>
                      <Loader2 size={15} className="animate-spin" /> Sending...
                    </>
                  ) : (
                    <>
                      <Send size={14} /> Confirm &amp; Send
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}