"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Truck, MapPin, Phone, Check, Package, Clock } from "lucide-react";

export default function OrdersDispatch() {
  // Simulated Live Data from Firebase
  const [orders, setOrders] = useState([
    {
      id: "ORD-8829",
      date: "29/06/2026",
      customer: "Aisha Sharma",
      phone: "+91 98765 43210",
      address: "14B, Sea View Apartments, Bandra West, Mumbai, Maharashtra 400050",
      items: "1x Midnight Silk Gown (Size: M)",
      status: "Processing",
      trackingLink: "",
    },
    {
      id: "ORD-8830",
      date: "29/06/2026",
      customer: "Rohan Verma",
      phone: "+91 91234 56789",
      address: "Villa 5, Palm Meadows, Whitefield, Bengaluru, Karnataka 560066",
      items: "1x Custom Sherwani (Bespoke)",
      status: "Processing",
      trackingLink: "",
    }
  ]);

  // State to hold the tracking inputs before submission
  const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>({});

  const handleUpdateTracking = (orderId: string) => {
    const link = trackingInputs[orderId];
    if (!link) return;

    // Firebase Update Logic will go here. 
    // We update the local state to simulate the successful database write.
    setOrders(orders.map(order => 
      order.id === orderId 
        ? { ...order, status: "Dispatched", trackingLink: link } 
        : order
    ));
  };

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
      
      <header className="mb-12 border-b border-[#0A0A0A]/10 pb-8 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-6">
        <div>
          <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] uppercase mb-4 text-[#0A0A0A]">
            Order Dispatch
          </h2>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Manage live orders, verify logistics, and upload tracking protocols.
          </p>
        </div>
        
        {/* KPI Mini-Stats */}
        <div className="flex gap-8">
          <div className="text-right">
            <span className="block text-[20px] font-light text-[#0A0A0A]">
              {orders.filter(o => o.status === "Processing").length}
            </span>
            <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Pending Dispatch</span>
          </div>
          <div className="text-right border-l border-[#0A0A0A]/10 pl-8">
            <span className="block text-[20px] font-light text-[#0A0A0A]">
              {orders.filter(o => o.status === "Dispatched").length}
            </span>
            <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Dispatched Today</span>
          </div>
        </div>
      </header>

      {/* Live Orders List */}
      <div className="flex flex-col gap-6">
        {orders.map((order) => (
          <div key={order.id} className="bg-white/50 border border-[#0A0A0A]/10 p-8 hover:border-[#0A0A0A]/30 transition-colors duration-500">
            
            {/* Top Row: Order ID & Status */}
            <div className="flex justify-between items-start border-b border-[#0A0A0A]/10 pb-6 mb-6">
              <div>
                <h3 className="text-xl font-light tracking-[0.1em] text-[#0A0A0A] mb-1">{order.id}</h3>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Placed: {order.date} • {order.items}</p>
              </div>
              <span className={`px-4 py-1.5 text-[8px] font-bold uppercase tracking-[0.2em] flex items-center gap-2 ${
                order.status === "Dispatched" 
                  ? "bg-green-100 text-green-800" 
                  : "bg-yellow-100 text-yellow-800"
              }`}>
                {order.status === "Dispatched" ? <Truck size={12} /> : <Clock size={12} />}
                {order.status}
              </span>
            </div>

            {/* Middle Row: Customer Details & Dispatch Action */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              
              {/* Customer Info */}
              <div className="flex flex-col gap-4">
                <div>
                  <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Customer Details</span>
                  <p className="text-sm font-medium text-[#0A0A0A]">{order.customer}</p>
                  <p className="text-xs text-[#0A0A0A]/60 flex items-center gap-2 mt-1"><Phone size={12} /> {order.phone}</p>
                </div>
                <div>
                  <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Delivery Address</span>
                  <p className="text-xs text-[#0A0A0A]/60 flex items-start gap-2 mt-1 leading-relaxed">
                    <MapPin size={12} className="mt-0.5 flex-shrink-0" /> {order.address}
                  </p>
                </div>
              </div>

              {/* Logistics & Tracking Input */}
              <div className="bg-[#FAFAFA] p-6 border border-[#0A0A0A]/5 flex flex-col justify-center">
                {order.status === "Processing" ? (
                  <div className="flex flex-col gap-4">
                    <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 flex items-center gap-2">
                      <Package size={12} /> Paste Logistics Tracking Link
                    </label>
                    <div className="flex gap-4">
                      <input 
                        type="url" 
                        value={trackingInputs[order.id] || ""}
                        onChange={(e) => setTrackingInputs({...trackingInputs, [order.id]: e.target.value})}
                        className="flex-1 bg-transparent border-b border-[#0A0A0A]/20 pb-2 text-xs font-medium outline-none focus:border-[#0A0A0A] transition-colors"
                        placeholder="https://track.bluedart.com/..."
                      />
                      <button 
                        onClick={() => handleUpdateTracking(order.id)}
                        disabled={!trackingInputs[order.id]}
                        className="bg-[#0A0A0A] text-[#FAFAFA] text-[9px] font-bold uppercase tracking-[0.2em] px-6 py-2 hover:bg-[#0A0A0A]/80 transition-colors disabled:opacity-50"
                      >
                        Dispatch
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Active Tracking Protocol</span>
                    <a href={order.trackingLink} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-blue-600 hover:underline truncate flex items-center gap-2">
                      <Check size={14} className="text-green-600" />
                      {order.trackingLink}
                    </a>
                  </div>
                )}
              </div>

            </div>
          </div>
        ))}
      </div>
      
    </motion.div>
  );
}