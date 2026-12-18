// "use client";

// import { useState, useRef, useEffect, useMemo } from 'react';
// import { useRouter } from 'next/navigation';
// import { 
//   Star, Check, ArrowRight, ArrowLeft, Sparkles, X, 
//   Search, UploadCloud, AlertCircle, Play, ChevronDown, MapPin 
// } from 'lucide-react';
// import { motion, AnimatePresence } from 'framer-motion';

// export default function UploadForm() {
//   const router = useRouter();
//   const [currentStep, setCurrentStep] = useState(1);

//   // Form State
//   const [selectedVenue, setSelectedVenue] = useState('');
//   const [isCreatingVenue, setIsCreatingVenue] = useState(false);
//   const [newVenueName, setNewVenueName] = useState('');
//   const [newVenueLocation, setNewVenueLocation] = useState('');
//   const [newVenueCapacity, setNewVenueCapacity] = useState('');
//   const [eventName, setEventName] = useState('');
//   const [section, setSection] = useState('');
//   const [row, setRow] = useState('');
//   const [seat, setSeat] = useState('');

//   // Media State
//   const [mediaFiles, setMediaFiles] = useState<File[]>([]);
//   const [mediaPreviews, setMediaPreviews] = useState<string[]>([]);
//   const [uploadError, setUploadError] = useState<string | null>(null);
//   const [enlargedMedia, setEnlargedMedia] = useState<{ url: string; type: string } | null>(null); 
//   const fileInputRef = useRef<HTMLInputElement>(null);

//   const [rating, setRating] = useState(0);
//   const [hoverRating, setHoverRating] = useState(0);
//   const [review, setReview] = useState('');

//   // UI State
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [success, setSuccess] = useState(false);
//   const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

//   // 🚨 VENUE DROPDOWN STATE
//   const [venues, setVenues] = useState<{ _id: string; name: string; location: string; recentViews: number; events: string[] }[]>([]);
//   const [isLoadingVenues, setIsLoadingVenues] = useState(true);
//   const [isDropdownOpen, setIsDropdownOpen] = useState(false);
//   const [searchQuery, setSearchQuery] = useState('');
//   const dropdownRef = useRef<HTMLDivElement>(null);

//   // 🚨 EVENT DROPDOWN STATE
//   const [isEventDropdownOpen, setIsEventDropdownOpen] = useState(false);
//   const [eventSearchQuery, setEventSearchQuery] = useState('');
//   const eventDropdownRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     async function fetchVenues() {
//       try {
//         const res = await fetch('/api/venues');
//         const data = await res.json();
//         if (data.success) {
//           setVenues(data.data);
//         }
//       } catch (err) {
//         console.error("Failed to load venues", err);
//       } finally {
//         setIsLoadingVenues(false);
//       }
//     }
//     fetchVenues();
//   }, []);

//   // Close dropdowns if clicking outside
//   useEffect(() => {
//     function handleClickOutside(event: MouseEvent) {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
//         setIsDropdownOpen(false);
//       }
//       if (eventDropdownRef.current && !eventDropdownRef.current.contains(event.target as Node)) {
//         setIsEventDropdownOpen(false);
//       }
//     }
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   // VENUE FILTERING LOGIC
//   const filteredVenues = useMemo(() => {
//     const sorted = [...venues].sort((a, b) => (b.recentViews || 0) - (a.recentViews || 0));
//     if (searchQuery.trim()) {
//       return sorted.filter(v => 
//         v.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
//         v.location.toLowerCase().includes(searchQuery.toLowerCase())
//       ).slice(0, 7);
//     }
//     return sorted.slice(0, 7);
//   }, [venues, searchQuery]);

//   // 🚨 EVENT FILTERING LOGIC
//   const availableEvents = useMemo(() => {
//     const selected = venues.find(v => v.name === selectedVenue);
//     return selected?.events || [];
//   }, [venues, selectedVenue]);

//   const filteredEvents = useMemo(() => {
//     if (eventSearchQuery.trim()) {
//       return availableEvents.filter(e => 
//         e.toLowerCase().includes(eventSearchQuery.toLowerCase())
//       ).slice(0, 7);
//     }
//     return availableEvents.slice(0, 7);
//   }, [availableEvents, eventSearchQuery]);

//   const selectVenue = (venue: any) => {
//     setSelectedVenue(venue.name);
//     setIsDropdownOpen(false);
//     setSearchQuery('');
//     setEventName(''); // Reset event when venue changes
//     setEventSearchQuery('');
//     setFormErrors(prev => ({...prev, venue: '', eventName: ''}));
//   };

//   const clearSelection = () => {
//     setSelectedVenue('');
//     setSearchQuery('');
//     setEventName('');
//     setEventSearchQuery('');
//     setIsDropdownOpen(true);
//   };

//   const selectEvent = (evt: string) => {
//     setEventName(evt);
//     setIsEventDropdownOpen(false);
//     setEventSearchQuery('');
//     setFormErrors(prev => ({...prev, eventName: ''}));
//   };

//   const nextStep = () => {
//     if (currentStep === 1) {
//       const errors: { [key: string]: string } = {};
//       if (!selectedVenue && !isCreatingVenue) errors.venue = "Please select or create a venue.";
//       if (isCreatingVenue && !newVenueName.trim()) errors.venue = "New venue name is required.";
//       if (!eventName) errors.eventName = "Event name is required.";
//       if (!section) errors.section = "Section is required.";
//       if (!row) errors.row = "Row is required.";
//       if (!seat) errors.seat = "Seat is required.";
//       if (Object.keys(errors).length > 0) {
//         setFormErrors(errors);
//         return;
//       }
//     }
//     if (currentStep === 2) {
//       if (mediaFiles.length === 0) {
//         setUploadError("Please upload at least one image or video to continue.");
//         return;
//       }
//     }

//     setFormErrors({});
//     setUploadError(null);
//     if (currentStep < 3) setCurrentStep(currentStep + 1);
//   };

//   const prevStep = () => {
//     setFormErrors({});
//     setUploadError(null);
//     if (currentStep > 1) setCurrentStep(currentStep - 1);
//   };

//   const handleFiles = (files: File[]) => {
//     setUploadError(null);
//     let newImagesCount = mediaFiles.filter(f => f.type.startsWith('image/')).length;
//     let newVideosCount = mediaFiles.filter(f => f.type.startsWith('video/')).length;

//     const validFiles: File[] = [];
//     const validPreviews: string[] = [];

//     for (const file of files) {
//       if (file.type.startsWith('image/')) {
//         if (file.type !== 'image/jpeg' && file.type !== 'image/png') {
//           setUploadError("Only JPG and PNG images are allowed.");
//           continue;
//         }
//         if (file.size > 3 * 1024 * 1024) {
//           setUploadError("Image is too large. Maximum size is 3MB.");
//           continue;
//         }
//         if (newImagesCount >= 2) {
//           setUploadError("You can only upload a maximum of 2 images.");
//           continue;
//         }
//         newImagesCount++;
//       } 
//       else if (file.type.startsWith('video/')) {
//         if (file.size > 7 * 1024 * 1024) {
//           setUploadError("Video is too large. Maximum size is 7MB.");
//           continue;
//         }
//         if (newVideosCount >= 1) {
//           setUploadError("You can only upload a maximum of 1 video.");
//           continue;
//         }
//         newVideosCount++;
//       } 
//       else {
//         setUploadError("Unsupported file type. Please upload JPG, PNG, or MP4.");
//         continue;
//       }

//       validFiles.push(file);
//       validPreviews.push(URL.createObjectURL(file));
//     }

//     if (validFiles.length > 0) {
//       setMediaFiles([...mediaFiles, ...validFiles]);
//       setMediaPreviews([...mediaPreviews, ...validPreviews]);
//     }
//   };

//   const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const files = Array.from(e.target.files || []);
//     if (files.length > 0) handleFiles(files);
//     e.target.value = ''; 
//   };

//   const handleDrop = (e: React.DragEvent) => {
//     e.preventDefault();
//     const files = Array.from(e.dataTransfer.files || []);
//     if (files.length > 0) handleFiles(files);
//   };

