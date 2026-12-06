"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Truck, Clock, ExternalLink, X, Copy, Check } from "lucide-react";

interface TrackingNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  awb?: string;
  orderId?: string;
}

export default function TrackingNoticeModal({
  isOpen,
  onClose,
  awb,
  orderId,
}: TrackingNoticeModalProps) {
  const [copied, setCopied] = useState(false);

  const cleanAwb = (awb || "").trim();
  const hasValidAwb = Boolean(cleanAwb && cleanAwb.toUpperCase() !== "PENDING");
  const delhiveryUrl = hasValidAwb
    ? `https://www.delhivery.com/tracking/?id=${encodeURIComponent(cleanAwb)}`
    : "https://www.delhivery.com/tracking";

  const handleCopyAwb = async () => {
    if (!hasValidAwb) return;
    try {
      await navigator.clipboard.writeText(cleanAwb);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy AWB:", err);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[200] bg-[#0A0A0A]/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] bg-white border border-[#0A3622]/15 rounded-sm shadow-[0_30px_80px_rgba(10,54,34,0.22)] overflow-hidden relative"
          >
            {/* Emerald & Gold Top Accent Bar */}
            <div className="h-[3px] w-full bg-gradient-to-r from-[#0A3622] via-[#C5A059] to-[#0A3622]" />

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close tracking notice"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#FAF8F5] hover:bg-[#0A3622]/10 flex items-center justify-center text-[#0A0A0A]/60 hover:text-[#0A3622] transition-colors"
            >
              <X size={15} />
            </button>

            <div className="p-7 sm:p-8">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FAF8F5] border border-[#0A3622]/15 mb-5">
                <Truck size={12} className="text-[#0A3622]" />
                <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#0A3622]">
                  Live Tracking Notice
                </span>
              </div>

              <h3 className="text-lg font-light tracking-[0.12em] uppercase text-[#0A0A0A] mb-3">
                Real-Time Courier Sync
              </h3>

              <p className="text-xs leading-relaxed text-[#0A0A0A]/70 mb-5">
                Our backend courier partners (<strong className="text-[#0A3622]">Delhivery</strong>) and
                Harisha Designers systems work continuously to bring you real-time tracking updates.
                Occasionally, transit scans may experience a slight sync delay before appearing here.
              </p>

              {/* Sync Hint Box */}
              <div className="bg-[#FAF8F5] border border-[#0A3622]/10 rounded-sm p-4 mb-6 flex items-start gap-3">
                <Clock size={15} className="text-[#C5A059] shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#0A0A0A] mb-1">
                    {orderId ? `Order #${orderId}` : "Shipment Reference"}
                  </p>
                  {hasValidAwb ? (
                    <div className="flex items-center justify-between gap-2 mt-1.5">
                      <span className="text-xs font-mono font-bold text-[#0A3622] truncate">
                        AWB: {cleanAwb}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyAwb}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.15em] bg-white border border-[#0A3622]/20 text-[#0A3622] hover:bg-[#0A3622] hover:text-white rounded-sm transition-colors shrink-0"
                      >
                        {copied ? <Check size={11} /> : <Copy size={11} />}
                        {copied ? "Copied" : "Copy"}
                      </button>
                    </div>
                  ) : (
                    <p className="text-[10px] text-[#0A0A0A]/55 leading-relaxed">
                      Tracking number will populate as soon as the courier scans your parcel.
                    </p>
                  )}
                </div>
              </div>

              {/* Dual Tracking Buttons */}
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3.5 bg-[#0A3622] text-[#FAF8F5] text-[10px] font-bold uppercase tracking-[0.22em] hover:bg-[#062115] transition-colors rounded-sm"
                >
                  Track on Our Website
                </button>

                <a
                  href={delhiveryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="w-full py-3.5 bg-white text-[#0A3622] border border-[#0A3622] text-[10px] font-bold uppercase tracking-[0.22em] hover:bg-[#0A3622]/5 transition-colors rounded-sm flex items-center justify-center gap-2"
                >
                  <span>Track on Delhivery Website</span>
                  <ExternalLink size={13} />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}