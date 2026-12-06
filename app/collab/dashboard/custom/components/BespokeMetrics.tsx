"use client";

import { Activity, Edit2, Clock, PackageCheck, Calendar, AlertCircle, Loader2 } from "lucide-react";

interface BespokeMetricsProps {
  isLoadingStats: boolean;
  opStats: {
    totalTaken: number;
    todayTaken: number;
    toBeDeliveredToday: number;
    todayDelivered: number;
    tomorrowDeliveries: number;
    upcoming5Days: number;
    pendingOrders: number;
  };
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

export default function BespokeMetrics({ isLoadingStats, opStats, activeFilter, onFilterChange }: BespokeMetricsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-6">
      
      {/* Total Taken */}
      <div 
        onClick={() => onFilterChange('totalTaken')}
        className={`p-4 rounded-sm flex flex-col justify-between cursor-pointer transition-all ${activeFilter === 'totalTaken' ? 'bg-[#0A0A0A] border-[#0A0A0A] ring-2 ring-offset-2 ring-[#0A0A0A] shadow-md' : 'bg-[#FAF8F5] border border-[#0A0A0A]/10 hover:border-[#0A0A0A]/30'}`}
      >
        <span className={`text-[8px] font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 ${activeFilter === 'totalTaken' ? 'text-white/70' : 'text-[#0A0A0A]/50'}`}><Activity size={10}/> Total Taken</span>
        <span className={`text-xl md:text-2xl font-light ${activeFilter === 'totalTaken' ? 'text-white' : 'text-[#0A0A0A]'}`}>{isLoadingStats ? <Loader2 size={16} className="animate-spin" /> : opStats.totalTaken}</span>
      </div>
      
      {/* Today Intake */}
      <div 
        onClick={() => onFilterChange('todayTaken')}
        className={`p-4 rounded-sm flex flex-col justify-between cursor-pointer transition-all ${activeFilter === 'todayTaken' ? 'bg-blue-600 border-blue-600 ring-2 ring-offset-2 ring-blue-600 shadow-md' : 'bg-blue-50/50 border border-blue-100 hover:border-blue-300'}`}
      >
        <span className={`text-[8px] font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 ${activeFilter === 'todayTaken' ? 'text-white/80' : 'text-blue-800/70'}`}><Edit2 size={10}/> Today Intake</span>
        <span className={`text-xl md:text-2xl font-light ${activeFilter === 'todayTaken' ? 'text-white' : 'text-blue-900'}`}>{isLoadingStats ? <Loader2 size={16} className="animate-spin" /> : opStats.todayTaken}</span>
      </div>

      {/* Due Today */}
      <div 
        onClick={() => onFilterChange('toBeDeliveredToday')}
        className={`p-4 rounded-sm flex flex-col justify-between cursor-pointer transition-all ${activeFilter === 'toBeDeliveredToday' ? 'bg-amber-500 border-amber-500 ring-2 ring-offset-2 ring-amber-500 shadow-md' : 'bg-amber-50/80 border border-amber-200 hover:border-amber-400'}`}
      >
        <span className={`text-[8px] font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 ${activeFilter === 'toBeDeliveredToday' ? 'text-white/90' : 'text-amber-800'}`}><Clock size={10}/> Due Today</span>
        <span className={`text-xl md:text-2xl font-light ${activeFilter === 'toBeDeliveredToday' ? 'text-white' : 'text-amber-700'}`}>{isLoadingStats ? <Loader2 size={16} className="animate-spin" /> : opStats.toBeDeliveredToday}</span>
      </div>

      {/* Delivered Today */}
      <div 
        onClick={() => onFilterChange('todayDelivered')}
        className={`p-4 rounded-sm flex flex-col justify-between cursor-pointer transition-all ${activeFilter === 'todayDelivered' ? 'bg-[#0A3622] border-[#0A3622] ring-2 ring-offset-2 ring-[#0A3622] shadow-md' : 'bg-[#0A3622]/5 border border-[#0A3622]/20 hover:border-[#0A3622]/40'}`}
      >
        <span className={`text-[8px] font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 ${activeFilter === 'todayDelivered' ? 'text-white/70' : 'text-[#0A3622]/70'}`}><PackageCheck size={10}/> Delivered Today</span>
        <span className={`text-xl md:text-2xl font-light ${activeFilter === 'todayDelivered' ? 'text-white' : 'text-[#0A3622]'}`}>{isLoadingStats ? <Loader2 size={16} className="animate-spin" /> : opStats.todayDelivered}</span>
      </div>

      {/* Tomorrow Delivery */}
      <div 
        onClick={() => onFilterChange('tomorrowDeliveries')}
        className={`p-4 rounded-sm flex flex-col justify-between cursor-pointer transition-all ${activeFilter === 'tomorrowDeliveries' ? 'bg-amber-600 border-amber-600 ring-2 ring-offset-2 ring-amber-500 shadow-md' : 'bg-amber-50 border border-amber-200 hover:border-amber-400'}`}
      >
        <span className={`text-[8px] font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 ${activeFilter === 'tomorrowDeliveries' ? 'text-white/80' : 'text-amber-700'}`}><Clock size={10}/> Tomorrow Dlvry</span>
        <span className={`text-xl md:text-2xl font-light ${activeFilter === 'tomorrowDeliveries' ? 'text-white' : 'text-amber-600'}`}>{isLoadingStats ? <Loader2 size={16} className="animate-spin" /> : opStats.tomorrowDeliveries}</span>
      </div>

      {/* Upcoming (5D) */}
      <div 
        onClick={() => onFilterChange('upcoming5Days')}
        className={`p-4 rounded-sm flex flex-col justify-between cursor-pointer transition-all ${activeFilter === 'upcoming5Days' ? 'bg-indigo-600 border-indigo-600 ring-2 ring-offset-2 ring-indigo-500 shadow-md' : 'bg-indigo-50/50 border border-indigo-100 hover:border-indigo-300'}`}
      >
        <span className={`text-[8px] font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 ${activeFilter === 'upcoming5Days' ? 'text-white/80' : 'text-indigo-800/70'}`}><Calendar size={10}/> Upcoming (5D)</span>
        <span className={`text-xl md:text-2xl font-light ${activeFilter === 'upcoming5Days' ? 'text-white' : 'text-indigo-900'}`}>{isLoadingStats ? <Loader2 size={16} className="animate-spin" /> : opStats.upcoming5Days}</span>
      </div>

      {/* Pending Orders */}
      <div 
        onClick={() => onFilterChange('pendingOrders')}
        className={`p-4 rounded-sm flex flex-col justify-between cursor-pointer transition-all ${activeFilter === 'pendingOrders' ? 'bg-red-600 border-red-600 ring-2 ring-offset-2 ring-red-600 shadow-md' : 'bg-red-50 border border-red-100 hover:border-red-300'}`}
      >
        <span className={`text-[8px] font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 ${activeFilter === 'pendingOrders' ? 'text-white/80' : 'text-red-600/70'}`}><AlertCircle size={10}/> Pending Orders</span>
        <span className={`text-xl md:text-2xl font-light ${activeFilter === 'pendingOrders' ? 'text-white' : 'text-red-600'}`}>{isLoadingStats ? <Loader2 size={16} className="animate-spin" /> : opStats.pendingOrders}</span>
      </div>
      
    </div>
  );
}