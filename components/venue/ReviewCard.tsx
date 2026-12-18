// "use client";

// import { useState, useRef, useEffect } from 'react';
// import { 
//   Star, ThumbsUp, MessageSquare, Share2, Bookmark, 
//   ChevronLeft, ChevronRight, Image as ImageIcon, X, MoreVertical, Trash2
// } from 'lucide-react';
// import { useInView, motion, AnimatePresence } from 'framer-motion';
// import { useRouter } from 'next/navigation'; // 🚨 Needed for refresh after delete
// import CommentsModal from './CommentsModal';

// interface ReviewCardProps {
//   review: any;
//   venueSlug: string;
//   block: string;
//   row: string;
//   seat: string;
// }

// export default function ReviewCard({ review, venueSlug, block, row, seat }: ReviewCardProps) {
//   const router = useRouter();
//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [isLiked, setIsLiked] = useState(false);
//   const [isSaved, setIsSaved] = useState(false);
//   const [isLightboxOpen, setIsLightboxOpen] = useState(false);
//   const [isCommentModalOpen, setIsCommentModalOpen] = useState(false); 
  
//   // 🚨 THREE DOT MENU STATE
//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
//   const [isDeleting, setIsDeleting] = useState(false);
  
//   const videoRef = useRef<HTMLVideoElement>(null);
//   const cardRef = useRef<HTMLDivElement>(null);
//   const menuRef = useRef<HTMLDivElement>(null);
//   const isInView = useInView(cardRef, { amount: 0.5 });

//   // 🚨 TEMPORARY OWNERSHIP CHECK (Replace with real Auth later)
//   // For now, everyone sees the 3-dots menu. Later: const isOwner = currentUser?.id === review.userId;
//   const isOwner = true; 

//   // Close menu when clicking outside
//   useEffect(() => {
//     function handleClickOutside(event: MouseEvent) {
//       if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
//         setIsMenuOpen(false);
//       }
//     }
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   let mediaList: string[] = [];
//   if (Array.isArray(review.mediaUrls) && review.mediaUrls.length > 0) {
//     mediaList = review.mediaUrls.filter((url: string) => url && url.trim() !== '');
//   } else if (review.mediaUrl && typeof review.mediaUrl === 'string' && review.mediaUrl.trim() !== '') {
//     mediaList = [review.mediaUrl];
//   }

//   const currentMedia = mediaList[currentIndex] || '';
//   const isVideo = currentMedia.match(/\.(mp4|webm|ogg|mov|m4v)$/i);

//   useEffect(() => {
//     if (videoRef.current && isVideo) {
//       if (isInView && !isLightboxOpen) {
//         videoRef.current.play().catch(() => {}); 
//       } else {
//         videoRef.current.pause();
//       }
//     }
//   }, [isInView, isVideo, currentIndex, isLightboxOpen]);

//   // 🚨 DELETE HANDLER
//   const handleDelete = async () => {
//     setIsDeleting(true);
//     try {
//       const res = await fetch(`/api/reviews?id=${review._id}`, {
//         method: 'DELETE',
//       });
//       const data = await res.json();
//       if (data.success) {
//         router.refresh(); // Refresh server components to remove the card
//       } else {
//         alert("Failed to delete review: " + data.error);
//       }
//     } catch (err) {
//       console.error(err);
//       alert("An error occurred while deleting.");
//     } finally {
//       setIsDeleting(false);
//       setShowDeleteConfirm(false);
//     }
//   };

//   return (
//     <>
//       <div ref={cardRef} className="bg-[#141414] rounded-2xl border border-white/5 overflow-hidden">
        
//         <div className="flex items-center justify-between p-4 pb-2">
//           <span className="text-sm font-bold text-gray-300">@{review.username || 'Anonymous'}</span>
//           <div className="flex items-center gap-0.5">
//             {[...Array(5)].map((_, i) => (
//               <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'text-[#4ade80] fill-[#4ade80]' : 'text-gray-600'}`} />
//             ))}
//           </div>
//         </div>

//         {mediaList.length > 0 ? (
//           <div 
//             className="relative w-full h-64 md:h-80 bg-black group flex items-center justify-center overflow-hidden cursor-pointer"
//             onClick={() => setIsLightboxOpen(true)}
//           >
//             <video 
//               ref={videoRef}
//               src={isVideo ? currentMedia : undefined} 
//               loop playsInline muted suppressHydrationWarning={true}
//               className={`w-full h-full object-contain ${isVideo ? 'block' : 'hidden'}`}
//             />
//             <img 
//               src={!isVideo ? currentMedia : undefined} 
//               alt="Seat View" 
//               className={`w-full h-full object-cover ${!isVideo ? 'block' : 'hidden'}`} 
//             />
//           </div>
//         ) : (
//           <div className="w-full h-48 bg-[#1a1a1a] flex flex-col items-center justify-center border-b border-white/5 text-gray-500">
//             <ImageIcon className="w-8 h-8 mb-2 opacity-50" />
//             <span className="text-xs font-medium">No media uploaded</span>
//           </div>
//         )}

