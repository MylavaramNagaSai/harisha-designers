"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Users, Mail, Clock, Shield, Search, Trash2, Loader2, AlertTriangle, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface UserData {
  id: string;
  fullName: string;
  email: string;
  role: string;
  createdAt: string;
}

export default function AdminUsersDirectory() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Custom Modal States
  const [userToDelete, setUserToDelete] = useState<{ id: string; email: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const usersRef = collection(db, "users");
      const snapshot = await getDocs(usersRef);
      
      const usersList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as UserData[];
      
      // Sort newest users first
      usersList.sort((a, b) => {
         if (!a.createdAt) return 1;
         if (!b.createdAt) return -1;
         return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });

      setUsers(usersList);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // 1. Opens the Custom Modal instead of the browser alert
  const triggerDeleteWarning = (userId: string, userEmail: string) => {
    setUserToDelete({ id: userId, email: userEmail });
  };

  // 2. Executes the actual deletion when they confirm inside the custom modal
  const executeUserDeletion = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);

    try {
      // Wipe their Firebase Authentication (using our backend API)
      const res = await fetch('/api/admin/delete-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: userToDelete.id })
      });

      const data = await res.json();

      if (!data.success) {
        alert("Failed to delete user authentication. Please check server logs.");
        setIsDeleting(false);
        return;
      }

      // Wipe their Firestore Database profile
      await deleteDoc(doc(db, "users", userToDelete.id));

      // Remove them from the local UI without refreshing the page
      setUsers(prev => prev.filter(user => user.id !== userToDelete.id));
      
      // Close the modal
      setUserToDelete(null);

    } catch (error) {
      console.error("Error deleting user:", error);
      alert("An unexpected error occurred while deleting the user.");
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredUsers = users.filter(user => 
    (user.fullName?.toLowerCase() || "").includes(searchTerm.toLowerCase()) || 
    (user.email?.toLowerCase() || "").includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} 
      className="w-full pb-20 relative"
    >
      {/* HEADER */}
      <header className="mb-8 md:mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 md:gap-0 border-b border-[#0A0A0A]/10 pb-6 md:pb-8">
        <div>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-light tracking-[0.2em] uppercase mb-2 md:mb-3 text-[#0A0A0A]">
            Client Directory
          </h2>
          <p className="text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
            Access and manage all registered atelier profiles.
          </p>
        </div>
        
        {/* Search Bar */}
        <div className="relative w-full md:w-72">
          <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/40" />
          <input 
            type="text" 
            placeholder="SEARCH ACCOUNTS..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-[#0A0A0A]/10 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] placeholder-[#0A0A0A]/30 focus:outline-none focus:border-[#0A0A0A]/40 transition-colors rounded-sm shadow-sm"
          />
        </div>
      </header>

      {/* METRICS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white border border-[#0A0A0A]/10 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Users size={12} className="text-[#0A0A0A]/40" />
            <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
              Total Registered Clients
            </h3>
          </div>
          <span className="text-3xl font-light text-[#0A0A0A]">
            {isLoading ? "..." : users.length}
          </span>
        </div>
      </div>

      {/* DATA TABLE */}
      <div className="bg-white border border-[#0A0A0A]/10 shadow-sm rounded-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-[#0A0A0A]/10 bg-[#FAFAFA]/50">
                <th className="px-6 py-5 text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 whitespace-nowrap">Client Profile</th>
                <th className="px-6 py-5 text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 whitespace-nowrap">Email Address</th>
                <th className="px-6 py-5 text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 whitespace-nowrap">Role</th>
                <th className="px-6 py-5 text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 whitespace-nowrap text-right">Registration Date</th>
                <th className="px-6 py-5 text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 whitespace-nowrap text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                     <div className="flex flex-col items-center justify-center gap-4 text-[#0A0A0A]/40">
                        <Loader2 size={24} className="animate-spin" />
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Syncing Database...</span>
                     </div>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                    No Clients Found matching "{searchTerm}".
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-[#0A0A0A]/5 hover:bg-[#FAFAFA] transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded-full bg-[#0A0A0A]/5 flex items-center justify-center text-[10px] font-bold text-[#0A0A0A]">
                          {user.fullName ? user.fullName.charAt(0).toUpperCase() : "?"}
                        </div>
                        <span className="text-xs font-bold tracking-[0.1em] text-[#0A0A0A] capitalize">
                          {user.fullName || "Unnamed Client"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-[10px] font-medium tracking-[0.1em] text-[#0A0A0A]/60">
                        <Mail size={12} className="text-[#0A0A0A]/40" />
                        {user.email}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Shield size={12} className={user.role === 'admin' ? "text-amber-600" : "text-[#0A0A0A]/40"} />
                        <span className={`text-[9px] font-bold uppercase tracking-[0.2em] ${user.role === 'admin' ? "text-amber-700 bg-amber-50 px-2 py-1 rounded-sm" : "text-[#0A0A0A]/60"}`}>
                          {user.role || "Client"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 text-[10px] font-medium tracking-[0.1em] text-[#0A0A0A]/60">
                        <Clock size={12} className="text-[#0A0A0A]/40" />
                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        }) : "Unknown"}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => triggerDeleteWarning(user.id, user.email)}
                        className="p-2 text-[#0A0A0A]/30 hover:text-red-600 hover:bg-red-50 transition-all rounded-sm"
                        title="Permanently Delete User"
                      >
                        <Trash2 size={16} strokeWidth={1.5} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- CUSTOM DELETE CONFIRMATION MODAL --- */}
      <AnimatePresence>
        {userToDelete && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#0A0A0A]/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white w-full max-w-md shadow-2xl rounded-sm overflow-hidden"
            >
              {/* Modal Header */}
              <div className="bg-red-600 px-6 py-5 flex justify-between items-center">
                <div className="flex items-center gap-3 text-white">
                  <AlertTriangle size={18} />
                  <h3 className="text-xs font-bold tracking-[0.2em] uppercase">Critical Warning</h3>
                </div>
                <button 
                  onClick={() => !isDeleting && setUserToDelete(null)}
                  disabled={isDeleting} 
                  className="text-white/60 hover:text-white transition-colors disabled:opacity-50"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 md:p-8">
                <p className="text-sm text-[#0A0A0A]/70 leading-relaxed mb-6">
                  You are about to permanently delete the account for <strong className="text-[#0A0A0A]">{userToDelete.email}</strong>. 
                  This will wipe their credentials from the system. They will be forced to create a completely new account to access the platform again.
                </p>
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-red-600 mb-8">
                  This action cannot be undone.
                </p>

                {/* Actions */}
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setUserToDelete(null)}
                    disabled={isDeleting}
                    className="flex-1 py-4 border border-[#0A0A0A]/20 text-[#0A0A0A] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#FAFAFA] transition-colors rounded-sm disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={executeUserDeletion}
                    disabled={isDeleting}
                    className="flex-1 py-4 bg-red-600 text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-red-700 transition-colors rounded-sm flex justify-center items-center gap-2 disabled:opacity-70"
                  >
                    {isDeleting ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      "Permanently Delete"
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}