"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Upload, CheckCircle2, X, Loader2, MessageSquare, Package, Edit2, Lock, CalendarClock, Trash2 } from "lucide-react";

// FIREBASE
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { collection, getDocs, doc, getDoc, setDoc, deleteDoc } from "firebase/firestore"; // ADDED deleteDoc

export default function ClientReviewsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [userName, setUserName] = useState("Client");
  const [loading, setLoading] = useState(true);

  // Data States
  const [deliveredItems, setDeliveredItems] = useState<any[]>([]);
  const [myReviews, setMyReviews] = useState<Record<string, any>>({});

  // Modal & Review Form State
  const [activeItem, setActiveItem] = useState<any | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewSubject, setReviewSubject] = useState("");
  const [reviewText, setReviewText] = useState(""); // NEW: Review Body Text
  const [reviewImages, setReviewImages] = useState<string[]>([]);
  const [reviewVideo, setReviewVideo] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        router.push("/login?redirect=/account/reviews");
        return;
      }
      setUser(currentUser);

      try {
        // 1. Fetch User Profile Name
        const userDocRef = doc(db, "users", currentUser.uid);
        const userSnap = await getDoc(userDocRef);
        if (userSnap.exists()) {
          setUserName(userSnap.data().fullName || currentUser.displayName || "Client");
        } else {
          setUserName(currentUser.displayName || "Client");
        }

        // 2. Fetch User Orders to find "Delivered" products
        const ordersRef = collection(db, "users", currentUser.uid, "orders");
        const orderSnap = await getDocs(ordersRef);

        let itemsFound: any[] = [];
        orderSnap.forEach((orderDoc) => {
          const orderData = orderDoc.data();
          const status = (orderData.status || "").toLowerCase();

          if (status === "delivered") {
            const deliveryDateStr = orderData.expectedDelivery || orderData.createdAt;

            if (orderData.items && Array.isArray(orderData.items)) {
              orderData.items.forEach((item: any) => {
                itemsFound.push({
                  ...item,
                  orderId: orderDoc.id,
                  deliveryDate: deliveryDateStr
                });
              });
            } else if (orderData.productTitle) {
              itemsFound.push({
                productId: orderData.productId,
                title: orderData.productTitle,
                brandName: orderData.brandName || "Harisha Designers",
                price: orderData.totalAmount || 0,
                size: orderData.size || "Standard",
                color: orderData.color || "Standard",
                image: orderData.image,
                orderId: orderDoc.id,
                deliveryDate: deliveryDateStr
              });
            }
          }
        });
        setDeliveredItems(itemsFound);

        // 3. Fetch User's Published Reviews
        const reviewsRef = collection(db, "users", currentUser.uid, "reviews");
        const reviewsSnap = await getDocs(reviewsRef);
        const reviewsMap: Record<string, any> = {};
        
        reviewsSnap.forEach(doc => {
          reviewsMap[doc.id] = doc.data();
        });
        setMyReviews(reviewsMap);

      } catch (error) {
        console.error("Error loading review data:", error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: "image" | "video") => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      if (type === "image") {
        setReviewImages(prev => [...prev, reader.result as string]);
      } else {
        setReviewVideo(reader.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const openReviewModal = (item: any, existingReview?: any) => {
    setActiveItem(item);
    if (existingReview) {
      setRating(existingReview.rating || 5);
      setReviewSubject(existingReview.subject || "");
      setReviewText(existingReview.text || ""); // Populate Text
      setReviewImages(existingReview.images || []);
      setReviewVideo(existingReview.video || "");
    } else {
      setRating(5);
      setReviewSubject("");
      setReviewText(""); // Clear Text
      setReviewImages([]);
      setReviewVideo("");
    }
  };

  // --- DELETE REVIEW LOGIC ---
  const handleDeleteReview = async (reviewId: string, productId: string) => {
    if (!user) return;
    if (!window.confirm("Are you sure you want to permanently delete this review?")) return;

    try {
      // Delete from personal history
      await deleteDoc(doc(db, "users", user.uid, "reviews", reviewId));
      // Delete from public product showcase
      await deleteDoc(doc(db, "products", productId, "reviews", reviewId));

      // Remove from UI instantly
      setMyReviews(prev => {
        const updated = { ...prev };
        delete updated[reviewId];
        return updated;
      });
    } catch (error) {
      console.error("Error deleting review:", error);
      alert("Failed to delete review. Please try again.");
    }
  };

  // --- PUBLISH REVIEW LOGIC ---
  const handlePublishReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem || !user || isSubmitting) return;

    if (!reviewSubject.trim()) {
      alert("Please provide a review headline.");
      return;
    }

    setIsSubmitting(true);

    try {
      const reviewId = `${activeItem.orderId}_${activeItem.productId}`;
      
      const reviewData = {
        userId: user.uid,
        userName: userName, 
        rating: rating,
        subject: reviewSubject,
        text: reviewText, // Include new body text
        images: reviewImages,
        video: reviewVideo,
        updatedAt: new Date().toISOString(),
        productId: activeItem.productId,
        orderId: activeItem.orderId
      };

      await setDoc(doc(db, "users", user.uid, "reviews", reviewId), reviewData, { merge: true });
      await setDoc(doc(db, "products", activeItem.productId, "reviews", reviewId), reviewData, { merge: true });

      setMyReviews(prev => ({ ...prev, [reviewId]: reviewData }));

      setSubmittedMessage(true);
      setTimeout(() => {
        setSubmittedMessage(false);
        setActiveItem(null);
      }, 2000);
    } catch (error) {
      console.error("Error publishing review:", error);
      alert("Failed to submit review. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-64 flex items-center justify-center">
        <Loader2 className="animate-spin text-[#0A0A0A]/40" size={32} />
      </div>
    );
  }

  return (
    <div className="w-full animate-in fade-in duration-500">
      
      <header className="mb-10 border-b border-[#0A0A0A]/10 pb-6">
        <h1 className="text-xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-2">Product Reviews</h1>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50">
          Share your experience on delivered bespoke pieces
        </p>
      </header>

      {deliveredItems.length === 0 ? (
        <div className="py-24 border border-dashed border-[#0A0A0A]/10 flex flex-col items-center justify-center text-center bg-[#FAFAFA]/50 rounded-sm">
          <Package size={36} strokeWidth={1} className="text-[#0A0A0A]/30 mb-4" />
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A0A0A] mb-1">No Delivered Items Yet</h3>
          <p className="text-[10px] uppercase tracking-widest text-[#0A0A0A]/50 max-w-sm">
            Once your ordered pieces are marked as delivered, they will appear here so you can write a review.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {deliveredItems.map((item, idx) => {
            const reviewId = `${item.orderId}_${item.productId}`;
            const existingReview = myReviews[reviewId];

            const baseDate = item.deliveryDate ? new Date(item.deliveryDate) : new Date();
            const today = new Date();
            const daysSinceDelivery = Math.floor((today.getTime() - baseDate.getTime()) / (1000 * 3600 * 24));
            const isEditable = daysSinceDelivery <= 10;
            const daysLeft = Math.max(0, 10 - daysSinceDelivery);

            return (
              <div key={idx} className="flex flex-col gap-4">
                {/* Product Banner */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-6 border border-[#0A0A0A]/10 bg-[#FAFAFA]/30 rounded-sm">
                  <div className="flex items-center gap-5 w-full sm:w-auto">
                    <div className="w-20 aspect-[3/4] bg-white border border-[#0A0A0A]/10 overflow-hidden shrink-0 rounded-sm">
                      <img src={item.image || "https://placehold.co/300x400?text=Product"} alt={item.title} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <span className="text-[8px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/50 block mb-1">{item.brandName}</span>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A] mb-2">{item.title}</h4>
                      <div className="flex gap-4 text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/60">
                        <span>Size: {item.size}</span>
                        <span>Qty: {item.quantity}</span>
                      </div>
                    </div>
                  </div>

                  {!existingReview && (
                    <button
                      onClick={() => openReviewModal(item)}
                      className="w-full sm:w-auto px-6 py-3.5 bg-[#0A0A0A] text-white text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#1A3622] transition-colors rounded-sm shadow-sm flex items-center justify-center gap-2"
                    >
                      <MessageSquare size={14} /> Write a Review
                    </button>
                  )}
                </div>

                {/* Published Review Expansion */}
                {existingReview && (
                  <div className="ml-0 md:ml-10 p-6 border border-[#0A0A0A]/10 bg-white rounded-sm shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-[#0A3622]"></div>
                    
                    <div className="flex flex-col lg:flex-row justify-between items-start gap-4 mb-4">
                      <div className="flex-1">
                        <div className="flex gap-1 mb-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star key={star} size={14} className={star <= existingReview.rating ? "fill-[#F2A900] text-[#F2A900]" : "text-gray-200"} />
                          ))}
                        </div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]">{existingReview.subject}</h4>
                        {/* Display Detailed Review Text */}
                        {existingReview.text && (
                          <p className="text-xs text-[#0A0A0A]/70 leading-relaxed mt-2 whitespace-pre-wrap">
                            {existingReview.text}
                          </p>
                        )}
                      </div>

                      {/* Controls (Delete & Edit) */}
                      <div className="flex items-center gap-2 shrink-0">
                        {/* Always allow deletion */}
                        <button 
                          onClick={() => handleDeleteReview(reviewId, item.productId)}
                          className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-red-600 hover:text-white transition-colors bg-red-50 hover:bg-red-600 border border-red-100 px-3 py-1.5 rounded-sm"
                        >
                          <Trash2 size={10} /> Delete
                        </button>
                        
                        {/* Edit Lock Logic */}
                        {isEditable ? (
                          <button 
                            onClick={() => openReviewModal(item, existingReview)}
                            className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/50 hover:text-[#0A0A0A] transition-colors bg-[#FAFAFA] border border-[#0A0A0A]/10 px-3 py-1.5 rounded-sm"
                          >
                            <Edit2 size={10} /> Edit ({daysLeft}d left)
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/40 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-sm cursor-not-allowed">
                            <Lock size={10} /> Locked
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-[9px] uppercase tracking-widest text-[#0A0A0A]/40 mb-4">
                      <span className="flex items-center gap-1.5"><CheckCircle2 size={10} /> Verified Purchase</span>
                      <span className="flex items-center gap-1.5"><CalendarClock size={10} /> {new Date(existingReview.updatedAt).toLocaleDateString()}</span>
                    </div>

                    {/* Media Gallery */}
                    {(existingReview.images?.length > 0 || existingReview.video) && (
                      <div className="flex gap-3 mt-4 pt-4 border-t border-[#0A0A0A]/5">
                        {existingReview.images?.map((img: string, i: number) => (
                          <div key={i} className="w-16 h-16 border border-[#0A0A0A]/10 rounded-sm overflow-hidden">
                            <img src={img} className="w-full h-full object-cover" alt="Review upload" />
                          </div>
                        ))}
                        {existingReview.video && (
                          <div className="w-16 h-16 border border-[#0A0A0A]/10 rounded-sm bg-gray-100 flex items-center justify-center text-[8px] font-bold uppercase tracking-widest text-[#0A0A0A]/40">
                            Video
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* --- WRITE / EDIT REVIEW MODAL --- */}
      <AnimatePresence>
        {activeItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0A0A]/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden rounded-sm border border-white/10"
            >
              <div className="bg-[#0A0A0A] text-white px-8 py-6 flex justify-between items-center shrink-0">
                <h3 className="text-xs font-bold uppercase tracking-[0.2em]">Rate & Review Piece</h3>
                <button onClick={() => setActiveItem(null)} className="text-white/50 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>

              {submittedMessage ? (
                <div className="p-16 flex flex-col items-center justify-center text-center">
                  <CheckCircle2 size={48} className="text-[#0A3622] mb-4" />
                  <h3 className="text-lg font-light tracking-[0.1em] uppercase text-[#0A0A0A] mb-2">Review Published</h3>
                  <p className="text-xs text-[#0A0A0A]/60 uppercase tracking-widest">Thank you for sharing your feedback.</p>
                </div>
              ) : (
                <form onSubmit={handlePublishReview} className="p-8 overflow-y-auto flex flex-col gap-8">
                  
                  <div className="flex items-center gap-4 pb-6 border-b border-[#0A0A0A]/10">
                    <div className="w-14 aspect-[3/4] bg-gray-100 rounded-sm overflow-hidden shrink-0">
                      <img src={activeItem.image} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]">{activeItem.title}</h4>
                      <span className="text-[9px] text-[#0A0A0A]/50 uppercase tracking-widest">Size: {activeItem.size}</span>
                    </div>
                  </div>

                  {/* Rating */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 mb-3">Overall Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setRating(star)}
                          className="focus:outline-none transition-transform hover:scale-110"
                        >
                          <Star
                            size={28}
                            className={`${star <= rating ? "fill-[#F2A900] text-[#F2A900]" : "text-gray-300"}`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Locked Name */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 mb-2">Reviewer Name</label>
                    <input
                      type="text"
                      disabled
                      value={userName}
                      className="w-full bg-gray-50 border border-[#0A0A0A]/10 py-3 px-4 text-xs font-bold uppercase tracking-wide text-[#0A0A0A]/60 cursor-not-allowed rounded-sm"
                    />
                  </div>

                  {/* Headline & Review Body Group */}
                  <div className="flex flex-col gap-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 mb-2">Review Headline</label>
                      <input
                        type="text"
                        required
                        placeholder="E.g., Exceptional craftsmanship and fit"
                        value={reviewSubject}
                        onChange={(e) => setReviewSubject(e.target.value)}
                        className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-xs font-bold uppercase tracking-wide text-[#0A0A0A] placeholder-[#0A0A0A]/30 focus:border-[#0A0A0A] outline-none transition-colors"
                      />
                    </div>
                    
                    {/* NEW: Detailed Body Text */}
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 mb-2">Detailed Review</label>
                      <textarea
                        placeholder="Tell us what you loved about this piece..."
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        className="w-full bg-transparent border-b border-[#0A0A0A]/20 py-3 text-sm text-[#0A0A0A] placeholder-[#0A0A0A]/30 focus:border-[#0A0A0A] outline-none transition-colors min-h-[80px] resize-y"
                      />
                    </div>
                  </div>

                  {/* Media */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 mb-2">Upload Photos</label>
                      <label className="border border-dashed border-[#0A0A0A]/20 p-6 flex flex-col items-center justify-center cursor-pointer hover:border-[#0A0A0A] transition-colors rounded-sm bg-[#FAFAFA]">
                        <Upload size={20} className="text-[#0A0A0A]/40 mb-2" />
                        <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/60">Select Image</span>
                        <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, "image")} className="hidden" />
                      </label>
                      {reviewImages.length > 0 && (
                        <div className="flex gap-2 mt-3 overflow-x-auto">
                          {reviewImages.map((img, i) => (
                            <div key={i} className="w-12 h-12 relative border rounded-sm overflow-hidden shrink-0">
                              <button type="button" onClick={() => setReviewImages(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-0 right-0 bg-red-500 text-white rounded-bl-sm p-0.5"><X size={8}/></button>
                              <img src={img} className="w-full h-full object-cover" alt="" />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/60 mb-2">Upload Video (Optional)</label>
                      <label className="border border-dashed border-[#0A0A0A]/20 p-6 flex flex-col items-center justify-center cursor-pointer hover:border-[#0A0A0A] transition-colors rounded-sm bg-[#FAFAFA]">
                        <Upload size={20} className="text-[#0A0A0A]/40 mb-2" />
                        <span className="text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/60">Select Video</span>
                        <input type="file" accept="video/*" onChange={(e) => handleFileUpload(e, "video")} className="hidden" />
                      </label>
                      {reviewVideo && (
                        <div className="mt-2 flex items-center justify-between bg-gray-50 border border-gray-200 px-3 py-2 rounded-sm">
                           <span className="text-[9px] font-bold text-[#0A3622] uppercase tracking-widest">✓ Video attached</span>
                           <button type="button" onClick={() => setReviewVideo("")} className="text-red-500 hover:text-red-700"><X size={12}/></button>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 bg-[#0A0A0A] text-white text-[10px] font-bold uppercase tracking-[0.25em] hover:bg-[#1A3622] transition-colors rounded-sm shadow-md disabled:opacity-50"
                  >
                    {isSubmitting ? "Publishing..." : "Submit Review"}
                  </button>

                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}