//         <div className="p-4">
//           <div className="flex justify-between items-center mb-1.5">
//             <span className="text-sm font-bold text-white truncate max-w-[70%]">{review.eventName}</span>
//             <span className="text-[11px] text-gray-500">
//               {/* 🚨 FIXED DATE LOGIC */}
//               {review.createdAt || review.updatedAt ? 
//                 new Date(review.createdAt || review.updatedAt).toLocaleDateString('en-GB', { 
//                   day: 'numeric', 
//                   month: 'short', 
//                   year: 'numeric' 
//                 }) 
//                 : 'Unknown Date'
//               }
//             </span>
//           </div>

//           <p className="text-sm text-gray-400 truncate w-full mb-3">
//             {review.reviewText}
//           </p>

//           <div className="flex items-center justify-between pt-3 border-t border-white/5">
//             <div className="flex items-center gap-5">
//               <button onClick={() => setIsLiked(!isLiked)} className={`flex items-center gap-1.5 ${isLiked ? 'text-[#4ade80]' : 'text-gray-400'}`}>
//                 <ThumbsUp className={`w-4 h-4 ${isLiked ? 'fill-[#4ade80]' : ''}`} />
//                 <span className="text-xs font-medium">{isLiked ? (review.likes || 0) + 1 : (review.likes || 0)}</span>
//               </button>
              
//               <button onClick={() => setIsCommentModalOpen(true)} className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors">
//                 <MessageSquare className="w-4 h-4" />
//                 <span className="text-xs font-medium">{review.comments || 0}</span>
//               </button>
//             </div>
            
//             <div className="flex items-center gap-4 text-gray-400 relative">
//               <button onClick={() => {
//                 if (navigator.share) navigator.share({ title: 'SeatsView', url: window.location.href });
//                 else { navigator.clipboard.writeText(window.location.href); alert('Link copied!'); }
//               }} className="hover:text-white">
//                 <Share2 className="w-4 h-4" />
//               </button>
//               <button onClick={() => setIsSaved(!isSaved)} className={`${isSaved ? 'text-[#4ade80]' : 'hover:text-white'}`}>
//                 <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#4ade80]' : ''}`} />
//               </button>

//               {/* 🚨 THREE DOT MENU 🚨 */}
//               {isOwner && (
//                 <div className="relative" ref={menuRef}>
//                   <button 
//                     onClick={() => setIsMenuOpen(!isMenuOpen)} 
//                     className={`hover:text-white transition-colors ${isMenuOpen ? 'text-white' : ''}`}
//                   >
//                     <MoreVertical className="w-4 h-4" />
//                   </button>

//                   <AnimatePresence>
//                     {isMenuOpen && (
//                       <motion.div 
//                         initial={{ opacity: 0, scale: 0.95, y: 10 }} 
//                         animate={{ opacity: 1, scale: 1, y: 0 }} 
//                         exit={{ opacity: 0, scale: 0.95, y: 10 }}
//                         className="absolute bottom-full right-0 mb-2 w-32 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-xl overflow-hidden z-50"
//                       >
//                         <button 
//                           onClick={() => { setIsMenuOpen(false); setShowDeleteConfirm(true); }}
//                           className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-500 hover:bg-red-500/10 transition-colors"
//                         >
//                           <Trash2 className="w-4 h-4" />
//                           Delete
//                         </button>
//                       </motion.div>
//                     )}
//                   </AnimatePresence>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* 🚨 DELETE CONFIRMATION MODAL 🚨 */}
//       <AnimatePresence>
//         {showDeleteConfirm && (
//           <>
//             <motion.div 
//               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
//               className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[300]"
//               onClick={() => setShowDeleteConfirm(false)}
//             />
//             <motion.div 
//               initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
//               className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-sm bg-[#1a1a1a] border border-white/10 rounded-2xl p-6 z-[301] shadow-2xl"
//             >
//               <h3 className="text-white font-bold text-lg mb-2">Delete Review?</h3>
//               <p className="text-gray-400 text-sm mb-6">
//                 Are you sure you want to delete this review? This action cannot be undone and will permanently remove your photos and text.
//               </p>
//               <div className="flex gap-3">
//                 <button 
//                   onClick={() => setShowDeleteConfirm(false)}
//                   className="flex-1 py-2.5 rounded-xl bg-[#2a2a2a] text-white font-medium text-sm hover:bg-[#333] transition-colors"
//                 >
//                   Cancel
//                 </button>
//                 <button 
//                   onClick={handleDelete}
//                   disabled={isDeleting}
//                   className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-bold text-sm hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
//                 >
//                   {isDeleting ? 'Deleting...' : 'Yes, Delete'}
//                 </button>
//               </div>
//             </motion.div>
//           </>
//         )}
//       </AnimatePresence>