//   const removeMedia = (index: number) => {
//     const newFiles = [...mediaFiles];
//     const newPreviews = [...mediaPreviews];
//     newFiles.splice(index, 1);
//     newPreviews.splice(index, 1);
//     setMediaFiles(newFiles);
//     setMediaPreviews(newPreviews);
//     setUploadError(null);
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     const errors: { [key: string]: string } = {};
//     if (rating === 0) errors.rating = "Please select a star rating.";
//     if (!review.trim()) errors.review = "Please write a short review.";
//     if (Object.keys(errors).length > 0) {
//       setFormErrors(errors);
//       return; 
//     }

//     if (mediaFiles.length === 0) {
//       alert("No media files selected. Please go back and upload a photo or video.");
//       return;
//     }

//     setIsSubmitting(true);
//     setFormErrors({});

//     try {
//       let finalVenueId = '';

//       if (isCreatingVenue) {
//         const venueRes = await fetch('/api/venues', {
//           method: 'POST',
//           headers: { 'Content-Type': 'application/json' },
//           body: JSON.stringify({
//             name: newVenueName,
//             location: newVenueLocation || 'Location TBD',
//             capacity: newVenueCapacity ? parseInt(newVenueCapacity) : 0,
//           }),
//         });
//         const venueData = await venueRes.json();
//         if (!venueData.success) {
//           throw new Error("Failed to create new venue: " + venueData.error);
//         }
//         finalVenueId = venueData.data.name; 
//       } else {
//         const selected = venues.find(v => v.name === selectedVenue);
//         if (!selected) throw new Error("Selected venue not found.");
//         finalVenueId = selected.name;
//       }

//       const uploadedUrls: string[] = [];
//       for (const file of mediaFiles) {
//         const formData = new FormData();
//         formData.append('file', file);

//         const uploadRes = await fetch('/api/upload', {
//           method: 'POST',
//           body: formData,
//         });

//         const uploadData = await uploadRes.json();
//         if (uploadData.success) {
//           uploadedUrls.push(uploadData.url);
//         } else {
//           throw new Error(`Failed to upload ${file.name}: ${uploadData.error}`);
//         }
//       }

//       if (uploadedUrls.length === 0) {
//         throw new Error("No media files were uploaded. Please check file sizes and formats.");
//       }

//       if (process.env.NODE_ENV === 'development') {
//         console.log("🚀 Sending to DB with mediaUrls:", uploadedUrls);
//       }

//       const response = await fetch('/api/reviews', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           venueId: finalVenueId,
//           eventName,
//           section,
//           row,
//           seat,
//           rating,
//           reviewText: review,
//           mediaUrls: uploadedUrls, 
//         }),
//       });

//       const data = await response.json();

//       if (data.success) {
//         setIsSubmitting(false);
//         setSuccess(true);
//       } else {
//         alert("Database Error: " + data.error);
//         setIsSubmitting(false);
//       }
//     } catch (error: any) {
//       console.error(error);
//       alert(error.message); 
//       setIsSubmitting(false);
//     }
//   };

//   const resetForm = () => {
//     setSuccess(false);
//     setCurrentStep(1);
//     setSelectedVenue('');
//     setIsCreatingVenue(false);
//     setNewVenueName('');
//     setNewVenueLocation('');
//     setNewVenueCapacity('');
//     setEventName('');
//     setSection('');
//     setRow('');
//     setSeat('');
//     setMediaFiles([]);
//     setMediaPreviews([]);
//     setUploadError(null);
//     setRating(0);
//     setReview('');
//     setFormErrors({});
//   };

//   const slideVariants = {
//     enter: (direction: number) => ({ x: direction > 0 ? 50 : -50, opacity: 0 }),
//     center: { x: 0, opacity: 1 },
//     exit: (direction: number) => ({ x: direction < 0 ? 50 : -50, opacity: 0 })
//   };

//   const wordCount = review.trim() === '' ? 0 : review.trim().split(/\s+/).length;

//   if (success) {
//     return (
//       <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center py-16 px-4 text-center">
//         <div className="relative mb-8">
//           <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.6, type: "spring", bounce: 0.5 }} className="w-20 h-20 bg-[#4ade80]/20 rounded-full flex items-center justify-center">
//             <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 200 }} className="w-14 h-14 bg-[#4ade80] rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(74,222,128,0.6)]">
//               <Check className="w-8 h-8 text-black stroke-[4]" />
//             </motion.div>
//           </motion.div>
//           <motion.div animate={{ rotate: 360 }} transition={{ duration: 10, repeat: Infinity, ease: "linear" }} className="absolute -top-4 -right-4"><Sparkles className="w-6 h-6 text-[#4ade80]" /></motion.div>
//           <motion.div animate={{ rotate: -360 }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }} className="absolute -bottom-4 -left-4"><Sparkles className="w-5 h-5 text-[#4ade80]" /></motion.div>
//         </div>
//         <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Thank You!</h2>
//         <p className="text-gray-400 text-sm max-w-xs mx-auto mb-8">Your experience has been successfully posted.</p>
//         <button onClick={resetForm} className="bg-[#1a1a1a] text-white px-6 py-3 rounded-xl hover:bg-white/10 transition-colors font-medium border border-white/10 mb-6">Post Another Experience</button>
//         <button onClick={() => router.back()} className="text-gray-500 text-sm underline underline-offset-4 hover:text-[#4ade80] transition-colors">Go Back</button>
//       </motion.div>
//     );
//   }

//   return (
//     <div className="w-full max-w-xl mx-auto">
//       <AnimatePresence>
//         {enlargedMedia && (
//           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 md:p-10" onClick={() => setEnlargedMedia(null)}>
//             <button className="absolute top-6 right-6 p-3 bg-white/10 rounded-full hover:bg-red-500 text-white transition-colors z-[110]" onClick={(e) => { e.stopPropagation(); setEnlargedMedia(null); }}>
//               <X className="w-6 h-6" />
//             </button>
//             {enlargedMedia.type.startsWith('video/') ? (
//               <video src={enlargedMedia.url} controls autoPlay playsInline className="w-full max-h-[90vh] object-contain rounded-xl shadow-2xl bg-black" onClick={(e) => e.stopPropagation()} />
//             ) : (
//               <img src={enlargedMedia.url} className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl" alt="Enlarged Preview" onClick={(e) => e.stopPropagation()} />
//             )}
//           </motion.div>
//         )}
//       </AnimatePresence>

//       <div className="flex items-center justify-between mb-6 md:mb-8 relative">
//         <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-[#1a1a1a] rounded-full -z-10"></div>
//         <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#4ade80] rounded-full transition-all duration-300 -z-10" style={{ width: `${((currentStep - 1) / 2) * 100}%` }}></div>
//         {[1, 2, 3].map((step) => (
//           <div key={step} className={`w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center text-xs md:text-sm font-bold transition-colors duration-300 ${step <= currentStep ? 'bg-[#4ade80] text-black shadow-[0_0_15px_rgba(74,222,128,0.4)]' : 'bg-[#1a1a1a] text-gray-500'}`}>
//             {step < currentStep ? <Check className="w-3 h-3 md:w-4 md:h-4" /> : step}
//           </div>
//         ))}
//       </div>

//       <form onSubmit={handleSubmit} className="relative min-h-[350px] md:min-h-[400px]">
//         <AnimatePresence mode="wait" custom={1}>
//           {currentStep === 1 && (
//             <motion.div key="step1" initial="enter" animate="center" exit="exit" variants={slideVariants} transition={{ duration: 0.3 }} className="flex flex-col gap-4 md:gap-6">
              
//               {/* VENUE SELECTION */}
//               <div className="flex flex-col gap-1.5 md:gap-2" ref={dropdownRef}>
//                 <label className="text-gray-400 text-xs md:text-sm font-medium">Venue</label>
                
//                 {!isCreatingVenue ? (
//                   <div className="relative">
//                     <div 
//                       onClick={() => setIsDropdownOpen(true)}
//                       className={`w-full bg-[#1a1a1a] text-white text-sm md:text-base rounded-xl px-3 py-3 md:px-4 md:py-3.5 border cursor-pointer flex items-center justify-between transition-colors ${formErrors.venue ? 'border-red-500 ring-1 ring-red-500' : isDropdownOpen ? 'border-[#4ade80] ring-1 ring-[#4ade80]' : 'border-white/5'}`}
//                     >
//                       <span className={selectedVenue ? 'text-white' : 'text-gray-500'}>
//                         {selectedVenue || (isLoadingVenues ? 'Loading venues...' : 'Search and select a venue...')}
//                       </span>
                      
