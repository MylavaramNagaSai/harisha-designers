"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { Star, CheckCircle2, Loader2, User, Eye, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ProductReviews({ productId }: { productId: string }) {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // State for Fullscreen Image Lightbox
  const [expandedImage, setExpandedImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchReviews = async () => {
      if (!productId) return;
      try {
        const firebaseModule = await import("@/lib/firebase") as any;
        const db = firebaseModule.db;

        const reviewsRef = collection(db, "products", productId, "reviews");
        const snapshot = await getDocs(reviewsRef);
        
        const fetchedReviews = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        // FIXED: Added ': any' to 'a' and 'b' so TypeScript knows these objects have date properties
        fetchedReviews.sort((a: any, b: any) => {
          const dateA = new Date(a.updatedAt || a.createdAt).getTime();
          const dateB = new Date(b.updatedAt || b.createdAt).getTime();
          return dateB - dateA;
        });

        setReviews(fetchedReviews);
      } catch (error) {
        console.error("Error fetching reviews:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [productId]);

  if (loading) {
    return (
      <div className="w-full py-20 flex justify-center border-t border-[#0A0A0A]/10 mt-20">
        <Loader2 className="animate-spin text-[#0A0A0A]/40" size={24} />
      </div>
    );
  }

  // Calculate Average Rating
  const totalRating = reviews.reduce((acc, curr) => acc + (curr.rating || 5), 0);
  const averageRating = reviews.length > 0 ? (totalRating / reviews.length).toFixed(1) : 0;

  return (
    <>
      <section className="w-full mt-24 lg:mt-32 border-t border-[#0A0A0A]/10 pt-16 mb-20">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          
          {/* Header Area */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <h2 className="text-2xl font-light tracking-[0.2em] uppercase text-[#0A0A0A] mb-3">Client Experiences</h2>
              <div className="flex items-center gap-3">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={16} className={star <= Number(averageRating) ? "fill-[#F2A900] text-[#F2A900]" : "text-gray-200"} />
                  ))}
                </div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">
                  {averageRating} / 5.0  <span className="text-[#0A0A0A]/40 ml-2">({reviews.length} Reviews)</span>
                </span>
              </div>
            </div>
          </div>

          {/* TRANSPARENCY MARQUEE */}
          <div className="w-full overflow-hidden bg-[#0A0A0A] py-4 mb-12 flex rounded-sm shadow-md border border-[#0A0A0A]">
            <motion.div
              animate={{ x: ["0%", "-50%"] }}
              transition={{ ease: "linear", duration: 40, repeat: Infinity }}
              className="flex whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.25em] text-[#FAFAFA]/90"
            >
              {[...Array(6)].map((_, i) => (
                <span key={i} className="mx-8 flex items-center gap-3">
                  <CheckCircle2 size={14} className="text-[#F2A900]" />
                  Reviews are genuinely posted by verified purchasers. We do not have the rights to modify or manipulate them.
                </span>
              ))}
            </motion.div>
          </div>

          {/* Reviews Grid */}
          {reviews.length === 0 ? (
            <div className="py-24 flex flex-col items-center justify-center text-center bg-[#FAFAFA] border border-[#0A0A0A]/5 rounded-sm">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40">No reviews yet for this piece.</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {reviews.map((review) => (
                <div key={review.id} className="bg-white border border-[#0A0A0A]/10 rounded-sm shadow-[0_8px_30px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-shadow flex flex-col overflow-hidden">
                  
                  {/* 1. Reviewer Meta (Top) */}
                  <div className="flex justify-between items-start p-6 bg-[#FAFAFA]/50 border-b border-[#0A0A0A]/5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-white border border-[#0A0A0A]/10 flex items-center justify-center shrink-0 shadow-sm">
                        <User size={14} className="text-[#0A0A0A]/40" />
                      </div>
                      <div>
                        <span className="block text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">{review.userName}</span>
                        <span className="flex items-center gap-1.5 mt-1 text-[8px] font-bold uppercase tracking-widest text-[#0A3622]">
                          <CheckCircle2 size={10} /> Verified Purchase
                        </span>
                      </div>
                    </div>
                    <span className="text-[9px] font-medium uppercase tracking-widest text-[#0A0A0A]/40 pt-1">
                      {new Date(review.updatedAt || review.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {/* 2. Full-Width Media Gallery (Middle) */}
                  {(review.images?.length > 0 || review.video) && (
                    <div className="w-full flex overflow-x-auto hide-scrollbar snap-x snap-mandatory border-b border-[#0A0A0A]/5">
                      {review.images?.map((img: string, i: number) => (
                        <div 
                          key={i} 
                          onClick={() => setExpandedImage(img)}
                          className="w-full shrink-0 aspect-square sm:aspect-[4/5] bg-[#FAFAFA] relative group cursor-zoom-in snap-center overflow-hidden"
                        >
                          <img 
                            src={img} 
                            alt="Client Photo" 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center pointer-events-none">
                            <motion.div 
                              initial={{ opacity: 0, scale: 0.8 }} 
                              whileHover={{ opacity: 1, scale: 1 }} 
                              className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center text-[#0A0A0A] shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300"
                            >
                              <Eye size={20} />
                            </motion.div>
                          </div>
                        </div>
                      ))}
                      {review.video && (
                        <div className="w-full shrink-0 aspect-square sm:aspect-[4/5] bg-black relative snap-center">
                          <video src={review.video} className="w-full h-full object-cover" controls muted />
                        </div>
                      )}
                    </div>
                  )}

                  {/* 3. Review Text Content (Bottom) */}
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex gap-1.5 mb-4">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} size={14} className={star <= review.rating ? "fill-[#F2A900] text-[#F2A900]" : "text-gray-200"} />
                      ))}
                    </div>
                    
                    <h4 className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A] leading-relaxed mb-3">
                      "{review.subject}"
                    </h4>
                    
                    {/* Detailed Review Description */}
                    {review.text ? (
                      <p className="text-[13px] text-[#0A0A0A]/70 leading-loose whitespace-pre-wrap font-light">
                        {review.text}
                      </p>
                    ) : (
                      <p className="text-[10px] text-[#0A0A0A]/30 uppercase tracking-widest italic">
                        No additional comments provided.
                      </p>
                    )}
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* --- FULLSCREEN IMAGE LIGHTBOX --- */}
      <AnimatePresence>
        {expandedImage && (
          <div 
            className="fixed inset-0 z-[999] flex items-center justify-center p-4 md:p-10 bg-[#0A0A0A]/95 backdrop-blur-md cursor-zoom-out"
            onClick={() => setExpandedImage(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full h-full max-w-6xl max-h-[90vh] flex flex-col items-center justify-center"
              onClick={(e) => e.stopPropagation()} // Prevent clicks on the image from closing the modal
            >
              <div className="absolute top-0 right-0 z-10">
                <button 
                  onClick={() => setExpandedImage(null)} 
                  className="text-white hover:text-[#F2A900] transition-colors bg-[#0A0A0A]/50 p-3 rounded-full hover:bg-[#0A0A0A] border border-white/10"
                >
                  <X size={24} />
                </button>
              </div>
              <img 
                src={expandedImage} 
                alt="Expanded Client Photo" 
                className="max-w-full max-h-full object-contain rounded-sm shadow-2xl" 
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}