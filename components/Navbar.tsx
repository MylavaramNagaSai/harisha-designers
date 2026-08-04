"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Loader2, Heart, ShoppingBag, Home, Grid, User, X, Calendar } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";

// --- FIREBASE IMPORTS ---
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged, signOut, User as FirebaseUser } from "firebase/auth";
import { doc, getDoc, onSnapshot, collection, getDocs } from "firebase/firestore";

// --- CONTEXT IMPORTS ---
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/app/context/WishlistContext";

// --- HELPER: GET SINGLE INITIAL ---
const getInitials = (name?: string | null, email?: string | null) => {
  if (name && name.trim().length > 0) {
    return name.trim().charAt(0).toUpperCase();
  }
  if (email && email.trim().length > 0) {
    return email.trim().charAt(0).toUpperCase();
  }
  return "U";
};

// --- HELPER: GET PRODUCT PRICE ---
const getProductPrice = (product: any) => {
  const offerPrice = Number(product.pricing?.offerPrice || product.offerPrice || product.price || 0);
  const mrp = Number(product.pricing?.mrp || product.mrp || 0);
  return offerPrice > 0 ? offerPrice : mrp;
};

// --- HELPER: FORMAT URLS ---
const formatUrl = (str: string) => {
  return str
    .toLowerCase()
    .replace(/&/g, '')      
    .replace(/,/g, '')      
    .replace(/\(/g, '')
    .replace(/\)/g, '')
    .replace(/'/g, '')      
    .replace(/\s+/g, '-')   
    .replace(/-+/g, '-');   
};

// --- DYNAMIC MEGA MENU FOR ALL DEPARTMENTS ---
const GenericMegaMenu = ({ columns, deptKey, closeMenu }: { columns: any, deptKey: string, closeMenu: () => void }) => {
  if (!columns || Object.keys(columns).length === 0) return null;

  // Force alphabetical sorting on the columns to prevent shuffling
  const sortedColumns = Object.entries(columns).sort(([keyA], [keyB]) => keyA.localeCompare(keyB));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.2 }}
      className="absolute top-full left-0 w-max min-w-[600px] bg-white border border-[#0A0A0A]/10 shadow-[0_30px_60px_rgba(10,54,34,0.15)] rounded-sm p-8 z-50 flex gap-12"
    >
      {sortedColumns.map(([colName, items]: [string, any]) => (
        <div key={colName} className="flex flex-col gap-5 min-w-[160px]">
          {/* Increased size of Column Headers */}
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-3">
            {colName}
          </h3>
          <ul className="flex flex-col gap-3.5">
            {Array.isArray(items) && items.map((item, idx) => (
              <li key={idx}>
                {/* Increased size of Menu Links */}
                <Link
                  href={`/shop/${deptKey}/${formatUrl(item)}`}
                  onClick={closeMenu}
                  className="text-[13px] font-medium text-[#0A0A0A]/70 hover:text-[#0A3622] hover:translate-x-1 transition-all block py-0.5"
                >
                  {item}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </motion.div>
  );
};


export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname(); 
  
  // --- DESKTOP & MOBILE MENU STATE ---
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // --- DYNAMIC STRUCTURE STATE ---
  const [navStructure, setNavStructure] = useState<any>(null);

  // --- GLOBAL CONTEXT STATES ---
  const { cartCount, addToCart } = useCart() as any;
  const { wishlistCount } = useWishlist() as any;
  
  // --- AUTHENTICATION STATES ---
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [clientName, setClientName] = useState<string>(""); 
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // --- MARQUEE STATE ---
  const [marqueeUpdates, setMarqueeUpdates] = useState<string[]>([
    "WELCOME TO HARISHA DESIGNERS. BOOK YOUR EXCLUSIVE CONSULTATION TODAY."
  ]);
  
  const navRef = useRef<HTMLElement>(null);

  // --- LIVE SEARCH ENGINE STATES ---
  const searchRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasFetchedProducts, setHasFetchedProducts] = useState(false);

  // --- FETCH DYNAMIC DEPARTMENTS FROM FIREBASE ---
  useEffect(() => {
    const unsubNav = onSnapshot(doc(db, "settings", "product_structure"), (docSnap) => {
      if (docSnap.exists()) {
        setNavStructure(docSnap.data());
      }
    });
    return () => unsubNav();
  }, []);

  // --- COMPILE MENU LIST ---
  const dynamicMenus = navStructure ? Object.entries(navStructure).map(([key, val]: any) => ({
    key,
    title: val.title || key.toUpperCase(),
    columns: val.columns || {}
  })) : [
    { key: 'women', title: 'WOMEN', columns: {} },
    { key: 'men', title: 'MEN', columns: {} },
    { key: 'kids', title: 'KIDS', columns: {} },
    { key: 'designer', title: 'DESIGNER', columns: {} },
    { key: 'accessories', title: 'ACCESSORIES', columns: {} }
  ];

  const finalMenus = [...dynamicMenus];
  
  // Ensure "Studio" is injected if it's not managed via Firebase
  if (!finalMenus.find(m => m.key === 'studio')) {
    finalMenus.push({ key: 'studio', title: 'STUDIO', columns: {} });
  }

  // --- STRICT CUSTOM ORDERING (Followed by Alphabetical) ---
  const categoryOrder: Record<string, number> = {
    women: 1,
    men: 2,
    kids: 3,
    designer: 4,
    studio: 5,
    accessories: 6
  };

  finalMenus.sort((a, b) => {
    const weightA = categoryOrder[a.key] || 999;
    const weightB = categoryOrder[b.key] || 999;
    
    // Sort by custom weights first
    if (weightA !== weightB) {
      return weightA - weightB;
    }
    // If weights are the same (both 999 newly added sections), sort alphabetically
    return a.title.localeCompare(b.title);
  });

  // --- SECURE LOGOUT ---
  const handleSecureLogout = async () => {
    try {
      setIsProfileOpen(false);
      await signOut(auth);
      localStorage.clear();
      sessionStorage.clear();
      document.cookie.split(";").forEach((c) => {
        document.cookie = c
          .replace(/^ +/, "")
          .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });
      window.location.replace("/login");
    } catch (error) {
      console.error("Secure logout failed:", error);
    }
  };

  const handleSearchFocus = async () => {
    if (!hasFetchedProducts) {
      setIsSearching(true);
      try {
        const querySnapshot = await getDocs(collection(db, "products"));
        const products = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setAllProducts(products);
        setHasFetchedProducts(true);
      } catch (error) {
        console.error("Error fetching products for search:", error);
      } finally {
        setIsSearching(false);
      }
    }
  };

  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      const lowerQuery = searchQuery.toLowerCase();
      const filtered = allProducts.filter(p =>
        (p.title && p.title.toLowerCase().includes(lowerQuery)) ||
        (p.brandName && p.brandName.toLowerCase().includes(lowerQuery)) ||
        (p.category && p.category.toLowerCase().includes(lowerQuery))
      ).slice(0, 5);
      
      setSearchResults(filtered);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, allProducts]);

  useEffect(() => {
    const unsubMarquee = onSnapshot(doc(db, "settings", "announcement"), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.updates && data.updates.length > 0) {
          setMarqueeUpdates(data.updates.map((u: any) => u.text));
        } else if (data.message) {
          setMarqueeUpdates([data.message.replace(/✨/g, '').trim()]);
        } else {
          setMarqueeUpdates(["WELCOME TO HARISHA DESIGNERS. BOOK YOUR EXCLUSIVE CONSULTATION TODAY."]);
        }
      }
    });
    return () => unsubMarquee(); 
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));
          if (userDoc.exists() && userDoc.data().fullName) {
            setClientName(userDoc.data().fullName);
          } else if (userDoc.exists() && userDoc.data().name) {
            setClientName(userDoc.data().name);
          } else if (currentUser.displayName) {
            setClientName(currentUser.displayName);
          } else {
            setClientName(""); 
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
          setClientName("");
        }
      } else {
        setClientName("");
      }
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
        setIsProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchQuery(""); 
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => { document.body.style.overflow = 'auto'; };
  }, [isMobileMenuOpen]);

  const handleToggle = (menuKey: string) => {
    setActiveMenu(activeMenu === menuKey ? null : menuKey);
    setIsProfileOpen(false);
  };

  const closeProfileMenu = () => setIsProfileOpen(false);

  return (
    <>
      {/* 1. FIXED HEADER CONTAINER (TOP BAR) */}
      <header ref={navRef} className="fixed top-0 left-0 w-full z-50 flex flex-col shadow-[0_4px_20px_rgb(10,54,34,0.02)]">
        
        <nav className="relative z-20 w-full flex items-center justify-between px-4 lg:px-12 h-20 lg:h-24 bg-white/95 backdrop-blur-xl transition-all">
          
          {/* ZONE 1: LOGO */}
          <div className="flex-shrink-0 flex items-center h-full mr-3 lg:mr-0">
            <Link href="/" className="relative z-20 flex items-center justify-start h-full cursor-pointer">
              <motion.div
                animate={{
                  filter: [
                    "drop-shadow(0px 2px 4px rgba(0, 0, 0, 0.05))",
                    "drop-shadow(0px 4px 10px rgba(183, 110, 121, 0.20))", 
                    "drop-shadow(0px 2px 4px rgba(0, 0, 0, 0.05))"
                  ],
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                whileHover={{ scale: 1.03 }}
                className="flex items-center justify-center"
              >
                <Image
                  src="/Harisha Designers_Logo-Photoroom.jpg" 
                  alt="Harisha Designers Premium Logo"
                  width={160}
                  height={160}
                  priority
                  className="object-contain h-[55px] sm:h-[65px] lg:h-[75px] xl:h-[80px] w-auto mix-blend-multiply"
                />
              </motion.div>
            </Link>
          </div>

          {/* ZONE 2: DESKTOP MEGA MENU (DYNAMIC FROM FIREBASE) */}
          <div className="hidden lg:flex flex-1 justify-center items-center gap-8 lg:gap-10 xl:gap-12 h-full px-4">
            <div className="h-full flex items-center py-4">
              <Link href="/" className="text-xs font-bold uppercase tracking-[0.2em] text-[#0F1C16] hover:text-[#0A3622] transition-colors cursor-pointer">
                Home
              </Link>
            </div>
            
            {/* Dynamic Rendering of Departments */}
            {finalMenus.map((menu) => (
              <div key={menu.key} className={`relative h-full flex items-center py-4 dropdown-anchor`}>
                <button 
                  type="button"
                  onClick={() => handleToggle(menu.key)}
                  className={`text-xs font-bold uppercase tracking-[0.2em] transition-colors ${activeMenu === menu.key ? "text-[#0A3622]" : "text-[#0F1C16]/60 hover:text-[#0A3622]"}`}
                >
                  {menu.title}
                </button>
                <AnimatePresence>
                  {activeMenu === menu.key && (
                    <GenericMegaMenu columns={menu.columns} deptKey={menu.key} closeMenu={() => setActiveMenu(null)} />
                  )}
                </AnimatePresence>
              </div>
            ))}
            
            <div className="h-full flex items-center py-4">
              <Link href="/book-consult" className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A3622] hover:text-[#0F1C16] transition-colors flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0A3622] animate-pulse" />
                Book Consult
              </Link>
            </div>
          </div>

          {/* ZONE 3: UTILITIES & ENHANCED SEARCH */}
          <div className="flex flex-1 lg:flex-none items-center justify-end gap-3 lg:gap-5 z-10">
            
            {/* LIVE SEARCH ENGINE (EXPANDED FOR MOBILE) */}
            <div className="relative flex items-center group flex-1 lg:flex-none max-w-[280px] lg:max-w-none ml-auto" ref={searchRef}>
              <Search size={14} strokeWidth={2.5} className="absolute left-3.5 sm:left-4 text-[#0F1C16]/40 group-focus-within:text-[#0A3622] transition-colors z-10" />
              <input 
                type="text" 
                placeholder="Search" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={handleSearchFocus}
                className="w-full lg:w-56 xl:w-72 bg-[#0A3622]/[0.03] hover:bg-[#0A3622]/[0.06] text-xs tracking-wide text-[#0F1C16] placeholder-[#0F1C16]/40 py-2.5 pl-9 sm:pl-10 pr-4 sm:pr-5 rounded-full outline-none focus:bg-[#0A3622]/[0.08] focus:ring-1 focus:ring-[#0A3622]/10 transition-all relative z-10"
              />

              <AnimatePresence>
                {searchQuery.trim().length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full right-0 mt-4 w-[85vw] sm:w-[350px] md:w-[480px] max-h-[75vh] overflow-y-auto bg-white border border-[#0A0A0A]/10 shadow-[0_30px_60px_rgba(10,54,34,0.15)] rounded-sm z-50 flex flex-col custom-scrollbar"
                  >
                    {isSearching ? (
                      <div className="p-10 flex flex-col items-center justify-center gap-4 text-[#0A0A0A]/40">
                        <Loader2 size={20} className="animate-spin" />
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Searching Atelier...</span>
                      </div>
                    ) : searchResults.length > 0 ? (
                      <div className="flex flex-col">
                        <div className="px-5 py-4 bg-[#FAFAFA] border-b border-[#0A0A0A]/5 sticky top-0 z-10">
                          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40">
                            Products found ({searchResults.length})
                          </span>
                        </div>
                        {searchResults.map((product) => {
                          const finalPrice = getProductPrice(product);
                          return (
                            <div key={product.id} className="flex flex-col p-5 hover:bg-[#0A3622]/[0.02] transition-colors border-b border-[#0A0A0A]/5 last:border-0 group/item">
                              <div className="flex items-center gap-5 mb-4">
                                <div className="w-14 h-20 bg-[#EFEBE4] border border-[#0A0A0A]/5 rounded-sm overflow-hidden shrink-0">
                                  {product.images && product.images[0] ? (
                                    <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover group-hover/item:scale-105 transition-transform duration-500" />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-[9px] text-[#0A0A0A]/20 font-bold uppercase tracking-widest">IMG</div>
                                  )}
                                </div>
                                <div className="flex flex-col flex-1 truncate">
                                  <span className="text-[9px] font-bold text-[#0A0A0A]/50 uppercase tracking-[0.2em] mb-1.5 truncate">
                                    {product.brandName || "Harisha Designers"}
                                  </span>
                                  <span className="text-xs font-medium text-[#0A0A0A] truncate mb-2 whitespace-normal line-clamp-2 leading-relaxed">
                                    {product.title}
                                  </span>
                                  <span className="text-[11px] font-bold text-[#0A3622]">
                                    {finalPrice > 0 ? `₹${finalPrice.toLocaleString('en-IN')}` : "Price on Request"}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <Link href={`/product/${product.id}`} onClick={() => setSearchQuery("")} className="flex-1 py-2.5 text-center text-[9px] font-bold uppercase tracking-[0.2em] border border-[#0A0A0A] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FAFAFA] transition-colors rounded-sm">
                                  View Product
                                </Link>
                                <button
                                  onClick={() => {
                                    addToCart({
                                      id: product.id, productId: product.id, name: product.title || "Exclusive Silhouette",
                                      price: finalPrice, image: product.images?.[0] || "", size: "Standard", shade: "Default",
                                      quantity: 1, brandName: product.brandName || "Harisha Designers"
                                    });
                                    setSearchQuery(""); 
                                  }}
                                  className="flex-1 py-2.5 text-center text-[9px] font-bold uppercase tracking-[0.2em] bg-[#0A0A0A] text-[#FAFAFA] hover:bg-[#1A1A1A] transition-colors rounded-sm"
                                >
                                  Add to Bag
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-10 text-center flex flex-col items-center gap-3">
                        <Search size={24} className="text-[#0A0A0A]/20 mb-2" strokeWidth={1.5} />
                        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">No Results Found</span>
                        <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#0A0A0A]/40">Try adjusting your search terms</span>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* DESKTOP ONLY BAG & WISHLIST */}
            <div className="hidden lg:flex items-center gap-4 lg:gap-5">
              <div className="w-[1px] h-3 bg-[#0A3622]/20 mx-1"></div>

              <motion.div initial="initial" whileHover="hover" whileTap="tap" className="flex items-center">
                <Link href="/bag" className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0F1C16] cursor-pointer hover:text-[#0A3622] transition-colors flex items-center gap-1.5 ml-1">
                  <motion.div variants={{ hover: { scale: 1.15, y: -2, rotate: -10 }, tap: { scale: 0.7, y: 4, rotate: 15 } }}>
                    <ShoppingBag size={13} strokeWidth={2.5} />
                  </motion.div>
                  Bag ({cartCount})
                </Link>
              </motion.div>

              <div className="w-[1px] h-3 bg-[#0A3622]/20 mx-1"></div>

              <motion.div initial="initial" whileHover="hover" whileTap="tap" className="flex items-center">
                <Link href="/account/wishlist" className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0F1C16] cursor-pointer hover:text-[#0A3622] transition-colors flex items-center gap-1.5">
                  <motion.div variants={{ hover: { scale: 1.25, y: -1 }, tap: { scale: 0.6, y: 2 } }}>
                    <Heart size={13} strokeWidth={2.5} />
                  </motion.div>
                  Wishlist ({wishlistCount})
                </Link>
              </motion.div>

              <div className="w-[1px] h-3 bg-[#0A3622]/20 mx-1"></div>
            </div>

            {/* PROFILE ICON (VISIBLE ON ALL SCREENS) */}
            <div className="flex-shrink-0 flex items-center">
              {isAuthLoading ? (
                <div className="w-9 h-9 bg-[#0A3622]/10 animate-pulse rounded-full"></div>
              ) : user ? (
                <div className="relative">
                  <motion.div 
                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    onClick={() => { setIsProfileOpen(!isProfileOpen); setActiveMenu(null); }}
                    className="w-9 h-9 rounded-full bg-[#0A3622] flex items-center justify-center shadow-[0_4px_10px_rgb(10,54,34,0.3)] cursor-pointer border border-[#0A3622]/20"
                  >
                    <span className="text-[#FAFAFA] text-[11px] font-bold uppercase tracking-wider">
                      {getInitials(clientName, user.email)}
                    </span>
                  </motion.div>

                  <div className={`absolute right-0 top-14 w-64 sm:w-72 bg-[#FDFDFB] border border-[#0A3622]/10 shadow-[0_30px_60px_rgba(10,54,34,0.1)] rounded-sm transition-all duration-300 ease-out z-50 overflow-hidden ${isProfileOpen ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-2 pointer-events-none"}`}>
                    <div className="p-5 sm:p-6 border-b border-[#0A3622]/10 bg-white">
                      <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#0F1C16] truncate">{clientName || "Client"}</p>
                      <p className="text-[10px] text-[#0F1C16]/50 truncate mt-1.5 tracking-widest lowercase">{user.email}</p>
                    </div>
                    <div className="flex flex-col py-2">
                      {[
                        { name: "My Account", path: "/account" }, { name: "Returns", path: "/account/returns" },
                        { name: "Wishlist", path: "/account/wishlist" }, { name: "My Coupons", path: "/account/coupons" },
                        { name: "My Reviews", path: "/account/reviews" }, { name: "Client Care", path: "/account/support" },
                        { name: "Address Book", path: "/account/addresses" }, { name: "Order History", path: "/account/orders" },
                        { name: "Custom Designs", path: "/account/custom-designs" },
                      ].map((item) => (
                        <Link key={item.name} href={item.path} onClick={closeProfileMenu} className="px-6 py-3 sm:py-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F1C16]/70 hover:text-[#0A3622] hover:bg-[#0A3622]/5 transition-colors">
                          {item.name}
                        </Link>
                      ))}
                      <div className="h-[1px] bg-[#0A3622]/10 my-2"></div>
                      <button onClick={handleSecureLogout} className="px-6 py-3.5 text-left text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F1C16]/70 hover:text-red-700 hover:bg-red-50 transition-colors">
                        Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* DESKTOP LOGIN/SIGNUP (Now With Icon) */}
                  <div className="hidden lg:flex items-center gap-3 ml-1">
                    <motion.div initial="initial" whileHover="hover" whileTap="tap" className="flex items-center">
                      <Link href="/login" className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0F1C16] cursor-pointer hover:text-[#0A3622] transition-colors flex items-center gap-1.5">
                        <motion.div variants={{ hover: { scale: 1.15, y: -2, rotate: 0 }, tap: { scale: 0.7, y: 2 } }}>
                          <User size={13} strokeWidth={2.5} />
                        </motion.div>
                        Login
                      </Link>
                    </motion.div>
                    <Link href="/signup" className="text-[10px] font-bold uppercase tracking-[0.2em] px-4 py-2 border border-[#0A3622] text-[#0A3622] hover:bg-[#0A3622] hover:text-[#FAFAFA] transition-all duration-300 rounded-sm cursor-pointer shadow-sm">
                      Sign Up
                    </Link>
                  </div>
                  
                  {/* MOBILE LOGIN/SIGNUP DROPDOWN */}
                  <div className="lg:hidden relative">
                    <button 
                      onClick={() => { setIsProfileOpen(!isProfileOpen); setActiveMenu(null); }}
                      className="w-9 h-9 rounded-full bg-[#0A3622]/5 flex items-center justify-center text-[#0A3622] hover:bg-[#0A3622]/10 transition-colors"
                    >
                      <User size={16} strokeWidth={2} />
                    </button>

                    <div className={`absolute right-0 top-14 w-48 bg-[#FDFDFB] border border-[#0A3622]/10 shadow-[0_30px_60px_rgba(10,54,34,0.1)] rounded-sm transition-all duration-300 ease-out z-50 overflow-hidden ${isProfileOpen ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-2 pointer-events-none"}`}>
                      <div className="flex flex-col py-2">
                        <Link href="/login" onClick={closeProfileMenu} className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F1C16]/70 hover:text-[#0A3622] hover:bg-[#0A3622]/5 transition-colors">
                          Login
                        </Link>
                        <div className="h-[1px] bg-[#0A3622]/10 my-1 mx-4"></div>
                        <Link href="/signup" onClick={closeProfileMenu} className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F1C16]/70 hover:text-[#0A3622] hover:bg-[#0A3622]/5 transition-colors">
                          Sign Up
                        </Link>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

          </div>
        </nav>

        {/* --- INFINITE MARQUEE LOOP --- */}
        <div className="relative z-10 w-full h-10 bg-[#0F1C16]/15 backdrop-blur-lg shadow-sm flex overflow-hidden border-t border-[#0A3622]/10 group">
          <div className="flex items-center animate-marquee whitespace-nowrap shrink-0 group-hover:[animation-play-state:paused]">
            {[...Array(20)].map((_, groupIndex) => (
              <div key={`track1-${groupIndex}`} className="flex items-center shrink-0">
                {marqueeUpdates.map((text, idx) => (
                  <div key={`t1-${groupIndex}-${idx}`} className="flex items-center shrink-0">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A3622]/90 cursor-default">{text}</span>
                    <div className="w-1 h-1 rounded-full bg-[#0A3622]/30 mx-8 shrink-0"></div>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="flex items-center animate-marquee whitespace-nowrap shrink-0 group-hover:[animation-play-state:paused]" aria-hidden="true">
            {[...Array(20)].map((_, groupIndex) => (
              <div key={`track2-${groupIndex}`} className="flex items-center shrink-0">
                {marqueeUpdates.map((text, idx) => (
                  <div key={`t2-${groupIndex}-${idx}`} className="flex items-center shrink-0">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A3622]/90 cursor-default">{text}</span>
                    <div className="w-1 h-1 rounded-full bg-[#0A3622]/30 mx-8 shrink-0"></div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <style dangerouslySetInnerHTML={{__html: `
            @keyframes marquee-scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-100%); } }
            .animate-marquee { animation: marquee-scroll 120s linear infinite; }
            .custom-scrollbar::-webkit-scrollbar { width: 4px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: #FAFAFA; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E5E5; border-radius: 4px; }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #CCCCCC; }
            .dropdown-anchor > div { position: absolute !important; top: 100% !important; left: -32px !important; translate: 0 0 !important; margin-left: 0 !important; }
            
            /* DYNAMIC SAFE AREA PADDING FOR MOBILE BOTTOM BAR */
            @media (max-width: 1024px) { body { padding-bottom: calc(env(safe-area-inset-bottom, 20px) + 70px); } }
          `}} />
        </div>
      </header>

      {/* GLOBAL PERMANENT SPACER */}
      <div className="w-full h-[120px] lg:h-[136px]" aria-hidden="true" />

      {/* =========================================
          APPLE APP STORE STYLE MOBILE BOTTOM BAR 
          ========================================= */}
      <div className="lg:hidden fixed bottom-0 left-0 w-full bg-white/90 backdrop-blur-xl border-t border-[#0A0A0A]/10 z-[100] pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-between px-2 sm:px-6 h-[70px]">
          
          <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className={`flex flex-col items-center justify-center gap-1.5 w-16 transition-colors ${pathname === '/' ? 'text-[#0A3622]' : 'text-[#0A0A0A]/50 hover:text-[#0A3622]'}`}>
            <Home size={22} strokeWidth={pathname === '/' ? 2.5 : 1.5} />
            <span className="text-[8px] font-bold uppercase tracking-widest">Home</span>
          </Link>

          <button onClick={() => setIsMobileMenuOpen(true)} className={`flex flex-col items-center justify-center gap-1.5 w-16 transition-colors ${isMobileMenuOpen ? 'text-[#0A3622]' : 'text-[#0A0A0A]/50 hover:text-[#0A3622]'}`}>
            <Grid size={22} strokeWidth={isMobileMenuOpen ? 2.5 : 1.5} />
            <span className="text-[8px] font-bold uppercase tracking-widest">Shop</span>
          </button>

          <Link href="/account/wishlist" onClick={() => setIsMobileMenuOpen(false)} className={`flex flex-col items-center justify-center gap-1.5 w-16 relative transition-colors ${pathname === '/account/wishlist' ? 'text-[#0A3622]' : 'text-[#0A0A0A]/50 hover:text-[#0A3622]'}`}>
            <Heart size={22} strokeWidth={pathname === '/account/wishlist' ? 2.5 : 1.5} />
            {wishlistCount > 0 && (
              <span className="absolute top-0 right-2 sm:right-3 w-[14px] h-[14px] bg-[#0A3622] text-white text-[8px] font-bold flex items-center justify-center rounded-full shadow-md">{wishlistCount}</span>
            )}
            <span className="text-[8px] font-bold uppercase tracking-widest">Wishlist</span>
          </Link>

          <Link href="/bag" onClick={() => setIsMobileMenuOpen(false)} className={`flex flex-col items-center justify-center gap-1.5 w-16 relative transition-colors ${pathname === '/bag' ? 'text-[#0A3622]' : 'text-[#0A0A0A]/50 hover:text-[#0A3622]'}`}>
            <ShoppingBag size={22} strokeWidth={pathname === '/bag' ? 2.5 : 1.5} />
            {cartCount > 0 && (
              <span className="absolute top-0 right-2 sm:right-3 w-[14px] h-[14px] bg-[#F2A900] text-white text-[8px] font-bold flex items-center justify-center rounded-full shadow-md">{cartCount}</span>
            )}
            <span className="text-[8px] font-bold uppercase tracking-widest">Bag</span>
          </Link>

          <Link href="/book-consult" onClick={() => setIsMobileMenuOpen(false)} className={`flex flex-col items-center justify-center gap-1.5 w-16 transition-colors ${pathname === '/book-consult' ? 'text-[#0A3622]' : 'text-[#0A0A0A]/50 hover:text-[#0A3622]'}`}>
            <Calendar size={22} strokeWidth={pathname === '/book-consult' ? 2.5 : 1.5} />
            <span className="text-[8px] font-bold uppercase tracking-widest">Consult</span>
          </Link>

        </div>
      </div>

      {/* =========================================
          SLIDE-UP MOBILE CATEGORY MENU 
          ========================================= */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 250 }}
            className="lg:hidden fixed inset-0 z-[110] bg-[#FAFAFA] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 h-20 border-b border-[#0A0A0A]/10 bg-white shrink-0">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Explore Collections</span>
              <button onClick={() => setIsMobileMenuOpen(false)} className="w-8 h-8 flex items-center justify-center bg-[#0A0A0A]/5 hover:bg-[#0A0A0A]/10 rounded-full transition-colors">
                <X size={16} className="text-[#0A0A0A]" />
              </button>
            </div>
            
            {/* Dynamic Mobile Menu List */}
            <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col gap-8 pb-[100px] custom-scrollbar">
              {finalMenus.map((menu, i) => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 + 0.1 }}
                  key={menu.key} 
                  className="flex flex-col border-b border-[#0A0A0A]/10 pb-6"
                >
                  <span className="text-2xl font-light tracking-[0.1em] text-[#0A0A0A] uppercase mb-4">{menu.title}</span>
                  <Link href={`/${menu.key}`} onClick={() => setIsMobileMenuOpen(false)} className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A3622] flex items-center gap-2 w-max">
                    View Entire Collection <span className="text-lg leading-none">&rarr;</span>
                  </Link>
                </motion.div>
              ))}
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-4"
              >
                <Link href="/book-consult" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center justify-center gap-3 w-full py-5 bg-[#0A3622] text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded-sm shadow-xl shadow-[#0A3622]/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  Book Bridal Consultation
                </Link>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}