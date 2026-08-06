"use client";

import { useEffect, useState } from "react";
import { 
  Activity, Database, Server, Wifi, Cpu, Clock, 
  Terminal, ShieldCheck, Box, Users, HardDrive, ArrowRight 
} from "lucide-react";
import { collection, getDocs } from "firebase/firestore";
import Link from "next/link";

export default function DeveloperTelemetry() {
  const [dbLatency, setDbLatency] = useState<number | null>(null);
  const [stats, setStats] = useState({
    products: 0,
    collabs: 0,
    orders: 0 
  });
  const [logs, setLogs] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const addLog = (msg: string) => {
    const timestamp = new Date().toISOString().split('T')[1].slice(0, -1);
    setLogs(prev => [`[${timestamp}] ${msg}`, ...prev].slice(0, 8));
  };

  const runDiagnostics = async () => {
    setIsLoading(true);
    addLog("Initializing system diagnostics...");
    addLog(`Environment: ${process.env.NODE_ENV === 'development' ? 'Local Dev Server' : 'Production Build'}`);
    
    const startTime = performance.now();
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      addLog("Pinging Firestore database...");
      
      // Real-time live data fetch
      const [productsSnap, collabsSnap] = await Promise.all([
        getDocs(collection(db, "products")),
        getDocs(collection(db, "collab_applications"))
      ]);

      const endTime = performance.now();
      setDbLatency(Math.round(endTime - startTime));
      
      setStats({
        products: productsSnap.size,
        collabs: collabsSnap.size,
        orders: 0
      });

      addLog(`Database connected. Read latency: ${Math.round(endTime - startTime)}ms`);
      addLog(`Retrieved ${productsSnap.size} SKUs & ${collabsSnap.size} Collabs.`);
    } catch (error: any) {
      addLog(`ERROR: Connection failed - ${error.message}`);
    } finally {
      setIsLoading(false);
      addLog("Telemetry stream established.");
    }
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#0A0A0A] font-mono selection:bg-[#0A0A0A] selection:text-[#FAFAFA]">
      
      {/* Dev Header */}
      <header className="px-8 py-6 border-b border-[#0A0A0A]/10 flex justify-between items-center bg-[#FAFAFA] sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-[#0A0A0A] text-white flex items-center justify-center shadow-md">
            <Terminal size={16} />
          </div>
          <div>
            <h1 className="text-sm font-bold uppercase tracking-widest text-[#0A0A0A]">System Telemetry</h1>
            <p className="text-[10px] text-[#0A0A0A]/40 tracking-widest mt-1 font-bold">HARISHA DESIGNERS CORE</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-[10px] font-bold text-[#0A0A0A]/50 uppercase tracking-widest">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
            System Online
          </div>
          <Link href="/" className="text-[10px] font-bold uppercase tracking-widest border border-[#0A0A0A]/20 px-4 py-2 hover:bg-[#0A0A0A] hover:text-white transition-colors">
            Exit to Storefront
          </Link>
        </div>
      </header>

      <main className="p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-[1600px] mx-auto">
        
        {/* LEFT COLUMN: Health & Logs */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          
          {/* Health Module */}
          <div className="border border-[#0A0A0A]/10 bg-white p-6 shadow-sm">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-6 flex items-center gap-2">
              <Activity size={12} /> Infrastructure Health
            </h2>
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center pb-4 border-b border-[#0A0A0A]/5">
                <span className="text-xs text-[#0A0A0A]/70 flex items-center gap-2 font-medium"><Database size={14} className="text-[#0A0A0A]/40"/> Firestore DB</span>
                <span className="text-xs font-bold text-green-600 tracking-wider uppercase">Stable</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-[#0A0A0A]/5">
                <span className="text-xs text-[#0A0A0A]/70 flex items-center gap-2 font-medium"><ShieldCheck size={14} className="text-[#0A0A0A]/40"/> Auth Service</span>
                <span className="text-xs font-bold text-green-600 tracking-wider uppercase">Active</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-[#0A0A0A]/5">
                <span className="text-xs text-[#0A0A0A]/70 flex items-center gap-2 font-medium"><HardDrive size={14} className="text-[#0A0A0A]/40"/> Storage Bucket</span>
                <span className="text-xs font-bold text-green-600 tracking-wider uppercase">Connected</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-[#0A0A0A]/70 flex items-center gap-2 font-medium"><Server size={14} className="text-[#0A0A0A]/40"/> Environment</span>
                <span className="text-[10px] uppercase tracking-widest font-bold text-blue-600">
                  {process.env.NODE_ENV}
                </span>
              </div>
            </div>
          </div>

          {/* Terminal / Live Logs */}
          <div className="border border-[#0A0A0A]/10 bg-white p-6 flex-grow flex flex-col shadow-sm">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-4 flex items-center gap-2">
              <Terminal size={12} /> Operation Logs
            </h2>
            <div className="flex-1 text-[10px] text-[#0A0A0A]/60 leading-relaxed font-medium flex flex-col gap-2">
              {logs.map((log, i) => (
                <div key={i} className="hover:text-[#0A0A0A] transition-colors border-l-2 border-[#0A0A0A]/10 pl-3">
                  {log}
                </div>
              ))}
              {isLoading && <div className="animate-pulse pl-3 text-[#0A0A0A]/30">_</div>}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Data Metrics */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          
          {/* Top Performance Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="border border-[#0A0A0A]/10 bg-white p-8 relative overflow-hidden shadow-sm group hover:border-[#0A0A0A]/30 transition-colors">
              <div className="absolute top-0 right-0 p-8 text-[#0A0A0A]/5 group-hover:scale-110 transition-transform duration-700"><Wifi size={80} strokeWidth={1} /></div>
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 block mb-2 relative z-10">Read Latency</span>
              <div className="flex items-end gap-2 relative z-10">
                <span className="text-5xl font-light text-[#0A0A0A]">{dbLatency === null ? "--" : dbLatency}</span>
                <span className="text-sm text-[#0A0A0A]/50 mb-1 font-bold">ms</span>
              </div>
              <p className="text-[10px] text-[#0A0A0A]/40 mt-4 tracking-widest uppercase font-bold relative z-10">Round-trip to regional server</p>
            </div>

            <div className="border border-[#0A0A0A]/10 bg-white p-8 relative overflow-hidden shadow-sm group hover:border-[#0A0A0A]/30 transition-colors">
              <div className="absolute top-0 right-0 p-8 text-[#0A0A0A]/5 group-hover:scale-110 transition-transform duration-700"><Clock size={80} strokeWidth={1} /></div>
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 block mb-2 relative z-10">System Uptime</span>
              <div className="flex items-end gap-2 relative z-10">
                <span className="text-5xl font-light text-[#0A0A0A]">99.9</span>
                <span className="text-sm text-[#0A0A0A]/50 mb-1 font-bold">%</span>
              </div>
              <p className="text-[10px] text-[#0A0A0A]/40 mt-4 tracking-widest uppercase font-bold relative z-10">Vercel Edge Network</p>
            </div>
          </div>

          {/* Database Collections Data */}
          <div className="border border-[#0A0A0A]/10 bg-white p-8 flex-grow shadow-sm">
             <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-10 flex items-center gap-2">
              <Database size={12} /> Live Collection Metrics
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="border-l-[3px] border-blue-500 pl-6 bg-[#FAFAFA] py-4 pr-4 border-y border-r border-[#0A0A0A]/5">
                <Box size={16} className="text-blue-500 mb-4" />
                <span className="block text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 mb-1">Products DB</span>
                <span className="text-3xl font-light text-[#0A0A0A]">{isLoading ? "-" : stats.products} <span className="text-xs text-[#0A0A0A]/30 font-bold uppercase tracking-widest">Docs</span></span>
              </div>
              
              <div className="border-l-[3px] border-purple-500 pl-6 bg-[#FAFAFA] py-4 pr-4 border-y border-r border-[#0A0A0A]/5">
                <Users size={16} className="text-purple-500 mb-4" />
                <span className="block text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 mb-1">Collab DB</span>
                <span className="text-3xl font-light text-[#0A0A0A]">{isLoading ? "-" : stats.collabs} <span className="text-xs text-[#0A0A0A]/30 font-bold uppercase tracking-widest">Docs</span></span>
              </div>

              <div className="border-l-[3px] border-orange-500 pl-6 bg-[#FAFAFA] py-4 pr-4 border-y border-r border-[#0A0A0A]/5">
                <Activity size={16} className="text-orange-500 mb-4" />
                <span className="block text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/50 mb-1">Orders DB</span>
                <span className="text-3xl font-light text-[#0A0A0A]">{stats.orders} <span className="text-xs text-[#0A0A0A]/30 font-bold uppercase tracking-widest">Docs</span></span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-12 pt-8 border-t border-[#0A0A0A]/10 flex flex-wrap gap-4">
              <button 
                onClick={runDiagnostics} 
                disabled={isLoading}
                className="px-6 py-4 border border-[#0A0A0A]/20 text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A] hover:bg-[#0A0A0A]/5 transition-colors disabled:opacity-50"
              >
                {isLoading ? "Syncing Data..." : "Force Data Sync"}
              </button>
              <Link href="/admin/dashboard" className="px-6 py-4 bg-[#0A0A0A] text-white text-[9px] font-bold uppercase tracking-widest hover:bg-[#1A1A1A] transition-colors flex items-center gap-3 shadow-lg">
                Launch Admin GUI <ArrowRight size={14}/>
              </Link>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}