//                       <div className="flex items-center gap-2">
//                         {selectedVenue ? (
//                           <button type="button" onClick={(e) => { e.stopPropagation(); clearSelection(); }} className="text-gray-400 hover:text-white">
//                             <X className="w-4 h-4" />
//                           </button>
//                         ) : (
//                           <>
//                             <Search className="w-4 h-4 text-gray-500" />
//                             <ChevronDown className="w-4 h-4 text-gray-500" />
//                           </>
//                         )}
//                       </div>
//                     </div>

//                     <AnimatePresence>
//                       {isDropdownOpen && (
//                         <motion.div 
//                           initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
//                           className="absolute top-full left-0 w-full mt-2 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50"
//                         >
//                           <div className="p-2 border-b border-white/5">
//                             <input 
//                               type="text" 
//                               autoFocus
//                               placeholder="Type to search..." 
//                               value={searchQuery} 
//                               onChange={(e) => setSearchQuery(e.target.value)} 
//                               className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 focus:outline-none" 
//                             />
//                           </div>
                          
//                           <div className="max-h-60 overflow-y-auto py-1">
//                             {filteredVenues.length > 0 ? (
//                               filteredVenues.map((v) => (
//                                 <button 
//                                   key={v._id} 
//                                   type="button"
//                                   onClick={() => selectVenue(v)} 
//                                   className="w-full text-left px-4 py-3 text-sm hover:bg-[#4ade80]/10 transition-colors flex flex-col gap-0.5"
//                                 >
//                                   <span className="text-white font-medium">{v.name}</span>
//                                   <span className="text-gray-500 text-xs flex items-center gap-1"><MapPin className="w-3 h-3" /> {v.location}</span>
//                                 </button>
//                               ))
//                             ) : (
//                               <div className="px-4 py-6 text-center text-gray-500 text-sm">
//                                 No venues found matching "{searchQuery}"
//                               </div>
//                             )}
//                           </div>

//                           <div className="p-2 border-t border-white/5 bg-[#141414]">
//                             <button 
//                               type="button" 
//                               onClick={() => { setIsCreatingVenue(true); setIsDropdownOpen(false); }} 
//                               className="w-full text-center px-4 py-2.5 text-sm text-[#4ade80] font-bold hover:bg-[#4ade80]/10 rounded-lg transition-colors"
//                             >
//                               + Create a new venue
//                             </button>
//                           </div>
//                         </motion.div>
//                       )}
//                     </AnimatePresence>
//                   </div>
//                 ) : (
//                   <div className="flex flex-col gap-2 p-3 bg-[#1a1a1a] rounded-xl border border-white/5 relative">
//                     <button type="button" onClick={() => setIsCreatingVenue(false)} className="absolute top-3 right-3 p-1 bg-white/10 rounded-full hover:bg-white/20 z-10"><X className="w-4 h-4 text-gray-400" /></button>
//                     <input type="text" autoFocus value={newVenueName} onChange={(e) => setNewVenueName(e.target.value)} placeholder="New venue name (Required)" className={`w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2 focus:outline-none border transition-colors ${formErrors.venue ? 'border-red-500' : 'border-transparent'}`} />
//                     <input type="text" value={newVenueLocation} onChange={(e) => setNewVenueLocation(e.target.value)} placeholder="Location (e.g. London, UK)" className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2 focus:outline-none border border-transparent" />
//                     <input type="number" value={newVenueCapacity} onChange={(e) => setNewVenueCapacity(e.target.value)} placeholder="Capacity (e.g. 15000)" className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2 focus:outline-none border border-transparent" />
//                   </div>
//                 )}
//                 {formErrors.venue && <p className="text-red-500 text-xs mt-1">{formErrors.venue}</p>}
//               </div>

//               {/* 🚨 EVENT SELECTION (CUSTOM SEARCHABLE DROPDOWN) 🚨 */}
//               <div className="flex flex-col gap-1.5 md:gap-2" ref={eventDropdownRef}>
//                 <label className="text-gray-400 text-xs md:text-sm font-medium">Event Name</label>
                
//                 <div className="relative">
//                   {/* The Input Box (acts as a button if events exist, or a text input if new venue) */}
//                   {availableEvents.length > 0 ? (
//                     <div 
//                       onClick={() => setIsEventDropdownOpen(true)}
//                       className={`w-full bg-[#1a1a1a] text-white text-sm md:text-base rounded-xl px-3 py-3 md:px-4 md:py-3.5 border cursor-pointer flex items-center justify-between transition-colors ${formErrors.eventName ? 'border-red-500 ring-1 ring-red-500' : isEventDropdownOpen ? 'border-[#4ade80] ring-1 ring-[#4ade80]' : 'border-white/5'}`}
//                     >
//                       <span className={eventName ? 'text-white' : 'text-gray-500'}>
//                         {eventName || 'Search or select an event...'}
//                       </span>
                      
//                       <div className="flex items-center gap-2">
//                         {eventName ? (
//                           <button type="button" onClick={(e) => { e.stopPropagation(); setEventName(''); setIsEventDropdownOpen(true); }} className="text-gray-400 hover:text-white">
//                             <X className="w-4 h-4" />
//                           </button>
//                         ) : (
//                           <>
//                             <Search className="w-4 h-4 text-gray-500" />
//                             <ChevronDown className="w-4 h-4 text-gray-500" />
//                           </>
//                         )}
//                       </div>
//                     </div>
//                   ) : (
//                     // Standard input if no previous events exist for this venue (or if it's a new venue)
//                     <input 
//                       type="text" 
//                       value={eventName} 
//                       onChange={(e) => { setEventName(e.target.value); setFormErrors(prev => ({...prev, eventName: ''})); }} 
//                       placeholder={isCreatingVenue ? "e.g. First ever event" : "e.g. Wimbledon Finals 2026"} 
//                       className={`w-full bg-[#1a1a1a] text-white text-sm md:text-base rounded-xl px-3 py-3 md:px-4 md:py-3.5 focus:outline-none border transition-colors ${formErrors.eventName ? 'border-red-500 ring-1 ring-red-500' : 'focus:ring-1 focus:ring-[#4ade80] border-white/5'}`} 
//                     />
//                   )}

//                   {/* The Dropdown */}
//                   {availableEvents.length > 0 && (
//                     <AnimatePresence>
//                       {isEventDropdownOpen && (
//                         <motion.div 
//                           initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
//                           className="absolute top-full left-0 w-full mt-2 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-40"
//                         >
//                           <div className="p-2 border-b border-white/5">
//                             <input 
//                               type="text" 
//                               autoFocus
//                               placeholder="Type to search events..." 
//                               value={eventSearchQuery} 
//                               onChange={(e) => setEventSearchQuery(e.target.value)} 
//                               className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 focus:outline-none" 
//                             />
//                           </div>
                          
//                           <div className="max-h-60 overflow-y-auto py-1">
//                             {filteredEvents.length > 0 ? (
//                               filteredEvents.map((evt, idx) => (
//                                 <button 
//                                   key={idx} 
//                                   type="button"
//                                   onClick={() => selectEvent(evt)} 
//                                   className="w-full text-left px-4 py-3 text-sm hover:bg-[#4ade80]/10 transition-colors text-white font-medium"
//                                 >
//                                   {evt}
//                                 </button>
//                               ))
//                             ) : (
//                               <div className="px-4 py-6 text-center text-gray-500 text-sm">
//                                 No events found matching "{eventSearchQuery}"
//                               </div>
//                             )}
//                           </div>
                          
