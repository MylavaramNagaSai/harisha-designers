"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, ChevronLeft, CheckCircle2, Lock, MapPin, Package, ShoppingBag, LocateFixed, Loader2, Sparkles } from "lucide-react";

// FIREBASE & CONTEXT (auth kept for client-side state listener, db dynamically imported)
import { auth } from "@/lib/firebase";
import { doc, getDoc, collection, getDocs, addDoc, setDoc, updateDoc, increment } from "firebase/firestore"; 
import { onAuthStateChanged, User } from "firebase/auth";
import { useCart } from "@/context/CartContext";

// --- UPDATED INTERFACES ---
interface Variant {
  colorName: string;
  colorHex: string;
  images: string[];
}

interface Product {
  id: string;
  title: string;
  brand?: string;
  brandName?: string; 
  images?: string[];
  variants?: Variant[];
  pricing?: { offerPrice: number; mrp?: number };
}

interface CheckoutItem {
  productId: string;
  title: string;
  brandName: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  image: string;
}

// 1. SAFE SCRIPT LOADER UTILITY
const loadScript = (src: string) => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // --- URL PARAMETERS (For "Buy Now") ---
  const itemId = searchParams.get("item");
  const selectedSize = searchParams.get("size");
  const selectedColor = searchParams.get("color"); 

  // --- GLOBAL CART (For "Bag Checkout") ---
  const { cartItems, cartTotal, isLoading: cartLoading, clearCart } = useCart();

  const [checkoutItems, setCheckoutItems] = useState<CheckoutItem[]>([]);
  const [subtotal, setSubtotal] = useState(0);

  const [user, setUser] = useState<User | null>(null);
  const [dbLoading, setDbLoading] = useState(true);
  
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [isCalculatingShipping, setIsCalculatingShipping] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [formData, setFormData] = useState({
    fullName: "", houseNumber: "", street: "", district: "", state: "", pincode: "", mobileNumber: ""
  });
  
  const [shippingCost, setShippingCost] = useState<number>(0);

  // --- ATELIER POINTS STATE ---
  const [availablePoints, setAvailablePoints] = useState(0);
  const [usePoints, setUsePoints] = useState(false);

  // --- 1. INITIALIZE AUTH, DB, ADDRESS & POINTS ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        const colorParam = selectedColor ? `&color=${selectedColor}` : "";
        const redirectItem = itemId ? `?item=${itemId}&size=${selectedSize}${colorParam}` : "";
        router.push(`/login?redirect=/checkout${redirectItem}`);
        return;
      }
      setUser(currentUser);

      try {
        // Dynamically import db to bypass strict static type checking
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        // Fetch User Address
        const addressesRef = collection(db, "users", currentUser.uid, "addresses");
        const addressSnap = await getDocs(addressesRef);
        
        if (!addressSnap.empty) {
          const addrData = addressSnap.docs[0].data();
          setFormData({
            fullName: addrData.fullName || "",
            houseNumber: addrData.houseNumber || "",
            street: addrData.street || "",
            district: addrData.district || addrData.mandal || "",
            state: addrData.state || "",
            pincode: addrData.pincode || "",
            mobileNumber: addrData.mobileNumber || ""
          });
        }

        // --- FETCH & CALCULATE MASTER POINTS WALLET (ONLINE + OFFLINE) ---
        let earned = 0;
        let spent = 0;
        
        // 1. Online Purchases
        const ordersRef = collection(db, "users", currentUser.uid, "orders");
        const ordersSnap = await getDocs(ordersRef);
        ordersSnap.forEach(doc => {
          const o = doc.data();
          if (o.status !== "Cancelled" && o.status !== "Return Approved" && o.status !== "Return Requested") {
            earned += Math.floor((o.totalAmount || 0) / 100);
          }
          if (o.pointsUsed) {
            spent += o.pointsUsed;
          }
        });

        // 2. Offline Redeemed Coupons (Admin Issued)
        const offlineCouponsRef = collection(db, "users", currentUser.uid, "redeemed_coupons");
        const offlineCouponsSnap = await getDocs(offlineCouponsRef);
        offlineCouponsSnap.forEach(doc => {
          earned += doc.data().pointsValue || 0;
        });

        setAvailablePoints(earned - spent);

        // If Buy Now: Fetch the specific product from DB
        if (itemId) {
          const productRef = doc(db, "products", itemId);
          const productSnap = await getDoc(productRef);
          
          if (productSnap.exists()) {
            const data = { id: productSnap.id, ...productSnap.data() } as Product;
            
            let displayImage = "https://placehold.co/600x800/eeeeee/cccccc?text=No+Image";
            if (selectedColor && data.variants) {
              const matchedVariant = data.variants.find((v) => v.colorName.toUpperCase() === selectedColor.toUpperCase());
              if (matchedVariant && matchedVariant.images.length > 0) displayImage = matchedVariant.images[0];
            } else if (data.variants && data.variants.length > 0) {
              displayImage = data.variants[0].images[0];
            } else if (data.images && data.images.length > 0) {
              displayImage = data.images[0];
            }

            setCheckoutItems([{
              productId: data.id,
              title: data.title,
              brandName: data.brandName || data.brand || "Harisha Designers",
              price: data.pricing?.offerPrice || 0,
              quantity: 1,
              size: selectedSize || "Standard",
              color: selectedColor || "Standard",
              image: displayImage
            }]);
            setSubtotal(data.pricing?.offerPrice || 0);
          }
        }
      } catch (error) {
        console.error("Error fetching checkout data:", error);
      } finally {
        setDbLoading(false);
      }
    });

    return () => unsubscribe();
  }, [itemId, router, selectedSize, selectedColor]);

  // --- 2. SYNC GLOBAL CART (If no item in URL) ---
  useEffect(() => {
    if (!itemId && !cartLoading) {
      if (cartItems.length > 0) {
        const mappedItems: CheckoutItem[] = cartItems.map(item => ({
          productId: item.productId,
          title: item.name,
          brandName: "Harisha Designers", 
          price: item.price,
          quantity: item.quantity,
          size: item.size || "Standard",
          color: item.shade || "Standard",
          image: item.image
        }));
        setCheckoutItems(mappedItems);
        setSubtotal(cartTotal);
      } else {
        setCheckoutItems([]);
        setSubtotal(0);
      }
    }
  }, [itemId, cartItems, cartLoading, cartTotal]);

  // --- 3. BULLETPROOF LIVE DELHIVERY API PRICING ---
  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      if (!formData.pincode || formData.pincode.length < 6) {
        setShippingCost(0);
        return;
      }
      
      setIsCalculatingShipping(true);
      
      try {
        const totalItemsCount = checkoutItems.reduce((acc, item) => acc + item.quantity, 0) || 1;
        const calculatedWeight = totalItemsCount * 200; 

        const res = await fetch("/api/calculate-shipping", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            pincode: formData.pincode,
            destinationPincode: formData.pincode,
            weightInGrams: calculatedWeight 
          })
        });
        
        const data = await res.json();
        const rate = data.shippingCost || data.cost || 95;
        setShippingCost(data.success ? rate : 95); 
        
      } catch (error) {
        console.error("Shipping calculation failed:", error);
        setShippingCost(95); 
      } finally {
        setIsCalculatingShipping(false);
      }
    }, 500); 
    
    return () => clearTimeout(timeoutId);
  }, [formData.pincode, checkoutItems]); 

  // --- PINPOINT LIVE LOCATION AUTO-FILL FOR CHECKOUT ---
  const handleGetLocation = () => {
    setLocationError(""); 
    setIsFetchingLocation(true);

    const fetchIpLocationFallback = async () => {
      try {
        const res = await fetch("https://ipapi.co/json/");
        const data = await res.json();
        
        if (data && !data.error) {
          setFormData(prev => ({
            ...prev,
            district: data.city || prev.district,
            state: data.region || prev.state,
            pincode: data.postal || prev.pincode
          }));
          setLocationError("GPS fallback: Auto-filled via network location.");
        } else {
          setLocationError("Location detection failed. Please enter manually.");
        }
      } catch (e) {
        setLocationError("Location detection failed. Please enter manually.");
      } finally {
        setIsFetchingLocation(false);
      }
    };

    if (!navigator.geolocation) {
      fetchIpLocationFallback();
      return;
    }

    const isMobileDevice = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await res.json();

          if (data && data.address) {
            const addr = data.address;
            
            setFormData(prev => ({
              ...prev,
              street: addr.road || addr.suburb || addr.neighbourhood || prev.street,
              district: addr.city || addr.town || addr.village || addr.state_district || prev.district,
              state: addr.state || prev.state,
              pincode: addr.postcode || prev.pincode
            }));
            setIsFetchingLocation(false);
          } else {
            fetchIpLocationFallback();
          }
        } catch (error) {
          console.error("Error fetching OSM address details:", error);
          fetchIpLocationFallback(); 
        }
      },
      (error) => {
        console.warn("Native GPS denied or unavailable:", error);
        fetchIpLocationFallback();
      },
      { 
        enableHighAccuracy: isMobileDevice, 
        timeout: 15000, 
        maximumAge: 10000 
      }
    );
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // --- FINANCIAL CALCULATIONS (STRICT 50 POINT CHECK) ---
  const maximumRedeemable = Math.min(availablePoints, subtotal);
  const pointsDiscount = (usePoints && availablePoints >= 50) ? maximumRedeemable : 0;
  
  const totalAmount = subtotal + shippingCost - pointsDiscount;

  // --- 4. SECURE RAZORPAY HANDLER ---
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checkoutItems.length === 0 || isProcessingPayment) return;

    try {
      setIsProcessingPayment(true);

      const rescript = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
      if (!rescript || !(window as any).Razorpay) {
        alert("Razorpay SDK failed to load. Are you online?");
        setIsProcessingPayment(false);
        return;
      }

      const res = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          productId: itemId || "cart_checkout", 
          amount: totalAmount, 
          items: checkoutItems 
        }),
      });

      const orderData = await res.json();

      if (!res.ok || orderData.error) {
        throw new Error(orderData.error || "Failed to create checkout order.");
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, 
        amount: orderData.amount, 
        currency: "INR",
        name: "Harisha Designers",
        description: itemId ? `Bespoke Order` : `Bag Checkout (${checkoutItems.length} items)`,
        order_id: orderData.orderId,
        handler: async function (response: any) {
          setIsProcessingPayment(true); 
          
          try {
            const firebaseModule = await import("@/lib/firebase") as any;
            const db = firebaseModule.db;

            const courierRes = await fetch("/api/generate-awb", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: orderData.orderId,
                productTitle: checkoutItems.map(i => i.title).join(", "),
                deliveryAddress: formData,
                customerName: formData.fullName,
                contactNumber: formData.mobileNumber
              })
            });
            
            const courierData = await courierRes.json();
            const trackingAwb = courierData.awb || "PENDING";
            const expectedDeliveryDate = courierData.expectedDelivery || new Date().toISOString();

            const fullOrderPayload = {
              items: checkoutItems,
              userId: user!.uid,
              customerName: formData.fullName,
              customerPhone: formData.mobileNumber,
              customerEmail: user?.email || "",
              productId: checkoutItems.length === 1 ? checkoutItems[0].productId : "CART_ORDER",
              productTitle: checkoutItems.length === 1 ? checkoutItems[0].title : "Multiple Items",
              brandName: checkoutItems[0].brandName || "Harisha Designers",
              image: checkoutItems[0].image,
              totalAmount: totalAmount, 
              shippingCost: shippingCost,
              pointsUsed: pointsDiscount, 
              deliveryAddress: formData,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              status: "Confirmed",
              awb: trackingAwb, 
              expectedDelivery: expectedDeliveryDate,
              createdAt: new Date().toISOString(),
            };

            const userOrdersRef = collection(db, "users", user!.uid, "orders");
            const newOrderDoc = await addDoc(userOrdersRef, fullOrderPayload);

            const adminOrderRef = doc(db, "orders", newOrderDoc.id);
            await setDoc(adminOrderRef, {
              ...fullOrderPayload,
              id: newOrderDoc.id
            });

            for (const item of checkoutItems) {
              const productRef = doc(db, "products", item.productId);
              await updateDoc(productRef, {
                [`sizes.${item.size}`]: increment(-item.quantity),
                stock: increment(-item.quantity)
              });
            }

            fetch('/api/email/order-confirmation', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: user?.email, 
                orderId: newOrderDoc.id,     
                customerName: formData.fullName, 
                items: checkoutItems,        
                totalAmount: totalAmount, 
                shippingCost: shippingCost, 
                paymentMethod: "Razorpay Secure (Prepaid)", 
                shippingAddress: formData 
              })
            }).catch(err => console.error("Failed to send receipt email:", err));

            if (!itemId) {
              await clearCart();
            }

          } catch (error) {
            console.error("Error finalizing order workflow:", error);
          }

          setOrderPlaced(true); 
          setIsProcessingPayment(false);

          setTimeout(() => {
            router.push("/account/orders");
          }, 2500);

        },
        prefill: {
          name: formData.fullName,
          email: user?.email || "",
          contact: formData.mobileNumber,
        },
        theme: { color: "#0A3622" },
        modal: {
          ondismiss: function () {
            setIsProcessingPayment(false); 
          }
        },
        config: {
          display: {
            hide: [
              { method: "emi" },
              { method: "wallet" },
              { method: "paylater" }
            ],
            preferences: {
              show_default_blocks: true
            }
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();

    } catch (error) {
      console.error("Payment setup error:", error);
      alert("Something went wrong with the gateway. Please check your console.");
      setIsProcessingPayment(false);
    }
  };

  const isPageLoading = dbLoading || (!itemId && cartLoading);

  if (isPageLoading) {
    return (
      <div className="min-h-screen bg-[#FDFDFB] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0A3622] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-[#FDFDFB] flex flex-col items-center justify-center text-center px-6">
        <div className="w-20 h-20 bg-[#0A3622] rounded-full flex items-center justify-center text-white mb-8 shadow-[0_10px_30px_rgba(10,54,34,0.2)]">
          <CheckCircle2 size={40} strokeWidth={1.5} />
        </div>
        <h1 className="text-3xl font-light tracking-[0.1em] text-[#0F1C16] uppercase mb-4">Order Confirmed</h1>
        <p className="text-sm text-[#0F1C16]/60 mb-8 max-w-md leading-relaxed">
          Thank you for your purchase, {formData.fullName || "Client"}. Your bespoke order has been secured and will be shipped securely via Delhivery.
        </p>
        <Link href="/account/orders" className="px-10 py-4 bg-[#0A3622] text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#062115] transition-colors rounded-sm">
          View Order History
        </Link>
        <p className="text-[10px] text-[#0F1C16]/40 uppercase tracking-widest mt-6 animate-pulse">
          Redirecting to your portal...
        </p>
      </div>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#FDFDFB] flex flex-col items-center justify-center pt-32">
        <ShoppingBag size={48} strokeWidth={1} className="text-[#0A3622]/20 mb-6" />
        <h1 className="text-2xl font-light tracking-[0.2em] text-[#0F1C16] uppercase mb-4">Bag is Empty</h1>
        <Link href="/shop" className="text-[10px] font-bold uppercase tracking-[0.2em] border-b border-[#0A3622] text-[#0A3622]">Return to Boutique</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFB]">
      <nav className="w-full bg-white border-b border-[#0A3622]/10 py-6 px-6 lg:px-12 flex justify-between items-center sticky top-0 z-50">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F1C16]/60 hover:text-[#0A3622] transition-colors">
          <ChevronLeft size={14} /> Back
        </button>
        <div className="flex flex-col items-center">
          <span className="text-xl font-bold tracking-widest text-[#0F1C16] uppercase">Harisha Designers</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-[#0A3622]">
          <Lock size={12} /> Secure
        </div>
      </nav>

      <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24 items-start">
          
          <div className="lg:col-span-7">
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="flex flex-col gap-12">
              <div>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <h2 className="text-lg font-light tracking-[0.1em] text-[#0F1C16] uppercase flex items-center gap-3">
                    <MapPin size={20} className="text-[#0A3622]" /> 1. Delivery Address
                  </h2>

                  <div className="flex flex-col items-start md:items-end gap-1">
                    <button 
                      type="button"
                      onClick={handleGetLocation}
                      disabled={isFetchingLocation}
                      className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] bg-[#0A3622]/10 text-[#0A3622] border border-[#0A3622]/20 px-4 py-2.5 rounded-sm hover:bg-[#0A3622] hover:text-white transition-all disabled:opacity-50"
                    >
                      {isFetchingLocation ? <Loader2 size={14} className="animate-spin" /> : <LocateFixed size={14} />}
                      {isFetchingLocation ? "Locating..." : "Auto-Fill via Live Location"}
                    </button>
                    {locationError && (
                      <span className={`text-[8px] font-bold uppercase tracking-widest ${locationError.includes("failed") || locationError.includes("denied") ? "text-red-500" : "text-[#0A3622]"}`}>
                        {locationError}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-8 border border-[#0A3622]/10 shadow-[0_10px_30px_rgba(10,54,34,0.02)] rounded-sm">
                  <div className="relative md:col-span-2">
                    <input required type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} placeholder="FULL NAME" className="w-full bg-transparent border-b border-[#0A3622]/20 py-3 text-xs font-bold tracking-wide text-[#0F1C16] placeholder-[#0F1C16]/40 outline-none focus:border-[#0A3622] transition-colors peer" />
                    <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#0A3622] transition-all duration-500 peer-focus:w-full"></span>
                  </div>
                  <div className="relative">
                    <input required type="text" name="houseNumber" value={formData.houseNumber} onChange={handleInputChange} placeholder="HOUSE / FLAT NO." className="w-full bg-transparent border-b border-[#0A3622]/20 py-3 text-xs font-bold tracking-wide text-[#0F1C16] placeholder-[#0F1C16]/40 outline-none focus:border-[#0A3622] transition-colors peer" />
                    <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#0A3622] transition-all duration-500 peer-focus:w-full"></span>
                  </div>
                  <div className="relative">
                    <input required type="text" name="street" value={formData.street} onChange={handleInputChange} placeholder="STREET / AREA" className="w-full bg-transparent border-b border-[#0A3622]/20 py-3 text-xs font-bold tracking-wide text-[#0F1C16] placeholder-[#0F1C16]/40 outline-none focus:border-[#0A3622] transition-colors peer" />
                    <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#0A3622] transition-all duration-500 peer-focus:w-full"></span>
                  </div>
                  <div className="relative">
                    <input required type="text" name="district" value={formData.district} onChange={handleInputChange} placeholder="CITY / DISTRICT" className="w-full bg-transparent border-b border-[#0A3622]/20 py-3 text-xs font-bold tracking-wide text-[#0F1C16] placeholder-[#0F1C16]/40 outline-none focus:border-[#0A3622] transition-colors peer" />
                    <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#0A3622] transition-all duration-500 peer-focus:w-full"></span>
                  </div>
                  <div className="relative">
                    <input required type="text" name="state" value={formData.state} onChange={handleInputChange} placeholder="STATE" className="w-full bg-transparent border-b border-[#0A3622]/20 py-3 text-xs font-bold tracking-wide text-[#0F1C16] placeholder-[#0F1C16]/40 outline-none focus:border-[#0A3622] transition-colors peer" />
                    <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#0A3622] transition-all duration-500 peer-focus:w-full"></span>
                  </div>
                  <div className="relative">
                    <input required type="text" name="pincode" value={formData.pincode} onChange={handleInputChange} placeholder="PIN CODE" className="w-full bg-transparent border-b border-[#0A3622]/20 py-3 text-xs font-bold tracking-wide text-[#0F1C16] placeholder-[#0F1C16]/40 outline-none focus:border-[#0A3622] transition-colors peer" />
                    <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#0A3622] transition-all duration-500 peer-focus:w-full"></span>
                  </div>
                  <div className="relative">
                    <input required type="tel" name="mobileNumber" value={formData.mobileNumber} onChange={handleInputChange} placeholder="MOBILE NUMBER" className="w-full bg-transparent border-b border-[#0A3622]/20 py-3 text-xs font-bold tracking-wide text-[#0F1C16] placeholder-[#0F1C16]/40 outline-none focus:border-[#0A3622] transition-colors peer" />
                    <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#0A3622] transition-all duration-500 peer-focus:w-full"></span>
                  </div>
                </div>
              </div>

              <div className={`${!formData.pincode || formData.pincode.length < 6 ? 'opacity-50 pointer-events-none grayscale' : 'opacity-100 transition-all duration-500'}`}>
                <h2 className="text-lg font-light tracking-[0.1em] text-[#0F1C16] uppercase mb-6 flex items-center gap-3">
                  <Package size={20} className="text-[#0A3622]" /> 2. Shipping Method
                </h2>
                <div className="relative flex flex-col p-5 border border-[#0A3622] bg-[#0A3622]/5 shadow-md rounded-sm cursor-default">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#0F1C16]">Delhivery Surface</span>
                    <div className="w-4 h-4 rounded-full border border-[#0A3622] flex items-center justify-center">
                      <div className="w-2 h-2 bg-[#0A3622] rounded-full" />
                    </div>
                  </div>
                  <span className="text-[10px] text-[#0F1C16]/60 uppercase tracking-wider mb-3">Pan-India Standard Delivery</span>
                  <span className="text-[9px] font-bold text-[#0A3622] uppercase tracking-widest bg-white w-max px-2.5 py-1 border border-[#0A3622]/10 rounded-sm flex items-center gap-2">
                    {isCalculatingShipping ? (
                      <>
                        <Loader2 size={10} className="animate-spin text-[#0A3622]" /> Calculating Live Rate...
                      </>
                    ) : (
                      `Calculated Rate: ₹${shippingCost}`
                    )}
                  </span>
                </div>
              </div>
            </form>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="sticky top-32 bg-white border border-[#0A3622]/10 p-8 shadow-[0_20px_40px_rgba(10,54,34,0.04)] rounded-sm">
              <h2 className="text-lg font-light tracking-[0.1em] text-[#0F1C16] uppercase mb-8">Order Summary</h2>
              
              <div className="flex flex-col gap-6 mb-8 pb-8 border-b border-[#0A3622]/10 max-h-[350px] overflow-y-auto pr-2">
                {checkoutItems.map((item, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="w-20 aspect-[3/4] bg-gray-100 rounded-sm overflow-hidden flex-shrink-0 border border-[#0A3622]/5">
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex flex-col flex-1 justify-center">
                      <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A3622]/60 mb-1">
                        Sold by {item.brandName}
                      </span>
                      <h3 className="text-xs font-medium text-[#0F1C16] uppercase tracking-wide mb-1 leading-snug">{item.title}</h3>
                      <div className="flex gap-3 text-[10px] text-[#0F1C16]/60 uppercase tracking-wider mb-2">
                        <span>Size: {item.size}</span>
                        {item.color !== "Standard" && <span>Shade: {item.color}</span>}
                        <span>Qty: {item.quantity}</span>
                      </div>
                      <span className="text-xs font-bold text-[#0F1C16]">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* --- ATELIER POINTS REDEMPTION MODULE (STRICT 50 POINTS) --- */}
              <div className="mb-8 border-b border-[#0A3622]/10 pb-8">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles size={14} className="text-[#F2A900]" />
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F1C16]">Atelier Points</h3>
                </div>
                {availablePoints >= 50 ? (
                  <div className="bg-[#0A3622]/5 border border-[#0A3622]/20 p-4 rounded-sm flex items-center justify-between">
                    <div>
                      <span className="block text-xs font-bold text-[#0A3622] mb-1">{availablePoints} Points Available</span>
                      <span className="text-[9px] uppercase tracking-widest text-[#0F1C16]/60 font-bold">Value: ₹{availablePoints.toLocaleString('en-IN')}</span>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setUsePoints(!usePoints)}
                      className={`px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.2em] transition-colors rounded-sm border ${
                        usePoints 
                          ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100' 
                          : 'bg-[#0A3622] text-white border-[#0A3622] hover:bg-[#062115]'
                      }`}
                    >
                      {usePoints ? "Remove" : "Redeem"}
                    </button>
                  </div>
                ) : (
                  <div className="bg-[#FAF8F5] border border-[#0A3622]/10 p-4 rounded-sm flex flex-col gap-1.5">
                    <span className="block text-[10px] font-bold uppercase tracking-widest text-[#0F1C16]/50">Balance: {availablePoints} / 50</span>
                    <span className="text-[9px] text-[#0F1C16]/40 uppercase tracking-wider">Accumulate 50 points to unlock redemption.</span>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-4 mb-8">
                <div className="flex justify-between text-xs text-[#0F1C16]/70 uppercase tracking-widest">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-xs text-[#0F1C16]/70 uppercase tracking-widest">
                  <span>Shipping (Delhivery)</span>
                  <span className="text-[#0A3622] font-bold">
                    {isCalculatingShipping ? "Calculating..." : (shippingCost === 0 ? "Pending Pincode" : `₹${shippingCost.toLocaleString('en-IN')}`)}
                  </span>
                </div>
                {usePoints && pointsDiscount > 0 && (
                  <div className="flex justify-between text-xs text-[#F2A900] uppercase tracking-widest font-bold">
                    <span>Points Redeemed</span>
                    <span>- ₹{pointsDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs text-[#0F1C16]/70 uppercase tracking-widest">
                  <span>Estimated Taxes</span>
                  <span>Included</span>
                </div>
              </div>

              <div className="flex justify-between items-end border-t border-[#0A3622]/10 pt-6 mb-10">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0F1C16]">Total</span>
                <span className="text-2xl font-light tracking-wide text-[#0F1C16]">
                  ₹{totalAmount.toLocaleString('en-IN')}
                </span>
              </div>

              <button 
                form="checkout-form"
                type="submit" 
                disabled={!formData.pincode || isProcessingPayment || isCalculatingShipping}
                className="w-full bg-[#0A3622] text-white py-5 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#062115] transition-colors flex items-center justify-center gap-3 shadow-xl shadow-[#0A3622]/20 rounded-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShieldCheck size={16} /> {isProcessingPayment ? "Connecting to Bank..." : "Place Secure Order"}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#FDFDFB] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0A3622] border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  );
}