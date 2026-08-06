"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, doc, deleteDoc } from "firebase/firestore";
import { Search, Trash2, Users, MapPin, Phone, Mail, ShoppingBag, Clock, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ClientData {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: any;
  mobile: string;
  address: string;
  orderCount: number;
}

export default function UsersDirectoryPage() {
  const [clients, setClients] = useState<ClientData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // --- COMPREHENSIVE FIREBASE FETCH ---
  useEffect(() => {
    const fetchCompleteClientData = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        const usersRef = collection(db, "users");
        const usersSnap = await getDocs(usersRef);

        const clientsData = await Promise.all(
          usersSnap.docs.map(async (userDoc) => {
            const data = userDoc.data();
            
            const addressRef = collection(db, "users", userDoc.id, "addresses");
            const addressSnap = await getDocs(addressRef);
            
            let fullAddress = "No address on file";
            let mobileNumber = "Not provided";
            let addressName = ""; 
            
            if (!addressSnap.empty) {
              const addr = addressSnap.docs[0].data();
              addressName = addr.fullName || ""; 
              
              const addressParts = [addr.houseNumber, addr.street, addr.district, addr.state].filter(Boolean);
              fullAddress = addressParts.join(", ") + (addr.pincode ? ` - ${addr.pincode}` : "");
              mobileNumber = addr.mobileNumber || "Not provided";
            }

            const ordersRef = collection(db, "users", userDoc.id, "orders");
            const ordersSnap = await getDocs(ordersRef);
            const totalOrders = ordersSnap.size;

            return {
              id: userDoc.id,
              name: data.displayName || data.name || addressName || "Unknown Client",
              email: data.email || "No Email",
              role: data.role || "CLIENT",
              createdAt: data.createdAt || null,
              mobile: mobileNumber,
              address: fullAddress,
              orderCount: totalOrders,
            };
          })
        );

        clientsData.sort((a, b) => {
          const dateA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : new Date(a.createdAt || 0).getTime();
          const dateB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : new Date(b.createdAt || 0).getTime();
          return dateB - dateA;
        });

        setClients(clientsData);
      } catch (error) {
        console.error("Error fetching client directory:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCompleteClientData();
  }, []);

  // --- DELETE USER LOGIC ---
  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this client profile?")) return;
    try {
      const firebaseModule = await import("@/lib/firebase") as any;
      const db = firebaseModule.db;

      await deleteDoc(doc(db, "users", userId));
      setClients(clients.filter((c) => c.id !== userId));
    } catch (error) {
      console.error("Error deleting user:", error);
      alert("Failed to delete user. Please check your permissions.");
    }
  };

  // --- TIME FORMATTING UTILITY ---
  const formatDateTime = (timestamp: any) => {
    if (!timestamp) return "Unknown Date";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.mobile.includes(searchTerm)
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} 
      className="w-full max-w-[1600px] 2xl:max-w-[2000px] mx-auto pb-20"
    >
      
      {/* FLUID HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8 md:mb-12 border-b border-[#0A0A0A]/10 pb-6 md:pb-8">
        <div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl 2xl:text-5xl font-light tracking-[0.2em] text-[#0A0A0A] uppercase mb-2 md:mb-3">
            Client Directory
          </h1>
          <p className="text-[9px] md:text-[10px] 2xl:text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 leading-relaxed">
            Access and manage all registered atelier profiles and histories.
          </p>
        </div>

        <div className="relative w-full md:w-80 lg:w-96">
          <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/40" />
          <input 
            type="text" 
            placeholder="SEARCH ACCOUNTS OR PHONES..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-[#0A0A0A]/10 py-3.5 pl-10 pr-4 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] placeholder-[#0A0A0A]/30 outline-none focus:border-[#0A3622] transition-colors rounded-sm shadow-sm"
          />
        </div>
      </div>

      {/* RESPONSIVE STATS */}
      <div className="mb-8 md:mb-10 p-6 bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm w-full md:max-w-[300px]">
        <div className="flex items-center gap-2 mb-4">
          <Users size={16} className="text-[#0A3622]" />
          <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Total Registered Clients</span>
        </div>
        <span className="text-4xl md:text-5xl font-light text-[#0A0A0A]">{clients.length}</span>
      </div>

      {loading ? (
        <div className="w-full py-24 flex flex-col items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#0A3622] border-t-transparent rounded-full animate-spin mb-4"></div>
          <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">Syncing Directory...</span>
        </div>
      ) : filteredClients.length === 0 ? (
        <div className="w-full py-20 border border-dashed border-[#0A0A0A]/10 flex flex-col items-center justify-center bg-white/50 rounded-sm">
          <Users size={24} strokeWidth={1} className="text-[#0A0A0A]/20 mb-3" />
          <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">No clients found.</span>
        </div>
      ) : (
        <>
          {/* --- MOBILE VIEW: STACKED CARDS (< 1024px) --- */}
          <div className="flex flex-col gap-4 lg:hidden">
            {filteredClients.map((client) => (
              <div key={client.id} className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm p-5 relative flex flex-col gap-5">
                
                {/* Delete Button (Absolute Top Right) */}
                <button 
                  onClick={() => handleDeleteUser(client.id)}
                  className="absolute top-5 right-5 text-[#0A0A0A]/30 hover:text-red-600 transition-colors bg-[#FAFAFA] p-2 rounded-sm border border-[#0A0A0A]/5"
                  title="Delete Profile"
                >
                  <Trash2 size={14} />
                </button>

                {/* Profile Header */}
                <div className="flex items-center gap-4 pr-10">
                  <div className="w-12 h-12 rounded-full bg-[#0A3622]/5 text-[#0A3622] flex items-center justify-center text-lg font-light uppercase border border-[#0A3622]/10 shrink-0">
                    {client.name.charAt(0)}
                  </div>
                  <div className="flex flex-col">
                    <p className="text-sm font-bold text-[#0A0A0A] uppercase tracking-wide mb-1 truncate">{client.name}</p>
                    {client.role === "ADMIN" ? (
                      <span className="inline-flex items-center gap-1 w-fit text-[8px] font-bold uppercase tracking-widest text-white bg-[#0A3622] px-2 py-0.5 rounded-sm">
                        <ShieldAlert size={8} /> Admin
                      </span>
                    ) : (
                      <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 w-fit">Client</span>
                    )}
                  </div>
                </div>

                <div className="w-full h-[1px] bg-[#0A0A0A]/5"></div>

                {/* Info Grid */}
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3 text-xs text-[#0A0A0A]/80 font-medium tracking-wide">
                    <Mail size={14} className="text-[#0A0A0A]/40 shrink-0" />
                    <span className="truncate">{client.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#0A0A0A]/80 font-medium tracking-wide">
                    <Phone size={14} className="text-[#0A0A0A]/40 shrink-0" />
                    <span>{client.mobile}</span>
                  </div>
                  <div className="flex items-start gap-3 text-xs text-[#0A0A0A]/80 leading-relaxed font-medium">
                    <MapPin size={16} className="text-[#0A0A0A]/40 mt-0.5 shrink-0" />
                    <span className="line-clamp-2">{client.address}</span>
                  </div>
                </div>

                <div className="w-full h-[1px] bg-[#0A0A0A]/5"></div>

                {/* Footer (Orders & Date) */}
                <div className="flex justify-between items-center">
                  {client.orderCount > 0 ? (
                    <div className="inline-flex items-center gap-1.5 bg-[#0A3622]/5 text-[#0A3622] border border-[#0A3622]/20 px-3 py-1.5 rounded-sm shadow-sm">
                      <ShoppingBag size={12} />
                      <span className="text-[10px] font-bold tracking-widest">{client.orderCount} Orders</span>
                    </div>
                  ) : (
                    <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/30">0 Orders</span>
                  )}
                  
                  <div className="flex items-center gap-1.5 text-[9px] text-[#0A0A0A]/50 font-bold tracking-widest uppercase">
                    <Clock size={12} className="shrink-0" />
                    <span>{formatDateTime(client.createdAt)}</span>
                  </div>
                </div>

              </div>
            ))}
          </div>

          {/* --- DESKTOP VIEW: DATA TABLE (>= 1024px) --- */}
          <div className="hidden lg:block bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm overflow-hidden">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[1100px]">
                <thead>
                  <tr className="border-b border-[#0A0A0A]/10 bg-[#FAFAFA]">
                    <th className="py-4 px-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Client Profile</th>
                    <th className="py-4 px-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Contact Details</th>
                    <th className="py-4 px-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Default Address</th>
                    <th className="py-4 px-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 text-center">Orders</th>
                    <th className="py-4 px-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">Registration</th>
                    <th className="py-4 px-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 text-right">Actions</th>
                  </tr>
                </thead>
                
                <tbody className="divide-y divide-[#0A0A0A]/5">
                  {filteredClients.map((client) => (
                    <motion.tr 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      key={client.id} 
                      className="hover:bg-[#FAFAFA] transition-colors group"
                    >
                      {/* CLIENT PROFILE */}
                      <td className="py-6 px-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-[#0A3622]/5 text-[#0A3622] flex items-center justify-center text-lg font-light uppercase border border-[#0A3622]/10 shrink-0">
                            {client.name.charAt(0)}
                          </div>
                          <div className="flex flex-col">
                            <p className="text-sm font-bold text-[#0A0A0A] uppercase tracking-wide mb-1">{client.name}</p>
                            {client.role === "ADMIN" ? (
                              <span className="inline-flex items-center gap-1 w-fit text-[8px] font-bold uppercase tracking-widest text-white bg-[#0A3622] px-2 py-0.5 rounded-sm">
                                <ShieldAlert size={10} /> System Admin
                              </span>
                            ) : (
                              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 w-fit">Client</span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* CONTACT DETAILS */}
                      <td className="py-6 px-6">
                        <div className="flex flex-col gap-2.5">
                          <div className="flex items-center gap-3 text-xs text-[#0A0A0A]/80 font-medium tracking-wide">
                            <Mail size={14} className="text-[#0A0A0A]/40 shrink-0" />
                            <span className="truncate max-w-[200px]" title={client.email}>{client.email}</span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-[#0A0A0A]/80 font-medium tracking-wide">
                            <Phone size={14} className="text-[#0A0A0A]/40 shrink-0" />
                            <span>{client.mobile}</span>
                          </div>
                        </div>
                      </td>

                      {/* ADDRESS */}
                      <td className="py-6 px-6 max-w-[300px] xl:max-w-[400px]">
                        <div className="flex items-start gap-3 text-xs text-[#0A0A0A]/80 leading-relaxed font-medium">
                          <MapPin size={16} className="text-[#0A0A0A]/40 mt-0.5 shrink-0" />
                          <span className="line-clamp-2" title={client.address}>{client.address}</span>
                        </div>
                      </td>

                      {/* ORDER COUNT */}
                      <td className="py-6 px-6 text-center">
                        {client.orderCount > 0 ? (
                          <div className="inline-flex items-center gap-2 bg-[#0A3622]/5 text-[#0A3622] border border-[#0A3622]/20 px-4 py-2 rounded-sm shadow-sm">
                            <ShoppingBag size={14} />
                            <span className="text-xs font-bold tracking-widest">{client.orderCount}</span>
                          </div>
                        ) : (
                          <span className="text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/30">0 Orders</span>
                        )}
                      </td>

                      {/* REGISTRATION TIME */}
                      <td className="py-6 px-6">
                        <div className="flex items-center gap-3 text-xs text-[#0A0A0A]/80 font-medium tracking-wide uppercase">
                          <Clock size={14} className="text-[#0A0A0A]/40 shrink-0" />
                          <span>{formatDateTime(client.createdAt)}</span>
                        </div>
                      </td>

                      {/* ACTIONS */}
                      <td className="py-6 px-6 text-right">
                        <button 
                          onClick={() => handleDeleteUser(client.id)}
                          className="text-[#0A0A0A]/30 hover:text-red-600 hover:bg-red-50 p-2 rounded-sm transition-colors border border-transparent hover:border-red-100"
                          title="Delete Profile"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}