"use client";

import { Loader2, Edit2, Trash2, AlertCircle, Video, Link as LinkIcon, Calendar, MessageCircle } from "lucide-react";

// --- UTILITIES ---
const safeRender = (val: any, fallback: string = "") => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string' || typeof val === 'number') return String(val);
  return fallback;
};

// HELPER: Turns 1 into "1st", 2 into "2nd", etc.
const getOrdinal = (n: number) => {
  if (!n) return "1st";
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

interface BespokeGridProps {
  loading: boolean;
  orders: any[];
  onStatusChange: (id: string, newStatus: string) => void;
  onEdit: (order: any) => void;
  onDelete: (id: string, name: string) => void;
  onOpenPayment: (order: any) => void;
}

export default function BespokeGrid({ loading, orders, onStatusChange, onEdit, onDelete, onOpenPayment }: BespokeGridProps) {
  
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
          <div className="bg-[#FAF8F5] border-b border-[#0A0A0A]/5 px-3 py-2 text-[7px] font-bold uppercase tracking-widest text-[#0A0A0A]/40">Bill Breakdown</div>
          <div className="flex justify-between items-center px-3 py-2 text-[8px] sm:text-[9px] font-medium text-[#0A0A0A]/70 uppercase"><span className="truncate pr-3 sm:pr-4">Base Outfit Total</span><span className="shrink-0 text-[#0A0A0A]">₹{Number(legacyTotal || 0).toLocaleString('en-IN')}</span></div>
        </div>
      );
    }
    return (
      <div className="bg-white border border-[#0A0A0A]/5 rounded-sm overflow-hidden mt-4">
        <div className="bg-[#FAF8F5] border-b border-[#0A0A0A]/5 px-3 py-2 text-[7px] font-bold uppercase tracking-widest text-[#0A0A0A]/40">Bill Breakdown</div>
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

  return (
    <div id="orders-grid" className="scroll-mt-8">
      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#0A0A0A]/40 md:w-8 md:h-8" size={24} /></div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 md:gap-6">
          {orders.length === 0 ? (
            <div className="col-span-1 xl:col-span-2 text-center py-16 border border-dashed border-[#0A0A0A]/20 bg-white text-[#0A0A0A]/40 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] rounded-sm px-4">
              No custom orders found for this active filter.
            </div>
          ) : (
            orders.map(order => {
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
              const orderCountValue = order.orderCount || 1;
              const rolledOverAmount = Number(order.rolledOverAmount || 0);

              return (
                <div key={order.id} className="bg-white border border-[#0A0A0A]/10 p-5 md:p-6 lg:p-8 hover:border-[#0A0A0A]/30 transition-all group relative shadow-sm rounded-sm flex flex-col gap-5 md:gap-6">
                  
                  {/* Header & Quick Status Dropdown */}
                  <div className="flex justify-between items-start border-b border-[#0A0A0A]/5 pb-4 md:pb-5 pr-16 md:pr-24 relative">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1.5 md:mb-2">
                        <h3 className="text-lg md:text-xl font-bold text-[#0A0A0A] tracking-wide flex items-center flex-wrap gap-2">
                          {displayCustomer}
                          
                          <span className="px-1.5 py-0.5 rounded-sm bg-purple-50 text-purple-600 border border-purple-200 text-[8px] font-bold uppercase tracking-widest whitespace-nowrap align-middle">
                            {getOrdinal(orderCountValue)} Order
                          </span>
                        </h3>
                        
                        {/* Interactive Quick Status Selector */}
                        <div className="relative inline-block">
                          <select 
                            value={displayStatus}
                            onChange={(e) => onStatusChange(order.id, e.target.value)}
                            className={`appearance-none border text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] pl-2 pr-6 py-0.5 md:py-1 rounded-sm shadow-sm cursor-pointer outline-none transition-colors ${
                              displayStatus.includes('Settled') ? 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200' :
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
                            {displayStatus.includes('Settled') && <option value={displayStatus} disabled>{displayStatus}</option>}
                          </select>
                        </div>

                        {displayPriority && <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] px-2 py-0.5 md:py-1 rounded-sm flex items-center gap-1 shadow-sm"><AlertCircle size={10} strokeWidth={2.5}/> Priority</span>}
                      </div>
                      <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex flex-wrap items-center gap-1.5 md:gap-2">
                        <span className="font-mono">{safeRender(order.id).slice(0, 8)}</span> <span className="hidden sm:inline">•</span> <span className="sm:hidden w-full"></span> {displayPhone}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="absolute top-0 right-0 flex items-center gap-1.5 md:gap-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                      <button onClick={() => onEdit(order)} className="p-2 md:p-2.5 bg-white border border-[#0A0A0A]/10 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white transition-all text-[#0A0A0A] rounded-sm shadow-sm" title="Edit Order Details"><Edit2 size={12} className="md:w-3.5 md:h-3.5" /></button>
                      <button onClick={() => onDelete(order.id, displayCustomer)} className="p-2 md:p-2.5 bg-white border border-red-200 hover:border-red-600 hover:bg-red-600 hover:text-white transition-all text-red-600 rounded-sm shadow-sm" title="Delete Order"><Trash2 size={12} className="md:w-3.5 md:h-3.5" /></button>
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
                      <div className="bg-[#FAF8F5] border border-[#0A0A0A]/5 p-3 md:p-4 rounded-sm mb-4">
                        <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40 mb-1 md:mb-1.5">Artisan: <span className="text-[#0A0A0A]">{displayArtisan}</span></p>
                        <p className="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A]/40">Contact: {displayArtisanPhone}</p>
                      </div>

                      {/* Itemized Bill Display */}
                      {renderBillItems(order.billItems, displayTotal)}
                    </div>
                  </div>

                  {/* Financial & Status Footer */}
                  <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between bg-[#FAF8F5] p-4 md:p-5 border border-[#0A0A0A]/10 rounded-sm gap-4 mt-auto">
                    
                    <div className="grid grid-cols-3 divide-x divide-[#0A0A0A]/10 w-full lg:w-auto">
                      <div className="flex flex-col gap-1 pr-3 sm:pr-6 lg:pr-8">
                        <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Total</span>
                        <span className="text-[10px] md:text-sm font-bold text-[#0A0A0A] truncate">₹{displayTotal.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex flex-col gap-1 px-3 sm:px-6 lg:px-8">
                        <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Advance</span>
                        <span className="text-[10px] md:text-sm font-bold text-[#0A3622] truncate">₹{displayAdvance.toLocaleString('en-IN')}</span>
                      </div>
                      
                      {/* --- NEW: ROLLED OVER DEBT UI (GREY OUT) --- */}
                      <div className="flex flex-col gap-1 pl-3 sm:pl-6 lg:pl-8 group/pending relative">
                        <div className="flex items-center gap-1.5 md:gap-2">
                          <span className="text-[7px] md:text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Pending</span>
                          {/* Disable editing if it's rolled over */}
                          {rolledOverAmount === 0 && (
                            <button 
                              onClick={() => onOpenPayment(order)}
                              className="opacity-100 lg:opacity-0 lg:group-hover/pending:opacity-100 text-red-600/60 hover:text-red-600 transition-all absolute right-0 top-0 lg:relative lg:right-auto lg:top-auto p-1 lg:p-0"
                              title="Log Payment"
                            >
                              <Edit2 size={10} className="md:w-3 md:h-3" />
                            </button>
                          )}
                        </div>
                        {rolledOverAmount > 0 ? (
                           <div className="flex flex-col gap-0.5">
                             <span className="text-[10px] md:text-xs font-bold text-gray-400 line-through truncate" title="Debt absorbed by next order">
                               ₹{rolledOverAmount.toLocaleString('en-IN')}
                             </span>
                             <span className="text-[6px] md:text-[7px] font-bold uppercase tracking-widest text-gray-500">
                               Rolled ➔ #{safeRender(order.rolledToOrderId).slice(0,6).toUpperCase()}
                             </span>
                           </div>
                        ) : (
                           <span className="text-[10px] md:text-sm font-bold text-red-600 truncate">₹{displayPending.toLocaleString('en-IN')}</span>
                        )}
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
  );
}