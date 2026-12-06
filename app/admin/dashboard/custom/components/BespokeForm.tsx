"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { collection, addDoc, updateDoc, doc, getDocs, query, where, orderBy, limit } from "firebase/firestore"; 
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Loader2, X, Plus, Trash2, UploadCloud, Video, Image as ImageIcon, CheckCircle2, AlertCircle, FileText, MessageCircle, UserCheck, UserPlus, Lock, Ruler } from "lucide-react";
import { OrderPayload, UploadedMedia, BillItem, ManualMeasurement } from "../types";
import { WhatsAppEngine } from "../utils/whatsapp-engine";

// --- NEW: Default Measurements Template ---
const defaultMeasurements = [
  { area: "Shoulder", size: "", remarks: "" },
  { area: "Blouse Length", size: "", remarks: "" },
  { area: "Back Neck", size: "", remarks: "" },
  { area: "Front Neck", size: "", remarks: "" },
  { area: "Upper Chest", size: "", remarks: "" },
  { area: "Chest", size: "", remarks: "" },
  { area: "Waist", size: "", remarks: "" },
  { area: "Armhole", size: "", remarks: "" },
  { area: "Hand Length", size: "", remarks: "" },
  { area: "Hand Loose", size: "", remarks: "" },
  { area: "Point", size: "", remarks: "" },
  { area: "Dress Length", size: "", remarks: "" },
  { area: "Cut", size: "", remarks: "" },
  { area: "Hip", size: "", remarks: "" },
  { area: "Pant Length", size: "", remarks: "" },
  { area: "Foot", size: "", remarks: "" },
  { area: "Leg", size: "", remarks: "" },
  { area: "Frock Length", size: "", remarks: "" },
  { area: "Off Body", size: "", remarks: "" },
  { area: "Princess Cut", size: "", remarks: "" }
];

interface BespokeFormProps {
  editingId: string | null;
  initialData?: any;
  onClose: () => void;
  onSuccess: () => void;
}

const getOrdinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

