"use client";

import { useState, useMemo } from "react";
import { FileText, ArrowDownRight, ArrowUpRight, ArrowLeft, Printer } from "lucide-react";

interface EarningsLedgerProps {
  orders: any[];
  onBack: () => void;
}

const safeRender = (val: any, fallback: string = "") => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string' || typeof val === 'number') return String(val);
  return fallback;
};

export default function EarningsLedger({ orders, onBack }: EarningsLedgerProps) {
  const [filterMode, setFilterMode] = useState<'all' | 'month' | 'custom'>('all');
  
  const currentMonthStr = new Date().toISOString().slice(0, 7);
  const [monthValue, setMonthValue] = useState(currentMonthStr);
  
  const todayStr = new Date().toISOString().slice(0, 10);
  const lastWeekStr = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(lastWeekStr);
  const [endDate, setEndDate] = useState(todayStr);

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const orderDate = order.intakeDate || (order.createdAt ? order.createdAt.split('T')[0] : "");
      if (!orderDate) return false;

      if (filterMode === 'all') return true;
      if (filterMode === 'month') return orderDate.startsWith(monthValue);
      if (filterMode === 'custom') return orderDate >= startDate && orderDate <= endDate;
      
      return true;
    }).sort((a, b) => {
      const dateA = new Date(a.createdAt || a.intakeDate || 0).getTime();
      const dateB = new Date(b.createdAt || b.intakeDate || 0).getTime();
      return dateB - dateA;
    });
  }, [orders, filterMode, monthValue, startDate, endDate]);

  const totals = filteredOrders.reduce(
    (acc, order) => {
      // Prevent double counting of rolled-over debt in total revenue
      const carried = Number(order.carriedForwardBalance || 0);
      const total = Number(order.totalAmount ?? order.total ?? 0);
      
      acc.revenue += (total - carried); 
      acc.advances += Number(order.advancePaid ?? order.advance ?? 0);
      acc.pending += Number(order.pendingBalance ?? order.pending ?? 0);
      return acc;
    },
    { revenue: 0, advances: 0, pending: 0 }
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          @page {
            size: auto;
            margin: 0.75mm !important; 
          }
          body * {
            visibility: hidden;
          }
          #printable-ledger, #printable-ledger * {
            visibility: visible;
          }
          #printable-ledger {
            position: absolute;
            left: 0;
            top: 0;
            width: 100vw !important;
            max-width: 100vw !important;
            margin: 0;
            padding: 0;
            background: white;
            border: none;
            box-shadow: none;
          }
          .hide-on-print {
            display: none !important;
          }
          .print-table-wrapper {
            max-height: none !important;
            height: auto !important;
            overflow: visible !important;
          }
          table {
            page-break-inside: auto;
            width: 100% !important;
          }
          tr {
            page-break-inside: avoid;
            page-break-after: auto;
          }
          thead {
            display: table-header-group;
          }
          tfoot {
            display: table-footer-group;
          }
        }
      `}} />

      <div id="printable-ledger" className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm overflow-hidden flex flex-col min-h-[80vh]">
        
        <div className="hide-on-print bg-[#FAF8F5] border-b border-[#0A0A0A]/10 p-5 md:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack}
              className="p-2 md:p-3 bg-white border border-[#0A0A0A]/10 hover:bg-[#0A0A0A] hover:text-white transition-colors rounded-sm shadow-sm"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <h2 className="text-xs md:text-sm font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-1 flex items-center gap-2">
                <FileText size={16} /> Official Earnings Ledger
              </h2>
              <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                Master statement of financial transactions.
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-[10px] md:text-xs font-bold uppercase tracking-widest bg-white border border-[#0A0A0A]/10 px-4 py-3 rounded-sm shadow-sm">
            <span className="text-[#0A3622] flex items-center gap-1.5"><ArrowDownRight size={14}/> Received: ₹{totals.advances.toLocaleString('en-IN')}</span>
            <span className="text-[#0A0A0A]/20">|</span>
            <span className="text-red-600 flex items-center gap-1.5"><ArrowUpRight size={14}/> Pending: ₹{totals.pending.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="hide-on-print p-5 md:p-6 border-b border-[#0A0A0A]/10 flex flex-col lg:flex-row justify-between gap-6 items-start lg:items-end">
          
          <div className="flex flex-col md:flex-row gap-6 w-full lg:w-auto items-start md:items-end">
            <div className="flex flex-col gap-2">
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Statement Period</span>
              <div className="flex bg-[#FAF8F5] border border-[#0A0A0A]/10 p-1 rounded-sm w-fit">
                <button onClick={() => setFilterMode('all')} className={`px-5 py-2.5 text-[9px] font-bold uppercase tracking-widest rounded-sm transition-all ${filterMode === 'all' ? 'bg-white shadow-sm border border-[#0A0A0A]/10 text-[#0A0A0A]' : 'text-[#0A0A0A]/40 hover:text-[#0A0A0A]'}`}>All Time</button>
                <button onClick={() => setFilterMode('month')} className={`px-5 py-2.5 text-[9px] font-bold uppercase tracking-widest rounded-sm transition-all ${filterMode === 'month' ? 'bg-white shadow-sm border border-[#0A0A0A]/10 text-[#0A0A0A]' : 'text-[#0A0A0A]/40 hover:text-[#0A0A0A]'}`}>Month Wise</button>
                <button onClick={() => setFilterMode('custom')} className={`px-5 py-2.5 text-[9px] font-bold uppercase tracking-widest rounded-sm transition-all ${filterMode === 'custom' ? 'bg-white shadow-sm border border-[#0A0A0A]/10 text-[#0A0A0A]' : 'text-[#0A0A0A]/40 hover:text-[#0A0A0A]'}`}>Custom Range</button>
              </div>
            </div>

            {filterMode === 'month' && (
              <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-left-4 duration-300">
                <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Select Month</label>
                <input type="month" value={monthValue} onChange={(e) => setMonthValue(e.target.value)} className="bg-[#FAF8F5] border border-[#0A0A0A]/10 py-2.5 px-4 text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm" />
              </div>
            )}

            {filterMode === 'custom' && (
              <div className="flex items-center gap-3 animate-in fade-in slide-in-from-left-4 duration-300">
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Start Date</label>
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-[#FAF8F5] border border-[#0A0A0A]/10 py-2.5 px-4 text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm" />
                </div>
                <span className="text-[#0A0A0A]/40 mt-6">-</span>
                <div className="flex flex-col gap-2">
                  <label className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">End Date</label>
                  <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-[#FAF8F5] border border-[#0A0A0A]/10 py-2.5 px-4 text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A] outline-none focus:border-[#0A3622] rounded-sm" />
                </div>
              </div>
            )}
          </div>

          <button onClick={handlePrint} className="w-full lg:w-auto px-8 py-3.5 bg-[#0A3622] text-[#FAF8F5] text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#062115] transition-colors flex items-center justify-center gap-2 rounded-sm shadow-md">
            <Printer size={14} /> Print to PDF
          </button>
        </div>

        <div className="hidden print:block pt-8 pb-4 border-b-2 border-black mb-6 w-full px-2">
          <h1 className="text-2xl font-bold tracking-[0.2em] uppercase mb-1 text-black">Harisha Designers</h1>
          <h2 className="text-xs font-bold tracking-widest uppercase text-gray-600 mb-6">Financial Statement Ledger</h2>
          
          <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-black w-full">
            <div>
              <p>Period: {filterMode === 'all' ? 'All Time' : filterMode === 'month' ? monthValue : `${startDate} to ${endDate}`}</p>
              <p className="mt-1">Generated: {new Date().toLocaleDateString()}</p>
            </div>
            <div className="text-right">
              <p>Total Revenue: ₹{totals.revenue.toLocaleString('en-IN')}</p>
              <p className="mt-1">Total Received: ₹{totals.advances.toLocaleString('en-IN')}</p>
              <p className="mt-1">Total Pending: ₹{totals.pending.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-x-auto custom-scrollbar max-h-[600px] print-table-wrapper p-0 print:p-0">
          <table className="w-full text-left border-collapse min-w-[800px] print:min-w-full print:w-full print:table">
            <thead className="bg-[#FAF8F5] print:bg-transparent sticky top-0 z-10 shadow-sm print:shadow-none print:static">
              <tr className="text-[8px] md:text-[9px] print:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 print:text-black border-b border-[#0A0A0A]/10 print:border-black">
                <th className="py-4 md:py-5 px-6 print:px-2 font-bold print:whitespace-nowrap">Date & ID</th>
                <th className="py-4 md:py-5 px-6 print:px-2 font-bold print:whitespace-nowrap">Client Details</th>
                <th className="py-4 md:py-5 px-6 print:px-2 font-bold text-right">Total Value</th>
                <th className="py-4 md:py-5 px-6 print:px-2 font-bold text-right">Received</th>
                <th className="py-4 md:py-5 px-6 print:px-2 font-bold text-right">Pending Dues</th>
                <th className="py-4 md:py-5 px-6 print:px-2 font-bold text-center print:text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A0A0A]/5 print:divide-gray-300">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-20 text-center text-[10px] md:text-[12px] font-bold uppercase tracking-widest text-[#0A0A0A]/30 print:hidden">
                    No financial records found for this period.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const pending = Number(order.pendingBalance ?? order.pending ?? 0);
                  const isSettled = pending <= 0;
                  
                  // Calculate true revenue vs old debt
                  const carried = Number(order.carriedForwardBalance || 0);
                  const trueRev = Number(order.totalAmount ?? order.total ?? 0) - carried;
                  const rolledOverAmount = Number(order.rolledOverAmount || 0);
                  
                  return (
                    <tr key={order.id} className="hover:bg-[#FAF8F5] print:hover:bg-transparent transition-colors group print:break-inside-avoid">
                      <td className="py-4 md:py-5 px-6 print:px-2 align-top print:whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] md:text-[11px] print:text-[10px] font-bold tracking-widest text-[#0A0A0A] print:text-black">
                            {order.intakeDate || (order.createdAt ? order.createdAt.split('T')[0] : "N/A")}
                          </span>
                          <span className="text-[8px] md:text-[9px] print:text-[8px] font-mono text-[#0A0A0A]/40 print:text-gray-500 uppercase">#{order.id.slice(0,6)}</span>
                        </div>
                      </td>
                      <td className="py-4 md:py-5 px-6 print:px-2 align-top print:whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] md:text-[11px] print:text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A] print:text-black">
                            {safeRender(order.customerName || order.customer, "Unknown")}
                          </span>
                          <span className="text-[8px] md:text-[9px] print:text-[8px] font-medium tracking-widest text-[#0A0A0A]/60 print:text-gray-500">
                            {safeRender(order.whatsapp || order.phone, "No Number")}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 md:py-5 px-6 print:px-2 text-right align-top">
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[11px] md:text-[12px] print:text-[11px] font-bold tracking-widest text-[#0A0A0A] print:text-black">
                            ₹{trueRev.toLocaleString('en-IN')}
                          </span>
                          {/* Display the old debt context specifically so the accountant knows why the pending is high */}
                          {carried > 0 && (
                            <span className="text-[7px] font-bold uppercase tracking-widest text-[#0A0A0A]/40 print:text-gray-500">
                              + ₹{carried.toLocaleString('en-IN')} Debt {order.carriedForwardFrom?.length > 0 ? `(From #${order.carriedForwardFrom[0].slice(0,6).toUpperCase()})` : ''}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 md:py-5 px-6 print:px-2 text-right align-top">
                        <span className="text-[11px] md:text-[12px] print:text-[11px] font-bold tracking-widest text-[#0A3622] print:text-black">
                          ₹{Number(order.advancePaid ?? order.advance ?? 0).toLocaleString('en-IN')}
                        </span>
                      </td>
                      
                      {/* --- ROLLED OVER GREY STATE IN LEDGER --- */}
                      <td className="py-4 md:py-5 px-6 print:px-2 text-right align-top">
                        {rolledOverAmount > 0 ? (
                          <div className="flex flex-col items-end gap-1">
                            <span className="text-[10px] md:text-[11px] print:text-[10px] font-bold line-through text-gray-400 print:text-gray-500">
                              ₹{rolledOverAmount.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[7px] print:text-[6px] font-bold uppercase tracking-widest text-gray-500 bg-gray-100 print:bg-transparent px-1.5 py-0.5 rounded-sm">
                              Rolled ➔ #{safeRender(order.rolledToOrderId).slice(0,6).toUpperCase()}
                            </span>
                          </div>
                        ) : isSettled ? (
                          <span className="text-[9px] md:text-[10px] print:text-[9px] font-bold uppercase tracking-widest text-gray-400 print:text-gray-500">Settled</span>
                        ) : (
                          <span className="text-[11px] md:text-[12px] print:text-[11px] font-bold tracking-widest text-red-600 print:text-black bg-red-50 print:bg-transparent px-2 py-1 rounded-sm border border-red-100 print:border-none print:p-0">
                            ₹{pending.toLocaleString('en-IN')}
                          </span>
                        )}
                      </td>
                      
                      <td className="py-4 md:py-5 px-6 print:px-2 text-center print:text-right align-top">
                        <span className={`px-2 py-1 text-[8px] md:text-[9px] print:text-[8px] print:px-0 print:py-0 print:bg-transparent font-bold uppercase tracking-widest rounded-sm whitespace-nowrap ${
                          order.status?.includes('Settled') || order.status === 'Delivered' ? 'bg-[#0A3622]/10 text-[#0A3622] print:text-black' : 'bg-orange-50 text-orange-600 print:text-gray-600'
                        }`}>
                          {order.status || 'Pending'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            
            {filteredOrders.length > 0 && (
              <tfoot className="bg-[#0A0A0A] print:bg-transparent text-white print:text-black border-t-2 border-black">
                <tr className="text-[10px] md:text-[11px] print:text-[10px] font-bold uppercase tracking-widest">
                  <td colSpan={2} className="py-5 px-6 print:px-2 text-right text-white/50 print:text-black">Statement Grand Totals:</td>
                  <td className="py-5 px-6 print:px-2 text-right">₹{totals.revenue.toLocaleString('en-IN')}</td>
                  <td className="py-5 px-6 print:px-2 text-right text-[#4ADE80] print:text-black">₹{totals.advances.toLocaleString('en-IN')}</td>
                  <td className="py-5 px-6 print:px-2 text-right text-[#F87171] print:text-black">₹{totals.pending.toLocaleString('en-IN')}</td>
                  <td className="print:hidden"></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </>
  );
}