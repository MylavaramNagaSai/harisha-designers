"use client";

import { motion } from "framer-motion";
import { 
  IndianRupee, Package, Users, ShoppingBag, Scissors, 
  Clock, Truck, CheckCircle, TrendingUp, AlertCircle
} from "lucide-react";

export default function DashboardOverview() {
  // Simulated Master Data Aggregated from all modules
  const stats = {
    financials: { totalRevenue: 335000, pendingCollections: 50000, advances: 160000 },
    bespoke: { active: 12, priority: 2, completedToday: 1 },
    logistics: { pendingDispatch: 8, dispatchedToday: 14, inTransit: 32 },
    collabs: { activePartners: 4, pendingApps: 2, collabRevenue: 45000 },
    inventory: { women: 142, men: 84, kids: 56, designer: 24 }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="pb-20"
    >
      <header className="mb-16 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-6 border-b border-[#0A0A0A]/10 pb-8">
        <div>
          <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] uppercase mb-4 text-[#0A0A0A]">
            Atelier Overview
          </h2>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Command Center: Master aggregated metrics across all departments.
          </p>
        </div>
        <div className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 sm:text-right flex items-center gap-2 justify-end">
          <span className="w-2 h-2 rounded-full bg-[#0A0A0A] animate-pulse" />
          System Live <br/> {new Date().toLocaleDateString()}
        </div>
      </header>

      {/* TIER 1: Master Financials */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white/50 backdrop-blur-md border border-[#0A0A0A]/[0.05] p-8 hover:border-[#0A0A0A]/20 transition-all group">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-4 block flex items-center gap-2">
            <TrendingUp size={12} /> Total Revenue (YTD)
          </span>
          <span className="text-4xl md:text-5xl font-light tracking-tighter text-[#0A0A0A] flex items-center">
            <IndianRupee size={32} strokeWidth={1} className="opacity-50 mr-2" />
            {stats.financials.totalRevenue.toLocaleString()}
          </span>
        </div>
        <div className="bg-white/50 backdrop-blur-md border border-[#0A0A0A]/[0.05] p-8 hover:border-[#0A0A0A]/20 transition-all group">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-4 block flex items-center gap-2">
            <CheckCircle size={12} /> Advances Secured
          </span>
          <span className="text-4xl md:text-5xl font-light tracking-tighter text-[#0A0A0A] flex items-center">
            <IndianRupee size={32} strokeWidth={1} className="opacity-50 mr-2" />
            {stats.financials.advances.toLocaleString()}
          </span>
        </div>
        <div className="bg-white/50 backdrop-blur-md border border-[#0A0A0A]/[0.05] p-8 hover:border-[#0A0A0A]/20 transition-all group">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-4 block flex items-center gap-2">
            <AlertCircle size={12} /> Pending Collections
          </span>
          <span className="text-4xl md:text-5xl font-light tracking-tighter text-[#0A0A0A] flex items-center">
            <IndianRupee size={32} strokeWidth={1} className="opacity-50 mr-2" />
            {stats.financials.pendingCollections.toLocaleString()}
          </span>
        </div>
      </div>

      {/* TIER 2: Departmental Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {/* Left Column */}
        <div className="flex flex-col gap-12">
          
          {/* Custom Design / Bespoke Status */}
          <div className="bg-[#FAFAFA] border border-[#0A0A0A]/10 p-8">
            <div className="flex items-center gap-3 border-b border-[#0A0A0A]/10 pb-4 mb-6">
              <Scissors size={16} className="text-[#0A0A0A]" />
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Bespoke Atelier</h3>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <span className="block text-3xl font-light text-[#0A0A0A] mb-1">{stats.bespoke.active}</span>
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Active Orders</span>
              </div>
              <div className="border-l border-[#0A0A0A]/10 pl-4">
                <span className="block text-3xl font-light text-[#0A0A0A] mb-1">{stats.bespoke.priority}</span>
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Priority Delivery</span>
              </div>
              <div className="border-l border-[#0A0A0A]/10 pl-4">
                <span className="block text-3xl font-light text-[#0A0A0A] mb-1">{stats.bespoke.completedToday}</span>
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Fitted Today</span>
              </div>
            </div>
          </div>

          {/* Standard Orders & Logistics */}
          <div className="bg-[#FAFAFA] border border-[#0A0A0A]/10 p-8">
            <div className="flex items-center gap-3 border-b border-[#0A0A0A]/10 pb-4 mb-6">
              <Package size={16} className="text-[#0A0A0A]" />
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Global Logistics</h3>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <span className="block text-3xl font-light text-[#0A0A0A] mb-1 flex items-center gap-2">
                  {stats.logistics.pendingDispatch} <Clock size={16} className="opacity-20" />
                </span>
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Pending Dispatch</span>
              </div>
              <div className="border-l border-[#0A0A0A]/10 pl-4">
                <span className="block text-3xl font-light text-[#0A0A0A] mb-1 flex items-center gap-2">
                  {stats.logistics.dispatchedToday} <CheckCircle size={16} className="opacity-20" />
                </span>
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Dispatched Today</span>
              </div>
              <div className="border-l border-[#0A0A0A]/10 pl-4">
                <span className="block text-3xl font-light text-[#0A0A0A] mb-1 flex items-center gap-2">
                  {stats.logistics.inTransit} <Truck size={16} className="opacity-20" />
                </span>
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">In Transit</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-12">
          
          {/* Collaborator Network */}
          <div className="bg-[#FAFAFA] border border-[#0A0A0A]/10 p-8">
            <div className="flex items-center gap-3 border-b border-[#0A0A0A]/10 pb-4 mb-6">
              <Users size={16} className="text-[#0A0A0A]" />
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Partner Network</h3>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <span className="block text-3xl font-light text-[#0A0A0A] mb-1">{stats.collabs.activePartners}</span>
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Active Brands</span>
              </div>
              <div className="border-l border-[#0A0A0A]/10 pl-4">
                <span className="block text-3xl font-light text-[#0A0A0A] mb-1">{stats.collabs.pendingApps}</span>
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Applications</span>
              </div>
              <div className="border-l border-[#0A0A0A]/10 pl-4">
                <span className="block text-3xl font-light text-[#0A0A0A] mb-1 flex items-center">
                  <span className="text-xl mr-1 opacity-50">₹</span>{(stats.collabs.collabRevenue / 1000)}k
                </span>
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Partner Revenue</span>
              </div>
            </div>
          </div>

          {/* Master Inventory / Products */}
          <div className="bg-[#FAFAFA] border border-[#0A0A0A]/10 p-8">
            <div className="flex items-center gap-3 border-b border-[#0A0A0A]/10 pb-4 mb-6">
              <ShoppingBag size={16} className="text-[#0A0A0A]" />
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Inventory SKUs</h3>
            </div>
            <div className="grid grid-cols-4 gap-4">
              <div>
                <span className="block text-2xl font-light text-[#0A0A0A] mb-1">{stats.inventory.women}</span>
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Women</span>
              </div>
              <div className="border-l border-[#0A0A0A]/10 pl-4">
                <span className="block text-2xl font-light text-[#0A0A0A] mb-1">{stats.inventory.men}</span>
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Men</span>
              </div>
              <div className="border-l border-[#0A0A0A]/10 pl-4">
                <span className="block text-2xl font-light text-[#0A0A0A] mb-1">{stats.inventory.kids}</span>
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Kids</span>
              </div>
              <div className="border-l border-[#0A0A0A]/10 pl-4">
                <span className="block text-2xl font-light text-[#0A0A0A] mb-1">{stats.inventory.designer}</span>
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Designer</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </motion.div>
  );
}