export default function BespokeForm({ editingId, initialData, onClose, onSuccess }: BespokeFormProps) {
  const [toast, setToast] = useState<{message: string, type: 'success'|'error'} | null>(null);

  const [uploadPhase, setUploadPhase] = useState<'idle' | 'processing' | 'ready'>('idle');
  const [countdown, setCountdown] = useState(10);
  const [generatedWaLink, setGeneratedWaLink] = useState("");

  const isFirstOrder = initialData?.isFirstOrder ?? false;
  const isLockedIdentity = !editingId && !isFirstOrder && !!(initialData?.customerName || initialData?.customer);
  const orderCount = initialData?.orderCount || 1; 
  const carriedForwardBalance = initialData?.carriedForwardBalance || 0;
  const carriedForwardFrom = initialData?.carriedForwardFrom || [];

  const [customerName, setCustomerName] = useState(initialData?.customerName || initialData?.customer || "");
  const [whatsapp, setWhatsapp] = useState(initialData?.whatsapp || initialData?.phone || "+91");
  const [intakeDate, setIntakeDate] = useState(initialData?.intakeDate || new Date().toISOString().split('T')[0]);
  const [targetDelivery, setTargetDelivery] = useState(initialData?.targetDelivery || initialData?.deliveryDate || "");
  const [isPriority, setIsPriority] = useState(initialData?.isPriority || initialData?.priority || false);
  const [orderStatus, setOrderStatus] = useState(initialData?.status || "Pending");
  const [itemSpecs, setItemSpecs] = useState(initialData?.itemSpecs || initialData?.item || "");
  const [refLink, setRefLink] = useState(initialData?.refLink || initialData?.extraWorkLink || "");
  
  const [manualMeasurements, setManualMeasurements] = useState<ManualMeasurement[]>(() => {
    if (initialData?.manualMeasurements?.length) {
      return JSON.parse(JSON.stringify(initialData.manualMeasurements));
    }
    return JSON.parse(JSON.stringify(defaultMeasurements));
  });

  useEffect(() => {
    if (editingId) return;

    const fetchClientHistory = async () => {
      const cleanPhone = whatsapp.replace(/\s+/g, '');
      
      if (cleanPhone.length >= 12) {
        try {
          const firebaseModule = await import("@/lib/firebase") as any;
          const db = firebaseModule.db;
          
          const q = query(
            collection(db, "custom_orders"),
            where("whatsapp", "==", whatsapp), 
            orderBy("createdAt", "desc"),
            limit(1)
          );
          
          const querySnapshot = await getDocs(q);
          
          if (!querySnapshot.empty) {
            const latestOrder = querySnapshot.docs[0].data();
            if (latestOrder.manualMeasurements && latestOrder.manualMeasurements.length > 0) {
              setManualMeasurements(latestOrder.manualMeasurements);
            }
          } else {
            setManualMeasurements(JSON.parse(JSON.stringify(defaultMeasurements)));
          }
        } catch (error) {
          console.error("Error fetching client history:", error);
        }
      } else if (cleanPhone.length < 12) {
        setManualMeasurements(JSON.parse(JSON.stringify(defaultMeasurements)));
      }
    };

    const timeoutId = setTimeout(() => {
      fetchClientHistory();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [whatsapp, editingId]);

  const [billItems, setBillItems] = useState<BillItem[]>(() => {
    if (initialData?.billItems?.length) return JSON.parse(JSON.stringify(initialData.billItems));
    const defaults = [{ name: "Base Outfit Setup", amount: Number(initialData?.totalAmount ?? initialData?.total ?? 0) }];
    
    if (carriedForwardBalance > 0 && !editingId) {
      const refText = carriedForwardFrom.length > 0 ? ` (Ref #${carriedForwardFrom[0].slice(0,6).toUpperCase()})` : "";
      defaults.push({ name: `Previous Balance${refText}`, amount: carriedForwardBalance });
    }
    return defaults;
  });

  const [advancePaid, setAdvancePaid] = useState<number | string>(initialData?.advancePaid !== undefined ? initialData.advancePaid : (initialData?.advance || 0));
  const [assignedArtisan, setAssignedArtisan] = useState(initialData?.assignedArtisan || initialData?.artisanName || "");
  const [artisanMobile, setArtisanMobile] = useState(initialData?.artisanMobile || initialData?.artisanPhone || "+91");
  const [remarks, setRemarks] = useState(initialData?.remarks || "");

  const [measurements, setMeasurements] = useState<UploadedMedia[]>(initialData?.measurements || []);
  const [workImages, setWorkImages] = useState<UploadedMedia[]>(initialData?.workImages || []);
  const [videoFile, setVideoFile] = useState<{file?: File, url?: string} | null>(initialData?.video ? { url: initialData.video } : null);

  const calculatedTotal = billItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  const showToast = (message: string, type: 'success'|'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleMultipleUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: React.Dispatch<React.SetStateAction<UploadedMedia[]>>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const newMedia = files.map(file => ({ file, preview: URL.createObjectURL(file), description: "" }));
    setter(prev => [...prev, ...newMedia]);
  };
  const updateMediaDescription = (index: number, desc: string, setter: React.Dispatch<React.SetStateAction<UploadedMedia[]>>) => {
    setter(prev => { const newArr = [...prev]; newArr[index].description = desc; return newArr; });
  };
  const removeMedia = (index: number, setter: React.Dispatch<React.SetStateAction<UploadedMedia[]>>) => {
    setter(prev => prev.filter((_, i) => i !== index));
  };
  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setVideoFile({ file });
  };

  const addBillItem = () => setBillItems([...billItems, { name: "", amount: 0 }]);
  const removeBillItem = (idx: number) => setBillItems(billItems.filter((_, i) => i !== idx));
  const updateBillItem = (idx: number, field: keyof BillItem, value: string) => {
    const newItems = [...billItems];
    newItems[idx] = { ...newItems[idx] };
    if (field === 'amount') newItems[idx].amount = Number(value) || 0;
    else newItems[idx].name = value;
    setBillItems(newItems);
  };

  const addManualMeasurement = () => setManualMeasurements([...manualMeasurements, { area: "", size: "", remarks: "" }]);
  const removeManualMeasurement = (idx: number) => setManualMeasurements(manualMeasurements.filter((_, i) => i !== idx));
  
  const updateManualMeasurement = (idx: number, field: keyof ManualMeasurement, value: string) => {
    const newMeasurements = [...manualMeasurements];
    newMeasurements[idx] = { ...newMeasurements[idx], [field]: value };
    setManualMeasurements(newMeasurements);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !whatsapp) { showToast("Customer Name and WhatsApp are required.", "error"); return; }
    
    setUploadPhase('processing');
    let timeLeft = 10;
    setCountdown(timeLeft);
    
    const timerInterval = setInterval(() => {
      timeLeft -= 1;
      setCountdown(timeLeft);
      if (timeLeft <= 0) clearInterval(timerInterval);
    }, 1000);

    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;
      const storage = firebaseModule.storage;

      const finalMeasurements = await Promise.all(measurements.map(async (m) => {
        if (m.url) return { url: m.url, description: m.description }; 
        if (!m.file) return null;
        const sRef = ref(storage, `custom_orders/measurements/${Date.now()}_${m.file.name}`);
        const snap = await uploadBytes(sRef, m.file);
        return { url: await getDownloadURL(snap.ref), description: m.description };
      }));
      
      const finalWorkImages = await Promise.all(workImages.map(async (w) => {
        if (w.url) return { url: w.url, description: w.description };
        if (!w.file) return null;
        const sRef = ref(storage, `custom_orders/works/${Date.now()}_${w.file.name}`);
        const snap = await uploadBytes(sRef, w.file);
        return { url: await getDownloadURL(snap.ref), description: w.description };
      }));
      
      let finalVideoUrl = videoFile?.url || null;
      if (videoFile?.file) {
        const sRef = ref(storage, `custom_orders/videos/${Date.now()}_${videoFile.file.name}`);
        const snap = await uploadBytes(sRef, videoFile.file);
        finalVideoUrl = await getDownloadURL(snap.ref);
      }
      
      const advPaidNum = Number(advancePaid) || 0;
      
      const payload: OrderPayload | any = {
        customerName, whatsapp, intakeDate, targetDelivery, isPriority, status: orderStatus,
        itemSpecs, refLink, billItems, totalAmount: calculatedTotal, advancePaid: advPaidNum, pendingBalance: calculatedTotal - advPaidNum,
        assignedArtisan, artisanMobile, remarks, measurements: finalMeasurements.filter(Boolean), workImages: finalWorkImages.filter(Boolean),
        video: finalVideoUrl,
        isFirstOrder,
        orderCount,
        carriedForwardBalance, 
        carriedForwardFrom,
        manualMeasurements: manualMeasurements.filter(m => m.area.trim() !== "" || m.size.trim() !== "") 
      };

      let finalWaUrl = "";

      if (editingId) {
        await updateDoc(doc(db, "custom_orders", editingId), { ...payload, updatedAt: new Date().toISOString() });
        const msg = WhatsAppEngine.generateUpdateMessage(editingId, initialData, payload);
        finalWaUrl = WhatsAppEngine.getWhatsAppLink(payload.whatsapp, msg);
      } else {
        const docRef = await addDoc(collection(db, "custom_orders"), { ...payload, createdAt: new Date().toISOString(), whatsappStatus: "Ping Scheduled" });
        
        if (carriedForwardBalance > 0) {
          const q = query(collection(db, "custom_orders"), where("whatsapp", "==", whatsapp));
          const snap = await getDocs(q);
          const updatePromises = snap.docs.map(d => {
            if (d.id === docRef.id) return Promise.resolve(); 
            const data = d.data();
            if (Number(data.pendingBalance || 0) > 0) {
              return updateDoc(doc(db, "custom_orders", d.id), {
                rolledOverAmount: Number(data.pendingBalance), 
                rolledToOrderId: docRef.id,                    
                pendingBalance: 0,                             
                status: "Settled (Rolled Over)",
                updatedAt: new Date().toISOString()
              });
            }
            return Promise.resolve();
          });
          await Promise.all(updatePromises);
        }

        const msg = WhatsAppEngine.generateNewOrderMessage(docRef.id, payload);
        finalWaUrl = WhatsAppEngine.getWhatsAppLink(payload.whatsapp, msg);
      }

      if (timeLeft > 0) {
        await new Promise(resolve => setTimeout(resolve, timeLeft * 1000));
      }
      
      clearInterval(timerInterval);
      setGeneratedWaLink(finalWaUrl);
      setUploadPhase('ready');

    } catch (error) {
      console.error("Submission error:", error);
      clearInterval(timerInterval);
      setUploadPhase('idle');
      showToast("Failed to process request.", "error");
    }
  };

  const handleFinish = () => {
    onSuccess();
    setUploadPhase('idle');
  };

  return (
    <div className="relative">
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.9 }} className={`absolute top-4 right-4 z-[200] flex items-center gap-3 px-6 py-4 rounded-sm shadow-2xl text-[10px] font-bold uppercase tracking-widest text-white ${toast.type === 'success' ? 'bg-[#0A3622]' : 'bg-red-600'}`}>
            {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />} {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {uploadPhase !== 'idle' && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-[#0A0A0A]/40 backdrop-blur-md" />
            
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative bg-white/80 backdrop-blur-xl border border-white/50 shadow-2xl rounded-xl p-8 md:p-10 max-w-sm w-full flex flex-col items-center text-center overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[#0A3622]/5 to-transparent opacity-50"></div>

              {uploadPhase === 'processing' ? (
                <div className="relative z-10 flex flex-col items-center">
                  <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
                    <svg className="animate-spin absolute inset-0 w-full h-full text-[#0A3622]/20" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    <span className="text-xl font-light text-[#0A3622] tabular-nums">{countdown > 0 ? countdown : 0}</span>
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A] mb-2">Securing Assets</h3>
                  <p className="text-[10px] uppercase tracking-widest leading-relaxed text-[#0A0A0A]/50">Generating live Firebase links & syncing bespoke order data...</p>
                </div>
              ) : (
                <div className="relative z-10 flex flex-col items-center w-full">
                  <div className="w-16 h-16 bg-[#0A3622]/10 text-[#0A3622] rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A] mb-2">Order Processed</h3>
                  <p className="text-[10px] uppercase tracking-widest text-[#0A0A0A]/50 mb-8">Firebase links generated. Ready to notify client.</p>
                  
                  <div className="flex flex-col w-full gap-3">
                    <a 
                      href={generatedWaLink} 
                      target="_blank" 
                      rel="noreferrer"
                      onClick={handleFinish}
                      className="w-full py-4 bg-[#25D366] text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded-sm shadow-lg shadow-[#25D366]/20 hover:bg-[#1DA851] transition-colors flex items-center justify-center gap-2"
                    >
                      <MessageCircle size={16} /> Launch WhatsApp
                    </a>
                    <button 
                      type="button"
                      onClick={handleFinish}
                      className="w-full py-3 text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors"
                    >
                      Skip Notification
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <motion.form 
        initial={{ opacity: 0, height: 0 }} 
        animate={{ opacity: 1, height: 'auto' }} 
        exit={{ opacity: 0, height: 0 }}
        onSubmit={handleSubmit}
        className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm overflow-hidden mb-12"
      >
        <div className="bg-[#FAF8F5] border-b border-[#0A0A0A]/10 p-5 md:p-6 flex justify-between items-start md:items-center">
          <div>
            <h2 className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-1">
              {editingId ? "Edit Bespoke Request" : "Bespoke Intake Form"}
            </h2>
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3 mt-1 md:mt-0">
              <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 m-0">
                {editingId ? "Modify the client's custom design order" : "Log a new custom design order"}
              </p>
              
              <div className="flex items-center gap-2">
                {!editingId && (
                  <span className={`w-max px-2 py-0.5 rounded-sm text-[7px] font-bold uppercase tracking-widest flex items-center gap-1.5 ${isFirstOrder ? 'bg-blue-50 text-blue-600 border border-blue-200' : 'bg-[#0A3622]/10 text-[#0A3622] border border-[#0A3622]/20'}`}>
                    {isFirstOrder ? <><UserPlus size={10} /> New Client</> : <><UserCheck size={10} /> Returning Client</>}
                  </span>
                )}
                <span className="w-max px-2 py-0.5 rounded-sm text-[7px] font-bold uppercase tracking-widest bg-purple-50 text-purple-600 border border-purple-200">
                  {getOrdinal(orderCount)} Order
                </span>
              </div>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-[#0A0A0A]/30 hover:text-[#0A0A0A] transition-colors"><X size={16} /></button>
        </div>

        <div className="p-5 md:p-8 lg:p-10 flex flex-col gap-8 md:gap-10">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
            <div className="flex flex-col gap-2 relative">
              <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Customer Name</label>
              <input 
                required 
                value={customerName} 
                onChange={e => setCustomerName(e.target.value)} 
                disabled={isLockedIdentity}
                className={`w-full border py-3 px-4 text-[10px] md:text-xs font-bold tracking-wide outline-none rounded-sm transition-colors ${
                  isLockedIdentity ? 'bg-[#0A0A0A]/5 border-[#0A0A0A]/5 text-[#0A0A0A]/50 cursor-not-allowed' : 'bg-[#FAF8F5] border-[#0A0A0A]/10 text-[#0A0A0A] focus:border-[#0A3622]'
                }`} 
              />
              {isLockedIdentity && <Lock size={12} className="absolute right-4 top-9 text-[#0A0A0A]/30" />}
            </div>

            <div className="flex flex-col gap-2 relative">
              <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">WhatsApp Number</label>
              <input 
                required 
                value={whatsapp} 
                onChange={e => setWhatsapp(e.target.value)} 
                disabled={isLockedIdentity}
                className={`w-full border py-3 px-4 text-[10px] md:text-xs font-bold tracking-wide outline-none rounded-sm transition-colors ${
                  isLockedIdentity ? 'bg-[#0A0A0A]/5 border-[#0A0A0A]/5 text-[#0A0A0A]/50 cursor-not-allowed' : 'bg-[#FAF8F5] border-[#0A0A0A]/10 text-[#0A0A0A] focus:border-[#0A3622]'
                }`} 
              />
              {isLockedIdentity && <Lock size={12} className="absolute right-4 top-9 text-[#0A0A0A]/30" />}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Intake Date</label>
              <input type="date" required value={intakeDate} onChange={e => setIntakeDate(e.target.value)} className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
            </div>
            <div className="flex flex-col gap-2 relative">
              <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex justify-between items-center">
                Target Delivery
                <label className="flex items-center gap-1.5 cursor-pointer text-red-600">
                  <input type="checkbox" checked={isPriority} onChange={e => setIsPriority(e.target.checked)} className="w-3 h-3 accent-red-600" /> Priority
                </label>
              </label>
              <input type="date" required value={targetDelivery} onChange={e => setTargetDelivery(e.target.value)} className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
            </div>
          </div>

          {editingId && (
            <div className="flex flex-col gap-2 p-4 bg-blue-50/50 border border-blue-100 rounded-sm">
              <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-blue-800">Update Order Status</label>
              <select 
                value={orderStatus} 
                onChange={e => setOrderStatus(e.target.value)}
                className="w-full bg-white border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-blue-600 rounded-sm transition-colors"
              >
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="In Production">In Production</option>
                <option value="Ready">Ready for Delivery</option>
                <option value="Delivered">Delivered</option>
              </select>
            </div>
          )}

          <div className="w-full h-[1px] bg-[#0A0A0A]/5"></div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
            
            <div className="flex flex-col gap-6 md:gap-8">
              <div className="flex flex-col gap-2">
                <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Item Details & Specs</label>
                <textarea rows={4} value={itemSpecs} onChange={e => setItemSpecs(e.target.value)} placeholder="e.g. Bridal Lehenga Base with Zardozi Work..." className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors resize-none" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex items-center gap-2">Extra Works (Ref Link)</label>
                <input value={refLink} onChange={e => setRefLink(e.target.value)} placeholder="Paste Pinterest/Insta Link..." className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Internal Remarks & Notes</label>
                <textarea rows={3} value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Client specific requests, fabric details, special handling..." className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors resize-none" />
              </div>
            </div>

            <div className="flex flex-col gap-6 md:gap-8 bg-[#FAF8F5]/50 p-5 md:p-6 border border-[#0A0A0A]/5 rounded-sm">
              <div>
                <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex justify-between items-center mb-3">
                  <span><FileText size={10} className="inline mr-1"/> Client Measurements (Images)</span>
                  <span className="text-[#0A0A0A]/40">{measurements.length} files</span>
                </label>
                <label className="w-full border-2 border-dashed border-[#0A0A0A]/20 hover:border-[#0A3622] bg-white p-4 flex justify-center items-center cursor-pointer transition-colors rounded-sm mb-3">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/60 flex items-center gap-2"><UploadCloud size={14}/> Click to attach</span>
                  <input type="file" multiple accept="image/*" onChange={(e) => handleMultipleUpload(e, setMeasurements)} className="hidden" />
                </label>
                {measurements.length > 0 && (
                  <div className="flex flex-col gap-2 mb-4">
                    {measurements.map((m, idx) => (
                      <div key={idx} className="flex gap-3 bg-white p-2 border border-[#0A0A0A]/10 rounded-sm items-center">
                        <img src={m.preview} alt="" className="w-10 h-10 object-cover border border-[#0A0A0A]/5 rounded-sm" />
                        <input 
                          type="text" value={m.description} onChange={(e) => updateMediaDescription(idx, e.target.value, setMeasurements)}
                          placeholder="Add measurement note (e.g., Blouse Size)" 
                          className="flex-1 text-[10px] outline-none bg-transparent"
                        />
                        <button type="button" onClick={() => removeMedia(idx, setMeasurements)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-sm"><Trash2 size={12}/></button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-[#0A0A0A]/10">
                  <div className="flex justify-between items-end mb-2">
                    <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex items-center gap-1.5">
                      <Ruler size={10} /> Manual Measurements
                    </label>
                    <button type="button" onClick={addManualMeasurement} className="text-[7px] font-bold uppercase tracking-widest text-[#0A3622] hover:bg-[#0A3622]/10 px-2 py-1 border border-[#0A3622]/20 rounded-sm transition-colors flex items-center gap-1">
                      <Plus size={8}/> Add Row
                    </button>
                  </div>

                  {manualMeasurements.length > 0 && (
                    <div className="bg-white border border-[#0A0A0A]/10 rounded-sm overflow-hidden flex flex-col">
                      <div className="grid grid-cols-[1fr_80px_1.5fr_32px] sm:grid-cols-[1fr_80px_1.5fr_40px] bg-[#FAF8F5] border-b border-[#0A0A0A]/10 p-2 text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 shadow-sm relative z-20">
                        <span>Area / Part</span>
                        <span>Size</span>
                        <span>Remarks</span>
                        <span className="text-center">Act</span>
                      </div>
                      
                      {manualMeasurements.map((item, idx) => {
                        const hasData = item.size.trim() !== '' || item.remarks.trim() !== '';

                        return (
                          <div 
                            key={idx} 
                            className={`grid grid-cols-[1fr_80px_1.5fr_32px] sm:grid-cols-[1fr_80px_1.5fr_40px] border-b border-[#0A0A0A]/5 last:border-0 p-1 items-center transition-all duration-300 ${
                              hasData 
                                ? 'bg-white opacity-100 shadow-[0_0_10px_rgba(0,0,0,0.03)] relative z-10 scale-[1.002]' 
                                : 'bg-[#FAF8F5]/50 opacity-40 hover:opacity-100 grayscale hover:grayscale-0'
                            }`}
                          >
                            <input 
                              type="text" 
                              value={item.area} 
                              onChange={(e) => updateManualMeasurement(idx, 'area', e.target.value)}
                              placeholder="e.g. Chest" 
                              className={`w-full bg-transparent px-2 py-1.5 text-[9px] sm:text-[10px] outline-none focus:bg-blue-50/50 transition-colors ${
                                hasData ? 'text-[#0A0A0A] font-bold' : 'text-[#0A0A0A]/60 font-medium'
                              }`}
                            />
                            <input 
                              type="text" 
                              value={item.size} 
                              onChange={(e) => updateManualMeasurement(idx, 'size', e.target.value)}
                              placeholder="e.g. 36 in" 
                              className={`w-full bg-transparent px-2 py-1.5 text-[9px] sm:text-[10px] outline-none focus:bg-blue-50/50 border-l border-[#0A0A0A]/5 transition-colors ${
                                hasData ? 'text-blue-700 font-extrabold' : 'text-[#0A0A0A]/60'
                              }`}
                            />
                            <input 
                              type="text" 
                              value={item.remarks} 
                              onChange={(e) => updateManualMeasurement(idx, 'remarks', e.target.value)}
                              placeholder="Keep loose..." 
                              className={`w-full bg-transparent px-2 py-1.5 text-[9px] sm:text-[10px] outline-none focus:bg-blue-50/50 border-l border-[#0A0A0A]/5 transition-colors ${
                                hasData ? 'text-[#0A0A0A]/80 font-medium' : 'text-[#0A0A0A]/40'
                              }`}
                            />
                            <button 
                              type="button" 
                              onClick={() => removeManualMeasurement(idx)} 
                              className={`flex justify-center p-1.5 transition-colors ${
                                hasData ? 'text-[#0A0A0A]/40 hover:text-red-500' : 'text-[#0A0A0A]/20 hover:text-red-500'
                              }`}
                            >
                              <Trash2 size={10}/>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex justify-between items-center mb-3">
                  <span><ImageIcon size={10} className="inline mr-1"/> Extra Works & References</span>
                  <span className="text-[#0A0A0A]/40">{workImages.length} files</span>
                </label>
                <label className="w-full border-2 border-dashed border-[#0A0A0A]/20 hover:border-[#0A3622] bg-white p-4 flex justify-center items-center cursor-pointer transition-colors rounded-sm mb-3">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/60 flex items-center gap-2"><UploadCloud size={14}/> Click to attach</span>
                  <input type="file" multiple accept="image/*" onChange={(e) => handleMultipleUpload(e, setWorkImages)} className="hidden" />
                </label>
                {workImages.length > 0 && (
                  <div className="flex flex-col gap-2">
                    {workImages.map((w, idx) => (
                      <div key={idx} className="flex gap-3 bg-white p-2 border border-[#0A0A0A]/10 rounded-sm items-center">
                        <img src={w.preview} alt="" className="w-10 h-10 object-cover border border-[#0A0A0A]/5 rounded-sm" />
                        <input 
                          type="text" value={w.description} onChange={(e) => updateMediaDescription(idx, e.target.value, setWorkImages)}
                          placeholder="Add reference note (e.g., Neckline design)" 
                          className="flex-1 text-[10px] outline-none bg-transparent"
                        />
                        <button type="button" onClick={() => removeMedia(idx, setWorkImages)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-sm"><Trash2 size={12}/></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex justify-between items-center mb-3">
                  <span><Video size={10} className="inline mr-1"/> Video Reference (Optional)</span>
                </label>
                {!videoFile ? (
                  <label className="w-full border-2 border-dashed border-[#0A0A0A]/20 hover:border-[#0A3622] bg-white p-4 flex justify-center items-center cursor-pointer transition-colors rounded-sm">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/60 flex items-center gap-2"><Video size={14}/> Attach Video</span>
                    <input type="file" accept="video/*" onChange={handleVideoUpload} className="hidden" />
                  </label>
                ) : (
                  <div className="flex justify-between items-center bg-white p-3 border border-[#0A3622]/20 rounded-sm text-[#0A3622]">
                    <span className="text-[9px] font-bold uppercase tracking-widest flex items-center gap-2"><CheckCircle2 size={12}/> Video Attached successfully</span>
                    <button type="button" onClick={() => setVideoFile(null)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-sm"><Trash2 size={12}/></button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="w-full h-[1px] bg-[#0A0A0A]/5"></div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-end mb-2">
                <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Itemized Billing</label>
                <button type="button" onClick={addBillItem} className="text-[8px] font-bold uppercase tracking-widest text-[#0A3622] hover:bg-[#0A3622]/10 px-3 py-1.5 border border-[#0A3622]/20 rounded-sm transition-colors flex items-center gap-1">
                  <Plus size={10}/> Add Row
                </button>
              </div>
              
              <div className="bg-[#FAF8F5] border border-[#0A0A0A]/10 rounded-sm overflow-hidden flex flex-col">
                <div className="grid grid-cols-[1fr_80px_32px] sm:grid-cols-[1fr_120px_40px] bg-white border-b border-[#0A0A0A]/10 p-2 sm:p-3 text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">
                  <span>Description / Section</span>
                  <span>Amount (₹)</span>
                  <span className="text-center">Act</span>
                </div>
                {billItems.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-[1fr_80px_32px] sm:grid-cols-[1fr_120px_40px] border-b border-[#0A0A0A]/5 last:border-0 p-1.5 sm:p-2 items-center">
                    <input 
                      type="text" value={item.name} onChange={(e) => updateBillItem(idx, 'name', e.target.value)}
                      placeholder="e.g. Base Dress..." className="w-full bg-transparent px-2 py-2 text-[10px] sm:text-xs outline-none focus:bg-white"
                    />
                    <input 
                      type="number" value={item.amount || ''} onChange={(e) => updateBillItem(idx, 'amount', e.target.value)}
                      placeholder="0" className="w-full bg-transparent px-2 py-2 text-[10px] sm:text-xs outline-none focus:bg-white border-l border-[#0A0A0A]/5"
                    />
                    <button type="button" onClick={() => removeBillItem(idx)} disabled={billItems.length === 1} className="flex justify-center text-[#0A0A0A]/30 hover:text-red-500 disabled:opacity-20 p-2"><Trash2 size={12}/></button>
                  </div>
                ))}
                <div className="grid grid-cols-[1fr_80px_32px] sm:grid-cols-[1fr_120px_40px] bg-[#0A3622] text-white p-3">
                  <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.2em] flex items-center justify-end pr-3 sm:pr-4">Grand Total</span>
                  <span className="text-xs sm:text-sm font-bold tracking-widest pl-2">₹{calculatedTotal.toLocaleString('en-IN')}</span>
                  <span></span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-5 md:gap-6 pt-6 lg:pt-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Advance Paid (₹)</label>
                  <input 
                    type="number" 
                    required 
                    value={advancePaid} 
                    onChange={e => setAdvancePaid(e.target.value === '' ? 0 : Number(e.target.value))} 
                    className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" 
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Pending Balance</label>
                  <div className="w-full bg-red-50/50 border border-red-100 py-3 px-4 text-[10px] md:text-xs font-bold tracking-wide text-red-600 rounded-sm">
                    ₹{(calculatedTotal - Number(advancePaid)).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Assigned Artisan</label>
                  <input value={assignedArtisan} onChange={e => setAssignedArtisan(e.target.value)} placeholder="e.g. Master Ramesh" className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Artisan Mobile</label>
                  <input value={artisanMobile} onChange={e => setArtisanMobile(e.target.value)} className="w-full bg-[#FAF8F5] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
                </div>
              </div>
            </div>
          </div>

        </div>

        <div className="bg-[#FAF8F5] border-t border-[#0A0A0A]/10 p-5 md:p-6 flex justify-end gap-3 md:gap-4">
          <button type="button" onClick={onClose} className="px-6 md:px-8 py-3.5 md:py-4 bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-white transition-colors rounded-sm">
            Cancel
          </button>
          <button type="submit" className="px-6 md:px-8 py-3.5 md:py-4 bg-[#0A3622] text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#062115] transition-colors flex items-center justify-center gap-2 shadow-md rounded-sm">
            <CheckCircle2 size={14} /> {editingId ? "Update Order & Notify" : "Log Order & Notify Client"}
          </button>
        </div>
      </motion.form>
    </div>
  );
}