//       <CommentsModal 
//         isOpen={isCommentModalOpen} 
//         onClose={() => setIsCommentModalOpen(false)} 
//         review={review} 
//       />

//       {/* LIGHTBOX MODAL */}
//       <AnimatePresence>
//         {isLightboxOpen && (
//           <motion.div 
//             initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
//             className="fixed inset-0 z-[999] bg-black flex items-center justify-center p-0 md:p-10 overflow-hidden"
//             onClick={() => setIsLightboxOpen(false)}
//           >
//             <button 
//               className="absolute top-4 right-4 z-[1000] p-3 bg-white/10 rounded-full text-white hover:bg-white/20 transition-colors"
//               onClick={() => setIsLightboxOpen(false)}
//             >
//               <X className="w-6 h-6" />
//             </button>

//             <div 
//               className="relative w-full h-full md:w-auto md:h-auto md:max-w-4xl flex items-center justify-center overflow-hidden"
//               onClick={(e) => e.stopPropagation()} 
//             >
//               {isVideo ? (
//                 <video src={currentMedia} controls autoPlay playsInline className="w-full h-full md:max-h-[85vh] md:rounded-xl object-contain bg-black" />
//               ) : (
//                 <img 
//                   src={currentMedia} 
//                   alt="Enlarged View" 
//                   className="w-full h-full md:max-h-[85vh] md:rounded-xl object-contain select-none"
//                   draggable={false}
//                 />
//               )}
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </>
//   );
// }

"use client";

