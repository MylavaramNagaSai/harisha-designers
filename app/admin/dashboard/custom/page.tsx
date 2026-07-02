"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, Plus, Calendar, IndianRupee, Image as ImageIcon, 
  Link as LinkIcon, AlertCircle, MessageCircle, X, CheckCircle, Edit2, Trash2, Loader2, Check 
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

  // UPDATED: Now calls the WhatsApp API
  const sendWhatsAppNotification = async (customerName: string, phone: string, orderId: string) => {
    try {
      await fetch('/api/send-whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, customerName, orderId })
      });
    } catch (error) {
      console.error("Failed to trigger WhatsApp API:", error);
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
        
        // TRIGGER THE WHATSAPP API
        await sendWhatsAppNotification(formData.customer, formData.phone, docRef.id);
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

  const handleEdit = (order: any) => {
    setFormData({
      customer: order.customer || "", phone: order.phone || "", deliveryDate: order.deliveryDate || "",
      priority: order.priority || false, item: order.item || "", extraWorkLink: order.extraWorkLink || "",
      total: order.total?.toString() || "", advance: order.advance?.toString() || "", 
      artisanName: order.artisanName || "", artisanPhone: order.artisanPhone || "", remarks: order.remarks || ""
    });
    setEditingId(order.id);
    setIsFormOpen(true);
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

  return (
    <div className="relative min-h-screen pb-20">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        
        <header className="mb-12 flex flex-col xl:flex-row xl:justify-between xl:items-end gap-6">
          <div>
            <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] uppercase mb-4 text-[#0A0A0A]">
              Bespoke Atelier
            </h2>
            <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
              Manage custom designs, priority deliveries, and client financials.
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/40" size={14} />
              <input 
                type="text" 
                placeholder="UNIVERSAL SEARCH..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white/50 border border-[#0A0A0A]/10 pl-10 pr-6 py-3 text-[10px] font-bold uppercase tracking-[0.2em] outline-none focus:border-[#0A0A0A] transition-colors w-64 md:w-80 shadow-sm"
              />
            </div>
            <button 
              onClick={() => setIsFormOpen(true)}
              className="bg-[#0A0A0A] text-[#FAFAFA] flex items-center gap-2 px-6 py-3 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#0A0A0A]/80 transition-colors shadow-lg"
            >
              <Plus size={14} /> New Custom Order
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white/50 border border-[#0A0A0A]/10 p-8 flex flex-col gap-2">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Total Revenue Generated</span>
            <span className="text-3xl font-light text-[#0A0A0A] flex items-center"><IndianRupee size={24} className="mr-1 opacity-50"/> {totalGenerated.toLocaleString()}</span>
          </div>
          <div className="bg-white/50 border border-[#0A0A0A]/10 p-8 flex flex-col gap-2">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Advances Received</span>
            <span className="text-3xl font-light text-green-700 flex items-center"><IndianRupee size={24} className="mr-1 opacity-50"/> {totalAdvance.toLocaleString()}</span>
          </div>
          <div className="bg-white/50 border border-[#0A0A0A]/10 p-8 flex flex-col gap-2">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Pending Collections</span>
            <span className="text-3xl font-light text-red-600 flex items-center"><IndianRupee size={24} className="mr-1 opacity-50"/> {totalPending.toLocaleString()}</span>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#0A0A0A]/40" size={32} /></div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {filteredOrders.length === 0 ? (
              <div className="col-span-2 text-center py-12 border border-dashed border-[#0A0A0A]/20 text-[#0A0A0A]/40 text-xs font-bold uppercase tracking-[0.2em]">No custom orders found.</div>
            ) : (
              filteredOrders.map(order => (
                <div key={order.id} className="bg-white/50 border border-[#0A0A0A]/10 p-8 hover:border-[#0A0A0A]/30 transition-all group relative">
                  
                  <div className="absolute top-6 right-6 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEdit(order)} className="p-2 bg-white border border-[#0A0A0A]/10 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white transition-all text-[#0A0A0A] rounded-full shadow-sm"><Edit2 size={12} /></button>
                    <button onClick={() => handleDelete(order.id, order.customer)} className="p-2 bg-white border border-red-200 hover:border-red-600 hover:bg-red-600 hover:text-white transition-all text-red-600 rounded-full shadow-sm"><Trash2 size={12} /></button>
                  </div>

                  <div className="flex justify-between items-start mb-6 border-b border-[#0A0A0A]/10 pb-6 pr-24">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-light text-[#0A0A0A]">{order.customer}</h3>
                        {order.priority && <span className="bg-red-100 text-red-800 text-[8px] font-bold uppercase tracking-[0.2em] px-2 py-1 flex items-center gap-1"><AlertCircle size={10}/> Highest Priority</span>}
                      </div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">{order.id} • {order.phone}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8 mb-6">
                    <div>
                      <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Design Specifications</span>
                      <p className="text-xs font-medium text-[#0A0A0A]">{order.item}</p>
                      
                      {order.measurementPicUrl && (
                        <a href={order.measurementPicUrl} target="_blank" rel="noreferrer" className="text-[9px] font-bold uppercase tracking-[0.1em] text-blue-600 hover:underline mt-2 flex items-center gap-1"><ImageIcon size={10}/> Measurement Pic</a>
                      )}
                      {(order.extraWorkLink || order.extraWorkPicUrl) && (
                         <a href={order.extraWorkPicUrl || order.extraWorkLink} target="_blank" rel="noreferrer" className="text-[9px] font-bold uppercase tracking-[0.1em] text-blue-600 hover:underline mt-1 flex items-center gap-1"><LinkIcon size={10}/> Extra Works Link</a>
                      )}
                    </div>
                    <div>
                      <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Production Tracking</span>
                      <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40 mt-1">Artisan: <span className="text-[#0A0A0A]">{order.artisanName || "Pending"}</span></p>
                      <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40 mt-1">Contact: {order.artisanPhone || "N/A"}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-[#FAFAFA] p-4 border border-[#0A0A0A]/5">
                    <div className="flex gap-6">
                      <div className="flex flex-col">
                        <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40">Total</span>
                        <span className="text-xs font-bold text-[#0A0A0A]">₹{order.total}</span>
                      </div>
                      <div className="flex flex-col border-l border-[#0A0A0A]/10 pl-6">
                        <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40">Advance</span>
                        <span className="text-xs font-bold text-green-700">₹{order.advance}</span>
                      </div>
                      <div className="flex flex-col border-l border-[#0A0A0A]/10 pl-6">
                        <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40">Pending</span>
                        <span className="text-xs font-bold text-red-600">₹{order.pending}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                       <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-1"><Calendar size={10}/> Delivery: {order.deliveryDate}</span>
                       <div className="flex items-center gap-2 text-[8px] font-bold uppercase tracking-[0.2em] text-green-700 bg-green-50 px-2 py-1 border border-green-200"><MessageCircle size={10} /> {order.whatsappStatus}</div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {isFormOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={closeForm}
              className="fixed inset-0 bg-[#0A0A0A]/20 backdrop-blur-sm z-40"
            />
            <motion.div 
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 w-full md:w-[600px] h-screen bg-[#FAFAFA] border-l border-[#0A0A0A]/10 shadow-2xl z-50 flex flex-col"
            >
              <div className="p-8 md:p-10 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-white">
                <div>
                  <h2 className="text-xl font-light tracking-[0.2em] uppercase text-[#0A0A0A]">
                    {editingId ? "Edit Custom Order" : "Intake Form"}
                  </h2>
                </div>
                <button onClick={closeForm} className="p-2 hover:bg-[#0A0A0A]/5 rounded-full transition-colors"><X size={20}/></button>
              </div>

              <div className="p-8 md:p-10 flex-1 overflow-y-auto">
                <form id="bespoke-form" onSubmit={handleSubmit} className="flex flex-col gap-8">
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Customer Name</label>
                      <input type="text" required value={formData.customer} onChange={e => setFormData({...formData, customer: e.target.value})} className="border-b border-[#0A0A0A]/20 pb-2 text-sm outline-none focus:border-[#0A0A0A] bg-transparent" />
                    </div>
                    <div className="flex flex-col gap-2">
                      {/* UPDATED LABEL */}
                      <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-1"><MessageCircle size={10}/> WhatsApp Number</label>
                      <input type="tel" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="border-b border-[#0A0A0A]/20 pb-2 text-sm outline-none focus:border-[#0A0A0A] bg-transparent" placeholder="+91" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 bg-white p-6 border border-[#0A0A0A]/10">
                    <div className="flex flex-col gap-2">
                      <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Target Delivery Date</label>
                      <input type="date" required value={formData.deliveryDate} onChange={e => setFormData({...formData, deliveryDate: e.target.value})} className="border-b border-[#0A0A0A]/20 pb-2 text-sm outline-none focus:border-[#0A0A0A] bg-transparent" />
                    </div>
                    <div className="flex items-center gap-3">
                      <input type="checkbox" id="urgent" checked={formData.priority} onChange={e => setFormData({...formData, priority: e.target.checked})} className="w-4 h-4 accent-red-600 cursor-pointer" />
                      <label htmlFor="urgent" className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-600 cursor-pointer">Highest Priority</label>
                    </div>
                  </div>

                  <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Item Details & Specs</label>
                      <input type="text" required value={formData.item} onChange={e => setFormData({...formData, item: e.target.value})} placeholder="e.g. Bridal Lehenga Base" className="border-b border-[#0A0A0A]/20 pb-2 text-sm outline-none focus:border-[#0A0A0A] bg-transparent" />
                    </div>
                    
                    <div className="flex flex-col gap-2">
                      <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-2"><ImageIcon size={12}/> Measurements Upload (Pic)</label>
                      <input type="file" onChange={(e) => setMeasurementFile(e.target.files?.[0] || null)} className="text-xs file:mr-4 file:py-2 file:px-4 file:border-0 file:text-[9px] file:font-bold file:uppercase file:tracking-[0.2em] file:bg-[#0A0A0A] file:text-white hover:file:bg-[#0A0A0A]/80 cursor-pointer" />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-2"><LinkIcon size={12}/> Extra Works (Ref Link/Image)</label>
                      <input type="url" value={formData.extraWorkLink} onChange={e => setFormData({...formData, extraWorkLink: e.target.value})} placeholder="Paste Pinterest/Insta Link..." className="border-b border-[#0A0A0A]/20 pb-2 text-sm outline-none focus:border-[#0A0A0A] bg-transparent mb-2" />
                      <input type="file" onChange={(e) => setExtraWorkFile(e.target.files?.[0] || null)} className="text-xs file:mr-4 file:py-2 file:px-4 file:border-0 file:text-[9px] file:font-bold file:uppercase file:tracking-[0.2em] file:bg-[#0A0A0A]/10 file:text-[#0A0A0A] hover:file:bg-[#0A0A0A]/20 cursor-pointer" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 border-y border-[#0A0A0A]/10 py-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Total Amount</label>
                      <input type="number" required value={formData.total} onChange={e => setFormData({...formData, total: e.target.value})} placeholder="₹" className="border-b border-[#0A0A0A]/20 pb-2 text-sm outline-none focus:border-[#0A0A0A] bg-transparent" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Advance Paid</label>
                      <input type="number" required value={formData.advance} onChange={e => setFormData({...formData, advance: e.target.value})} placeholder="₹" className="border-b border-[#0A0A0A]/20 pb-2 text-sm outline-none focus:border-[#0A0A0A] bg-transparent" />
                    </div>
                  </div>

                  <div className="flex flex-col gap-6">
                    <div className="grid grid-cols-2 gap-6 bg-[#FAFAFA] p-6 border border-[#0A0A0A]/10">
                      <div className="flex flex-col gap-2">
                        <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Assigned Artisan (Name)</label>
                        <input type="text" value={formData.artisanName} onChange={e => setFormData({...formData, artisanName: e.target.value})} placeholder="e.g. Master Ramesh" className="border-b border-[#0A0A0A]/20 pb-2 text-sm outline-none focus:border-[#0A0A0A] bg-transparent" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Artisan Mobile No.</label>
                        <input type="tel" value={formData.artisanPhone} onChange={e => setFormData({...formData, artisanPhone: e.target.value})} placeholder="+91" className="border-b border-[#0A0A0A]/20 pb-2 text-sm outline-none focus:border-[#0A0A0A] bg-transparent" />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Internal Remarks</label>
                      <textarea rows={3} value={formData.remarks} onChange={e => setFormData({...formData, remarks: e.target.value})} className="bg-[#0A0A0A]/[0.02] border border-[#0A0A0A]/10 p-4 text-sm outline-none focus:border-[#0A0A0A] resize-none" placeholder="Client specific requests..."></textarea>
                    </div>
                  </div>
                </form>
              </div>

              <div className="p-8 border-t border-[#0A0A0A]/10 bg-white">
                <button 
                  form="bespoke-form" type="submit" disabled={isSubmitting}
                  className="w-full bg-[#0A0A0A] text-[#FAFAFA] text-[10px] font-bold uppercase tracking-[0.3em] py-5 hover:bg-[#0A0A0A]/90 transition-colors shadow-lg flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isSubmitting ? <><Loader2 size={14} className="animate-spin"/> Synchronizing Data...</> : <>{editingId ? "Update Order Details" : "Initialize Order & Send WhatsApp"} <Check size={14}/></>}
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}