//                           {/* Allow user to use their typed query as a new event */}
//                           {eventSearchQuery.trim() && !filteredEvents.includes(eventSearchQuery.trim()) && (
//                             <div className="p-2 border-t border-white/5 bg-[#141414]">
//                               <button 
//                                 type="button" 
//                                 onClick={() => selectEvent(eventSearchQuery.trim())} 
//                                 className="w-full text-center px-4 py-2.5 text-sm text-[#4ade80] font-bold hover:bg-[#4ade80]/10 rounded-lg transition-colors"
//                               >
//                                 Use "{eventSearchQuery.trim()}"
//                               </button>
//                             </div>
//                           )}
//                         </motion.div>
//                       )}
//                     </AnimatePresence>
//                   )}
//                 </div>
//                 {formErrors.eventName && <p className="text-red-500 text-xs mt-1">{formErrors.eventName}</p>}
//               </div>

//               <div className="grid grid-cols-3 gap-2 md:gap-3">
//                 <div className="flex flex-col gap-1.5 md:gap-2">
//                   <label className="text-gray-400 text-xs md:text-sm font-medium">Section</label>
//                   <input type="text" value={section} onChange={(e) => { setSection(e.target.value); setFormErrors(prev => ({...prev, section: ''})); }} placeholder="501" className={`w-full bg-[#1a1a1a] text-white text-sm md:text-base rounded-xl px-3 py-3 md:px-4 md:py-3.5 focus:outline-none border transition-colors ${formErrors.section ? 'border-red-500 ring-1 ring-red-500' : 'focus:ring-1 focus:ring-[#4ade80] border-white/5'}`} />
//                   {formErrors.section && <p className="text-red-500 text-xs mt-1">{formErrors.section}</p>}
//                 </div>
//                 <div className="flex flex-col gap-1.5 md:gap-2">
//                   <label className="text-gray-400 text-xs md:text-sm font-medium">Row</label>
//                   <input type="text" value={row} onChange={(e) => { setRow(e.target.value); setFormErrors(prev => ({...prev, row: ''})); }} placeholder="10" className={`w-full bg-[#1a1a1a] text-white text-sm md:text-base rounded-xl px-3 py-3 md:px-4 md:py-3.5 focus:outline-none border transition-colors ${formErrors.row ? 'border-red-500 ring-1 ring-red-500' : 'focus:ring-1 focus:ring-[#4ade80] border-white/5'}`} />
//                   {formErrors.row && <p className="text-red-500 text-xs mt-1">{formErrors.row}</p>}
//                 </div>
//                 <div className="flex flex-col gap-1.5 md:gap-2">
//                   <label className="text-gray-400 text-xs md:text-sm font-medium">Seat</label>
//                   <input type="text" value={seat} onChange={(e) => { setSeat(e.target.value); setFormErrors(prev => ({...prev, seat: ''})); }} placeholder="15" className={`w-full bg-[#1a1a1a] text-white text-sm md:text-base rounded-xl px-3 py-3 md:px-4 md:py-3.5 focus:outline-none border transition-colors ${formErrors.seat ? 'border-red-500 ring-1 ring-red-500' : 'focus:ring-1 focus:ring-[#4ade80] border-white/5'}`} />
//                   {formErrors.seat && <p className="text-red-500 text-xs mt-1">{formErrors.seat}</p>}
//                 </div>
//               </div>

//               <button type="button" onClick={nextStep} className="mt-2 md:mt-4 w-full bg-[#4ade80] text-black font-bold text-base md:text-lg py-3 md:py-4 rounded-xl hover:bg-green-400 transition-all flex items-center justify-center gap-2">Next Step <ArrowRight className="w-4 h-4 md:w-5 md:h-5" /></button>
//             </motion.div>
//           )}

//           {currentStep === 2 && (
//             <motion.div key="step2" initial="enter" animate="center" exit="exit" variants={slideVariants} transition={{ duration: 0.3 }} className="flex flex-col gap-4 md:gap-6">
//               <div className="flex flex-col gap-1.5 md:gap-2">
//                 <div className="flex justify-between items-end mb-1">
//                   <label className="text-gray-400 text-xs md:text-sm font-medium">Upload your views</label>
//                   <span className="text-[10px] md:text-xs text-gray-500">Max 2 Images (3MB ea) & 1 Video (7MB)</span>
//                 </div>
//                 <input type="file" ref={fileInputRef} onChange={handleMediaUpload} accept="image/jpeg,image/png,video/mp4,video/quicktime" multiple className="hidden" />

//                 {mediaPreviews.length > 0 && (
//                   <div className="grid grid-cols-3 gap-2 mb-2">
//                     {mediaPreviews.map((preview, index) => (
//                       <div key={index} onClick={() => setEnlargedMedia({ url: preview, type: mediaFiles[index]?.type || '' })} className="relative aspect-square rounded-xl overflow-hidden border border-white/10 group cursor-pointer bg-[#1a1a1a]">
//                         {mediaFiles[index]?.type.startsWith('video/') ? (
//                           <>
//                             <video src={preview} className="w-full h-full min-h-[100px] object-cover" preload="metadata" muted playsInline />
//                             <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition-colors pointer-events-none"><Play className="w-8 h-8 text-white fill-white" /></div>
//                           </>
//                         ) : (
//                           <img src={preview} alt={`Preview ${index}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
//                         )}
//                         <button type="button" onClick={(e) => { e.stopPropagation(); removeMedia(index); }} className="absolute top-1 right-1 p-1 bg-black/60 rounded-full hover:bg-red-500 transition-colors text-white opacity-0 group-hover:opacity-100 z-10"><X className="w-3 h-3" /></button>
//                       </div>
//                     ))}
//                   </div>
//                 )}

//                 {mediaPreviews.length < 3 && (
//                   <div onClick={() => fileInputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={handleDrop} className={`w-full border-2 border-dashed rounded-2xl bg-[#141414] hover:bg-[#1a1a1a] transition-colors cursor-pointer flex flex-col items-center justify-center py-10 md:py-14 px-4 group ${uploadError ? 'border-red-500/50 hover:border-red-500' : 'border-white/10 hover:border-[#4ade80]/50'}`}>
//                     <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#2a2a2a] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
//                       <UploadCloud className={`w-5 h-5 md:w-6 md:h-6 ${uploadError ? 'text-red-400' : 'text-gray-400 group-hover:text-[#4ade80]'} transition-colors`} />
//                     </div>
//                     <p className="text-white text-sm md:text-base font-medium">Click to upload or drag & drop</p>
//                     <p className="text-gray-500 text-[10px] md:text-xs mt-1 text-center">Add more media</p>
//                   </div>
//                 )}

//                 {uploadError && (<div className="mt-1 text-red-500 text-sm font-medium flex items-center gap-1"><AlertCircle className="w-4 h-4" /> {uploadError}</div>)}
//               </div>

//               <div className="flex gap-3 mt-2 md:mt-4">
//                 <button type="button" onClick={prevStep} className="w-1/3 bg-[#1a1a1a] text-white font-bold text-sm md:text-lg py-3 md:py-4 rounded-xl hover:bg-[#2a2a2a] transition-all flex items-center justify-center gap-2"><ArrowLeft className="w-4 h-4 md:w-5 md:h-5" /> Back</button>
//                 <button type="button" onClick={nextStep} className="w-2/3 bg-[#4ade80] text-black font-bold text-sm md:text-lg py-3 md:py-4 rounded-xl hover:bg-green-400 transition-all flex items-center justify-center gap-2">Next Step <ArrowRight className="w-4 h-4 md:w-5 md:h-5" /></button>
//               </div>
//             </motion.div>
//           )}

//           {currentStep === 3 && (
//             <motion.div key="step3" initial="enter" animate="center" exit="exit" variants={slideVariants} transition={{ duration: 0.3 }} className="flex flex-col gap-4 md:gap-6">
//               <div className="flex flex-col gap-1.5 md:gap-2">
//                 <label className="text-gray-400 text-xs md:text-sm font-medium">Rate this Seat</label>
//                 <div className="flex gap-1 md:gap-2">
//                   {[1, 2, 3, 4, 5].map((star) => (
//                     <button key={star} type="button" onClick={() => { setRating(star); setFormErrors(prev => ({...prev, rating: ''})) }} onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)} className="focus:outline-none transition-transform hover:scale-110 p-1">
//                       <Star className={`w-8 h-8 md:w-10 md:h-10 ${star <= (hoverRating || rating) ? 'text-[#4ade80] fill-[#4ade80]' : 'text-gray-600'} transition-colors`} />
//                     </button>
//                   ))}
//                 </div>
//                 {formErrors.rating && <p className="text-red-500 text-xs mt-1">{formErrors.rating}</p>}
//               </div>

