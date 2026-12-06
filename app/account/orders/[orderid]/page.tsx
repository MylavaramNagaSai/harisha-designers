"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { doc, onSnapshot } from "firebase/firestore";
import {
  Loader2,
  ArrowLeft,
  Package,
  Truck,
  MapPin,
  Receipt,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  X,
  ExternalLink,
} from "lucide-react";
import TrackingNoticeModal from "@/components/TrackingNoticeModal";

function OrderDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = params?.orderid as string;

  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);

  // Ensure ?track=1 only auto-opens the modal once per page visit
  const hasAutoOpenedTracking = useRef(false);

  useEffect(() => {
    if (!orderId) {
      setIsLoading(false);
      return;
    }

    let unsubscribeDoc: () => void = () => {};
    let unsubscribeAuth: () => void = () => {};

    const initAuthAndFetch = async () => {
      try {
        const firebaseModule = (await import("@/lib/firebase")) as any;
        const auth = firebaseModule.auth;
        const db = firebaseModule.db;

        unsubscribeAuth = auth.onAuthStateChanged((user: any) => {
          if (!user) {
            setIsLoading(false);
            return;
          }

          const orderRef = doc(db, "users", user.uid, "orders", orderId);

          unsubscribeDoc = onSnapshot(
            orderRef,
            (docSnap) => {
              if (docSnap.exists()) {
                setOrder({ id: docSnap.id, ...docSnap.data() });
              }
              setIsLoading(false);
            },
            (error) => {
              console.error("Error fetching live order:", error);
              setIsLoading(false);
            }
          );
        });
      } catch (error) {
        console.error("Error initializing Firebase:", error);
        setIsLoading(false);
      }
    };

    initAuthAndFetch();

    return () => {
      if (unsubscribeAuth) unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, [orderId]);

  // Auto-open the real-time tracking notice popup when opened from the dispatch email (?track=1)
  useEffect(() => {
    if (
      !isLoading &&
      order &&
      searchParams.get("track") === "1" &&
      !hasAutoOpenedTracking.current
    ) {
      hasAutoOpenedTracking.current = true;
      setIsTrackingModalOpen(true);
    }
  }, [isLoading, order, searchParams]);

  if (isLoading) {
    return (
      <div className="h-[50vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-[#0A0A0A]/30 w-8 h-8 md:w-10 md:h-10" />
        <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">
          Loading Order...
        </span>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="py-24 flex flex-col items-center justify-center text-center bg-[#FAF8F5] border border-[#0A0A0A]/10 border-dashed rounded-sm px-4">
        <Package
          size={32}
          className="text-[#0A0A0A]/20 mb-4 md:mb-6"
          strokeWidth={1.5}
        />
        <h1 className="text-sm md:text-base font-bold tracking-[0.2em] text-[#0A0A0A] uppercase mb-2">
          Order Not Found
        </h1>
        <p className="text-[9px] md:text-[10px] font-medium text-[#0A0A0A]/50 mb-6 md:mb-8 tracking-widest uppercase">
          The requested order could not be located in your history.
        </p>
        <button
          onClick={() => router.back()}
          className="px-8 py-3.5 bg-[#0A0A0A] text-[#FAF8F5] text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors rounded-sm shadow-md"
        >
          Return to Orders
        </button>
      </div>
    );
  }

  const formatExpectedDate = (isoString: string) => {
    if (!isoString) return "Calculating...";
    return new Date(isoString).toLocaleDateString("en-GB", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  };

  const currentStatus = (order.status || "").trim().toLowerCase();
  const isReturnFlow = [
    "return requested",
    "return approved",
    "return rejected",
    "replaced",
  ].includes(currentStatus);

  const stepsToShow = isReturnFlow
    ? currentStatus === "return rejected"
      ? ["Delivered", "Return Requested", "Return Rejected"]
      : ["Delivered", "Return Requested", "Return Approved", "Replaced"]
    : ["Confirmed", "Processing", "Dispatched", "Delivered"];

  let currentStepIndex = stepsToShow.findIndex(
    (s) => s.toLowerCase() === currentStatus
  );
  if (currentStepIndex === -1) currentStepIndex = 0;

  const displayItems =
    order.items && order.items.length > 0
      ? order.items
      : [
          {
            productId: order.productId,
            title: order.productTitle,
            brandName: order.brandName || "Harisha Designers",
            price: order.totalAmount - (order.shippingCost || 0),
            quantity: 1,
            size: order.size || "Standard",
            color: order.color || "Standard",
            image: order.image,
          },
        ];

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex-1 flex flex-col w-full pb-24 lg:pb-12"
      >
        {/* FLUID HEADER & BACK BUTTON */}
        <div className="flex flex-col gap-3 md:gap-4 mb-6 md:mb-10">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1.5 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 hover:text-[#0A0A0A] transition-colors w-max"
          >
            <ArrowLeft size={12} className="md:w-3.5 md:h-3.5" /> Back to Orders
          </button>
          <div className="border-b border-[#0A0A0A]/10 pb-5 md:pb-6">
            <h1 className="text-xl md:text-3xl lg:text-4xl font-light tracking-[0.15em] md:tracking-[0.2em] text-[#0A0A0A] uppercase mb-1.5 md:mb-2">
              Order Details
            </h1>
            <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 break-all leading-relaxed pr-4">
              ID: {order.id.toUpperCase()}
            </p>
          </div>
        </div>

        {/* 1. LIVE TRACKING STATUS */}
        <div className="bg-white p-5 md:p-8 lg:p-10 border border-[#0A0A0A]/10 mb-6 md:mb-8 flex flex-col overflow-hidden shadow-sm rounded-sm">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8 md:mb-12">
            <h2 className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] flex items-center gap-2">
              <Truck size={14} className="text-[#0A3622] md:w-4 md:h-4" /> Live
              Tracking Status
            </h2>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex items-center justify-center md:justify-start gap-2 bg-[#FAF8F5] px-4 py-2.5 md:py-2 border border-[#0A0A0A]/5 rounded-sm">
                <Calendar
                  size={12}
                  className="text-[#0A3622] md:w-3.5 md:h-3.5 shrink-0"
                />
                <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]">
                  {isReturnFlow ? "Updated:" : "Expected:"}{" "}
                  <span className="text-[#0A3622] ml-1">
                    {formatExpectedDate(
                      order.returnDetails?.processedAt ||
                        order.expectedDelivery ||
                        order.createdAt
                    )}
                  </span>
                </span>
              </div>

              {!isReturnFlow && (
                <button
                  type="button"
                  onClick={() => setIsTrackingModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 md:py-2 bg-[#0A3622] text-[#FAF8F5] hover:bg-[#062115] transition-colors text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] rounded-sm shadow-sm"
                >
                  <Truck size={12} className="shrink-0" />
                  Track Package
                </button>
              )}
            </div>
          </div>

          {/* Responsive Stepper */}
          <div className="relative flex justify-between items-center w-full px-2 md:px-8 pb-4">
            <div className="absolute top-2.5 md:top-3 left-4 right-4 md:left-12 md:right-12 h-[2px] bg-[#0A0A0A]/10 -z-10"></div>

            <motion.div
              initial={{ width: 0 }}
              animate={{
                width:
                  currentStepIndex > 0
                    ? `calc(${
                        (currentStepIndex / (stepsToShow.length - 1)) * 100
                      }% - 2rem)`
                    : "0%",
              }}
              transition={{ duration: 1, ease: "easeInOut" }}
              className={`absolute top-2.5 md:top-3 left-4 md:left-12 h-[2px] -translate-y-1/2 z-0 ${
                currentStatus === "return rejected"
                  ? "bg-red-500"
                  : "bg-[#0A3622]"
              }`}
            />

            {stepsToShow.map((step, index) => {
              const isActive = index <= currentStepIndex;
              const isRejectedStep = step === "Return Rejected";

              return (
                <div
                  key={step}
                  className="relative z-10 flex flex-col items-center gap-3 bg-white px-2"
                >
                  <div className="relative flex items-center justify-center">
                    <div
                      className={`relative z-10 w-5 h-5 md:w-6 md:h-6 rounded-full border-[2px] flex items-center justify-center transition-colors duration-500 ${
                        isActive
                          ? isRejectedStep
                            ? "bg-red-500 border-red-500 text-white"
                            : "bg-[#0A3622] border-[#0A3622] text-white shadow-[0_0_10px_rgba(10,54,34,0.3)]"
                          : "bg-white border-[#0A0A0A]/20 text-transparent"
                      }`}
                    >
                      {isActive && (
                        <CheckCircle2
                          size={10}
                          strokeWidth={3}
                          className="md:w-3.5 md:h-3.5"
                        />
                      )}
                    </div>
                  </div>
                  <span
                    className={`absolute top-8 md:top-10 text-[7px] md:text-[9px] font-bold uppercase tracking-widest text-center w-max ${
                      isActive
                        ? isRejectedStep
                          ? "text-red-500"
                          : "text-[#0A0A0A]"
                        : "text-[#0A0A0A]/30"
                    }`}
                  >
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. SPACIOUS ITEM DETAILS */}
        <div className="bg-white p-5 md:p-8 lg:p-10 border border-[#0A0A0A]/10 mb-6 md:mb-8 shadow-sm rounded-sm">
          <h2 className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 md:mb-8 flex items-center gap-2">
            <Package size={14} className="text-[#0A3622] md:w-4 md:h-4" /> Item
            Details ({displayItems.length})
          </h2>

          <div className="flex flex-col gap-8 md:gap-10">
            {displayItems.map((item: any, idx: number) => (
              <div
                key={idx}
                className="flex flex-col md:flex-row gap-5 md:gap-8 border-b border-[#0A0A0A]/5 pb-8 md:pb-10 last:border-0 last:pb-0"
              >
                <div className="w-full md:w-32 lg:w-40 aspect-[4/5] md:aspect-[3/4] bg-[#FAF8F5] border border-[#0A0A0A]/5 shrink-0 rounded-sm overflow-hidden">
                  <img
                    src={
                      item.image ||
                      item.images?.[0] ||
                      "https://placehold.co/300x400?text=Product"
                    }
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex flex-col flex-1 min-w-0">
                  <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-2 md:gap-4 mb-4 md:mb-6">
                    <div className="min-w-0">
                      <span className="block text-[8px] md:text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 mb-1.5 md:mb-2 truncate">
                        Sold by {item.brandName || "Harisha Designers"}
                      </span>
                      <h3 className="text-sm md:text-base lg:text-lg font-bold text-[#0F1C16] uppercase tracking-wide leading-snug mb-1 md:mb-2 pr-2">
                        {item.title || item.productTitle || item.name}
                      </h3>
                      <span className="text-[9px] md:text-[10px] text-[#0A0A0A]/40 uppercase tracking-widest block truncate">
                        ID: {item.productId}
                      </span>
                    </div>
                    <div className="text-left md:text-right mt-2 md:mt-0">
                      <span className="text-lg md:text-xl font-light tracking-wide text-[#0A0A0A]">
                        ₹{Number(item.price).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 md:gap-8 border-t border-b border-[#0A0A0A]/5 py-4 mb-5 md:mb-6 bg-[#FAF8F5]/50 md:bg-transparent px-3 md:px-0 rounded-sm md:rounded-none">
                    <div className="flex flex-col gap-1 md:gap-1.5">
                      <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                        Size
                      </span>
                      <span className="text-[11px] md:text-xs font-bold text-[#0A0A0A] uppercase tracking-wider">
                        {item.size}
                      </span>
                    </div>
                    {item.color && item.color !== "Standard" && (
                      <div className="flex flex-col gap-1 md:gap-1.5">
                        <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                          Shade
                        </span>
                        <span className="text-[11px] md:text-xs font-bold text-[#0A0A0A] uppercase tracking-wider">
                          {item.color}
                        </span>
                      </div>
                    )}
                    <div className="flex flex-col gap-1 md:gap-1.5">
                      <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                        Quantity
                      </span>
                      <span className="text-[11px] md:text-xs font-bold text-[#0A0A0A] uppercase tracking-wider">
                        {item.quantity || 1}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/product/${item.productId}`}
                    className="w-full md:w-max px-6 py-4 md:py-3.5 border border-[#0A0A0A]/20 text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white transition-all text-[10px] md:text-[9px] font-bold uppercase tracking-[0.2em] rounded-sm flex items-center justify-center gap-2 mt-auto"
                  >
                    View Product{" "}
                    <ExternalLink size={14} className="md:w-3.5 md:h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-end pt-6 md:pt-8 mt-4 border-t border-[#0A0A0A]/10">
            <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">
              Total Amount Paid
            </span>
            <span className="text-xl md:text-2xl lg:text-3xl font-light tracking-wide text-[#0A0A0A]">
              ₹{(order.totalAmount || 0).toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        {/* 3. ORDER META DATA GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          <div className="bg-white p-5 md:p-6 lg:p-8 border border-[#0A0A0A]/10 shadow-sm flex flex-col h-full rounded-sm">
            <h2 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-4 md:mb-5 flex items-center gap-2 border-b border-[#0A0A0A]/5 pb-3">
              <MapPin size={14} className="text-[#0A3622] md:w-4 md:h-4" />{" "}
              Shipping
            </h2>
            <div className="text-[9px] md:text-[10px] leading-relaxed tracking-wider text-[#0A0A0A]/80 uppercase flex-1">
              <span className="font-bold text-[#0A0A0A] block mb-1.5 md:mb-2 truncate pr-2">
                {order.deliveryAddress?.fullName}
              </span>
              <span className="block truncate pr-2">
                {order.deliveryAddress?.houseNumber},{" "}
                {order.deliveryAddress?.street}
              </span>
              <span className="block truncate pr-2">
                {order.deliveryAddress?.district},{" "}
                {order.deliveryAddress?.state}
              </span>
              <span className="block truncate pr-2">
                {order.deliveryAddress?.pincode}
              </span>
            </div>
          </div>

          {isReturnFlow ? (
            <div className="bg-white p-5 md:p-6 lg:p-8 border border-[#0A0A0A]/10 shadow-sm flex flex-col h-full rounded-sm">
              <h2 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-4 md:mb-5 flex items-center gap-2 border-b border-[#0A0A0A]/5 pb-3">
                <AlertTriangle
                  size={14}
                  className="text-[#F2A900] md:w-4 md:h-4"
                />{" "}
                Returns
              </h2>
              <div className="flex flex-col gap-3 flex-1">
                <div>
                  <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">
                    Reason
                  </span>
                  <span className="text-[9px] md:text-[10px] font-bold text-[#0A0A0A] uppercase tracking-wide line-clamp-2">
                    {order.returnDetails?.reason || "Not Specified"}
                  </span>
                </div>
                <div
                  className={`mt-auto p-3 border flex items-center gap-2 rounded-sm ${
                    currentStatus === "return approved"
                      ? "bg-[#0A3622]/5 border-[#0A3622]/20 text-[#0A3622]"
                      : currentStatus === "return rejected"
                      ? "bg-red-500/5 border-red-500/20 text-red-600"
                      : "bg-[#F2A900]/5 border-[#F2A900]/20 text-[#F2A900]"
                  }`}
                >
                  {currentStatus === "return approved" ? (
                    <CheckCircle2 size={14} />
                  ) : currentStatus === "return rejected" ? (
                    <X size={14} />
                  ) : (
                    <Clock size={14} />
                  )}
                  <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.15em]">
                    {currentStatus === "return requested"
                      ? "Under Review"
                      : currentStatus === "return approved"
                      ? "Approved"
                      : "Rejected"}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-5 md:p-6 lg:p-8 border border-[#0A0A0A]/10 shadow-sm flex flex-col h-full rounded-sm">
              <h2 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-4 md:mb-5 flex items-center gap-2 border-b border-[#0A0A0A]/5 pb-3">
                <Clock size={14} className="text-[#0A3622] md:w-4 md:h-4" />{" "}
                Logistics
              </h2>
              <div className="flex flex-col gap-3 md:gap-4 flex-1">
                <div>
                  <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">
                    Courier
                  </span>
                  <span className="text-[9px] md:text-[10px] tracking-widest text-[#0A0A0A] uppercase font-bold">
                    Delhivery Surface
                  </span>
                </div>
                <div>
                  <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">
                    Tracking (AWB)
                  </span>
                  <span className="text-[9px] md:text-[10px] tracking-widest text-[#0A3622] uppercase font-bold break-all">
                    {order.awb || "PENDING"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsTrackingModalOpen(true)}
                  className="mt-auto w-full py-2.5 border border-[#0A3622] text-[#0A3622] hover:bg-[#0A3622] hover:text-[#FAF8F5] transition-colors text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] rounded-sm flex items-center justify-center gap-2"
                >
                  Track Shipment <ExternalLink size={12} />
                </button>
              </div>
            </div>
          )}

          <div className="bg-white p-5 md:p-6 lg:p-8 border border-[#0A0A0A]/10 shadow-sm flex flex-col h-full rounded-sm">
            <h2 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-4 md:mb-5 flex items-center gap-2 border-b border-[#0A0A0A]/5 pb-3">
              <Receipt size={14} className="text-[#0A3622] md:w-4 md:h-4" />{" "}
              Payment
            </h2>
            <div className="flex flex-col flex-1">
              <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1.5 md:mb-2">
                Transaction ID (TXN)
              </span>
              <span className="text-[8px] md:text-[9px] tracking-widest text-[#0A0A0A] uppercase font-mono bg-[#FAF8F5] p-2.5 md:p-2 border border-[#0A0A0A]/10 break-all rounded-sm">
                {order.razorpayPaymentId || "N/A"}
              </span>
              <div className="mt-auto pt-4 flex justify-between items-center text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 border-t border-[#0A0A0A]/5">
                <span>Method</span>
                <span className="text-[#0A0A0A]">
                  {order.paymentMethod || "Prepaid"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* REAL-TIME COURIER TRACKING NOTICE POPUP */}
      <TrackingNoticeModal
        isOpen={isTrackingModalOpen}
        onClose={() => setIsTrackingModalOpen(false)}
        awb={order.awb}
        orderId={order.id}
      />
    </>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="h-[50vh] flex flex-col items-center justify-center gap-4">
          <Loader2 className="animate-spin text-[#0A0A0A]/30 w-8 h-8 md:w-10 md:h-10" />
          <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">
            Loading Order...
          </span>
        </div>
      }
    >
      <OrderDetailsContent />
    </Suspense>
  );
}