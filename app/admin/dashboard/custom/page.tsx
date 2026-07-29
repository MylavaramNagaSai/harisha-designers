"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, Plus, Calendar, IndianRupee, Image as ImageIcon, 
  Link as LinkIcon, AlertCircle, MessageCircle, X, Edit2, Trash2, Loader2, Check 
} from "lucide-react";
import { db, storage } from "@/lib/firebase"; 
import { collection, getDocs, doc, addDoc, updateDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"; 

export default function CustomDesignHub() {
  const [activeTab, setActiveTab] = useState("today-delivery");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Quick Financial Update State
  const [paymentOrder, setPaymentOrder] = useState<any | null>(null);
  const [isPaymentSubmitting, setIsPaymentSubmitting] = useState(false);
  const [paymentForm, setPaymentForm] = useState({ total: "", advance: "", pending: "" });

  const [formData, setFormData] = useState({
    customer: "", phone: "", deliveryDate: "", priority: false,
    item: "", extraWorkLink: "", total: "", advance: "", 
    artisanName: "", artisanPhone: "", remarks: ""
  });

  const [measurementFile, setMeasurementFile] = useState<File | null>(null);
  const [extraWorkFile, setExtraWorkFile] = useState<File | null>(null);

  const fetchOrders = async () => {
    try {
      const snapshot = await getDocs(collection(db, "custom_orders"));
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      data.sort((a: any, b: any) => (b.priority === a.priority) ? 0 : b.priority ? 1 : -1);
      setOrders(data);
    } catch (error) {
      console.error("Error fetching custom orders:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const totalGenerated = orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);
  const totalAdvance = orders.reduce((sum, order) => sum + (Number(order.advance) || 0), 0);
  const totalPending = totalGenerated - totalAdvance;

  // --- CLEAN MINIMALIST WHATSAPP ENGINE ---
  const sendWhatsAppNotification = (orderId: string, payload: any) => {
    try {
      let message = `*HARISHA DESIGNERS ATELIER*\n\n`;
      message += `Dear *${payload.customer}*,\n`;
      message += `Thank you for trusting us with your vision. Your bespoke order has been successfully logged.\n\n`;
      
      message += `*ATELIER DETAILS*\n`;
      message += `• Order No: #${orderId.slice(0, 8)}\n`;
      message += `• Design: ${payload.item}\n`;
      message += `• Delivery: ${payload.deliveryDate} ${payload.priority ? '*(PRIORITY)*' : ''}\n\n`;
      
      message += `*FINANCIAL SUMMARY*\n`;
      message += `• Total: ₹${payload.total}\n`;
      message += `• Advance: ₹${payload.advance}\n`;
      message += `• Balance: ₹${payload.pending}\n\n`;

      message += `We will keep you updated as our master artisans bring your masterpiece to life.\n\n`;
      message += `Warmest regards,\n*Harisha Designers*\n`;

      if (payload.measurementPicUrl || payload.extraWorkLink || payload.extraWorkPicUrl) {
        message += `\n---\n*ORDER REFERENCES:*\n`;
        if (payload.measurementPicUrl) {
          message += `\n*Measurements:*\n${payload.measurementPicUrl}\n`;
        }
        if (payload.extraWorkPicUrl || payload.extraWorkLink) {
          message += `\n*Design Reference:*\n${payload.extraWorkPicUrl || payload.extraWorkLink}\n`;
        }
      }

      const cleanPhone = payload.phone.replace(/\D/g, '');
      const encodedMessage = encodeURIComponent(message);
      const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
      window.open(whatsappUrl, '_blank');

    } catch (error) {
      console.error("Failed to trigger WhatsApp launch:", error);
      alert("Could not open WhatsApp. Please check your browser pop-up blocker settings.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let measurementUrl = "";
      let extraWorkUrl = "";

      if (measurementFile) {
        const mRef = ref(storage, `custom_orders/measurements/${Date.now()}_${measurementFile.name}`);
        const snapshot = await uploadBytes(mRef, measurementFile);
        measurementUrl = await getDownloadURL(snapshot.ref);
      }

      if (extraWorkFile) {
        const eRef = ref(storage, `custom_orders/extraworks/${Date.now()}_${extraWorkFile.name}`);
        const snapshot = await uploadBytes(eRef, extraWorkFile);
        extraWorkUrl = await getDownloadURL(snapshot.ref);
      }

      const orderPayload = {
        customer: formData.customer,
        phone: formData.phone,
        deliveryDate: formData.deliveryDate,
        priority: formData.priority,
        item: formData.item,
        extraWorkLink: formData.extraWorkLink,
        measurementPicUrl: measurementUrl,
        extraWorkPicUrl: extraWorkUrl,
        total: Number(formData.total),
        advance: Number(formData.advance),
        pending: Number(formData.total) - Number(formData.advance),
        artisanName: formData.artisanName,
        artisanPhone: formData.artisanPhone,
        remarks: formData.remarks,
        whatsappStatus: "Ping Scheduled", 
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(doc(db, "custom_orders", editingId), orderPayload);
      } else {
        const docRef = await addDoc(collection(db, "custom_orders"), {
          ...orderPayload,
          createdAt: serverTimestamp(),
        });
        
        sendWhatsAppNotification(docRef.id, orderPayload);
      }
      
      await fetchOrders();
      closeForm();
    } catch (error) {
      console.error("Error saving order:", error);
      alert("System Error: Failed to process custom order.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- QUICK FINANCIAL UPDATE HANDLERS ---
  const handleOpenPayment = (order: any) => {
    setPaymentOrder(order);
    setPaymentForm({
      total: order.total?.toString() || "0",
      advance: order.advance?.toString() || "0",
      pending: order.pending?.toString() || "0"
    });
  };

  const handlePaymentChange = (field: 'total' | 'advance' | 'pending', value: string) => {
    const numVal = Number(value) || 0;
    setPaymentForm(prev => {
      let next = { ...prev, [field]: value };
      // Auto-calculate the missing field based on what the user is editing
      if (field === 'total') {
         next.pending = (numVal - Number(next.advance)).toString();
      } else if (field === 'advance') {
         next.pending = (Number(next.total) - numVal).toString();
      } else if (field === 'pending') {
         next.advance = (Number(next.total) - numVal).toString();
      }
      return next;
    });
  };

  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPaymentSubmitting(true);
    try {
      await updateDoc(doc(db, "custom_orders", paymentOrder.id), {
        total: Number(paymentForm.total),
        advance: Number(paymentForm.advance),
        pending: Number(paymentForm.pending),
        updatedAt: serverTimestamp()
      });
      setPaymentOrder(null);
      await fetchOrders();
    } catch (error) {
      console.error("Error updating financials:", error);
      alert("Failed to update financials.");
    } finally {
      setIsPaymentSubmitting(false);
    }
  };

  const handleEdit = (order: any) => {
    setFormData({
      customer: order.customer || "", phone: order.phone || "", deliveryDate: order.deliveryDate || "",
      priority: order.priority || false, item: order.item || "", extraWorkLink: order.extraWorkLink || "",
      total: order.total?.toString() || "", advance: order.advance?.toString() || "", 
      artisanName: order.artisanName || "", artisanPhone: order.artisanPhone || "", remarks: order.remarks || ""
    });
    setEditingId(order.id);
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Permanently delete the bespoke order for ${name}?`)) {
      await deleteDoc(doc(db, "custom_orders", id));
      setOrders(orders.filter(o => o.id !== id));
    }
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setMeasurementFile(null);
    setExtraWorkFile(null);
    setFormData({
      customer: "", phone: "", deliveryDate: "", priority: false, item: "", extraWorkLink: "",
      total: "", advance: "", artisanName: "", artisanPhone: "", remarks: ""
    });
  };

  const filteredOrders = orders.filter(o => 
    o.customer?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    o.phone?.includes(searchQuery)
  );

  const isPendingAmount = Number(paymentForm.pending) > 0;

  return (
    <div className="pb-20 w-full max-w-[1600px] 2xl:max-w-[2000px] mx-auto">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        
        {/* FLUID HEADER */}
        <header className="mb-8 md:mb-12 flex flex-col xl:flex-row xl:justify-between xl:items-end gap-5 md:gap-6 border-b border-[#0A0A0A]/10 pb-6 md:pb-8">
          <div>
            <h2 className="text-2xl md:text-3xl lg:text-4xl 2xl:text-5xl font-light tracking-[0.2em] uppercase mb-2 md:mb-4 text-[#0A0A0A]">
              Bespoke Atelier
            </h2>
            <p className="text-[9px] md:text-[10px] 2xl:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 leading-relaxed">
              Manage custom designs, priority deliveries, and client financials.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-3 md:gap-4 w-full xl:w-auto">
            <div className="relative w-full sm:w-auto lg:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/40" size={14} />
              <input 
                type="text" 
                placeholder="UNIVERSAL SEARCH..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white border border-[#0A0A0A]/10 pl-10 pr-4 py-3.5 md:py-3 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] outline-none focus:border-[#0A3622] transition-colors w-full shadow-sm rounded-sm placeholder:text-[#0A0A0A]/30"
              />
            </div>
            <button 
              onClick={() => setIsFormOpen(!isFormOpen)}
              className="w-full sm:w-auto bg-[#0A0A0A] text-[#FAFAFA] flex items-center justify-center gap-2 px-6 lg:px-8 py-3.5 md:py-3 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] transition-colors shadow-md rounded-sm shrink-0"
            >
              {isFormOpen ? <X size={14} className="md:w-4 md:h-4" /> : <Plus size={14} className="md:w-4 md:h-4" />}
              {isFormOpen ? "Close Form" : "New Custom Order"}
            </button>
          </div>
        </header>

        {/* STATS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-8 md:mb-12">
          <div className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 flex flex-col gap-1.5 md:gap-2 shadow-sm rounded-sm">
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Total Revenue</span>
            <span className="text-2xl md:text-3xl font-light text-[#0A0A0A] flex items-center"><IndianRupee size={20} className="mr-1 opacity-50 md:w-6 md:h-6"/> {totalGenerated.toLocaleString('en-IN')}</span>
          </div>
          <div className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 flex flex-col gap-1.5 md:gap-2 shadow-sm rounded-sm">
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Advances Received</span>
            <span className="text-2xl md:text-3xl font-light text-[#0A3622] flex items-center"><IndianRupee size={20} className="mr-1 opacity-50 md:w-6 md:h-6"/> {totalAdvance.toLocaleString('en-IN')}</span>
          </div>
          <div className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 flex flex-col gap-1.5 md:gap-2 shadow-sm rounded-sm">
            <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Pending Collections</span>
            <span className="text-2xl md:text-3xl font-light text-red-600 flex items-center"><IndianRupee size={20} className="mr-1 opacity-50 md:w-6 md:h-6"/> {totalPending.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* --- INLINE EMBEDDED INTAKE FORM --- */}
        <AnimatePresence>
          {isFormOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0, marginBottom: 0 }} 
              animate={{ opacity: 1, height: "auto", marginBottom: 32 }} 
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-white border border-[#0A0A0A]/10 shadow-md rounded-sm flex flex-col">
                <div className="p-5 md:p-6 border-b border-[#0A0A0A]/10 flex justify-between items-start md:items-center bg-[#FAFAFA]">
                  <div className="pr-4">
                    <h2 className="text-xs md:text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">
                      {editingId ? "Edit Custom Order" : "Bespoke Intake Form"}
                    </h2>
                    <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mt-1 leading-relaxed">
                      {editingId ? "Modify existing bespoke details below." : "Log a new custom design order."}
                    </p>
                  </div>
                  <button onClick={closeForm} className="p-1.5 hover:bg-[#0A0A0A]/5 rounded-full transition-colors text-[#0A0A0A]/40 hover:text-[#0A0A0A] shrink-0">
                    <X size={18} strokeWidth={1.5} className="md:w-5 md:h-5" />
                  </button>
                </div>

                <div className="p-5 md:p-8 lg:p-10">
                  <form id="bespoke-form" onSubmit={handleSubmit} className="flex flex-col gap-8 md:gap-10">
                    
                    {/* Row 1: Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
                      <div className="flex flex-col gap-2">
                        <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Customer Name</label>
                        <input type="text" required value={formData.customer} onChange={e => setFormData({...formData, customer: e.target.value})} className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-xs md:text-sm outline-none focus:border-[#0A3622] bg-[#FAFAFA] transition-colors" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-1.5"><MessageCircle size={10} className="md:w-3 md:h-3"/> WhatsApp Number</label>
                        <input type="tel" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-xs md:text-sm outline-none focus:border-[#0A3622] bg-[#FAFAFA] transition-colors" placeholder="+91" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center justify-between">
                          Target Delivery
                          <div className="flex items-center gap-1.5 md:gap-2">
                            <input type="checkbox" id="urgent" checked={formData.priority} onChange={e => setFormData({...formData, priority: e.target.checked})} className="w-3 h-3 md:w-3.5 md:h-3.5 accent-red-600 cursor-pointer" />
                            <label htmlFor="urgent" className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-red-600 cursor-pointer">Priority</label>
                          </div>
                        </label>
                        <input type="date" required value={formData.deliveryDate} onChange={e => setFormData({...formData, deliveryDate: e.target.value})} className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-xs md:text-sm outline-none focus:border-[#0A3622] bg-[#FAFAFA] transition-colors" />
                      </div>
                    </div>

                    {/* Row 2: Item & Media */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 bg-[#FAFAFA] p-5 md:p-6 border border-[#0A0A0A]/10 rounded-sm">
                      <div className="flex flex-col gap-5 md:gap-6">
                        <div className="flex flex-col gap-2">
                          <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Item Details & Specs</label>
                          <input type="text" required value={formData.item} onChange={e => setFormData({...formData, item: e.target.value})} placeholder="e.g. Bridal Lehenga Base with Zardozi Work" className="border-b border-[#0A0A0A]/20 pb-2 text-xs md:text-sm outline-none focus:border-[#0A3622] bg-transparent transition-colors" />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-1.5 md:gap-2"><LinkIcon size={12} className="md:w-3.5 md:h-3.5"/> Extra Works (Ref Link)</label>
                          <input type="url" value={formData.extraWorkLink} onChange={e => setFormData({...formData, extraWorkLink: e.target.value})} placeholder="Paste Pinterest/Insta Link..." className="border-b border-[#0A0A0A]/20 pb-2 text-xs md:text-sm outline-none focus:border-[#0A3622] bg-transparent transition-colors" />
                        </div>
                      </div>
                      
                      <div className="flex flex-col gap-5 md:gap-6 border-t lg:border-t-0 lg:border-l border-[#0A0A0A]/10 pt-5 lg:pt-0 lg:pl-6">
                        <div className="flex flex-col gap-2.5 md:gap-3">
                          <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-1.5 md:gap-2"><ImageIcon size={12} className="md:w-3.5 md:h-3.5"/> Client Measurements</label>
                          <input type="file" onChange={(e) => setMeasurementFile(e.target.files?.[0] || null)} className="w-full text-[10px] md:text-xs file:mr-3 md:file:mr-4 file:py-2 md:file:py-2.5 file:px-3 md:file:px-4 file:border-0 file:text-[8px] md:file:text-[9px] file:font-bold file:uppercase file:tracking-[0.2em] file:bg-[#0A0A0A] file:text-white file:rounded-sm hover:file:bg-[#1A1A1A] cursor-pointer transition-colors" />
                        </div>
                        <div className="flex flex-col gap-2.5 md:gap-3">
                          <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-1.5 md:gap-2"><LinkIcon size={12} className="md:w-3.5 md:h-3.5"/> Extra Works Image</label>
                          <input type="file" onChange={(e) => setExtraWorkFile(e.target.files?.[0] || null)} className="w-full text-[10px] md:text-xs file:mr-3 md:file:mr-4 file:py-2 md:file:py-2.5 file:px-3 md:file:px-4 file:border-0 file:text-[8px] md:file:text-[9px] file:font-bold file:uppercase file:tracking-[0.2em] file:bg-[#0A0A0A]/10 file:text-[#0A0A0A] file:rounded-sm hover:file:bg-[#0A0A0A]/20 cursor-pointer transition-colors" />
                        </div>
                      </div>
                    </div>

                    {/* Row 3: Financials & Artisan */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
                      <div className="flex flex-col gap-2">
                        <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Total Amount (₹)</label>
                        <input type="number" required value={formData.total} onChange={e => setFormData({...formData, total: e.target.value})} placeholder="0.00" className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-xs md:text-sm outline-none focus:border-[#0A3622] bg-[#FAFAFA] transition-colors" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Advance Paid (₹)</label>
                        <input type="number" required value={formData.advance} onChange={e => setFormData({...formData, advance: e.target.value})} placeholder="0.00" className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-xs md:text-sm outline-none focus:border-[#0A3622] bg-[#FAFAFA] transition-colors" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Assigned Artisan</label>
                        <input type="text" value={formData.artisanName} onChange={e => setFormData({...formData, artisanName: e.target.value})} placeholder="e.g. Master Ramesh" className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-xs md:text-sm outline-none focus:border-[#0A3622] bg-[#FAFAFA] transition-colors" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Artisan Mobile</label>
                        <input type="tel" value={formData.artisanPhone} onChange={e => setFormData({...formData, artisanPhone: e.target.value})} placeholder="+91" className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-xs md:text-sm outline-none focus:border-[#0A3622] bg-[#FAFAFA] transition-colors" />
                      </div>
                    </div>

                    {/* Row 4: Remarks */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Internal Remarks & Notes</label>
                      <textarea rows={3} value={formData.remarks} onChange={e => setFormData({...formData, remarks: e.target.value})} className="border border-[#0A0A0A]/20 p-3 md:p-4 rounded-sm text-xs md:text-sm outline-none focus:border-[#0A3622] bg-[#FAFAFA] resize-none transition-colors" placeholder="Client specific requests, fabric details, or special handling notes..."></textarea>
                    </div>

                  </form>
                </div>

                <div className="p-5 md:p-6 lg:p-8 border-t border-[#0A0A0A]/10 bg-[#FAFAFA] flex flex-col-reverse sm:flex-row justify-end gap-3 md:gap-4 shrink-0">
                  <button type="button" onClick={closeForm} className="w-full sm:w-auto px-6 py-4 md:py-3.5 bg-transparent border border-[#0A0A0A]/20 text-[#0A0A0A] text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-white transition-colors rounded-sm">
                    Cancel
                  </button>
                  <button 
                    form="bespoke-form" type="submit" disabled={isSubmitting}
                    className="w-full sm:w-auto px-8 py-4 md:py-3.5 bg-[#0A3622] text-[#FAFAFA] text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#062115] transition-colors shadow-md flex items-center justify-center gap-2 md:gap-3 disabled:opacity-50 rounded-sm"
                  >
                    {isSubmitting ? <><Loader2 size={14} className="animate-spin md:w-4 md:h-4"/> Processing...</> : <>{editingId ? "Update Order" : "Log Order & Notify Client"} <Check size={14} className="md:w-4 md:h-4"/></>}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- ORDERS LOGGED GRID --- */}
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#0A0A0A]/40 md:w-8 md:h-8" size={24} /></div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 md:gap-6">
            {filteredOrders.length === 0 ? (
              <div className="col-span-1 xl:col-span-2 text-center py-16 border border-dashed border-[#0A0A0A]/20 bg-white text-[#0A0A0A]/40 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] rounded-sm px-4">
                No custom orders found. Click 'New Custom Order' to log one.
              </div>
            ) : (
              filteredOrders.map(order => (
                <div key={order.id} className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 hover:border-[#0A0A0A]/30 transition-all group relative shadow-sm rounded-sm flex flex-col gap-5 md:gap-6">
                  
                  {/* Header & Actions */}
                  <div className="flex justify-between items-start border-b border-[#0A0A0A]/5 pb-4 md:pb-5 pr-16 md:pr-24 relative">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1.5 md:mb-2">
                        <h3 className="text-lg md:text-xl font-bold text-[#0A0A0A] tracking-wide">{order.customer}</h3>
                        {order.priority && <span className="bg-red-50 text-red-700 border border-red-200 text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] px-2 py-0.5 md:py-1 rounded-sm flex items-center gap-1 shadow-sm"><AlertCircle size={10} strokeWidth={2.5}/> Priority</span>}
                      </div>
                      <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex flex-wrap items-center gap-1.5 md:gap-2">
                        <span className="font-mono">{order.id.slice(0, 8)}</span> <span className="hidden sm:inline">•</span> <span className="sm:hidden w-full"></span> {order.phone}
                      </p>
                    </div>
                    {/* Action Buttons (Always visible on mobile, hover on desktop) */}
                    <div className="absolute top-0 right-0 flex items-center gap-1.5 md:gap-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleEdit(order)} className="p-2 md:p-2.5 bg-white border border-[#0A0A0A]/10 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white transition-all text-[#0A0A0A] rounded-sm shadow-sm"><Edit2 size={12} className="md:w-3.5 md:h-3.5" /></button>
                      <button onClick={() => handleDelete(order.id, order.customer)} className="p-2 md:p-2.5 bg-white border border-red-200 hover:border-red-600 hover:bg-red-600 hover:text-white transition-all text-red-600 rounded-sm shadow-sm"><Trash2 size={12} className="md:w-3.5 md:h-3.5" /></button>
                    </div>
                  </div>

                  {/* Body Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-8">
                    <div>
                      <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1.5 md:mb-2">Design Specifications</span>
                      <p className="text-[11px] md:text-xs font-medium text-[#0A0A0A] leading-relaxed">{order.item}</p>
                      
                      <div className="flex flex-col gap-1.5 md:gap-2 mt-3 md:mt-4">
                        {order.measurementPicUrl && (
                          <a href={order.measurementPicUrl} target="_blank" rel="noreferrer" className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.1em] text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-1.5 w-fit"><ImageIcon size={12} className="md:w-3.5 md:h-3.5" /> View Measurements</a>
                        )}
                        {(order.extraWorkLink || order.extraWorkPicUrl) && (
                           <a href={order.extraWorkPicUrl || order.extraWorkLink} target="_blank" rel="noreferrer" className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.1em] text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-1.5 w-fit"><LinkIcon size={12} className="md:w-3.5 md:h-3.5" /> View Extra Works Reference</a>
                        )}
                      </div>
                    </div>
                    <div>
                      <span className="block text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1.5 md:mb-2">Production Tracking</span>
                      <div className="bg-[#FAFAFA] border border-[#0A0A0A]/5 p-3 md:p-4 rounded-sm">
                        <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40 mb-1 md:mb-1.5">Artisan: <span className="text-[#0A0A0A]">{order.artisanName || "Pending Assignment"}</span></p>
                        <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40">Contact: {order.artisanPhone || "N/A"}</p>
                      </div>
                    </div>
                  </div>

                  {/* Financial & Status Footer */}
                  <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between bg-[#FAFAFA] p-4 md:p-5 border border-[#0A0A0A]/10 rounded-sm gap-4">
                    
                    <div className="grid grid-cols-3 divide-x divide-[#0A0A0A]/10 w-full lg:w-auto">
                      <div className="flex flex-col gap-1 pr-3 sm:pr-6 lg:pr-8">
                        <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Total</span>
                        <span className="text-xs md:text-sm font-bold text-[#0A0A0A] truncate">₹{order.total}</span>
                      </div>
                      <div className="flex flex-col gap-1 px-3 sm:px-6 lg:px-8">
                        <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Advance</span>
                        <span className="text-xs md:text-sm font-bold text-[#0A3622] truncate">₹{order.advance}</span>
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
                        <span className="text-xs md:text-sm font-bold text-red-600 truncate">₹{order.pending}</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-row items-center justify-between w-full lg:w-auto gap-3 border-t lg:border-t-0 lg:border-l border-[#0A0A0A]/10 pt-3 lg:pt-0 lg:pl-5">
                       <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] flex items-center gap-1.5 bg-white border border-[#0A0A0A]/10 px-2.5 py-1.5 md:px-3 md:py-1.5 rounded-sm shadow-sm whitespace-nowrap">
                         <Calendar size={10} className="text-[#0A0A0A]/40 md:w-3 md:h-3"/> {order.deliveryDate}
                       </span>
                       <div className="flex items-center gap-1.5 text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A3622] bg-[#0A3622]/10 px-2 py-1 md:py-1.5 rounded-sm border border-[#0A3622]/20 whitespace-nowrap">
                         <MessageCircle size={10} className="md:w-3 md:h-3" /> {order.whatsappStatus}
                       </div>
                    </div>
                  </div>

                </div>
              ))
            )}
          </div>
        )}
      </motion.div>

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
                    {paymentOrder.customer} • #{paymentOrder.id.slice(0,8)}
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
                  <input type="number" required value={paymentForm.total} onChange={e => handlePaymentChange('total', e.target.value)} className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-xs md:text-sm outline-none focus:border-[#0A3622] bg-[#FAFAFA] transition-colors" />
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Advance Paid (₹)</label>
                  <input type="number" required value={paymentForm.advance} onChange={e => handlePaymentChange('advance', e.target.value)} className="border border-[#0A0A0A]/20 py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-xs md:text-sm outline-none focus:border-[#0A3622] bg-[#FAFAFA] transition-colors" />
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className={`text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] ${isPendingAmount ? 'text-red-600/80' : 'text-green-700/80'}`}>
                    Pending Balance (₹)
                  </label>
                  <div className="flex items-stretch gap-2">
                    <input 
                      type="number" 
                      required 
                      value={paymentForm.pending} 
                      onChange={e => handlePaymentChange('pending', e.target.value)} 
                      className={`flex-1 border py-2.5 px-3 md:py-3 md:px-4 rounded-sm text-xs md:text-sm outline-none font-bold transition-colors ${
                        isPendingAmount 
                          ? 'border-red-200 focus:border-red-600 bg-red-50 text-red-600' 
                          : 'border-green-200 focus:border-green-700 bg-green-50 text-green-700'
                      }`} 
                    />
                    <button
                      type="button"
                      onClick={() => handlePaymentChange('pending', '0')}
                      disabled={!isPendingAmount}
                      className={`px-4 rounded-sm flex items-center justify-center transition-all border shrink-0 ${
                        isPendingAmount 
                          ? 'bg-white border-[#0A0A0A]/10 text-[#0A0A0A]/30 hover:border-green-600 hover:bg-green-50 hover:text-green-600 shadow-sm' 
                          : 'bg-green-600 border-green-600 text-white cursor-default'
                      }`}
                      title="Mark as Fully Paid"
                    >
                      <Check size={16} strokeWidth={isPendingAmount ? 2.5 : 3} className="md:w-5 md:h-5" />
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