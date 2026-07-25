"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { auth, db } from "@/lib/firebase";
import { collection, getDocs, doc, updateDoc, setDoc } from "firebase/firestore";
import { Loader2, Package, AlertTriangle, UploadCloud, X, Clock, CheckCircle2, ChevronRight, Info } from "lucide-react";

// --- HELPERS ---
// Convert images to Base64 strings for instant saving
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

// Safe date parser to prevent TypeScript and toMillis crashes during build
const getTime = (dateVal: any) => {
  if (!dateVal) return 0;
  if (typeof dateVal.toMillis === 'function') return dateVal.toMillis();
  return new Date(dateVal).getTime();
};

export default function ReturnsPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal States
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  
  const [returnReason, setReturnReason] = useState("");
  const [customReason, setCustomReason] = useState(""); // For the "Other" text box
  
  const [returnImages, setReturnImages] = useState<File[]>([]);
  const [isSubmittingReturn, setIsSubmittingReturn] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        setIsLoading(false);
        return;
      }
      try {
        const ordersRef = collection(db, "users", user.uid, "orders");
        const ordersSnap = await getDocs(ordersRef);
        
        const fetchedOrders = ordersSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as any));
        
        fetchedOrders.sort((a: any, b: any) => getTime(b.createdAt) - getTime(a.createdAt));
        
        setOrders(fetchedOrders);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setIsLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const isEligibleForReturn = (order: any) => {
    if (order.status !== "Delivered") return false;
    const deliveryDate = new Date(order.expectedDelivery || order.createdAt).getTime();
    
    // STRICT 24-HOUR WINDOW ENFORCEMENT
    const twentyFourHoursInMs = 24 * 60 * 60 * 1000;
    return (Date.now() - deliveryDate) <= twentyFourHoursInMs;
  };

  const eligibleOrders = orders.filter(isEligibleForReturn);
  const activeReturns = orders.filter(o => ["Return Requested", "Return Approved", "Return Rejected"].includes(o.status));

  const handleOpenModal = (order: any) => {
    setSelectedOrder(order);
    setReturnReason("");
    setCustomReason("");
    setReturnImages([]);
    setIsReturnModalOpen(true);
  };

  const handleReturnSubmit = async () => {
    if (!returnReason) {
      alert("Please select a reason for the replacement.");
      return;
    }
    if (returnReason === "Other" && !customReason.trim()) {
      alert("Please specify the reason in the text box.");
      return;
    }
    if (returnImages.length === 0) {
      alert("Please upload at least one image of the product.");
      return;
    }

    setIsSubmittingReturn(true);
    try {
      // 1. Determine final reason and convert images
      const finalReason = returnReason === "Other" ? `Other: ${customReason}` : returnReason;
      const base64Images = await Promise.all(returnImages.map(fileToBase64));

      // The exact payload we need to save in BOTH places
      const updatePayload = {
        status: "Return Requested",
        returnDetails: {
          reason: finalReason, 
          requestedAt: new Date().toISOString(),
          imageCount: returnImages.length,
          images: base64Images, 
          type: "Replacement Only"
        }
      };

      // 2. DUAL-SYNC DATABASE UPDATE
      // Update User's private portal document
      const userOrderRef = doc(db, "users", auth.currentUser!.uid, "orders", selectedOrder.id);
      await updateDoc(userOrderRef, updatePayload);

      // Update the Admin's central database document so it appears in the dashboard
      try {
        const adminOrderRef = doc(db, "orders", selectedOrder.id);
        await setDoc(adminOrderRef, updatePayload, { merge: true });
      } catch (adminErr) {
        console.error("Admin sync warning:", adminErr);
      }

      // 3. TRIGGER INSTANT RETURN RECEIPT EMAIL
      try {
        const recipientEmail = auth.currentUser?.email || selectedOrder.customerEmail || selectedOrder.deliveryAddress?.email;
        
        if (recipientEmail) {
          fetch('/api/email/return-initiated', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: recipientEmail,
              orderId: selectedOrder.id,
              customerName: selectedOrder.deliveryAddress?.fullName || selectedOrder.customerName || "Client",
              reason: finalReason,
              items: selectedOrder.items || [selectedOrder]
            })
          }).catch(err => console.error("Failed to send return confirmation email:", err));
        }
      } catch (emailError) {
        console.error("Email trigger block error:", emailError);
      }

      // 4. Update local state to reflect changes instantly on the screen
      setOrders(prevOrders => 
        prevOrders.map(o => 
          o.id === selectedOrder.id ? { ...o, ...updatePayload } : o
        )
      );

      setIsReturnModalOpen(false);
      setSelectedOrder(null);
    } catch (error) {
      console.error("Failed to submit return:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setIsSubmittingReturn(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center min-h-[40vh]">
        <Loader2 className="animate-spin text-[#0A0A0A]/20" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative pb-20">
      
      <header className="mb-10 border-b border-[#0A0A0A]/10 pb-6">
        <h1 className="text-2xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase">Returns & Exchanges</h1>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-2">
          Track active requests and view policies
        </p>
      </header>

      <div className="bg-[#FAFAFA] border border-[#0A0A0A]/10 p-6 md:p-8 mb-12">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-4 flex items-center gap-2">
          <Info size={14} /> Strict Atelier Policy
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-[10px] text-[#0A0A0A]/70 tracking-wider leading-relaxed">
          <div><span className="font-bold text-[#0A0A0A] block mb-1">1. Replacements Only</span>We process bespoke and readymade replacements exclusively. Monetary refunds are not provided under any circumstances.</div>
          <div><span className="font-bold text-[#0A0A0A] block mb-1">2. Condition Protocols</span>Items subjected to physical damage, liquid damage, or wear post-delivery are strictly rejected during warehouse inspection.</div>
          <div><span className="font-bold text-[#0A0A0A] block mb-1">3. Strict 24-Hour Window</span>Replacement requests must be initiated within 24 hours of the official logistics delivery timestamp. No exceptions.</div>
        </div>
      </div>

      {activeReturns.length > 0 && (
        <div className="mb-12">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 border-b border-[#0A0A0A]/10 pb-3">
            Active Return Protocols
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {activeReturns.map(order => (
              <div key={order.id} className="bg-white border border-[#0A0A0A]/10 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex gap-4 items-center">
                  <div className="w-16 aspect-[3/4] bg-[#FAFAFA] border border-[#0A0A0A]/5 shrink-0">
                    <img src={order.image || "https://placehold.co/400x600/eeeeee/cccccc?text=No+Image"} alt={order.productTitle || "Product Image"} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="text-xs font-medium text-[#0A0A0A] uppercase tracking-wide mb-1">{order.productTitle}</h4>
                    <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-2">ID: {order.id}</p>
                    <div className={`inline-flex items-center gap-1.5 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.2em] ${
                      order.status === 'Return Approved' ? 'bg-[#0A3622]/10 text-[#0A3622]' : 
                      order.status === 'Return Rejected' ? 'bg-red-500/10 text-red-600' :
                      'bg-[#F2A900]/10 text-[#F2A900]'
                    }`}>
                      {order.status === 'Return Approved' ? <CheckCircle2 size={10} /> : 
                       order.status === 'Return Rejected' ? <X size={10} /> : <Clock size={10} />}
                      {order.status}
                    </div>
                  </div>
                </div>
                <Link href={`/account/orders/${order.id}`} className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A] pb-0.5 hover:text-[#0A0A0A]/50 transition-all flex items-center gap-1 w-max">
                  View Details <ChevronRight size={10} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-6 border-b border-[#0A0A0A]/10 pb-3">
          Eligible For Replacement
        </h2>
        {eligibleOrders.length === 0 ? (
          <div className="py-12 text-center bg-[#FAFAFA] border border-dashed border-[#0A0A0A]/10">
             <Package size={24} className="text-[#0A0A0A]/20 mx-auto mb-3" />
             <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">No eligible orders within the 24-hour window.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {eligibleOrders.map(order => (
              <div key={order.id} className="bg-white border border-[#0A0A0A]/10 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex gap-4 items-center">
                  <div className="w-16 aspect-[3/4] bg-[#FAFAFA] border border-[#0A0A0A]/5 shrink-0">
                    <img src={order.image || "https://placehold.co/400x600/eeeeee/cccccc?text=No+Image"} alt={order.productTitle || "Product Image"} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="text-xs font-medium text-[#0A0A0A] uppercase tracking-wide mb-1">{order.productTitle}</h4>
                    <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">ID: {order.id}</p>
                    <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]">Delivered: {new Date(getTime(order.expectedDelivery) || getTime(order.createdAt)).toLocaleDateString()}</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleOpenModal(order)}
                  className="bg-[#0A0A0A] text-white px-6 py-3 text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A3622] transition-colors w-full md:w-auto text-center"
                >
                  Initiate Request
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {isReturnModalOpen && selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0A0A]/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#FDFDFB] w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="bg-[#0A0A0A] text-white p-6 flex justify-between items-center shrink-0">
                <div>
                  <h2 className="text-sm font-light tracking-[0.2em] uppercase">Replacement Protocol</h2>
                  <p className="text-[8px] tracking-[0.2em] text-white/50 mt-1 uppercase">Order: {selectedOrder.id}</p>
                </div>
                <button onClick={() => setIsReturnModalOpen(false)} className="text-white/50 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="bg-[#F2A900]/10 border-b border-[#F2A900]/20 p-5 shrink-0">
                <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F2A900] mb-3 flex items-center gap-2">
                  <AlertTriangle size={12} /> Acknowledgment Required
                </h3>
                <p className="text-[10px] text-[#0A0A0A]/80 tracking-wider leading-relaxed">
                  By submitting this request, you confirm that the item is free of physical or liquid damage. Submitting fraudulent claims will result in rejection and permanent account suspension.
                </p>
              </div>

              <div className="p-6 overflow-y-auto">
                <div className="flex flex-col gap-6">
                  <div>
                    <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-3">Reason for Replacement</label>
                    <select 
                      value={returnReason} 
                      onChange={(e) => setReturnReason(e.target.value)}
                      className="w-full bg-white border border-[#0A0A0A]/10 p-3 text-xs font-medium tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] uppercase"
                    >
                      <option value="" disabled>Select a Reason</option>
                      <option value="Unfit / Sizing Issue">Unfit / Sizing Issue</option>
                      <option value="Color Mismatch">Color Mismatch</option>
                      <option value="General Product Defect">General Product Defect</option>
                      <option value="Other">Other (Please Specify)</option>
                    </select>
                  </div>

                  {/* DYNAMIC TEXT AREA FOR 'OTHER' */}
                  <AnimatePresence>
                    {returnReason === "Other" && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }} 
                        animate={{ opacity: 1, height: 'auto' }} 
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-3 mt-4">Additional Details</label>
                        <textarea
                          required
                          value={customReason}
                          onChange={(e) => setCustomReason(e.target.value)}
                          placeholder="Please briefly explain the issue..."
                          rows={3}
                          className="w-full bg-white border border-[#0A0A0A]/10 p-3 text-xs font-medium tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] resize-none"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div>
                    <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-3 mt-4">Evidence Upload (Images)</label>
                    <div className="border-2 border-dashed border-[#0A0A0A]/20 bg-[#FAFAFA] p-8 flex flex-col items-center justify-center text-center group hover:border-[#0A3622]/50 transition-colors relative cursor-pointer">
                      <input 
                        type="file" 
                        multiple 
                        accept="image/*"
                        onChange={(e) => {
                          if (e.target.files) setReturnImages(Array.from(e.target.files));
                        }}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                      />
                      <UploadCloud size={24} className="text-[#0A0A0A]/20 mb-3 group-hover:text-[#0A3622] transition-colors" />
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">
                        {returnImages.length > 0 ? `${returnImages.length} Images Selected` : "Tap to Upload Images"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-[#0A0A0A]/10 bg-white shrink-0">
                <button 
                  onClick={handleReturnSubmit}
                  disabled={isSubmittingReturn}
                  className="w-full bg-[#0A0A0A] text-white py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A3622] transition-colors disabled:opacity-50"
                >
                  {isSubmittingReturn ? "Transmitting..." : "Acknowledge & Submit"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}