//               <div className="flex flex-col gap-1.5 md:gap-2">
//                 <div className="flex justify-between items-center">
//                   <label className="text-gray-400 text-xs md:text-sm font-medium">Your Review</label>
//                   <span className={`text-xs ${wordCount > 700 ? 'text-red-500' : 'text-gray-500'}`}>{wordCount} / 700 words</span>
//                 </div>
//                 <textarea rows={4} value={review} onChange={(e) => { setReview(e.target.value); setFormErrors(prev => ({...prev, review: ''})) }} placeholder="What was the view like? Any obstructions? Tell us about your experience..." className={`w-full bg-[#1a1a1a] text-white text-sm md:text-base rounded-xl px-3 py-3 md:px-4 md:py-3.5 focus:outline-none border transition-colors resize-none ${formErrors.review ? 'border-red-500 ring-1 ring-red-500' : 'focus:ring-1 focus:ring-[#4ade80] border-white/5'}`}></textarea>
//                 {formErrors.review && <p className="text-red-500 text-xs mt-1">{formErrors.review}</p>}
//               </div>

//               <div className="flex gap-3 mt-2 md:mt-4">
//                 <button type="button" onClick={prevStep} disabled={isSubmitting} className="w-1/3 bg-[#1a1a1a] text-white font-bold text-sm md:text-lg py-3 md:py-4 rounded-xl hover:bg-[#2a2a2a] transition-all flex items-center justify-center gap-2 disabled:opacity-50"><ArrowLeft className="w-4 h-4 md:w-5 md:h-5" /> Back</button>
//                 <button type="submit" disabled={isSubmitting || wordCount > 700} className="w-2/3 bg-[#4ade80] text-black font-bold text-sm md:text-lg py-3 md:py-4 rounded-xl hover:bg-green-400 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
//                   {isSubmitting ? (
//                     <span className="flex items-center gap-2">
//                       <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-4 h-4 md:w-5 md:h-5 border-2 border-black border-t-transparent rounded-full" />
//                       Posting...
//                     </span>
//                   ) : "Submit Experience"}
//                 </button>
//               </div>
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </form>
//     </div>
//   );
// }

"use client";