import { useState, useRef, useEffect } from 'react';
import { 
  Star, MessageSquare, Share2, Bookmark, 
  Image as ImageIcon, X, MoreVertical, Trash2, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useInView, motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import CommentsModal from './CommentsModal';
import ReviewLikeButton from '@/components/ui/ReviewLikeButton';

interface ReviewCardProps {
  review: any;
  venueSlug: string;
  block: string;
  row: string;
  seat: string;
}

export default function ReviewCard({ review, venueSlug, block, row, seat }: ReviewCardProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false); 
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // CAROUSEL STATE
  const [showScrollBtns, setShowScrollBtns] = useState(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout>();

  // 🚨 ZOOM & PAN STATE
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const lightboxRef = useRef<HTMLDivElement>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { amount: 0.5 });
  const isOwner = true; 

  // 🚨 LOCK BODY SCROLL WHEN LIGHTBOX IS OPEN
  useEffect(() => {
    if (isLightboxOpen) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      setScale(1);
      setPosition({ x: 0, y: 0 });
    }
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [isLightboxOpen]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setIsMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  let mediaList: string[] = [];
  if (Array.isArray(review.mediaUrls) && review.mediaUrls.length > 0) {
    mediaList = review.mediaUrls.filter((url: string) => url && url.trim() !== '');
  } else if (review.mediaUrl && typeof review.mediaUrl === 'string' && review.mediaUrl.trim() !== '') {
    mediaList = [review.mediaUrl];
  }

  const currentMedia = mediaList[currentIndex] || '';
  const isVideo = currentMedia.match(/\.(mp4|webm|ogg|mov|m4v)$/i);

  useEffect(() => {
    if (videoRef.current && isVideo) {
      if (isInView && !isLightboxOpen) videoRef.current.play().catch(() => {}); 
      else videoRef.current.pause();
    }
  }, [isInView, isVideo, currentIndex, isLightboxOpen]);

  // CAROUSEL NAVIGATION
  const triggerScrollUI = () => {
    setShowScrollBtns(true);
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => setShowScrollBtns(false), 1500);
  };

  const nextMedia = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % mediaList.length);
    triggerScrollUI();
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };
  
  const prevMedia = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + mediaList.length) % mediaList.length);
    triggerScrollUI();
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  // 🚨 ZOOM HANDLERS
  const handleWheel = (e: React.WheelEvent) => {
    if (isVideo) return;
    e.preventDefault(); // 🚨 STOP PAGE SCROLL
    e.stopPropagation();
    
    const zoomSensitivity = 0.002;
    const newScale = Math.min(Math.max(1, scale - e.deltaY * zoomSensitivity), 4);
    setScale(newScale);
    if (newScale === 1) setPosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale > 1 && !isVideo) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && scale > 1) {
      setPosition({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && !isVideo) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const initialDistance = Math.hypot(touch1.clientX - touch2.clientX, touch1.clientY - touch2.clientY);
      if (lightboxRef.current) {
        (lightboxRef.current as any).initialDistance = initialDistance;
        (lightboxRef.current as any).initialScale = scale;
      }
    } else if (e.touches.length === 1 && scale > 1 && !isVideo) {
      setIsDragging(true);
      setDragStart({ x: e.touches[0].clientX - position.x, y: e.touches[0].clientY - position.y });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && !isVideo && lightboxRef.current) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const currentDistance = Math.hypot(touch1.clientX - touch2.clientX, touch1.clientY - touch2.clientY);
      const initialDistance = (lightboxRef.current as any).initialDistance;
      const initialScale = (lightboxRef.current as any).initialScale;
      
      if (initialDistance) {
        const newScale = Math.min(Math.max(1, initialScale * (currentDistance / initialDistance)), 4);
        setScale(newScale);
      }
    } else if (e.touches.length === 1 && isDragging && scale > 1 && !isVideo) {
      setPosition({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y
      });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    if (lightboxRef.current) {
      (lightboxRef.current as any).initialDistance = null;
      (lightboxRef.current as any).initialScale = null;
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/reviews?id=${review._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) router.refresh(); 
      else alert("Failed to delete review: " + data.error);
    } catch (err) {
      alert("An error occurred while deleting.");
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <>
      <div ref={cardRef} className="bg-[#141414] rounded-2xl border border-white/5 overflow-hidden">
        
        <div className="flex items-center justify-between p-4 pb-2">
          <span className="text-sm font-bold text-gray-300">@{review.username || 'Anonymous'}</span>
          <div className="flex items-center gap-0.5">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'text-[#4ade80] fill-[#4ade80]' : 'text-gray-600'}`} />
            ))}
          </div>
        </div>

        {/* MEDIA CAROUSEL */}
        {mediaList.length > 0 ? (
          <div 
            className="relative w-full h-64 md:h-80 bg-black group flex items-center justify-center overflow-hidden cursor-pointer"
            onClick={() => setIsLightboxOpen(true)}
            onMouseMove={triggerScrollUI}
            onTouchStart={triggerScrollUI}
          >
            <video 
              ref={videoRef}
              src={isVideo ? currentMedia : undefined} 
              loop playsInline muted suppressHydrationWarning={true}
              className={`w-full h-full object-contain ${isVideo ? 'block' : 'hidden'}`}
            />
            <img 
              src={!isVideo ? currentMedia : undefined} 
              alt="Seat View" 
              className={`w-full h-full object-cover ${!isVideo ? 'block' : 'hidden'}`} 
            />

            {mediaList.length > 1 && (
              <AnimatePresence>
                {showScrollBtns && (
                  <>
                    <motion.button 
                      initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                      onClick={prevMedia} 
                      className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 backdrop-blur-md p-2 rounded-full text-white z-20 hover:bg-black/80"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </motion.button>
                    <motion.button 
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                      onClick={nextMedia} 
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 backdrop-blur-md p-2 rounded-full text-white z-20 hover:bg-black/80"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </motion.button>
                  </>
                )}
              </AnimatePresence>
            )}

            {mediaList.length > 1 && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
                {mediaList.map((_, idx) => (
                  <div key={idx} className={`w-1.5 h-1.5 rounded-full transition-colors ${idx === currentIndex ? 'bg-white' : 'bg-white/40'}`} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="w-full h-48 bg-[#1a1a1a] flex flex-col items-center justify-center border-b border-white/5 text-gray-500">
            <ImageIcon className="w-8 h-8 mb-2 opacity-50" />
            <span className="text-xs font-medium">No media uploaded</span>
          </div>
        )}

        <div className="p-4">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-sm font-bold text-white truncate max-w-[70%]">{review.eventName}</span>
            <span className="text-[11px] text-gray-500">
              {review.createdAt || review.updatedAt ? new Date(review.createdAt || review.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Unknown Date'}
            </span>
          </div>

          <p className="text-sm text-gray-400 truncate w-full mb-3">{review.reviewText}</p>

          <div className="flex items-center justify-between pt-3 border-t border-white/5">
            <div className="flex items-center gap-5">
              <ReviewLikeButton reviewId={review._id} initialLikes={review.likes || 0} />
              
              <button onClick={() => setIsCommentModalOpen(true)} className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors">
                <MessageSquare className="w-4 h-4" />
                <span className="text-xs font-medium">{review.comments || 0}</span>
              </button>
            </div>
            
            <div className="flex items-center gap-4 text-gray-400 relative">
              <button onClick={() => { if (navigator.share) navigator.share({ title: 'SeatsView', url: window.location.href }); else { navigator.clipboard.writeText(window.location.href); alert('Link copied!'); } }} className="hover:text-white"><Share2 className="w-4 h-4" /></button>
              <button onClick={() => setIsSaved(!isSaved)} className={`${isSaved ? 'text-[#4ade80]' : 'hover:text-white'}`}><Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#4ade80]' : ''}`} /></button>

              {isOwner && (
                <div className="relative" ref={menuRef}>
                  <button onClick={() => setIsMenuOpen(!isMenuOpen)} className={`hover:text-white transition-colors ${isMenuOpen ? 'text-white' : ''}`}><MoreVertical className="w-4 h-4" /></button>
                  <AnimatePresence>
                    {isMenuOpen && (
                      <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="absolute bottom-full right-0 mb-2 w-32 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-xl overflow-hidden z-50">
                        <button onClick={() => { setIsMenuOpen(false); setShowDeleteConfirm(true); }} className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-500 hover:bg-red-500/10 transition-colors"><Trash2 className="w-4 h-4" />Delete</button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* DELETE MODAL */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[300]" onClick={() => setShowDeleteConfirm(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-sm bg-[#1a1a1a] border border-white/10 rounded-2xl p-6 z-[301] shadow-2xl">
              <h3 className="text-white font-bold text-lg mb-2">Delete Review?</h3>
              <p className="text-gray-400 text-sm mb-6">Are you sure? This will permanently remove your photos and text.</p>
              <div className="flex gap-3">
                <button onClick={() => setShowDeleteConfirm(false)} className="flex-1 py-2.5 rounded-xl bg-[#2a2a2a] text-white font-medium text-sm hover:bg-[#333] transition-colors">Cancel</button>
                <button onClick={handleDelete} disabled={isDeleting} className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-bold text-sm hover:bg-red-600 transition-colors disabled:opacity-50">{isDeleting ? 'Deleting...' : 'Yes, Delete'}</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <CommentsModal 
        isOpen={isCommentModalOpen} 
        onClose={() => setIsCommentModalOpen(false)} 
        review={review} 
        onCommentAdded={() => router.refresh()} 
      />

      {/* 🚨 FULL SCREEN LIGHTBOX WITH ZOOM & PAN 🚨 */}
      <AnimatePresence>
        {isLightboxOpen && (
          <motion.div 
            ref={lightboxRef}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[999] bg-black flex items-center justify-center p-0 md:p-4 overflow-hidden"
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onClick={(e) => { if (scale === 1) setIsLightboxOpen(false); }}
          >
            <button 
              className="absolute top-4 right-4 z-[1000] p-3 bg-black/60 backdrop-blur-md rounded-full text-white hover:bg-black/80 transition-colors"
              onClick={() => setIsLightboxOpen(false)}
            >
              <X className="w-6 h-6" />
            </button>

            {/* 🚨 MEDIA WRAPPER (FULL SCREEN) 🚨 */}
            <div 
              className="relative w-full h-full flex items-center justify-center overflow-hidden"
              onClick={(e) => e.stopPropagation()} 
            >
              {isVideo ? (
                <video src={currentMedia} controls autoPlay playsInline className="w-full h-full object-contain bg-black" />
              ) : (
                <motion.img 
                  src={currentMedia} 
                  alt="Enlarged View" 
                  style={{ 
                    scale: scale,
                    x: position.x,
                    y: position.y,
                    cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default'
                  }}
                  className="w-full h-full object-contain select-none"
                  draggable={false}
                />
              )}

              {/* LIGHTBOX NAVIGATION */}
              {mediaList.length > 1 && (
                <>
                  <button onClick={(e) => { e.stopPropagation(); prevMedia(e); }} className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 p-3 rounded-full text-white hover:bg-black/80 transition-colors z-50"><ChevronLeft className="w-8 h-8" /></button>
                  <button onClick={(e) => { e.stopPropagation(); nextMedia(e); }} className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 p-3 rounded-full text-white hover:bg-black/80 transition-colors z-50"><ChevronRight className="w-8 h-8" /></button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}