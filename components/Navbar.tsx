"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Loader2, Heart, ShoppingBag, Home, Grid, User, X, Calendar } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";

// --- FIREBASE IMPORTS ---
import { User as FirebaseUser, signOut } from "firebase/auth";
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
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] border-b border-[#0A0A0A]/10 pb-3">
            {colName}
          </h3>
          <ul className="flex flex-col gap-3.5">
            {Array.isArray(items) && items.map((item, idx) => {
              // FIX: Route Studio items properly based on the folder structure
              const isStudio = deptKey === 'studio';
              const href = isStudio 
                ? `/studio/${formatUrl(colName)}/${formatUrl(item)}` 
                : `/shop/${deptKey}/${formatUrl(item)}`;

              return (
                <li key={idx}>
                  <Link
                    href={href}
                    onClick={closeMenu}
                    className="text-[13px] font-medium text-[#0A0A0A]/70 hover:text-[#0A3622] hover:translate-x-1 transition-all block py-0.5"
                  >
                    {item}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </motion.div>
  );
};

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname(); 
  
  // --- HYDRATION LOCK ---
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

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
  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  // --- SEARCH STATES ---
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasFetchedProducts, setHasFetchedProducts] = useState(false);
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] = useState(false);

  // --- FETCH DYNAMIC DEPARTMENTS ---
  useEffect(() => {
    let unsubscribe: () => void = () => {};

    const setupStructureListener = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        unsubscribe = onSnapshot(doc(db, "settings", "product_structure"), (docSnap) => {
          if (docSnap.exists()) {
            setNavStructure(docSnap.data());
          }
        });
      } catch (error) {
        console.error("Error setting up product structure listener:", error);
      }
    };

    setupStructureListener();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const dynamicMenus = navStructure ? Object.entries(navStructure).map(([key, val]: any) => ({
    key, title: val.title || key.toUpperCase(), columns: val.columns || {}
  })) : [
    { key: 'women', title: 'WOMEN', columns: {} }, { key: 'men', title: 'MEN', columns: {} },
    { key: 'kids', title: 'KIDS', columns: {} }, { key: 'designer', title: 'DESIGNER', columns: {} },
    { key: 'accessories', title: 'ACCESSORIES', columns: {} }
  ];

  // FIX: Inject default columns for Studio so the dropdown always appears
  const defaultStudioColumns = {
    "Client Care": ["Alterations Policy", "Bespoke FAQ", "Contact Atelier", "Garment Care Guide"],
    "Lookbooks": ["Bridal Archive", "Editorial Campaigns", "Runway Highlights", "Spring Summer 26"],
    "The Process": ["Fabric Sourcing", "Hand Embroidery", "Sketch to Reality", "The Fitting Room"],
    "Virtual Atelier": ["Book Consultation", "Digital Measurements", "Style Profile", "Stylist Chat"]
  };

  const finalMenus = [...dynamicMenus];
  const studioIndex = finalMenus.findIndex(m => m.key === 'studio');

  if (studioIndex === -1) {
    finalMenus.push({ key: 'studio', title: 'STUDIO', columns: defaultStudioColumns });
  } else if (!finalMenus[studioIndex].columns || Object.keys(finalMenus[studioIndex].columns).length === 0) {
    finalMenus[studioIndex].columns = defaultStudioColumns;
  }

  const categoryOrder: Record<string, number> = { women: 1, men: 2, kids: 3, designer: 4, studio: 5, accessories: 6 };

  finalMenus.sort((a, b) => {
    const weightA = categoryOrder[a.key] || 999;
    const weightB = categoryOrder[b.key] || 999;
    if (weightA !== weightB) return weightA - weightB;
    return a.title.localeCompare(b.title);
  });

  // --- THE FIX: BULLETPROOF SECURE LOGOUT LOGIC ---
  const handleSecureLogout = async () => {
    try {
      setIsProfileOpen(false);
      const firebaseModule = await import("@/lib/firebase") as any;
      const auth = firebaseModule.auth;

      // 1. Destroy the Firebase session securely
      await signOut(auth);
      
      // 2. Annihilate local browser storage to kill ghost sessions
      localStorage.clear();
      sessionStorage.clear();
      document.cookie.split(";").forEach((c) => {
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });
      
      // 3. Wipe the Next.js router cache
      router.refresh(); 
      
      // 4. Safely redirect
      router.push("/login");
    } catch (error) {
      console.error("Secure logout failed:", error);
    }
  };

  const handleSearchFocus = async () => {
    if (!hasFetchedProducts) {
      setIsSearching(true);
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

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
    let unsubscribe: () => void = () => {};

    const setupAnnouncementListener = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        unsubscribe = onSnapshot(doc(db, "settings", "announcement"), (docSnap) => {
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
      } catch (error) {
        console.error("Error setting up announcement listener:", error);
      }
    };

    setupAnnouncementListener();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  useEffect(() => {
    let unsubscribeAuth: () => void = () => {};

    const setupAuthListener = async () => {
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const auth = firebaseModule.auth;
        const db = firebaseModule.db;

        const { onAuthStateChanged } = await import("firebase/auth");

        // Wait for Firebase to properly read IndexedDB before deciding
        if (typeof auth.authStateReady === 'function') {
          await auth.authStateReady();
        }

        unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
          const isAdminSession = firebaseModule.isAdminUser
            ? firebaseModule.isAdminUser(currentUser)
            : currentUser?.email?.trim().toLowerCase() === "support@harishadesigners.com";

          // Never display the internal System Admin session as a logged-in storefront customer
          if (!currentUser || currentUser.isAnonymous || isAdminSession) {
            setUser(null);
            setClientName("");
            setIsAuthLoading(false);
            return;
          }

          setUser(currentUser);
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
          setIsAuthLoading(false);
        });
      } catch (error) {
        console.error("Error setting up auth listener:", error);
        setIsAuthLoading(false);
      }
    };

    setupAuthListener();
    return () => {
      if (unsubscribeAuth) unsubscribeAuth();
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
        setIsProfileOpen(false);
      }
      if (
        searchRef.current && !searchRef.current.contains(event.target as Node) &&
        mobileSearchRef.current && !mobileSearchRef.current.contains(event.target as Node)
      ) {
        setSearchQuery(""); 
        setIsSearchDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
      <header ref={navRef} className="fixed top-0 left-0 w-full z-50 flex flex-col shadow-[0_4px_20px_rgb(10,54,34,0.02)]">
        
        {/* SAFE FLEX GRID NAVBAR */}
        <nav className="relative z-20 w-full flex items-center justify-between px-3 sm:px-6 lg:px-8 2xl:px-12 h-16 sm:h-20 lg:h-24 bg-white/95 backdrop-blur-xl gap-3 lg:gap-6 transition-all">
          
          {/* =========================================
              ZONE 1: LOGO
              ========================================= */}
          <div className="flex-shrink-0 flex items-center h-full z-20">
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
                  className="object-contain h-[40px] sm:h-[50px] lg:h-[65px] 2xl:h-[80px] w-auto mix-blend-multiply transition-all"
                />
              </motion.div>
            </Link>
          </div>

          {/* =========================================
              ZONE 2: MOBILE & TABLET SEARCH BAR (< 1024px)
              ========================================= */}
          <div className="flex lg:hidden flex-1 relative items-center mx-2 sm:mx-4" ref={mobileSearchRef}>
            <Search size={14} strokeWidth={2.5} className="absolute left-3.5 text-[#0F1C16]/40 z-10 w-[14px] h-[14px]" />
            <input 
              type="text" 
              placeholder="Search" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={handleSearchFocus}
              className="w-full bg-[#0A3622]/[0.03] text-xs tracking-wide text-[#0F1C16] placeholder-[#0F1C16]/40 py-2.5 pl-9 pr-4 rounded-full outline-none focus:bg-[#0A3622]/[0.08]"
            />
          </div>

          {/* =========================================
              ZONE 3: LAPTOP & DESKTOP NAVIGATION
              ========================================= */}
          <div className="hidden lg:flex flex-1 items-center justify-start 2xl:justify-center h-full min-w-0">
            <div className="flex items-center justify-between 2xl:justify-center w-full max-w-[700px] xl:max-w-[850px] 2xl:w-auto 2xl:max-w-none gap-2 xl:gap-4 2xl:gap-10 h-full">
              
              <div className="h-full flex items-center py-4">
                <Link href="/" className="text-[10px] xl:text-[11px] 2xl:text-xs font-bold uppercase tracking-[0.15em] 2xl:tracking-[0.2em] text-[#0F1C16] hover:text-[#0A3622] transition-colors cursor-pointer whitespace-nowrap">
                  Home
                </Link>
              </div>
              
              {finalMenus.map((menu) => (
                <div key={menu.key} className={`relative h-full flex items-center py-4 dropdown-anchor`}>
                  <button 
                    type="button"
                    onClick={() => handleToggle(menu.key)}
                    className={`text-[10px] xl:text-[11px] 2xl:text-xs font-bold uppercase tracking-[0.15em] 2xl:tracking-[0.2em] transition-colors whitespace-nowrap ${activeMenu === menu.key ? "text-[#0A3622]" : "text-[#0F1C16]/60 hover:text-[#0A3622]"}`}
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
                <Link href="/book-consult" className="text-[10px] xl:text-[11px] 2xl:text-xs font-bold uppercase tracking-[0.15em] 2xl:tracking-[0.2em] text-[#0A3622] hover:text-[#0F1C16] transition-colors flex items-center gap-1.5 xl:gap-2 whitespace-nowrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0A3622] animate-pulse" />
                  Book Consult
                </Link>
              </div>
            </div>
          </div>

          {/* =========================================
              ZONE 4: UTILITIES, SEARCH, & ICONS (RIGHT)
              ========================================= */}
          <div className="flex-shrink-0 flex items-center justify-end z-20 gap-4 xl:gap-6">
            
            {/* SEARCH COMPONENT WRAPPER */}
            <div className="flex items-center" ref={searchRef}>
              
              {/* BIG SCREENS (>1536px): Visible Search Box */}
              <div className="hidden 2xl:block relative w-[260px]">
                <Search size={14} strokeWidth={2.5} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0F1C16]/40 z-10" />
                <input 
                  type="text" 
                  placeholder="Search" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={handleSearchFocus}
                  className="w-full bg-[#0A3622]/[0.03] hover:bg-[#0A3622]/[0.06] text-xs tracking-wide text-[#0F1C16] placeholder-[#0F1C16]/40 py-2.5 pl-10 pr-5 rounded-full outline-none focus:bg-[#0A3622]/[0.08] transition-colors"
                />
              </div>

              {/* LAPTOPS (1024-1535px): Stacked Search Icon */}
              <button 
                className="hidden lg:flex 2xl:hidden flex-col items-center justify-center gap-1 text-[#0F1C16] hover:text-[#0A3622] transition-colors"
                onClick={() => { setIsSearchDropdownOpen(!isSearchDropdownOpen); handleSearchFocus(); }}
              >
                <Search strokeWidth={2.5} className="w-[18px] h-[18px] xl:w-[20px] xl:h-[20px]" />
                <span className="text-[8px] xl:text-[9px] font-bold uppercase tracking-widest whitespace-nowrap">Search</span>
              </button>

              {/* UNIVERSAL SEARCH DROPDOWN */}
              <AnimatePresence>
                {(isSearchDropdownOpen || (searchQuery.trim().length > 0 && searchResults.length > 0)) && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="fixed top-[72px] sm:top-[88px] lg:top-[96px] 2xl:absolute 2xl:top-[120%] left-1/2 -translate-x-1/2 2xl:left-auto 2xl:-translate-x-0 2xl:right-0 mt-0 2xl:mt-4 w-[94vw] sm:w-[400px] lg:w-[480px] max-h-[75vh] overflow-y-auto bg-white border border-[#0A0A0A]/10 shadow-[0_40px_80px_rgba(10,54,34,0.15)] rounded-sm z-[100] flex flex-col custom-scrollbar"
                  >
                    <div className="hidden lg:block 2xl:hidden p-4 border-b border-[#0A0A0A]/5 bg-[#FAF8F5]">
                      <div className="relative flex items-center">
                        <Search size={14} strokeWidth={2} className="absolute left-3 text-[#0A0A0A]/40" />
                        <input 
                          autoFocus
                          type="text" 
                          placeholder="Search Atelier..." 
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-white border border-[#0A0A0A]/10 py-2.5 pl-9 pr-4 rounded-sm text-xs outline-none focus:border-[#0A3622] transition-colors"
                        />
                      </div>
                    </div>

                    {isSearching ? (
                      <div className="p-10 flex flex-col items-center justify-center gap-4 text-[#0A0A0A]/40">
                        <Loader2 size={20} className="animate-spin" />
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Searching Atelier...</span>
                      </div>
                    ) : searchResults.length > 0 ? (
                      <div className="flex flex-col">
                        <div className="px-5 py-4 bg-[#FAF8F5] border-b border-[#0A0A0A]/5 sticky top-0 z-10">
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
                                <Link href={`/product/${product.id}`} onClick={() => { setSearchQuery(""); setIsSearchDropdownOpen(false); }} className="flex-1 py-2.5 text-center text-[9px] font-bold uppercase tracking-[0.2em] border border-[#0A0A0A] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FAF8F5] transition-colors rounded-sm">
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
                                    setIsSearchDropdownOpen(false);
                                  }}
                                  className="flex-1 py-2.5 text-center text-[9px] font-bold uppercase tracking-[0.2em] bg-[#0A0A0A] text-[#FAF8F5] hover:bg-[#1A1A1A] transition-colors rounded-sm"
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

            {/* LAPTOP STACKED ICONS & BIG SCREEN HORIZONTAL ICONS */}
            <div className="hidden lg:flex shrink-0 items-center gap-4 xl:gap-6 lg:pl-4 xl:pl-6 lg:border-l border-[#0A3622]/10 2xl:border-none 2xl:pl-0 2xl:ml-4">
              
              {/* WISHLIST */}
              <Link href="/account/wishlist" className="flex flex-col 2xl:flex-row items-center justify-center gap-1 2xl:gap-1.5 text-[#0F1C16] hover:text-[#0A3622] transition-colors group">
                <div className="relative">
                  <motion.div variants={{ hover: { scale: 1.15, y: -2 }, tap: { scale: 0.8, y: 2 } }} initial="initial" whileHover="hover" whileTap="tap">
                    <Heart strokeWidth={2.5} className="w-[18px] h-[18px] xl:w-[20px] xl:h-[20px] 2xl:w-[14px] 2xl:h-[14px]" />
                  </motion.div>
                  {isMounted && wishlistCount > 0 && (
                    <span className="2xl:hidden absolute -top-1.5 -right-2 w-[14px] h-[14px] bg-[#0A3622] text-white text-[8px] font-bold flex items-center justify-center rounded-full shadow-md">
                      {wishlistCount}
                    </span>
                  )}
                </div>
                <span className="text-[8px] xl:text-[9px] 2xl:text-[11px] font-bold uppercase tracking-widest 2xl:tracking-[0.2em] whitespace-nowrap mt-0.5 2xl:mt-0">
                  <span className="2xl:hidden">Wishlist</span>
                  <span className="hidden 2xl:inline">Wishlist ({isMounted ? wishlistCount : 0})</span>
                </span>
              </Link>

              <div className="hidden 2xl:block w-[1px] h-3 bg-[#0A3622]/20 mx-1"></div>

              {/* BAG */}
              <Link href="/bag" className="flex flex-col 2xl:flex-row items-center justify-center gap-1 2xl:gap-1.5 text-[#0F1C16] hover:text-[#0A3622] transition-colors group">
                <div className="relative">
                  <motion.div variants={{ hover: { scale: 1.15, y: -2 }, tap: { scale: 0.8, y: 2 } }} initial="initial" whileHover="hover" whileTap="tap">
                    <ShoppingBag strokeWidth={2.5} className="w-[18px] h-[18px] xl:w-[20px] xl:h-[20px] 2xl:w-[14px] 2xl:h-[14px]" />
                  </motion.div>
                  {isMounted && cartCount > 0 && (
                    <span className="2xl:hidden absolute -top-1.5 -right-2 w-[14px] h-[14px] bg-[#F2A900] text-white text-[8px] font-bold flex items-center justify-center rounded-full shadow-md">
                      {cartCount}
                    </span>
                  )}
                </div>
                <span className="text-[8px] xl:text-[9px] 2xl:text-[11px] font-bold uppercase tracking-widest 2xl:tracking-[0.2em] whitespace-nowrap mt-0.5 2xl:mt-0">
                  <span className="2xl:hidden">Bag</span>
                  <span className="hidden 2xl:inline">Bag ({isMounted ? cartCount : 0})</span>
                </span>
              </Link>

              <div className="hidden 2xl:block w-[1px] h-3 bg-[#0A3622]/20 mx-1"></div>
            </div>

            {/* PROFILE ICON / AUTH */}
            <div className="flex-shrink-0 flex items-center ml-0 lg:ml-4 xl:ml-6 2xl:ml-0">
              {!isMounted || isAuthLoading ? (
                <div className="w-[28px] h-[28px] sm:w-[32px] sm:h-[32px] lg:w-[20px] lg:h-[20px] xl:w-[24px] xl:h-[24px] 2xl:w-9 2xl:h-9 bg-[#0A3622]/10 animate-pulse rounded-full"></div>
              ) : user && !user.isAnonymous ? (
                
                <div className="relative flex flex-col 2xl:flex-row items-center justify-center gap-1 cursor-pointer text-[#0F1C16] hover:text-[#0A3622] group" onClick={() => { setIsProfileOpen(!isProfileOpen); setActiveMenu(null); setIsSearchDropdownOpen(false); }}>
                  <motion.div variants={{ hover: { scale: 1.05 }, tap: { scale: 0.95 } }} initial="initial" whileHover="hover" whileTap="tap">
                    <div className="w-[28px] h-[28px] sm:w-[32px] sm:h-[32px] lg:w-[20px] lg:h-[20px] xl:w-[24px] xl:h-[24px] 2xl:w-9 2xl:h-9 rounded-full bg-[#0A3622] flex items-center justify-center shadow-md 2xl:shadow-[0_4px_10px_rgb(10,54,34,0.3)] border border-[#0A3622]/20">
                      <span className="text-[#FAF8F5] text-[10px] sm:text-[12px] lg:text-[8px] xl:text-[9px] 2xl:text-[11px] font-bold uppercase tracking-wider leading-none mb-[1px] 2xl:mb-0">
                        {getInitials(clientName, user.email)}
                      </span>
                    </div>
                  </motion.div>
                  
                  <span className="hidden lg:block 2xl:hidden text-[7px] xl:text-[8px] font-bold uppercase tracking-widest whitespace-nowrap mt-0.5">Profile</span>

                  <div className={`absolute right-0 top-[120%] lg:top-12 xl:top-14 w-64 sm:w-72 bg-[#FDFDFB] border border-[#0A3622]/10 shadow-[0_30px_60px_rgba(10,54,34,0.1)] rounded-sm transition-all duration-300 ease-out z-50 overflow-hidden ${isProfileOpen ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-2 pointer-events-none"}`}>
                    <div className="p-5 sm:p-6 border-b border-[#0A3622]/10 bg-white">
                      <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#0F1C16] truncate text-left">{clientName || "Client"}</p>
                      <p className="text-[10px] text-[#0F1C16]/50 truncate mt-1.5 tracking-widest lowercase text-left">{user.email}</p>
                    </div>
                    <div className="flex flex-col py-2">
                      {[
                        { name: "My Account", path: "/account" }, { name: "Returns", path: "/account/returns" },
                        { name: "Wishlist", path: "/account/wishlist" }, { name: "My Coupons", path: "/account/coupons" },
                        { name: "My Reviews", path: "/account/reviews" }, { name: "Client Care", path: "/account/support" },
                        { name: "Address Book", path: "/account/addresses" }, { name: "Order History", path: "/account/orders" },
                        { name: "Custom Designs", path: "/account/custom-designs" },
                      ].map((item) => (
                        <Link key={item.name} href={item.path} onClick={closeProfileMenu} className="px-6 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F1C16]/70 hover:text-[#0A3622] hover:bg-[#0A3622]/5 transition-colors text-left whitespace-nowrap">
                          {item.name}
                        </Link>
                      ))}
                      <div className="h-[1px] bg-[#0A3622]/10 my-2"></div>
                      <button onClick={handleSecureLogout} className="px-6 py-3 text-left text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F1C16]/70 hover:text-red-700 hover:bg-red-50 transition-colors whitespace-nowrap">
                        Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex 2xl:hidden relative flex-col items-center justify-center gap-1 cursor-pointer text-[#0F1C16] hover:text-[#0A3622] group" onClick={() => { setIsProfileOpen(!isProfileOpen); setActiveMenu(null); setIsSearchDropdownOpen(false); }}>
                    <div className="w-[28px] h-[28px] sm:w-[32px] sm:h-[32px] lg:w-auto lg:h-auto rounded-full bg-[#0A3622]/5 lg:bg-transparent flex items-center justify-center">
                      <User strokeWidth={2.5} className="w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] lg:w-[18px] lg:h-[18px] xl:w-[20px] xl:h-[20px]" />
                    </div>
                    
                    <span className="hidden lg:block text-[7px] xl:text-[8px] font-bold uppercase tracking-widest whitespace-nowrap mt-0.5">Login</span>

                    <div className={`absolute right-0 top-[120%] lg:top-12 xl:top-14 w-56 sm:w-64 bg-[#FDFDFB] border border-[#0A3622]/10 shadow-[0_30px_60px_rgba(10,54,34,0.1)] rounded-sm transition-all duration-300 ease-out z-50 overflow-hidden ${isProfileOpen ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-2 pointer-events-none"}`}>
                      <div className="flex flex-col py-2">
                        <Link href="/login" onClick={closeProfileMenu} className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F1C16]/70 hover:text-[#0A3622] hover:bg-[#0A3622]/5 transition-colors text-left whitespace-nowrap">
                          Login
                        </Link>
                        <div className="h-[1px] bg-[#0A3622]/10 my-1 mx-4"></div>
                        <Link href="/signup" onClick={closeProfileMenu} className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F1C16]/70 hover:text-[#0A3622] hover:bg-[#0A3622]/5 transition-colors text-left whitespace-nowrap">
                          Sign Up
                        </Link>
                      </div>
                    </div>
                  </div>

                  <div className="hidden 2xl:flex items-center gap-3 shrink-0">
                    <Link href="/login" className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0F1C16] cursor-pointer hover:text-[#0A3622] transition-colors flex items-center gap-1.5 whitespace-nowrap">
                      <User size={13} strokeWidth={2.5} /> Login
                    </Link>
                    <Link href="/signup" className="text-[10px] font-bold uppercase tracking-[0.2em] px-4 py-2 border border-[#0A3622] text-[#0A3622] hover:bg-[#0A3622] hover:text-[#FAF8F5] transition-all duration-300 rounded-sm cursor-pointer shadow-sm whitespace-nowrap">
                      Sign Up
                    </Link>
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
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A3622]/90 cursor-default whitespace-nowrap">{text}</span>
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
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A3622]/90 cursor-default whitespace-nowrap">{text}</span>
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
            .custom-scrollbar::-webkit-scrollbar-track { background: #FAF8F5; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E5E5; border-radius: 4px; }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #CCCCCC; }
            .dropdown-anchor > div { position: absolute !important; top: 100% !important; left: -32px !important; translate: 0 0 !important; margin-left: 0 !important; }
            @media (max-width: 1024px) { body { padding-bottom: calc(env(safe-area-inset-bottom, 20px) + 70px); } }
          `}} />
        </div>
      </header>

      {/* GLOBAL PERMANENT SPACER */}
      <div className="w-full h-[104px] sm:h-[120px] lg:h-[136px]" aria-hidden="true" />

      {/* MOBILE BOTTOM BAR */}
      <div className="lg:hidden fixed bottom-0 left-0 w-full bg-white/90 backdrop-blur-xl border-t border-[#0A0A0A]/10 z-[100] pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-between px-2 sm:px-6 h-[70px]">
          
          <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className={`flex flex-col items-center justify-center gap-1.5 w-16 transition-colors ${pathname === '/' ? 'text-[#0A3622]' : 'text-[#0A0A0A]/50 hover:text-[#0A3622]'}`}>
            <Home size={22} strokeWidth={pathname === '/' ? 2.5 : 1.5} />
            <span className="text-[8px] font-bold uppercase tracking-widest whitespace-nowrap">Home</span>
          </Link>

          <button onClick={() => setIsMobileMenuOpen(true)} className={`flex flex-col items-center justify-center gap-1.5 w-16 transition-colors ${isMobileMenuOpen ? 'text-[#0A3622]' : 'text-[#0A0A0A]/50 hover:text-[#0A3622]'}`}>
            <Grid size={22} strokeWidth={isMobileMenuOpen ? 2.5 : 1.5} />
            <span className="text-[8px] font-bold uppercase tracking-widest whitespace-nowrap">Shop</span>
          </button>

          <Link href="/account/wishlist" onClick={() => setIsMobileMenuOpen(false)} className={`flex flex-col items-center justify-center gap-1.5 w-16 relative transition-colors ${pathname === '/account/wishlist' ? 'text-[#0A3622]' : 'text-[#0A0A0A]/50 hover:text-[#0A3622]'}`}>
            <Heart size={22} strokeWidth={pathname === '/account/wishlist' ? 2.5 : 1.5} />
            {isMounted && wishlistCount > 0 && (
              <span className="absolute top-0 right-2 sm:right-3 w-[14px] h-[14px] bg-[#0A3622] text-white text-[8px] font-bold flex items-center justify-center rounded-full shadow-md">{wishlistCount}</span>
            )}
            <span className="text-[8px] font-bold uppercase tracking-widest whitespace-nowrap">Wishlist</span>
          </Link>

          <Link href="/bag" onClick={() => setIsMobileMenuOpen(false)} className={`flex flex-col items-center justify-center gap-1.5 w-16 relative transition-colors ${pathname === '/bag' ? 'text-[#0A3622]' : 'text-[#0A0A0A]/50 hover:text-[#0A3622]'}`}>
            <ShoppingBag size={22} strokeWidth={pathname === '/bag' ? 2.5 : 1.5} />
            {isMounted && cartCount > 0 && (
              <span className="absolute top-0 right-2 sm:right-3 w-[14px] h-[14px] bg-[#F2A900] text-white text-[8px] font-bold flex items-center justify-center rounded-full shadow-md">{cartCount}</span>
            )}
            <span className="text-[8px] font-bold uppercase tracking-widest whitespace-nowrap">Bag</span>
          </Link>

          <Link href="/book-consult" onClick={() => setIsMobileMenuOpen(false)} className={`flex flex-col items-center justify-center gap-1.5 w-16 transition-colors ${pathname === '/book-consult' ? 'text-[#0A3622]' : 'text-[#0A0A0A]/50 hover:text-[#0A3622]'}`}>
            <Calendar size={22} strokeWidth={pathname === '/book-consult' ? 2.5 : 1.5} />
            <span className="text-[8px] font-bold uppercase tracking-widest whitespace-nowrap">Consult</span>
          </Link>

        </div>
      </div>

      {/* SLIDE-UP MOBILE CATEGORY MENU */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 250 }}
            className="lg:hidden fixed inset-0 z-[110] bg-[#FAF8F5] flex flex-col"
          >
            <div className="flex items-center justify-between px-6 h-20 border-b border-[#0A0A0A]/10 bg-white shrink-0">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] whitespace-nowrap">Explore Collections</span>
              <button onClick={() => setIsMobileMenuOpen(false)} className="w-8 h-8 flex items-center justify-center bg-[#0A0A0A]/5 hover:bg-[#0A0A0A]/10 rounded-full transition-colors shrink-0">
                <X size={16} className="text-[#0A0A0A]" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col gap-8 pb-[100px] custom-scrollbar">
              {finalMenus.map((menu, i) => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 + 0.1 }}
                  key={menu.key} 
                  className="flex flex-col border-b border-[#0A0A0A]/10 pb-6"
                >
                  <span className="text-2xl font-light tracking-[0.1em] text-[#0A0A0A] uppercase mb-4 whitespace-nowrap">{menu.title}</span>
                  <Link href={`/${menu.key}`} onClick={() => setIsMobileMenuOpen(false)} className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A3622] flex items-center gap-2 w-max whitespace-nowrap">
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
                <Link href="/book-consult" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center justify-center gap-3 w-full py-5 bg-[#0A3622] text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded-sm shadow-xl shadow-[#0A3622]/20 whitespace-nowrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse shrink-0" />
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