import { useState, useRef, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Star, Check, ArrowRight, ArrowLeft, Sparkles, X, 
  Search, UploadCloud, AlertCircle, Play, ChevronDown, MapPin 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function UploadForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // 🚨 READ PREFILL PARAMS
  const prefillVenueSlug = searchParams.get('venue') || '';
  const prefillBlock = searchParams.get('block') || '';
  const prefillRow = searchParams.get('row') || '';
  const prefillSeat = searchParams.get('seat') || '';

  const [currentStep, setCurrentStep] = useState(1); // 🚨 ALWAYS START AT 1

  // Form State
  const [selectedVenue, setSelectedVenue] = useState('');
  const [isCreatingVenue, setIsCreatingVenue] = useState(false);
  const [newVenueName, setNewVenueName] = useState('');
  const [newVenueLocation, setNewVenueLocation] = useState('');
  const [newVenueCapacity, setNewVenueCapacity] = useState('');
  const [eventName, setEventName] = useState('');
  const [section, setSection] = useState(prefillBlock); // 🚨 Pre-filled
  const [row, setRow] = useState(prefillRow); // 🚨 Pre-filled
  const [seat, setSeat] = useState(prefillSeat); // 🚨 Pre-filled

  // Media State
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [mediaPreviews, setMediaPreviews] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [enlargedMedia, setEnlargedMedia] = useState<{ url: string; type: string } | null>(null); 
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [review, setReview] = useState('');

  // UI State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // VENUE DROPDOWN STATE
  const [venues, setVenues] = useState<{ _id: string; name: string; location: string; recentViews: number; events: string[]; slug: string }[]>([]);
  const [isLoadingVenues, setIsLoadingVenues] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // EVENT DROPDOWN STATE
  const [isEventDropdownOpen, setIsEventDropdownOpen] = useState(false);
  const [eventSearchQuery, setEventSearchQuery] = useState('');
  const eventDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchVenues() {
      try {
        const res = await fetch('/api/venues');
        const data = await res.json();
        if (data.success) {
          setVenues(data.data);
          
          // 🚨 AUTO-SELECT VENUE BASED ON SLUG
          if (prefillVenueSlug) {
            const matched = data.data.find((v: any) => v.slug === prefillVenueSlug);
            if (matched) setSelectedVenue(matched.name);
          }
        }
      } catch (err) {
        console.error("Failed to load venues", err);
      } finally {
        setIsLoadingVenues(false);
      }
    }
    fetchVenues();
  }, [prefillVenueSlug]);

  // Close dropdowns if clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (eventDropdownRef.current && !eventDropdownRef.current.contains(event.target as Node)) {
        setIsEventDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // VENUE FILTERING LOGIC
  const filteredVenues = useMemo(() => {
    const sorted = [...venues].sort((a, b) => (b.recentViews || 0) - (a.recentViews || 0));
    if (searchQuery.trim()) {
      return sorted.filter(v => 
        v.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        v.location.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 7);
    }
    return sorted.slice(0, 7);
  }, [venues, searchQuery]);

  // EVENT FILTERING LOGIC
  const availableEvents = useMemo(() => {
    const selected = venues.find(v => v.name === selectedVenue);
    return selected?.events || [];
  }, [venues, selectedVenue]);

  const filteredEvents = useMemo(() => {
    if (eventSearchQuery.trim()) {
      return availableEvents.filter(e => 
        e.toLowerCase().includes(eventSearchQuery.toLowerCase())
      ).slice(0, 7);
    }
    return availableEvents.slice(0, 7);
  }, [availableEvents, eventSearchQuery]);

  const selectVenue = (venue: any) => {
    setSelectedVenue(venue.name);
    setIsDropdownOpen(false);
    setSearchQuery('');
    setEventName(''); 
    setEventSearchQuery('');
    setFormErrors(prev => ({...prev, venue: '', eventName: ''}));
  };

  const clearSelection = () => {
    setSelectedVenue('');
    setSearchQuery('');
    setEventName('');
    setEventSearchQuery('');
    setIsDropdownOpen(true);
  };

  const selectEvent = (evt: string) => {
    setEventName(evt);
    setIsEventDropdownOpen(false);
    setEventSearchQuery('');
    setFormErrors(prev => ({...prev, eventName: ''}));
  };

  const nextStep = () => {
    if (currentStep === 1) {
      const errors: { [key: string]: string } = {};
      if (!selectedVenue && !isCreatingVenue) errors.venue = "Please select or create a venue.";
      if (isCreatingVenue && !newVenueName.trim()) errors.venue = "New venue name is required.";
      if (!eventName) errors.eventName = "Event name is required.";
      if (!section) errors.section = "Section is required.";
      if (!row) errors.row = "Row is required.";
      if (!seat) errors.seat = "Seat is required.";
      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      }
    }
    if (currentStep === 2) {
      if (mediaFiles.length === 0) {
        setUploadError("Please upload at least one image or video to continue.");
        return;
      }
    }

    setFormErrors({});
    setUploadError(null);
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    setFormErrors({});
    setUploadError(null);
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleFiles = (files: File[]) => {
    setUploadError(null);
    let newImagesCount = mediaFiles.filter(f => f.type.startsWith('image/')).length;
    let newVideosCount = mediaFiles.filter(f => f.type.startsWith('video/')).length;

    const validFiles: File[] = [];
    const validPreviews: string[] = [];

    for (const file of files) {
      if (file.type.startsWith('image/')) {
        if (file.type !== 'image/jpeg' && file.type !== 'image/png') {
          setUploadError("Only JPG and PNG images are allowed.");
          continue;
        }
        if (file.size > 3 * 1024 * 1024) {
          setUploadError("Image is too large. Maximum size is 3MB.");
          continue;
        }
        if (newImagesCount >= 2) {
          setUploadError("You can only upload a maximum of 2 images.");
          continue;
        }
        newImagesCount++;
      } 
      else if (file.type.startsWith('video/')) {
        if (file.size > 7 * 1024 * 1024) {
          setUploadError("Video is too large. Maximum size is 7MB.");
          continue;
        }
        if (newVideosCount >= 1) {
          setUploadError("You can only upload a maximum of 1 video.");
          continue;
        }
        newVideosCount++;
      } 
      else {
        setUploadError("Unsupported file type. Please upload JPG, PNG, or MP4.");
        continue;
      }

      validFiles.push(file);
      validPreviews.push(URL.createObjectURL(file));
    }

    if (validFiles.length > 0) {
      setMediaFiles([...mediaFiles, ...validFiles]);
      setMediaPreviews([...mediaPreviews, ...validPreviews]);
    }
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) handleFiles(files);
    e.target.value = ''; 
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length > 0) handleFiles(files);
  };

  const removeMedia = (index: number) => {
    const newFiles = [...mediaFiles];
    const newPreviews = [...mediaPreviews];
    newFiles.splice(index, 1);
    newPreviews.splice(index, 1);
    setMediaFiles(newFiles);
    setMediaPreviews(newPreviews);
    setUploadError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { [key: string]: string } = {};
    if (rating === 0) errors.rating = "Please select a star rating.";
    if (!review.trim()) errors.review = "Please write a short review.";
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return; 
    }

    if (mediaFiles.length === 0) {
      alert("No media files selected. Please go back and upload a photo or video.");
      return;
    }

    setIsSubmitting(true);
    setFormErrors({});

    try {
      let finalVenueId = '';

      if (isCreatingVenue) {
        const venueRes = await fetch('/api/venues', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newVenueName,
            location: newVenueLocation || 'Location TBD',
            capacity: newVenueCapacity ? parseInt(newVenueCapacity) : 0,
          }),
        });
        const venueData = await venueRes.json();
        if (!venueData.success) {
          throw new Error("Failed to create new venue: " + venueData.error);
        }
        finalVenueId = venueData.data.name; 
      } else {
        const selected = venues.find(v => v.name === selectedVenue);
        if (!selected) throw new Error("Selected venue not found.");
        finalVenueId = selected.name;
      }

      const uploadedUrls: string[] = [];
      for (const file of mediaFiles) {
        const formData = new FormData();
        formData.append('file', file);

        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        const uploadData = await uploadRes.json();
        if (uploadData.success) {
          uploadedUrls.push(uploadData.url);
        } else {
          throw new Error(`Failed to upload ${file.name}: ${uploadData.error}`);
        }
      }

      if (uploadedUrls.length === 0) {
        throw new Error("No media files were uploaded. Please check file sizes and formats.");
      }

      if (process.env.NODE_ENV === 'development') {
        console.log("🚀 Sending to DB with mediaUrls:", uploadedUrls);
      }

      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          venueId: finalVenueId,
          eventName,
          section,
          row,
          seat,
          rating,
          reviewText: review,
          mediaUrls: uploadedUrls, 
        }),
      });

      const data = await response.json();

      if (data.success) {
        setIsSubmitting(false);
        setSuccess(true);
      } else {
        alert("Database Error: " + data.error);
        setIsSubmitting(false);
      }
    } catch (error: any) {
      console.error(error);
      alert(error.message); 
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSuccess(false);
    setCurrentStep(1);
    setSelectedVenue('');
    setIsCreatingVenue(false);
    setNewVenueName('');
    setNewVenueLocation('');
    setNewVenueCapacity('');
    setEventName('');
    setSection('');
    setRow('');
    setSeat('');
    setMediaFiles([]);
    setMediaPreviews([]);
    setUploadError(null);
    setRating(0);
    setReview('');
    setFormErrors({});
  };

  const slideVariants = {
    enter: (direction: number) => ({ x: direction > 0 ? 50 : -50, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (direction: number) => ({ x: direction < 0 ? 50 : -50, opacity: 0 })
  };

  const wordCount = review.trim() === '' ? 0 : review.trim().split(/\s+/).length;

  if (success) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="relative mb-8">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.6, type: "spring", bounce: 0.5 }} className="w-20 h-20 bg-[#4ade80]/20 rounded-full flex items-center justify-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 200 }} className="w-14 h-14 bg-[#4ade80] rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(74,222,128,0.6)]">
              <Check className="w-8 h-8 text-black stroke-[4]" />
            </motion.div>
          </motion.div>
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 10, repeat: Infinity, ease: "linear" }} className="absolute -top-4 -right-4"><Sparkles className="w-6 h-6 text-[#4ade80]" /></motion.div>
          <motion.div animate={{ rotate: -360 }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }} className="absolute -bottom-4 -left-4"><Sparkles className="w-5 h-5 text-[#4ade80]" /></motion.div>
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Thank You!</h2>
        <p className="text-gray-400 text-sm max-w-xs mx-auto mb-8">Your experience has been successfully posted.</p>
        <button onClick={resetForm} className="bg-[#1a1a1a] text-white px-6 py-3 rounded-xl hover:bg-white/10 transition-colors font-medium border border-white/10 mb-6">Post Another Experience</button>
        <button onClick={() => router.back()} className="text-gray-500 text-sm underline underline-offset-4 hover:text-[#4ade80] transition-colors">Go Back</button>
      </motion.div>
    );
  }

  return (
    <div className="w-full max-w-xl mx-auto">
      <AnimatePresence>
        {enlargedMedia && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 md:p-10" onClick={() => setEnlargedMedia(null)}>
            <button className="absolute top-6 right-6 p-3 bg-white/10 rounded-full hover:bg-red-500 text-white transition-colors z-[110]" onClick={(e) => { e.stopPropagation(); setEnlargedMedia(null); }}>
              <X className="w-6 h-6" />
            </button>
            {enlargedMedia.type.startsWith('video/') ? (
              <video src={enlargedMedia.url} controls autoPlay playsInline className="w-full max-h-[90vh] object-contain rounded-xl shadow-2xl bg-black" onClick={(e) => e.stopPropagation()} />
            ) : (
              <img src={enlargedMedia.url} className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl" alt="Enlarged Preview" onClick={(e) => e.stopPropagation()} />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between mb-6 md:mb-8 relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-[#1a1a1a] rounded-full -z-10"></div>
        <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#4ade80] rounded-full transition-all duration-300 -z-10" style={{ width: `${((currentStep - 1) / 2) * 100}%` }}></div>
        {[1, 2, 3].map((step) => (
          <div key={step} className={`w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center text-xs md:text-sm font-bold transition-colors duration-300 ${step <= currentStep ? 'bg-[#4ade80] text-black shadow-[0_0_15px_rgba(74,222,128,0.4)]' : 'bg-[#1a1a1a] text-gray-500'}`}>
            {step < currentStep ? <Check className="w-3 h-3 md:w-4 md:h-4" /> : step}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="relative min-h-[350px] md:min-h-[400px]">
        <AnimatePresence mode="wait" custom={1}>
          {currentStep === 1 && (
            <motion.div key="step1" initial="enter" animate="center" exit="exit" variants={slideVariants} transition={{ duration: 0.3 }} className="flex flex-col gap-4 md:gap-6">
              
              <div className="flex flex-col gap-1.5 md:gap-2" ref={dropdownRef}>
                <label className="text-gray-400 text-xs md:text-sm font-medium">Venue</label>
                
                {!isCreatingVenue ? (
                  <div className="relative">
                    <div 
                      onClick={() => setIsDropdownOpen(true)}
                      className={`w-full bg-[#1a1a1a] text-white text-sm md:text-base rounded-xl px-3 py-3 md:px-4 md:py-3.5 border cursor-pointer flex items-center justify-between transition-colors ${formErrors.venue ? 'border-red-500 ring-1 ring-red-500' : isDropdownOpen ? 'border-[#4ade80] ring-1 ring-[#4ade80]' : 'border-white/5'}`}
                    >
                      <span className="truncate pr-2">{selectedVenue || (isLoadingVenues ? 'Loading venues...' : 'Search and select a venue...')}</span>
                      
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {selectedVenue ? (
                          <button type="button" onClick={(e) => { e.stopPropagation(); clearSelection(); }} className="text-gray-400 hover:text-white">
                            <X className="w-4 h-4" />
                          </button>
                        ) : (
                          <>
                            <Search className="w-4 h-4 text-gray-500" />
                            <ChevronDown className="w-4 h-4 text-gray-500" />
                          </>
                        )}
                      </div>
                    </div>

                    <AnimatePresence>
                      {isDropdownOpen && (
                        <motion.div 
                          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                          className="absolute top-full left-0 w-full mt-2 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50"
                        >
                          <div className="p-2 border-b border-white/5">
                            <input 
                              type="text" 
                              autoFocus
                              placeholder="Type to search..." 
                              value={searchQuery} 
                              onChange={(e) => setSearchQuery(e.target.value)} 
                              className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 focus:outline-none" 
                            />
                          </div>
                          
                          <div className="max-h-60 overflow-y-auto py-1">
                            {filteredVenues.length > 0 ? (
                              filteredVenues.map((v) => (
                                <button 
                                  key={v._id} 
                                  type="button"
                                  onClick={() => selectVenue(v)} 
                                  className="w-full text-left px-4 py-3 text-sm hover:bg-[#4ade80]/10 transition-colors flex flex-col gap-0.5"
                                >
                                  <span className="text-white font-medium truncate">{v.name}</span>
                                  <span className="text-gray-500 text-xs flex items-center gap-1 truncate"><MapPin className="w-3 h-3 flex-shrink-0" /> {v.location}</span>
                                </button>
                              ))
                            ) : (
                              <div className="px-4 py-6 text-center text-gray-500 text-sm">
                                No venues found matching "{searchQuery}"
                              </div>
                            )}
                          </div>

                          <div className="p-2 border-t border-white/5 bg-[#141414]">
                            <button 
                              type="button" 
                              onClick={() => { setIsCreatingVenue(true); setIsDropdownOpen(false); }} 
                              className="w-full text-center px-4 py-2.5 text-sm text-[#4ade80] font-bold hover:bg-[#4ade80]/10 rounded-lg transition-colors"
                            >
                              + Create a new venue
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 p-3 bg-[#1a1a1a] rounded-xl border border-white/5 relative">
                    <button type="button" onClick={() => setIsCreatingVenue(false)} className="absolute top-3 right-3 p-1 bg-white/10 rounded-full hover:bg-white/20 z-10"><X className="w-4 h-4 text-gray-400" /></button>
                    
                    <input type="text" autoFocus maxLength={50} value={newVenueName} onChange={(e) => setNewVenueName(e.target.value)} placeholder="New venue name (Required)" className={`w-full bg-[#0f0f0f] text-white text-sm rounded-lg pl-3 pr-10 py-2 focus:outline-none border transition-colors ${formErrors.venue ? 'border-red-500' : 'border-transparent'}`} />
                    
                    <input type="text" maxLength={100} value={newVenueLocation} onChange={(e) => setNewVenueLocation(e.target.value)} placeholder="Location (e.g. London, UK)" className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2 focus:outline-none border border-transparent" />
                    
                    <input type="number" value={newVenueCapacity} onChange={(e) => setNewVenueCapacity(e.target.value)} placeholder="Capacity (e.g. 15000)" className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2 focus:outline-none border border-transparent" />
                  </div>
                )}
                {formErrors.venue && <p className="text-red-500 text-xs mt-1">{formErrors.venue}</p>}
              </div>

              <div className="flex flex-col gap-1.5 md:gap-2" ref={eventDropdownRef}>
                <label className="text-gray-400 text-xs md:text-sm font-medium">Event Name</label>
                
                <div className="relative">
                  {availableEvents.length > 0 ? (
                    <div 
                      onClick={() => setIsEventDropdownOpen(true)}
                      className={`w-full bg-[#1a1a1a] text-white text-sm md:text-base rounded-xl px-3 py-3 md:px-4 md:py-3.5 border cursor-pointer flex items-center justify-between transition-colors ${formErrors.eventName ? 'border-red-500 ring-1 ring-red-500' : isEventDropdownOpen ? 'border-[#4ade80] ring-1 ring-[#4ade80]' : 'border-white/5'}`}
                    >
                      <span className="truncate pr-2">{eventName || 'Search or select an event...'}</span>
                      
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {eventName ? (
                          <button type="button" onClick={(e) => { e.stopPropagation(); setEventName(''); setIsEventDropdownOpen(true); }} className="text-gray-400 hover:text-white">
                            <X className="w-4 h-4" />
                          </button>
                        ) : (
                          <>
                            <Search className="w-4 h-4 text-gray-500" />
                            <ChevronDown className="w-4 h-4 text-gray-500" />
                          </>
                        )}
                      </div>
                    </div>
                  ) : (
                    <input 
                      type="text" 
                      maxLength={100}
                      value={eventName} 
                      onChange={(e) => { setEventName(e.target.value); setFormErrors(prev => ({...prev, eventName: ''})); }} 
                      placeholder={isCreatingVenue ? "e.g. First ever event" : "e.g. Wimbledon Finals 2026"} 
                      className={`w-full bg-[#1a1a1a] text-white text-sm md:text-base rounded-xl px-3 py-3 md:px-4 md:py-3.5 focus:outline-none border transition-colors ${formErrors.eventName ? 'border-red-500 ring-1 ring-red-500' : 'focus:ring-1 focus:ring-[#4ade80] border-white/5'}`} 
                    />
                  )}

                  {availableEvents.length > 0 && (
                    <AnimatePresence>
                      {isEventDropdownOpen && (
                        <motion.div 
                          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                          className="absolute top-full left-0 w-full mt-2 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-40"
                        >
                          <div className="p-2 border-b border-white/5">
                            <input 
                              type="text" 
                              autoFocus
                              placeholder="Type to search events..." 
                              value={eventSearchQuery} 
                              onChange={(e) => setEventSearchQuery(e.target.value)} 
                              className="w-full bg-[#0f0f0f] text-white text-sm rounded-lg px-3 py-2.5 focus:outline-none" 
                            />
                          </div>
                          
                          <div className="max-h-60 overflow-y-auto py-1">
                            {filteredEvents.length > 0 ? (
                              filteredEvents.map((evt, idx) => (
                                <button 
                                  key={idx} 
                                  type="button"
                                  onClick={() => selectEvent(evt)} 
                                  className="w-full text-left px-4 py-3 text-sm hover:bg-[#4ade80]/10 transition-colors text-white font-medium truncate"
                                >
                                  {evt}
                                </button>
                              ))
                            ) : (
                              <div className="px-4 py-6 text-center text-gray-500 text-sm">
                                No events found matching "{eventSearchQuery}"
                              </div>
                            )}
                          </div>
                          
                          {eventSearchQuery.trim() && !filteredEvents.includes(eventSearchQuery.trim()) && (
                            <div className="p-2 border-t border-white/5 bg-[#141414]">
                              <button 
                                type="button" 
                                onClick={() => selectEvent(eventSearchQuery.trim())} 
                                className="w-full text-center px-4 py-2.5 text-sm text-[#4ade80] font-bold hover:bg-[#4ade80]/10 rounded-lg transition-colors truncate"
                              >
                                Use "{eventSearchQuery.trim()}"
                              </button>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </div>
                {formErrors.eventName && <p className="text-red-500 text-xs mt-1">{formErrors.eventName}</p>}
              </div>

              <div className="grid grid-cols-3 gap-2 md:gap-3">
                <div className="flex flex-col gap-1.5 md:gap-2">
                  <label className="text-gray-400 text-xs md:text-sm font-medium">Block</label>
                  <input type="text" maxLength={20} value={section} onChange={(e) => { setSection(e.target.value); setFormErrors(prev => ({...prev, section: ''})); }} placeholder="501" className={`w-full bg-[#1a1a1a] text-white text-sm md:text-base rounded-xl px-3 py-3 md:px-4 md:py-3.5 focus:outline-none border transition-colors ${formErrors.section ? 'border-red-500 ring-1 ring-red-500' : 'focus:ring-1 focus:ring-[#4ade80] border-white/5'}`} />
                  {formErrors.section && <p className="text-red-500 text-xs mt-1">{formErrors.section}</p>}
                </div>
                <div className="flex flex-col gap-1.5 md:gap-2">
                  <label className="text-gray-400 text-xs md:text-sm font-medium">Row</label>
                  <input type="text" maxLength={20} value={row} onChange={(e) => { setRow(e.target.value); setFormErrors(prev => ({...prev, row: ''})); }} placeholder="10" className={`w-full bg-[#1a1a1a] text-white text-sm md:text-base rounded-xl px-3 py-3 md:px-4 md:py-3.5 focus:outline-none border transition-colors ${formErrors.row ? 'border-red-500 ring-1 ring-red-500' : 'focus:ring-1 focus:ring-[#4ade80] border-white/5'}`} />
                  {formErrors.row && <p className="text-red-500 text-xs mt-1">{formErrors.row}</p>}
                </div>
                <div className="flex flex-col gap-1.5 md:gap-2">
                  <label className="text-gray-400 text-xs md:text-sm font-medium">Seat</label>
                  <input type="text" maxLength={20} value={seat} onChange={(e) => { setSeat(e.target.value); setFormErrors(prev => ({...prev, seat: ''})); }} placeholder="15" className={`w-full bg-[#1a1a1a] text-white text-sm md:text-base rounded-xl px-3 py-3 md:px-4 md:py-3.5 focus:outline-none border transition-colors ${formErrors.seat ? 'border-red-500 ring-1 ring-red-500' : 'focus:ring-1 focus:ring-[#4ade80] border-white/5'}`} />
                  {formErrors.seat && <p className="text-red-500 text-xs mt-1">{formErrors.seat}</p>}
                </div>
              </div>

              <button type="button" onClick={nextStep} className="mt-2 md:mt-4 w-full bg-[#4ade80] text-black font-bold text-base md:text-lg py-3 md:py-4 rounded-xl hover:bg-green-400 transition-all flex items-center justify-center gap-2">Next Step <ArrowRight className="w-4 h-4 md:w-5 md:h-5" /></button>
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div key="step2" initial="enter" animate="center" exit="exit" variants={slideVariants} transition={{ duration: 0.3 }} className="flex flex-col gap-4 md:gap-6">
              <div className="flex flex-col gap-1.5 md:gap-2">
                <div className="flex justify-between items-end mb-1">
                  <label className="text-gray-400 text-xs md:text-sm font-medium">Upload your views</label>
                  <span className="text-[10px] md:text-xs text-gray-500">Max 2 Images (3MB ea) & 1 Video (7MB)</span>
                </div>
                <input type="file" ref={fileInputRef} onChange={handleMediaUpload} accept="image/jpeg,image/png,video/mp4,video/quicktime" multiple className="hidden" />

                {mediaPreviews.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    {mediaPreviews.map((preview, index) => (
                      <div key={index} onClick={() => setEnlargedMedia({ url: preview, type: mediaFiles[index]?.type || '' })} className="relative aspect-square rounded-xl overflow-hidden border border-white/10 group cursor-pointer bg-[#1a1a1a]">
                        {mediaFiles[index]?.type.startsWith('video/') ? (
                          <>
                            <video src={preview} className="w-full h-full min-h-[100px] object-cover" preload="metadata" muted playsInline />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition-colors pointer-events-none"><Play className="w-8 h-8 text-white fill-white" /></div>
                          </>
                        ) : (
                          <img src={preview} alt={`Preview ${index}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        )}
                        <button type="button" onClick={(e) => { e.stopPropagation(); removeMedia(index); }} className="absolute top-1 right-1 p-1 bg-black/60 rounded-full hover:bg-red-500 transition-colors text-white opacity-0 group-hover:opacity-100 z-10"><X className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                )}

                {mediaPreviews.length < 3 && (
                  <div onClick={() => fileInputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={handleDrop} className={`w-full border-2 border-dashed rounded-2xl bg-[#141414] hover:bg-[#1a1a1a] transition-colors cursor-pointer flex flex-col items-center justify-center py-10 md:py-14 px-4 group ${uploadError ? 'border-red-500/50 hover:border-red-500' : 'border-white/10 hover:border-[#4ade80]/50'}`}>
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#2a2a2a] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                      <UploadCloud className={`w-5 h-5 md:w-6 md:h-6 ${uploadError ? 'text-red-400' : 'text-gray-400 group-hover:text-[#4ade80]'} transition-colors`} />
                    </div>
                    <p className="text-white text-sm md:text-base font-medium">Click to upload or drag & drop</p>
                    <p className="text-gray-500 text-[10px] md:text-xs mt-1 text-center">Add more media</p>
                  </div>
                )}

                {uploadError && (<div className="mt-1 text-red-500 text-sm font-medium flex items-center gap-1"><AlertCircle className="w-4 h-4" /> {uploadError}</div>)}
              </div>

              <div className="flex gap-3 mt-2 md:mt-4">
                <button type="button" onClick={prevStep} className="w-1/3 bg-[#1a1a1a] text-white font-bold text-sm md:text-lg py-3 md:py-4 rounded-xl hover:bg-[#2a2a2a] transition-all flex items-center justify-center gap-2"><ArrowLeft className="w-4 h-4 md:w-5 md:h-5" /> Back</button>
                <button type="button" onClick={nextStep} className="w-2/3 bg-[#4ade80] text-black font-bold text-sm md:text-lg py-3 md:py-4 rounded-xl hover:bg-green-400 transition-all flex items-center justify-center gap-2">Next Step <ArrowRight className="w-4 h-4 md:w-5 md:h-5" /></button>
              </div>
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div key="step3" initial="enter" animate="center" exit="exit" variants={slideVariants} transition={{ duration: 0.3 }} className="flex flex-col gap-4 md:gap-6">
              <div className="flex flex-col gap-1.5 md:gap-2">
                <label className="text-gray-400 text-xs md:text-sm font-medium">Rate this Seat</label>
                <div className="flex gap-1 md:gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} type="button" onClick={() => { setRating(star); setFormErrors(prev => ({...prev, rating: ''})) }} onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)} className="focus:outline-none transition-transform hover:scale-110 p-1">
                      <Star className={`w-8 h-8 md:w-10 md:h-10 ${star <= (hoverRating || rating) ? 'text-[#4ade80] fill-[#4ade80]' : 'text-gray-600'} transition-colors`} />
                    </button>
                  ))}
                </div>
                {formErrors.rating && <p className="text-red-500 text-xs mt-1">{formErrors.rating}</p>}
              </div>

              <div className="flex flex-col gap-1.5 md:gap-2">
                <div className="flex justify-between items-center">
                  <label className="text-gray-400 text-xs md:text-sm font-medium">Your Review</label>
                  <span className={`text-xs ${wordCount > 700 ? 'text-red-500' : 'text-gray-500'}`}>{wordCount} / 700 words</span>
                </div>
                <textarea rows={4} value={review} onChange={(e) => { setReview(e.target.value); setFormErrors(prev => ({...prev, review: ''})) }} placeholder="What was the view like? Any obstructions? Tell us about your experience..." className={`w-full bg-[#1a1a1a] text-white text-sm md:text-base rounded-xl px-3 py-3 md:px-4 md:py-3.5 focus:outline-none border transition-colors resize-none ${formErrors.review ? 'border-red-500 ring-1 ring-red-500' : 'focus:ring-1 focus:ring-[#4ade80] border-white/5'}`}></textarea>
                {formErrors.review && <p className="text-red-500 text-xs mt-1">{formErrors.review}</p>}
              </div>

              <div className="flex gap-3 mt-2 md:mt-4">
                <button type="button" onClick={prevStep} disabled={isSubmitting} className="w-1/3 bg-[#1a1a1a] text-white font-bold text-sm md:text-lg py-3 md:py-4 rounded-xl hover:bg-[#2a2a2a] transition-all flex items-center justify-center gap-2 disabled:opacity-50"><ArrowLeft className="w-4 h-4 md:w-5 md:h-5" /> Back</button>
                <button type="submit" disabled={isSubmitting || wordCount > 700} className="w-2/3 bg-[#4ade80] text-black font-bold text-sm md:text-lg py-3 md:py-4 rounded-xl hover:bg-green-400 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-4 h-4 md:w-5 md:h-5 border-2 border-black border-t-transparent rounded-full" />
                      Posting...
                    </span>
                  ) : "Submit Experience"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
}