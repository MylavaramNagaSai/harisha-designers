"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, doc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Search, Trash2, Users, MapPin, Phone, Mail, ShoppingBag, Clock, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";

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
        const usersRef = collection(db, "users");
        const usersSnap = await getDocs(usersRef);

        // Fetch subcollections (Address & Orders) for every user simultaneously
        const clientsData = await Promise.all(
          usersSnap.docs.map(async (userDoc) => {
            const data = userDoc.data();
            
            // 1. Fetch Default Address & Mobile
            const addressRef = collection(db, "users", userDoc.id, "addresses");
            const addressSnap = await getDocs(addressRef);
            
            let fullAddress = "No address on file";
            let mobileNumber = "Not provided";
            let addressName = ""; // Fallback name from checkout
            
            if (!addressSnap.empty) {
              const addr = addressSnap.docs[0].data();
              addressName = addr.fullName || ""; // Grab name from address if auth name is missing
              
              // Build clean address string, ignoring empty fields
              const addressParts = [addr.houseNumber, addr.street, addr.district, addr.state].filter(Boolean);
              fullAddress = addressParts.join(", ") + (addr.pincode ? ` - ${addr.pincode}` : "");
              mobileNumber = addr.mobileNumber || "Not provided";
            }

            // 2. Fetch Total Order Count
            const ordersRef = collection(db, "users", userDoc.id, "orders");
            const ordersSnap = await getDocs(ordersRef);
            const totalOrders = ordersSnap.size;

            return {
              id: userDoc.id,
              // FIXED: Smart fallback to pull name from address if Firebase Auth name is blank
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

        // Sort by newest registered first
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
    return date.toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true
    });
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.mobile.includes(searchTerm)
  );

  return (
    <div className="min-h-screen bg-[#FDFDFB] p-8 lg:p-12">
      
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-12">
        <div>
          <h1 className="text-3xl font-light tracking-[0.2em] text-[#0A0A0A] uppercase mb-2">Client Directory</h1>
          <p className="text-xs font-bold uppercase tracking-widest text-[#0A0A0A]/40">
            Access and manage all registered atelier profiles and histories.
          </p>
        </div>

        <div className="relative w-full lg:w-[350px]">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/40" />
          <input 
            type="text" 
            placeholder="SEARCH ACCOUNTS OR PHONES..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-[#0A0A0A]/10 py-3 pl-11 pr-4 text-xs font-bold uppercase tracking-widest text-[#0A0A0A] placeholder-[#0A0A0A]/30 outline-none focus:border-[#0A3622] transition-colors rounded-sm shadow-sm"
          />
        </div>
      </div>

      {/* STATS */}
      <div className="mb-10 p-6 bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm max-w-[300px]">
        <div className="flex items-center gap-2 mb-4">
          <Users size={16} className="text-[#0A3622]" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60">Total Registered Clients</span>
        </div>
        <span className="text-5xl font-light text-[#0A0A0A]">{clients.length}</span>
      </div>

      {/* DATA TABLE */}
      <div className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm overflow-hidden">
        <div className="overflow-x-auto">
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
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-20 text-center">
                    <div className="w-8 h-8 border-2 border-[#0A3622] border-t-transparent rounded-full animate-spin mx-auto"></div>
                  </td>
                </tr>
              ) : filteredClients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm font-bold uppercase tracking-widest text-[#0A0A0A]/40">
                    No clients found
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => (
                  <motion.tr 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    key={client.id} 
                    className="hover:bg-[#FDFDFB] transition-colors group"
                  >
                    {/* CLIENT PROFILE */}
                    <td className="py-6 px-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-[#0A3622]/5 text-[#0A3622] flex items-center justify-center text-lg font-light uppercase border border-[#0A3622]/10 shrink-0">
                          {client.name.charAt(0)}
                        </div>
                        <div>
                          {/* FIXED: Larger name text */}
                          <p className="text-sm font-bold text-[#0A0A0A] uppercase tracking-wider mb-1.5">{client.name}</p>
                          {client.role === "ADMIN" ? (
                            <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest text-white bg-[#0A3622] px-2 py-0.5 rounded-sm">
                              <ShieldAlert size={10} /> System Admin
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">Client</span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* CONTACT DETAILS */}
                    <td className="py-6 px-6">
                      <div className="flex flex-col gap-2.5">
                        {/* FIXED: Larger text and icons */}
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
                    {/* FIXED: Increased max-width and text size so the address breathes better */}
                    <td className="py-6 px-6 max-w-[350px]">
                      <div className="flex items-start gap-3 text-xs text-[#0A0A0A]/80 leading-relaxed font-medium">
                        <MapPin size={16} className="text-[#0A0A0A]/40 mt-0.5 shrink-0" />
                        <span className="line-clamp-3" title={client.address}>{client.address}</span>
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
                        <span className="text-xs font-bold uppercase tracking-widest text-[#0A0A0A]/30">0 Orders</span>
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
                        className="text-[#0A0A0A]/30 hover:text-red-600 transition-colors p-2"
                        title="Delete Profile"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}