"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { db } from "@/lib/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { Loader2, TrendingUp, ShoppingBag, Wallet, Percent, MapPin, Mail, Phone, FileText, Check, Shield } from "lucide-react";

// Define the available access modules based on your Inventory Hub
const PERMISSION_MODULES = [
  { id: "module_women", label: "Women's Wear" },
  { id: "module_men", label: "Men's Wear" },
  { id: "module_kids", label: "Kids Collection" },
  { id: "module_designer", label: "Designer Studio" },
  { id: "module_accessories", label: "Accessories" },
  { id: "module_orders", label: "Order Fulfillment" }
];

export default function PartnerMetricsPage() {
  const params = useParams();
  const [partnerData, setPartnerData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // --- NEW STATES FOR PERMISSIONS ---
  const [permissions, setPermissions] = useState<string[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);

  // Mocked Performance Data
  const performanceStats = {
    totalRevenue: "₹ 1,25,000",
    totalOrders: 14,
    pendingPayout: "₹ 18,750",
    commissionRate: "15%",
  };

  useEffect(() => {
    const fetchPartnerData = async () => {
      if (!params.id) return;
      try {
        const docRef = doc(db, "collab_applications", params.id as string);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          setPartnerData({ id: docSnap.id, ...data });
          // Load existing permissions if they have any, otherwise empty array
          setPermissions(data.permissions || []);
        }
      } catch (error) {
        console.error("Error fetching partner details:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPartnerData();
  }, [params.id]);

  // Toggle checkbox logic
  const togglePermission = (id: string) => {
    setPermissions((prev) => 
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  // Save the updated permissions to Firebase
  const handleUpdatePermissions = async () => {
    if (!params.id) return;
    setIsUpdating(true);
    try {
      const docRef = doc(db, "collab_applications", params.id as string);
      await updateDoc(docRef, { permissions });
      alert("Partner access permissions successfully updated!");
    } catch (error) {
      console.error("Error updating permissions:", error);
      alert("Failed to update permissions. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-[#0A0A0A]/30" size={40} /></div>;
  }

  if (!partnerData) {
    return <div className="p-12 text-sm uppercase tracking-widest text-[#0A0A0A]/50">Partner Not Found.</div>;
  }

  return (
    <div className="pb-20">
      {/* Header */}
      <header className="px-12 py-16 border-b border-[#0A0A0A]/10 bg-white">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-light tracking-[0.2em] text-[#0A0A0A] uppercase mb-4">
              {partnerData.brandName}
            </h2>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 flex items-center gap-2">
              <FileText size={12} /> Partner ID: {partnerData.id} • Active Since: {partnerData.createdAt?.toDate().toLocaleDateString('en-GB') || "Recently"}
            </p>
          </div>
          
          <div className="flex gap-4">
            <span className="px-4 py-2 bg-green-50 border border-green-200 text-green-700 text-[9px] font-bold uppercase tracking-[0.2em]">
              Status: {partnerData.status}
            </span>
          </div>
        </div>
      </header>

      {/* Analytics Grid */}
      <div className="p-12">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-6">Financial Overview</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-12">
          <div className="bg-white border border-[#0A0A0A]/10 p-8 shadow-sm">
            <span className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 mb-4">
              <TrendingUp size={12} /> Total Revenue (YTD)
            </span>
            <span className="text-3xl font-light text-[#0A0A0A] tracking-tight">{performanceStats.totalRevenue}</span>
          </div>
          
          <div className="bg-white border border-[#0A0A0A]/10 p-8 shadow-sm">
            <span className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 mb-4">
              <ShoppingBag size={12} /> Total Orders
            </span>
            <span className="text-3xl font-light text-[#0A0A0A] tracking-tight">{performanceStats.totalOrders}</span>
          </div>
          
          <div className="bg-white border border-[#0A0A0A]/10 p-8 shadow-sm">
            <span className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 mb-4">
              <Wallet size={12} /> Pending Payout
            </span>
            <span className="text-3xl font-light text-[#0A0A0A] tracking-tight">{performanceStats.pendingPayout}</span>
          </div>

          <div className="bg-white border border-[#0A0A0A]/10 p-8 shadow-sm">
            <span className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 mb-4">
              <Percent size={12} /> Commission Rate
            </span>
            <span className="text-3xl font-light text-[#0A0A0A] tracking-tight">{performanceStats.commissionRate}</span>
          </div>
        </div>

        {/* Partner Profile Information */}
        <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-6">Partner Dossier</h3>
        
        <div className="bg-white border border-[#0A0A0A]/10 p-8 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="flex items-start gap-4">
            <Mail size={16} className="text-[#0A0A0A]/30 mt-0.5" />
            <div>
              <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Username / Email</span>
              <span className="text-xs font-medium text-[#0A0A0A]">{partnerData.email}</span>
            </div>
          </div>
          
          <div className="flex items-start gap-4">
            <Phone size={16} className="text-[#0A0A0A]/30 mt-0.5" />
            <div>
              <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Contact Number</span>
              <span className="text-xs font-medium text-[#0A0A0A]">{partnerData.phone}</span>
            </div>
          </div>
          
          <div className="flex items-start gap-4">
            <MapPin size={16} className="text-[#0A0A0A]/30 mt-0.5" />
            <div>
              <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 mb-1">Physical Location</span>
              <span className="text-xs font-medium text-[#0A0A0A] leading-relaxed">{partnerData.address}</span>
            </div>
          </div>
        </div>

        {/* --- NEW SECTION: MODULE ACCESS & PERMISSIONS --- */}
        <div className="mt-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 flex items-center gap-2">
              <Shield size={14} /> Module Access Control
            </h3>
            <button 
              onClick={handleUpdatePermissions}
              disabled={isUpdating}
              className="px-8 py-3 text-[9px] font-bold uppercase tracking-[0.2em] bg-[#0A0A0A] text-[#FAFAFA] hover:bg-[#1A1A1A] disabled:bg-[#0A0A0A]/40 transition-colors shadow-xl rounded-sm"
            >
              {isUpdating ? "Saving..." : "Save Access Details"}
            </button>
          </div>
          
          <div className="bg-white border border-[#0A0A0A]/10 p-8 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {PERMISSION_MODULES.map((module) => {
                const isSelected = permissions.includes(module.id);
                return (
                  <label 
                    key={module.id} 
                    className="flex items-center gap-3 cursor-pointer group"
                    onClick={() => togglePermission(module.id)}
                  >
                    {/* Custom Luxury Checkbox */}
                    <div className={`w-4 h-4 border rounded-sm flex items-center justify-center transition-colors ${
                      isSelected 
                        ? 'bg-[#0A0A0A] border-[#0A0A0A]' 
                        : 'border-[#0A0A0A]/20 group-hover:border-[#0A0A0A]/50 bg-transparent'
                    }`}>
                      {isSelected && <Check size={10} className="text-[#FAFAFA]" strokeWidth={3} />}
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mt-0.5">
                      {module.label}
                    </span>
                  </label>
                );
              })}
            </div>
            
            {permissions.length === 0 && (
              <p className="text-[9px] font-bold uppercase tracking-widest text-red-500 mt-6 border-t border-red-100 pt-4">
                * Warning: This partner currently has no access to the B2B dashboard.
              </p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}