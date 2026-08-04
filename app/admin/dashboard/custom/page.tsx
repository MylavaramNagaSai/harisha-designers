"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { db, storage } from "@/lib/firebase"; 
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { 
  Loader2, X, Plus, Trash2, UploadCloud, Video, Image as ImageIcon, CheckCircle2, Search, FileText,
  AlertCircle, Edit2, Calendar, MessageCircle, Link as LinkIcon, Clock, PackageCheck, Activity, ChevronDown, Eye
} from "lucide-react";

// --- TYPES ---
interface UploadedMedia {
  file?: File;
  url?: string;
  preview: string;
  description: string;
}

interface BillItem {
  name: string;
  amount: number;
}

// --- UTILITIES ---
const safeRender = (val: any, fallback: string = "") => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string' || typeof val === 'number') return String(val);
  return fallback;
};

export default function BespokeAtelierAdminPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("totalTaken"); 
  const [toast, setToast] = useState<{message: string, type: 'success'|'error'} | null>(null);
  
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  // Financial Breakdown Modal State
  const [financialModalType, setFinancialModalType] = useState<'revenue' | 'advances' | 'pending' | null>(null);

  // Quick Financial Update State
  const [paymentOrder, setPaymentOrder] = useState<any | null>(null);
  const [isPaymentSubmitting, setIsPaymentSubmitting] = useState(false);
  const [paymentForm, setPaymentForm] = useState({ total: "", advance: "", pending: "" });

  // --- STATS STATE ---
  const [finStats, setFinStats] = useState({ revenue: 0, advances: 0, pending: 0 });
  const [opStats, setOpStats] = useState({
    totalTaken: 0,
    todayTaken: 0,
    toBeDeliveredToday: 0,
    todayDelivered: 0,
    tomorrowDeliveries: 0,
    upcoming5Days: 0,
    pendingOrders: 0
  });

  // --- FORM STATES ---
  const [customerName, setCustomerName] = useState("");
  const [whatsapp, setWhatsapp] = useState("+91");
  const [intakeDate, setIntakeDate] = useState(new Date().toISOString().split('T')[0]);
  const [targetDelivery, setTargetDelivery] = useState("");
  const [isPriority, setIsPriority] = useState(false);
  const [orderStatus, setOrderStatus] = useState("Pending");
  const [itemSpecs, setItemSpecs] = useState("");
  const [refLink, setRefLink] = useState("");
  
  // Financials
  const [billItems, setBillItems] = useState<BillItem[]>([{ name: "Base Outfit Setup", amount: 0 }]);
  const [advancePaid, setAdvancePaid] = useState<number | string>(0);
  
  // Artisan
  const [assignedArtisan, setAssignedArtisan] = useState("");
  const [artisanMobile, setArtisanMobile] = useState("+91");
  const [remarks, setRemarks] = useState("");

  // Media 
  const [measurements, setMeasurements] = useState<UploadedMedia[]>([]);
  const [workImages, setWorkImages] = useState<UploadedMedia[]>([]);
  const [videoFile, setVideoFile] = useState<{file?: File, url?: string} | null>(null);

  // --- CALCULATIONS ---
  const calculatedTotal = billItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  const showToast = (message: string, type: 'success'|'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchOrders = async () => {
    try {
      const snapshot = await getDocs(collection(db, "custom_orders"));
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
      
      setOrders(data);
      
      // Calculate Financials
      let rev = 0, adv = 0;
      data.forEach(doc => {
        rev += Number(doc.totalAmount ?? doc.total ?? 0);
        adv += Number(doc.advancePaid ?? doc.advance ?? 0);
      });
      setFinStats({ revenue: rev, advances: adv, pending: rev - adv });
      
      // Calculate Operational Metrics
      let totalTaken = data.length;
      let todayTaken = 0;
      let toBeDeliveredToday = 0;
      let todayDelivered = 0;
      let tomorrowDeliveries = 0;
      let upcoming5Days = 0;
      let pendingCount = 0;

      const dToday = new Date().toISOString().split('T')[0];
      
      const dTomorrowObj = new Date(); 
      dTomorrowObj.setDate(dTomorrowObj.getDate() + 1);
      const dTomorrow = dTomorrowObj.toISOString().split('T')[0];
      
      const d5DaysObj = new Date(); 
      d5DaysObj.setDate(d5DaysObj.getDate() + 6); 
      const d5Days = d5DaysObj.toISOString().split('T')[0];

      data.forEach(doc => {
        const iDate = doc.intakeDate || (doc.createdAt ? doc.createdAt.split('T')[0] : "");
        const stat = doc.status || "Pending";
        const tDate = doc.targetDelivery || doc.deliveryDate;

        if (iDate === dToday) todayTaken++;
        if (stat === "Pending") pendingCount++;

        if (tDate) {
          if (tDate === dToday && stat !== "Delivered") toBeDeliveredToday++;
          if (stat === "Delivered" && (tDate === dToday || doc.updatedAt?.split('T')[0] === dToday)) todayDelivered++;
          if (tDate === dTomorrow && stat !== "Delivered") tomorrowDeliveries++;
          if (tDate > dTomorrow && tDate <= d5Days && stat !== "Delivered") upcoming5Days++;
        }
      });

      setOpStats({
        totalTaken, todayTaken, toBeDeliveredToday, todayDelivered, tomorrowDeliveries, upcoming5Days, pendingOrders: pendingCount
      });

    } catch (error) {
      console.error("Error fetching custom orders:", error);
    } finally {
      setLoading(false);
      setIsLoadingStats(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // --- QUICK STATUS CHANGE HANDLER ---
  const handleQuickStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, "custom_orders", orderId), { 
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
      showToast(`Order status updated to ${newStatus}`);
      await fetchOrders(); 
    } catch (error) {
      console.error("Error updating status:", error);
      showToast("Failed to update order status", "error");
    }
  };

  // --- FILTER & ALPHABETICAL SORT ENGINE ---
  const dToday = new Date().toISOString().split('T')[0];
  const dTomorrowObj = new Date(); dTomorrowObj.setDate(dTomorrowObj.getDate() + 1);
  const dTomorrow = dTomorrowObj.toISOString().split('T')[0];
  const d5DaysObj = new Date(); d5DaysObj.setDate(d5DaysObj.getDate() + 6);
  const d5Days = d5DaysObj.toISOString().split('T')[0];

  const filteredOrders = orders.filter(o => {
    // 1. Search Query Filter
    const custName = safeRender(o.customerName || o.customer).toLowerCase();
    const phoneNum = safeRender(o.whatsapp || o.phone);
    if (!custName.includes(searchQuery.toLowerCase()) && !phoneNum.includes(searchQuery)) return false;

    // 2. Metric Tile Filter Logic
    const iDate = o.intakeDate || (o.createdAt ? o.createdAt.split('T')[0] : "");
    const stat = o.status || "Pending";
    const tDate = o.targetDelivery || o.deliveryDate;

    switch (activeFilter) {
      case 'todayTaken': return iDate === dToday;
      case 'toBeDeliveredToday': return tDate === dToday && stat !== "Delivered";
      case 'todayDelivered': return stat === "Delivered" && (tDate === dToday || o.updatedAt?.split('T')[0] === dToday);
      case 'tomorrowDeliveries': return tDate === dTomorrow && stat !== "Delivered";
      case 'upcoming5Days': return tDate > dTomorrow && tDate <= d5Days && stat !== "Delivered";
      case 'pendingOrders': return stat === "Pending";
      case 'totalTaken':
      default: return true;
    }
  }).sort((a, b) => {
    // 3. Strict Alphabetical Sorting
    const nameA = safeRender(a.customerName || a.customer).toLowerCase();
    const nameB = safeRender(b.customerName || b.customer).toLowerCase();
    return nameA.localeCompare(nameB);
  });

  // --- FINANCIAL MODAL RENDERER ---
  const getFinancialList = () => {
    if (!financialModalType) return { title: "", list: [], total: 0 };
    let list: any[] = [];
    let title = "";
    let total = 0;

    if (financialModalType === 'revenue') {
      title = "Total Revenue Breakdown";
      list = orders.filter(o => Number(o.totalAmount ?? o.total ?? 0) > 0).map(o => ({ name: safeRender(o.customerName || o.customer, "Unknown"), amount: Number(o.totalAmount ?? o.total ?? 0), id: o.id }));
      total = finStats.revenue;
    } else if (financialModalType === 'advances') {
      title = "Advances Received Breakdown";
      list = orders.filter(o => Number(o.advancePaid ?? o.advance ?? 0) > 0).map(o => ({ name: safeRender(o.customerName || o.customer, "Unknown"), amount: Number(o.advancePaid ?? o.advance ?? 0), id: o.id }));
      total = finStats.advances;
    } else if (financialModalType === 'pending') {
      title = "Pending Collections Breakdown";
      list = orders.filter(o => Number(o.pendingBalance ?? o.pending ?? 0) > 0).map(o => ({ name: safeRender(o.customerName || o.customer, "Unknown"), amount: Number(o.pendingBalance ?? o.pending ?? 0), id: o.id }));
      total = finStats.pending;
    }

    // Sort Highest Amount First
    list.sort((a, b) => b.amount - a.amount);
    return { title, list, total };
  };

  // --- WHATSAPP ENGINE ---
  const sendWhatsAppNotification = (orderId: string, payload: any) => {
    try {
      let message = `*HARISHA DESIGNERS ATELIER*\n\nDear *${safeRender(payload.customerName)}*,\nYour bespoke order has been successfully logged! Here are your complete design details:\n\n*ORDER SUMMARY*\n• Order ID: #${safeRender(orderId).slice(0, 8).toUpperCase()}\n• Target Delivery: ${safeRender(payload.targetDelivery)} ${payload.isPriority ? '*(PRIORITY)*' : ''}\n\n*DESIGN SPECIFICATIONS*\n• ${safeRender(payload.itemSpecs)}\n`;
      if (payload.remarks) message += `• Remarks: ${safeRender(payload.remarks)}\n`;
      if (payload.refLink) message += `• Ref Link: ${safeRender(payload.refLink)}\n`;
      message += `\n*ITEMIZED BILLING*\n`;
      if (Array.isArray(payload.billItems)) {
        payload.billItems.forEach((item: any) => {
          if (item && typeof item.name === 'string') message += `• ${item.name} - ₹${Number(item.amount || 0)}\n`;
        });
      }
      message += `------------------------\n• Grand Total: ₹${Number(payload.totalAmount || 0)}\n• Advance Paid: ₹${Number(payload.advancePaid || 0)}\n• Pending Balance: ₹${Number(payload.pendingBalance || 0)}\n\nOur master artisans will begin crafting your piece immediately. We will keep you updated!\n\nWarmest regards,\n*Harisha Designers*\n`;

      const cleanPhone = String(payload.whatsapp).replace(/\D/g, '');
      const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
    } catch (error) {
      console.error("Failed to trigger WhatsApp launch:", error);
      showToast("Order logged, but popup blocked for WhatsApp.", "error");
    }
  };

  // --- MEDIA HANDLERS ---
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

  // --- BILL HANDLERS ---
  const addBillItem = () => setBillItems([...billItems, { name: "", amount: 0 }]);
  const removeBillItem = (idx: number) => setBillItems(billItems.filter((_, i) => i !== idx));
  const updateBillItem = (idx: number, field: keyof BillItem, value: string) => {
    const newItems = [...billItems];
    if (field === 'amount') newItems[idx].amount = Number(value) || 0;
    else newItems[idx].name = value;
    setBillItems(newItems);
  };

  // --- CORE SUBMIT LOGIC ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !whatsapp) { showToast("Customer Name and WhatsApp are required.", "error"); return; }
    setIsSubmitting(true);
    try {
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
      const payload = {
        customerName, whatsapp, intakeDate, targetDelivery, isPriority, status: orderStatus,
        itemSpecs, refLink, billItems, totalAmount: calculatedTotal, advancePaid: advPaidNum, pendingBalance: calculatedTotal - advPaidNum,
        assignedArtisan, artisanMobile, remarks, measurements: finalMeasurements.filter(Boolean), workImages: finalWorkImages.filter(Boolean),
        video: finalVideoUrl, updatedAt: new Date().toISOString(), whatsappStatus: "Ping Scheduled"
      };

      if (editingId) {
        await updateDoc(doc(db, "custom_orders", editingId), payload);
        showToast("Order successfully updated!");
      } else {
        const docRef = await addDoc(collection(db, "custom_orders"), { ...payload, createdAt: new Date().toISOString() });
        showToast("Order successfully logged!");
        sendWhatsAppNotification(docRef.id, payload);
      }
      
      await fetchOrders();
      closeForm();
      
      // AUTO-SCROLL TO ORDERS AFTER SUBMIT
      setTimeout(() => {
        document.getElementById("orders-grid")?.scrollIntoView({ behavior: 'smooth' });
      }, 300);

    } catch (error) {
      console.error("Submission error:", error);
      showToast("Failed to process request. Check connection.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- QUICK FINANCIAL UPDATE HANDLERS ---
  const handleOpenPayment = (order: any) => {
    setPaymentOrder(order);
    setPaymentForm({ total: (order.totalAmount ?? order.total ?? 0).toString(), advance: (order.advancePaid ?? order.advance ?? 0).toString(), pending: (order.pendingBalance ?? order.pending ?? 0).toString() });
  };
  const handlePaymentChange = (field: 'total' | 'advance' | 'pending', value: string) => {
    const numVal = Number(value) || 0;
    setPaymentForm(prev => {
      let next = { ...prev, [field]: value };
      if (field === 'total') next.pending = (numVal - Number(next.advance)).toString();
      else if (field === 'advance') next.pending = (Number(next.total) - numVal).toString();
      else if (field === 'pending') next.advance = (Number(next.total) - numVal).toString();
      return next;
    });
  };
  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPaymentSubmitting(true);
    try {
      await updateDoc(doc(db, "custom_orders", paymentOrder.id), { totalAmount: Number(paymentForm.total), advancePaid: Number(paymentForm.advance), pendingBalance: Number(paymentForm.pending) });
      setPaymentOrder(null);
      await fetchOrders();
      showToast("Financials updated successfully!");
    } catch (error) {
      showToast("Failed to update financials.", "error");
    } finally {
      setIsPaymentSubmitting(false);
    }
  };

  // --- EDIT & DELETE ---
  const handleEdit = (order: any) => {
    setCustomerName(safeRender(order.customerName || order.customer));
    setWhatsapp(safeRender(order.whatsapp || order.phone, "+91"));
    setIntakeDate(safeRender(order.intakeDate, new Date().toISOString().split('T')[0]));
    setTargetDelivery(safeRender(order.targetDelivery || order.deliveryDate));
    setIsPriority(order.isPriority === true || order.priority === true);
    setOrderStatus(safeRender(order.status, "Pending"));
    setItemSpecs(safeRender(order.itemSpecs || order.item));
    setRefLink(safeRender(order.refLink || order.extraWorkLink));
    if (Array.isArray(order.billItems) && order.billItems.length > 0) setBillItems(order.billItems);
    else setBillItems([{ name: "Base Outfit Setup", amount: Number(order.totalAmount ?? order.total ?? 0) }]);
    setAdvancePaid(order.advancePaid !== undefined ? order.advancePaid : (order.advance || 0));
    setAssignedArtisan(safeRender(order.assignedArtisan || order.artisanName));
    setArtisanMobile(safeRender(order.artisanMobile || order.artisanPhone, "+91"));
    setRemarks(safeRender(order.remarks));
    
    const legacyMeasurements: any[] = [];
    if (order.measurementPicUrl) legacyMeasurements.push({ url: order.measurementPicUrl, preview: order.measurementPicUrl, description: "Legacy Measurement" });
    if (Array.isArray(order.measurements)) { order.measurements.forEach((m: any) => { if (m && m.url) legacyMeasurements.push({ url: m.url, preview: m.url, description: safeRender(m.description) }); }); }
    setMeasurements(legacyMeasurements);

    const legacyWorks: any[] = [];
    if (order.extraWorkPicUrl) legacyWorks.push({ url: order.extraWorkPicUrl, preview: order.extraWorkPicUrl, description: "Legacy Reference" });
    if (Array.isArray(order.workImages)) { order.workImages.forEach((w: any) => { if (w && w.url) legacyWorks.push({ url: w.url, preview: w.url, description: safeRender(w.description) }); }); }
    setWorkImages(legacyWorks);

    setVideoFile(typeof order.video === 'string' && order.video ? { url: order.video } : null);
    setEditingId(safeRender(order.id));
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Permanently delete the bespoke order for ${safeRender(name)}?`)) {
      await deleteDoc(doc(db, "custom_orders", id));
      await fetchOrders();
      showToast("Order deleted successfully.");
    }
  };

  const closeForm = () => {
    setIsFormOpen(false); setEditingId(null); setCustomerName(""); setWhatsapp("+91"); 
    setIntakeDate(new Date().toISOString().split('T')[0]); setTargetDelivery(""); 
    setIsPriority(false); setOrderStatus("Pending"); setItemSpecs(""); setRefLink(""); 
    setBillItems([{ name: "Base Outfit Setup", amount: 0 }]); setAdvancePaid(0); 
    setAssignedArtisan(""); setArtisanMobile("+91"); setRemarks(""); setMeasurements([]); 
    setWorkImages([]); setVideoFile(null);
  };

  // --- RENDER HELPERS ---
  const renderMediaGallery = (mediaArray: any[], legacyUrl: any, title: string) => {
    const items: any[] = [];
    if (typeof legacyUrl === 'string' && legacyUrl !== "") items.push({ url: legacyUrl, description: `Legacy ${title}` });
    if (Array.isArray(mediaArray)) { mediaArray.forEach(m => { if (m && typeof m === 'object' && typeof m.url === 'string' && m.url) items.push(m); }); }
    if (items.length === 0) return null;
    return (
      <div>
         <span className="block text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1.5">{title}</span>
         <div className="flex flex-wrap gap-2">
           {items.map((m, i) => (
             <a key={i} href={m.url} target="_blank" rel="noreferrer" title={safeRender(m.description, "Media")}>
               <img src={m.url} alt="" className="w-10 h-10 object-cover border border-[#0A0A0A]/10 rounded-sm hover:border-[#0A3622] transition-colors shadow-sm" />
             </a>
           ))}
         </div>
      </div>
    );
  };

  const renderBillItems = (items: any[], legacyTotal: number) => {
    if (!Array.isArray(items) || items.length === 0) {
      if (!legacyTotal) return null;
      return (
        <div className="bg-white border border-[#0A0A0A]/5 rounded-sm overflow-hidden mt-4">
          <div className="bg-[#FAFAFA] border-b border-[#0A0A0A]/5 px-3 py-2 text-[7px] font-bold uppercase tracking-widest text-[#0A0A0A]/40">Bill Breakdown</div>
          <div className="flex justify-between items-center px-3 py-2 text-[8px] sm:text-[9px] font-medium text-[#0A0A0A]/70 uppercase"><span className="truncate pr-3 sm:pr-4">Base Outfit Total</span><span className="shrink-0 text-[#0A0A0A]">₹{Number(legacyTotal || 0).toLocaleString('en-IN')}</span></div>
        </div>
      );
    }
    return (
      <div className="bg-white border border-[#0A0A0A]/5 rounded-sm overflow-hidden mt-4">
        <div className="bg-[#FAFAFA] border-b border-[#0A0A0A]/5 px-3 py-2 text-[7px] font-bold uppercase tracking-widest text-[#0A0A0A]/40">Bill Breakdown</div>
        <div className="flex flex-col divide-y divide-[#0A0A0A]/5">
           {items.map((item, i) => {
             if (item && typeof item === 'object') {
               return (
                 <div key={i} className="flex justify-between items-center px-3 py-2 text-[8px] sm:text-[9px] font-medium text-[#0A0A0A]/70 uppercase">
                   <span className="truncate pr-3 sm:pr-4">{safeRender(item.name, "Item")}</span><span className="shrink-0 text-[#0A0A0A]">₹{Number(item.amount || 0).toLocaleString('en-IN')}</span>
                 </div>
               );
             } return null;
           })}
        </div>
      </div>
    );
  };

  const financialDetails = getFinancialList();

  return (
    <div className="w-full max-w-[1600px] mx-auto pb-20 mt-4 md:mt-8">
      
      {/* --- CUSTOM TOAST NOTIFICATION --- */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.9 }} className={`fixed bottom-8 right-8 z-[200] flex items-center gap-3 px-6 py-4 rounded-sm shadow-2xl text-[10px] font-bold uppercase tracking-widest text-white ${toast.type === 'success' ? 'bg-[#0A3622]' : 'bg-red-600'}`}>
            {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />} {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER & CONTROLS */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-light tracking-[0.2em] text-[#0A0A0A] uppercase mb-3">Bespoke Atelier</h1>
          <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Manage custom designs, priority deliveries, and client financials.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">
          <div className="relative w-full sm:w-[300px]">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/30" />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search Client or Phone..." className="w-full bg-white border border-[#0A0A0A]/10 py-3.5 pl-10 pr-4 text-[9px] font-bold uppercase tracking-widest outline-none focus:border-[#0A3622] transition-colors rounded-sm" />
          </div>
          <button onClick={() => setIsFormOpen(!isFormOpen)} className="w-full sm:w-auto px-8 py-3.5 bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors flex items-center justify-center gap-2 rounded-sm shrink-0">
            {isFormOpen ? <><X size={14} /> Close Form</> : <><Plus size={14} /> New Request</>}
          </button>
        </div>
      </div>

      {/* BESPOKE INTAKE FORM (Moved to Top for better Mobile UX) */}
      <AnimatePresence>
        {isFormOpen && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: 'auto' }} 
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm overflow-hidden mb-12"
          >
            <div className="bg-[#FAFAFA] border-b border-[#0A0A0A]/10 p-5 md:p-6 flex justify-between items-center">
              <div>
                <h2 className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-1">
                  {editingId ? "Edit Bespoke Request" : "Bespoke Intake Form"}
                </h2>
                <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                  {editingId ? "Modify the client's custom design order" : "Log a new custom design order"}
                </p>
              </div>
              <button type="button" onClick={closeForm} className="text-[#0A0A0A]/30 hover:text-[#0A0A0A] transition-colors"><X size={16} /></button>
            </div>

            <div className="p-5 md:p-8 lg:p-10 flex flex-col gap-8 md:gap-10">
              
              {/* SECTION 1: CLIENT DETAILS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Customer Name</label>
                  <input required value={customerName} onChange={e => setCustomerName(e.target.value)} className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">WhatsApp Number</label>
                  <input required value={whatsapp} onChange={e => setWhatsapp(e.target.value)} className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Intake Date</label>
                  <input type="date" required value={intakeDate} onChange={e => setIntakeDate(e.target.value)} className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
                </div>
                <div className="flex flex-col gap-2 relative">
                  <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex justify-between items-center">
                    Target Delivery
                    <label className="flex items-center gap-1.5 cursor-pointer text-red-600">
                      <input type="checkbox" checked={isPriority} onChange={e => setIsPriority(e.target.checked)} className="w-3 h-3 accent-red-600" /> Priority
                    </label>
                  </label>
                  <input type="date" required value={targetDelivery} onChange={e => setTargetDelivery(e.target.value)} className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
                </div>
              </div>

              {/* Status Update (Visible when editing) */}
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

              {/* SECTION 2: SPECIFICATIONS & MEDIA UPLOADS */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
                <div className="flex flex-col gap-6 md:gap-8">
                  <div className="flex flex-col gap-2">
                    <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Item Details & Specs</label>
                    <textarea rows={4} value={itemSpecs} onChange={e => setItemSpecs(e.target.value)} placeholder="e.g. Bridal Lehenga Base with Zardozi Work..." className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors resize-none" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex items-center gap-2">Extra Works (Ref Link)</label>
                    <input value={refLink} onChange={e => setRefLink(e.target.value)} placeholder="Paste Pinterest/Insta Link..." className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Internal Remarks & Notes</label>
                    <textarea rows={3} value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Client specific requests, fabric details, special handling..." className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors resize-none" />
                  </div>
                </div>

                <div className="flex flex-col gap-6 md:gap-8 bg-[#FAFAFA]/50 p-5 md:p-6 border border-[#0A0A0A]/5 rounded-sm">
                  <div>
                    <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 flex justify-between items-center mb-3">
                      <span><FileText size={10} className="inline mr-1"/> Client Measurements</span>
                      <span className="text-[#0A0A0A]/40">{measurements.length} files</span>
                    </label>
                    <label className="w-full border-2 border-dashed border-[#0A0A0A]/20 hover:border-[#0A3622] bg-white p-4 flex justify-center items-center cursor-pointer transition-colors rounded-sm mb-3">
                      <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/60 flex items-center gap-2"><UploadCloud size={14}/> Click to attach</span>
                      <input type="file" multiple accept="image/*" onChange={(e) => handleMultipleUpload(e, setMeasurements)} className="hidden" />
                    </label>
                    {measurements.length > 0 && (
                      <div className="flex flex-col gap-2">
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

              {/* SECTION 3: DYNAMIC ITEMIZED BILLING & ASSIGNMENT */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
                <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-end mb-2">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Itemized Billing</label>
                    <button type="button" onClick={addBillItem} className="text-[8px] font-bold uppercase tracking-widest text-[#0A3622] hover:bg-[#0A3622]/10 px-3 py-1.5 border border-[#0A3622]/20 rounded-sm transition-colors flex items-center gap-1">
                      <Plus size={10}/> Add Row
                    </button>
                  </div>
                  
                  <div className="bg-[#FAFAFA] border border-[#0A0A0A]/10 rounded-sm overflow-hidden flex flex-col">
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
                        className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" 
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
                      <input value={assignedArtisan} onChange={e => setAssignedArtisan(e.target.value)} placeholder="e.g. Master Ramesh" className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Artisan Mobile</label>
                      <input value={artisanMobile} onChange={e => setArtisanMobile(e.target.value)} className="w-full bg-[#FAFAFA] border border-[#0A0A0A]/10 py-3 px-4 text-[10px] md:text-xs font-bold tracking-wide text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm transition-colors" />
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <div className="bg-[#FAFAFA] border-t border-[#0A0A0A]/10 p-5 md:p-6 flex justify-end gap-3 md:gap-4">
              <button type="button" onClick={closeForm} className="px-6 md:px-8 py-3.5 md:py-4 bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-white transition-colors rounded-sm">
                Cancel
              </button>
              <button type="submit" disabled={isSubmitting} className="px-6 md:px-8 py-3.5 md:py-4 bg-[#0A3622] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#062115] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shadow-md rounded-sm">
                {isSubmitting ? <><Loader2 size={14} className="animate-spin" /> Uploading...</> : <><CheckCircle2 size={14} /> {editingId ? "Update Order" : "Log Order & Notify Client"}</>}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* --- OPERATIONAL METRICS (CLICKABLE TILES) --- */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-6">
        <div 
          onClick={() => setActiveFilter('totalTaken')}
          className={`p-4 rounded-sm flex flex-col justify-between cursor-pointer transition-all ${activeFilter === 'totalTaken' ? 'bg-[#0A0A0A] border-[#0A0A0A] ring-2 ring-offset-2 ring-[#0A0A0A] shadow-md' : 'bg-[#FAFAFA] border border-[#0A0A0A]/10 hover:border-[#0A0A0A]/30'}`}
        >
          <span className={`text-[8px] font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 ${activeFilter === 'totalTaken' ? 'text-white/70' : 'text-[#0A0A0A]/50'}`}><Activity size={10}/> Total Taken</span>
          <span className={`text-xl md:text-2xl font-light ${activeFilter === 'totalTaken' ? 'text-white' : 'text-[#0A0A0A]'}`}>{isLoadingStats ? <Loader2 size={16} className="animate-spin" /> : opStats.totalTaken}</span>
        </div>
        
        <div 
          onClick={() => setActiveFilter('todayTaken')}
          className={`p-4 rounded-sm flex flex-col justify-between cursor-pointer transition-all ${activeFilter === 'todayTaken' ? 'bg-blue-600 border-blue-600 ring-2 ring-offset-2 ring-blue-600 shadow-md' : 'bg-blue-50/50 border border-blue-100 hover:border-blue-300'}`}
        >
          <span className={`text-[8px] font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 ${activeFilter === 'todayTaken' ? 'text-white/80' : 'text-blue-800/70'}`}><Edit2 size={10}/> Today Intake</span>
          <span className={`text-xl md:text-2xl font-light ${activeFilter === 'todayTaken' ? 'text-white' : 'text-blue-900'}`}>{isLoadingStats ? <Loader2 size={16} className="animate-spin" /> : opStats.todayTaken}</span>
        </div>

        <div 
          onClick={() => setActiveFilter('toBeDeliveredToday')}
          className={`p-4 rounded-sm flex flex-col justify-between cursor-pointer transition-all ${activeFilter === 'toBeDeliveredToday' ? 'bg-amber-500 border-amber-500 ring-2 ring-offset-2 ring-amber-500 shadow-md' : 'bg-amber-50/80 border border-amber-200 hover:border-amber-400'}`}
        >
          <span className={`text-[8px] font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 ${activeFilter === 'toBeDeliveredToday' ? 'text-white/90' : 'text-amber-800'}`}><Clock size={10}/> Due Today</span>
          <span className={`text-xl md:text-2xl font-light ${activeFilter === 'toBeDeliveredToday' ? 'text-white' : 'text-amber-700'}`}>{isLoadingStats ? <Loader2 size={16} className="animate-spin" /> : opStats.toBeDeliveredToday}</span>
        </div>

        <div 
          onClick={() => setActiveFilter('todayDelivered')}
          className={`p-4 rounded-sm flex flex-col justify-between cursor-pointer transition-all ${activeFilter === 'todayDelivered' ? 'bg-[#0A3622] border-[#0A3622] ring-2 ring-offset-2 ring-[#0A3622] shadow-md' : 'bg-[#0A3622]/5 border border-[#0A3622]/20 hover:border-[#0A3622]/40'}`}
        >
          <span className={`text-[8px] font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 ${activeFilter === 'todayDelivered' ? 'text-white/70' : 'text-[#0A3622]/70'}`}><PackageCheck size={10}/> Delivered Today</span>
          <span className={`text-xl md:text-2xl font-light ${activeFilter === 'todayDelivered' ? 'text-white' : 'text-[#0A3622]'}`}>{isLoadingStats ? <Loader2 size={16} className="animate-spin" /> : opStats.todayDelivered}</span>
        </div>

        <div 
          onClick={() => setActiveFilter('tomorrowDeliveries')}
          className={`p-4 rounded-sm flex flex-col justify-between cursor-pointer transition-all ${activeFilter === 'tomorrowDeliveries' ? 'bg-amber-600 border-amber-600 ring-2 ring-offset-2 ring-amber-500 shadow-md' : 'bg-amber-50 border border-amber-200 hover:border-amber-400'}`}
        >
          <span className={`text-[8px] font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 ${activeFilter === 'tomorrowDeliveries' ? 'text-white/80' : 'text-amber-700'}`}><Clock size={10}/> Tomorrow Dlvry</span>
          <span className={`text-xl md:text-2xl font-light ${activeFilter === 'tomorrowDeliveries' ? 'text-white' : 'text-amber-600'}`}>{isLoadingStats ? <Loader2 size={16} className="animate-spin" /> : opStats.tomorrowDeliveries}</span>
        </div>

        <div 
          onClick={() => setActiveFilter('upcoming5Days')}
          className={`p-4 rounded-sm flex flex-col justify-between cursor-pointer transition-all ${activeFilter === 'upcoming5Days' ? 'bg-indigo-600 border-indigo-600 ring-2 ring-offset-2 ring-indigo-500 shadow-md' : 'bg-indigo-50/50 border border-indigo-100 hover:border-indigo-300'}`}
        >
          <span className={`text-[8px] font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 ${activeFilter === 'upcoming5Days' ? 'text-white/80' : 'text-indigo-800/70'}`}><Calendar size={10}/> Upcoming (5D)</span>
          <span className={`text-xl md:text-2xl font-light ${activeFilter === 'upcoming5Days' ? 'text-white' : 'text-indigo-900'}`}>{isLoadingStats ? <Loader2 size={16} className="animate-spin" /> : opStats.upcoming5Days}</span>
        </div>

        <div 
          onClick={() => setActiveFilter('pendingOrders')}
          className={`p-4 rounded-sm flex flex-col justify-between cursor-pointer transition-all ${activeFilter === 'pendingOrders' ? 'bg-red-600 border-red-600 ring-2 ring-offset-2 ring-red-600 shadow-md' : 'bg-red-50 border border-red-100 hover:border-red-300'}`}
        >
          <span className={`text-[8px] font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 ${activeFilter === 'pendingOrders' ? 'text-white/80' : 'text-red-600/70'}`}><AlertCircle size={10}/> Pending Orders</span>
          <span className={`text-xl md:text-2xl font-light ${activeFilter === 'pendingOrders' ? 'text-white' : 'text-red-600'}`}>{isLoadingStats ? <Loader2 size={16} className="animate-spin" /> : opStats.pendingOrders}</span>
        </div>
      </div>

      {/* FINANCIAL METRICS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white border border-[#0A0A0A]/10 p-6 md:p-8 shadow-sm flex flex-col justify-between rounded-sm relative group">
          <div className="flex justify-between items-start mb-3">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Total Revenue</span>
            <button onClick={() => setFinancialModalType('revenue')} className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border border-[#0A0A0A]/20 px-2.5 py-1 rounded-sm hover:bg-[#0A0A0A] hover:text-white transition-colors flex items-center gap-1">
              <Eye size={10} /> View
            </button>
          </div>
          <span className="text-2xl md:text-3xl font-light text-[#0A0A0A]">{isLoadingStats ? <Loader2 size={20} className="animate-spin text-[#0A0A0A]/30" /> : `₹ ${finStats.revenue.toLocaleString('en-IN')}`}</span>
        </div>
        <div className="bg-white border border-[#0A0A0A]/10 p-6 md:p-8 shadow-sm flex flex-col justify-between rounded-sm relative group">
          <div className="flex justify-between items-start mb-3">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]">Advances Received</span>
            <button onClick={() => setFinancialModalType('advances')} className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#0A3622] border border-[#0A3622]/20 px-2.5 py-1 rounded-sm hover:bg-[#0A3622] hover:text-white transition-colors flex items-center gap-1">
              <Eye size={10} /> View
            </button>
          </div>
          <span className="text-2xl md:text-3xl font-light text-[#0A3622]">{isLoadingStats ? <Loader2 size={20} className="animate-spin text-[#0A3622]/30" /> : `₹ ${finStats.advances.toLocaleString('en-IN')}`}</span>
        </div>
        <div className="bg-white border border-[#0A0A0A]/10 p-6 md:p-8 shadow-sm flex flex-col justify-between rounded-sm relative group">
          <div className="flex justify-between items-start mb-3">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-red-600">Pending Collections</span>
            <button onClick={() => setFinancialModalType('pending')} className="text-[7px] font-bold uppercase tracking-[0.2em] text-red-600 border border-red-200 px-2.5 py-1 rounded-sm hover:bg-red-600 hover:text-white transition-colors flex items-center gap-1">
              <Eye size={10} /> View
            </button>
          </div>
          <span className="text-2xl md:text-3xl font-light text-red-600">{isLoadingStats ? <Loader2 size={20} className="animate-spin text-red-600/30" /> : `₹ ${finStats.pending.toLocaleString('en-IN')}`}</span>
        </div>
      </div>

      {/* --- FINANCIAL DETAILS MODAL --- */}
      <AnimatePresence>
        {financialModalType && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setFinancialModalType(null)} className="absolute inset-0 bg-[#0A0A0A]/60 backdrop-blur-sm cursor-pointer" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative bg-white w-full max-w-lg shadow-2xl border border-[#0A0A0A]/10 z-10 flex flex-col rounded-sm overflow-hidden max-h-[80vh]">
              
              <div className="px-5 md:px-6 py-4 md:py-5 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-[#FAFAFA]">
                <h2 className="text-xs md:text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">{financialDetails.title}</h2>
                <button onClick={() => setFinancialModalType(null)} className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors shrink-0 p-1">
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 md:p-6 custom-scrollbar">
                {financialDetails.list.length === 0 ? (
                  <p className="text-center text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 py-10">No records found.</p>
                ) : (
                  <div className="flex flex-col divide-y divide-[#0A0A0A]/5">
                    {financialDetails.list.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center py-3">
                        <div className="flex flex-col">
                          <span className="text-[10px] md:text-xs font-bold text-[#0A0A0A] uppercase tracking-wide">{item.name}</span>
                          <span className="text-[7px] md:text-[8px] font-bold text-[#0A0A0A]/40 uppercase tracking-[0.2em] font-mono mt-0.5">#{item.id.slice(0, 8)}</span>
                        </div>
                        <span className={`text-[11px] md:text-sm font-bold tracking-widest ${financialModalType === 'pending' ? 'text-red-600' : financialModalType === 'advances' ? 'text-[#0A3622]' : 'text-[#0A0A0A]'}`}>
                          ₹{item.amount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="px-5 md:px-6 py-4 border-t border-[#0A0A0A]/10 bg-[#FAFAFA] flex justify-between items-center">
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Grand Total</span>
                <span className="text-sm md:text-base font-bold tracking-widest text-[#0A0A0A]">₹{financialDetails.total.toLocaleString('en-IN')}</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- ORDERS LOGGED GRID (ALPHABETICAL) --- */}
      <div id="orders-grid" className="scroll-mt-8">
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#0A0A0A]/40 md:w-8 md:h-8" size={24} /></div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 md:gap-6">
            {filteredOrders.length === 0 ? (
              <div className="col-span-1 xl:col-span-2 text-center py-16 border border-dashed border-[#0A0A0A]/20 bg-white text-[#0A0A0A]/40 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] rounded-sm px-4">
                No custom orders found for this active filter.
              </div>
            ) : (
              filteredOrders.map(order => {
                const displayCustomer = safeRender(order.customerName || order.customer, "Unknown Client");
                const displayPhone = safeRender(order.whatsapp || order.phone, "No Number");
                const displayPriority = order.isPriority === true || order.priority === true;
                const displaySpecs = safeRender(order.itemSpecs || order.item, "No details provided.");
                const displayDelivery = safeRender(order.targetDelivery || order.deliveryDate, "TBD");
                const displayArtisan = safeRender(order.assignedArtisan || order.artisanName, "Pending Assignment");
                const displayArtisanPhone = safeRender(order.artisanMobile || order.artisanPhone, "N/A");
                
                const displayTotal = Number(order.totalAmount ?? order.total ?? 0);
                const displayAdvance = Number(order.advancePaid ?? order.advance ?? 0);
                const displayPending = Number(order.pendingBalance ?? order.pending ?? 0);
                const displayStatus = safeRender(order.status, "Pending");
                const displayRefLink = safeRender(order.refLink || order.extraWorkLink);

                return (
                  <div key={order.id} className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 hover:border-[#0A0A0A]/30 transition-all group relative shadow-sm rounded-sm flex flex-col gap-5 md:gap-6">
                    
                    {/* Header & Quick Status Dropdown */}
                    <div className="flex justify-between items-start border-b border-[#0A0A0A]/5 pb-4 md:pb-5 pr-16 md:pr-24 relative">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1.5 md:mb-2">
                          <h3 className="text-lg md:text-xl font-bold text-[#0A0A0A] tracking-wide">{displayCustomer}</h3>
                          
                          {/* Interactive Quick Status Selector */}
                          <div className="relative inline-block">
                            <select 
                              value={displayStatus}
                              onChange={(e) => handleQuickStatusChange(order.id, e.target.value)}
                              className={`appearance-none border text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] pl-2 pr-6 py-0.5 md:py-1 rounded-sm shadow-sm cursor-pointer outline-none transition-colors ${
                                displayStatus === 'Delivered' ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100' :
                                displayStatus === 'Pending' ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' :
                                'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                              }`}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Confirmed">Confirmed</option>
                              <option value="In Production">In Production</option>
                              <option value="Ready">Ready for Delivery</option>
                              <option value="Delivered">Delivered</option>
                            </select>
                            <ChevronDown size={10} className="absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-50" />
                          </div>

                          {displayPriority && <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] px-2 py-0.5 md:py-1 rounded-sm flex items-center gap-1 shadow-sm"><AlertCircle size={10} strokeWidth={2.5}/> Priority</span>}
                        </div>
                        <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex flex-wrap items-center gap-1.5 md:gap-2">
                          <span className="font-mono">{safeRender(order.id).slice(0, 8)}</span> <span className="hidden sm:inline">•</span> <span className="sm:hidden w-full"></span> {displayPhone}
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="absolute top-0 right-0 flex items-center gap-1.5 md:gap-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleEdit(order)} className="p-2 md:p-2.5 bg-white border border-[#0A0A0A]/10 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white transition-all text-[#0A0A0A] rounded-sm shadow-sm" title="Edit Order Details"><Edit2 size={12} className="md:w-3.5 md:h-3.5" /></button>
                        <button onClick={() => handleDelete(order.id, displayCustomer)} className="p-2 md:p-2.5 bg-white border border-red-200 hover:border-red-600 hover:bg-red-600 hover:text-white transition-all text-red-600 rounded-sm shadow-sm" title="Delete Order"><Trash2 size={12} className="md:w-3.5 md:h-3.5" /></button>
                      </div>
                    </div>

                    {/* Body Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-8">
                      <div>
                        <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1.5 md:mb-2">Design Specifications</span>
                        <p className="text-[11px] md:text-xs font-medium text-[#0A0A0A] leading-relaxed mb-4">{displaySpecs}</p>
                        
                        {/* Media Display Gallery */}
                        <div className="flex flex-col gap-4 border-t border-[#0A0A0A]/5 pt-4">
                          {renderMediaGallery(order.measurements, order.measurementPicUrl, "Measurements")}
                          {renderMediaGallery(order.workImages, order.extraWorkPicUrl, "Design References")}

                          {typeof order.video === 'string' && order.video !== "" ? (
                            <a href={order.video} target="_blank" rel="noreferrer" className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.1em] text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-1.5 w-fit bg-blue-50 px-2 py-1 rounded-sm"><Video size={12} /> Play Video Reference</a>
                          ) : null}
                          
                          {displayRefLink !== "" ? (
                            <a href={displayRefLink} target="_blank" rel="noreferrer" className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.1em] text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-1.5 w-fit"><LinkIcon size={12} className="md:w-3.5 md:h-3.5" /> External Link</a>
                          ) : null}
                        </div>
                      </div>

                      <div>
                        <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1.5 md:mb-2">Production Tracking</span>
                        <div className="bg-[#FAFAFA] border border-[#0A0A0A]/5 p-3 md:p-4 rounded-sm mb-4">
                          <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40 mb-1 md:mb-1.5">Artisan: <span className="text-[#0A0A0A]">{displayArtisan}</span></p>
                          <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40">Contact: {displayArtisanPhone}</p>
                        </div>

                        {/* Itemized Bill Display */}
                        {renderBillItems(order.billItems, displayTotal)}
                      </div>
                    </div>

                    {/* Financial & Status Footer */}
                    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between bg-[#FAFAFA] p-4 md:p-5 border border-[#0A0A0A]/10 rounded-sm gap-4 mt-auto">
                      
                      <div className="grid grid-cols-3 divide-x divide-[#0A0A0A]/10 w-full lg:w-auto">
                        <div className="flex flex-col gap-1 pr-3 sm:pr-6 lg:pr-8">
                          <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Total</span>
                          <span className="text-[10px] md:text-sm font-bold text-[#0A0A0A] truncate">₹{displayTotal.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex flex-col gap-1 px-3 sm:px-6 lg:px-8">
                          <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Advance</span>
                          <span className="text-[10px] md:text-sm font-bold text-[#0A3622] truncate">₹{displayAdvance.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex flex-col gap-1 pl-3 sm:pl-6 lg:pl-8 group/pending relative">
                          <div className="flex items-center gap-1.5 md:gap-2">
                            <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Pending</span>
                            <button 
                              onClick={() => handleOpenPayment(order)}
                              className="opacity-100 lg:opacity-0 lg:group-hover/pending:opacity-100 text-red-600/60 hover:text-red-600 transition-all absolute right-0 top-0 lg:relative lg:right-auto lg:top-auto p-1 lg:p-0"
                              title="Log Payment"
                            >
                              <Edit2 size={10} className="md:w-3 md:h-3" />
                            </button>
                          </div>
                          <span className="text-[10px] md:text-sm font-bold text-red-600 truncate">₹{displayPending.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-row items-center justify-between w-full lg:w-auto gap-3 border-t lg:border-t-0 lg:border-l border-[#0A0A0A]/10 pt-3 lg:pt-0 lg:pl-5">
                        <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] flex items-center gap-1.5 bg-white border border-[#0A0A0A]/10 px-2.5 py-1.5 md:px-3 md:py-1.5 rounded-sm shadow-sm whitespace-nowrap">
                          <Calendar size={10} className="text-[#0A0A0A]/40 md:w-3 md:h-3"/> {displayDelivery}
                        </span>
                        <div className="flex items-center gap-1.5 text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A3622] bg-[#0A3622]/10 px-2 py-1 md:py-1.5 rounded-sm border border-[#0A3622]/20 whitespace-nowrap">
                          <MessageCircle size={10} className="md:w-3 md:h-3" /> {safeRender(order.whatsappStatus, "Ping Scheduled")}
                        </div>
                      </div>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* --- QUICK PAYMENT MODAL --- */}
      <AnimatePresence>
        {paymentOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPaymentOrder(null)} className="absolute inset-0 bg-[#0A0A0A]/60 backdrop-blur-sm cursor-pointer" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative bg-white w-full max-w-md shadow-2xl border border-[#0A0A0A]/10 z-10 flex flex-col rounded-sm overflow-hidden">
              
              <div className="px-5 md:px-6 py-4 md:py-5 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-[#FAFAFA]">
                <div className="pr-4">
                  <h2 className="text-xs md:text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">Update Financials</h2>
                  <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-1 truncate">
                    {safeRender(paymentOrder.customerName || paymentOrder.customer)} • #{safeRender(paymentOrder.id).slice(0,8)}
                  </p>
                </div>
                <button onClick={() => setPaymentOrder(null)} className="text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors shrink-0 p-1">
                  <X size={18} strokeWidth={1.5} className="md:w-5 md:h-5" />
                </button>
              </div>

              <form id="payment-form" onSubmit={submitPayment} className="p-5 md:p-6 flex flex-col gap-5 md:gap-6">
                <div className="p-3 bg-[#0A3622]/5 border border-[#0A3622]/10 text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622]/80 rounded-sm leading-relaxed">
                  Changing any value automatically recalculates the rest.
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Total Order Value (₹)</label>
                  <input type="number" required value={paymentForm.total} onChange={e => handlePaymentChange('total', e.target.value)} className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-[10px] md:text-sm outline-none focus:border-[#0A3622] bg-[#FAFAFA] transition-colors" />
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Advance Paid (₹)</label>
                  <input type="number" required value={paymentForm.advance} onChange={e => handlePaymentChange('advance', e.target.value)} className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-[10px] md:text-sm outline-none focus:border-[#0A3622] bg-[#FAFAFA] transition-colors" />
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className={`text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] ${Number(paymentForm.pending) > 0 ? 'text-red-600/80' : 'text-green-700/80'}`}>
                    Pending Balance (₹)
                  </label>
                  <div className="flex items-stretch gap-2">
                    <input 
                      type="number" 
                      required 
                      value={paymentForm.pending} 
                      onChange={e => handlePaymentChange('pending', e.target.value)} 
                      className={`flex-1 border py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-[10px] md:text-sm outline-none font-bold transition-colors ${
                        Number(paymentForm.pending) > 0
                          ? 'border-red-200 focus:border-red-600 bg-red-50 text-red-600' 
                          : 'border-green-200 focus:border-green-700 bg-green-50 text-green-700'
                      }`} 
                    />
                    <button
                      type="button"
                      onClick={() => handlePaymentChange('pending', '0')}
                      disabled={Number(paymentForm.pending) <= 0}
                      className={`px-4 rounded-sm flex items-center justify-center transition-all border shrink-0 ${
                        Number(paymentForm.pending) > 0
                          ? 'bg-white border-[#0A0A0A]/10 text-[#0A0A0A]/30 hover:border-green-600 hover:bg-green-50 hover:text-green-600 shadow-sm' 
                          : 'bg-green-600 border-green-600 text-white cursor-default'
                      }`}
                      title="Mark as Fully Paid"
                    >
                      <CheckCircle2 size={16} strokeWidth={Number(paymentForm.pending) > 0 ? 2.5 : 3} className="md:w-5 md:h-5" />
                    </button>
                  </div>
                </div>
              </form>

              <div className="p-4 md:p-5 border-t border-[#0A0A0A]/10 bg-[#FAFAFA] flex flex-col-reverse sm:flex-row gap-3 shrink-0">
                <button type="button" onClick={() => setPaymentOrder(null)} className="w-full sm:w-1/2 py-3.5 md:py-3 bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-white transition-colors rounded-sm">
                  Cancel
                </button>
                <button form="payment-form" type="submit" disabled={isPaymentSubmitting} className="w-full sm:w-1/2 py-3.5 md:py-3 bg-[#0A3622] text-white text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#062115] transition-colors flex justify-center items-center gap-2 disabled:opacity-50 rounded-sm shadow-md">
                  {isPaymentSubmitting ? <Loader2 size={14} className="animate-spin md:w-4 md:h-4" /> : "Save Financials"}
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}