import React, { useState, useMemo, useEffect } from 'react';
import { motion, useMotionValue, useTransform, PanInfo, animate, useMotionTemplate } from 'framer-motion';
import { MediaItem, SwipeDirection } from '../types';
import { ArrowLeft, Trash2, Heart, Sparkles, X, LayoutGrid, Image as ImageIcon, Film, CheckCircle2 } from 'lucide-react';

interface SwipeDeckProps {
  items: MediaItem[];
  onFinish: (kept: MediaItem[], deleted: MediaItem[]) => void;
  onBack: () => void;
}

type FilterType = 'ALL' | 'image' | 'video';

const SwipeDeck: React.FC<SwipeDeckProps> = ({ items, onFinish, onBack }) => {
  const [filter, setFilter] = useState<FilterType>('ALL');
  const [keptItems, setKeptItems] = useState<MediaItem[]>([]);
  const [deletedItems, setDeletedItems] = useState<MediaItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  
  // Motion values for the active card
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]); 
  
  // Overlays Logic
  const keepOverlayOpacity = useTransform(x, [-150, -20], [1, 0]);
  const keepIconScale = useTransform(x, [-150, -20], [1.2, 0.8]); 
  const keepIconRotate = useTransform(x, [-150, -20], [-15, 0]);

  const deleteOverlayOpacity = useTransform(x, [20, 150], [0, 1]);
  const deleteIconScale = useTransform(x, [20, 150], [0.8, 1.2]); 
  const deleteIconRotate = useTransform(x, [20, 150], [0, 15]);

  const textTranslateY = useTransform(x, [-150, 0, 150], [-15, 0, -15]);

  // Stack effect (Background Card)
  // Scale: Smaller when resting, grows to 1 as active card moves away
  const backgroundScale = useTransform(x, [-200, 0, 200], [1, 0.92, 1], { clamp: true });
  
  // Blur: Blurry when resting, sharpens as active card moves away
  const bgBlur = useTransform(x, [-200, 0, 200], [0, 6, 0], { clamp: true });
  
  // Grayscale: Desaturated when resting, colorful as active card moves away
  const bgGrayscale = useTransform(x, [-200, 0, 200], [0, 0.8, 0], { clamp: true });

  // Brightness: Dim when resting, bright as active card moves away
  const bgBrightness = useTransform(x, [-200, 0, 200], [1, 0.8, 1], { clamp: true });

  // Combine filters
  const backgroundFilter = useMotionTemplate`blur(${bgBlur}px) grayscale(${bgGrayscale}) brightness(${bgBrightness})`;

  // Derived State: Processed Items
  const processedIds = useMemo(() => {
    const ids = new Set<string>();
    keptItems.forEach(i => ids.add(i.id));
    deletedItems.forEach(i => ids.add(i.id));
    return ids;
  }, [keptItems, deletedItems]);

  // Derived State: The current deck of cards based on filter and processed status
  const deck = useMemo(() => {
    return items.filter(item => {
        if (processedIds.has(item.id)) return false;
        if (filter === 'ALL') return true;
        return item.type === filter;
    });
  }, [items, processedIds, filter]);

  const currentItem = deck[0];
  const nextItem = deck[1];

  // Helper to format file size
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Auto-finish check
  useEffect(() => {
    if (items.length > 0 && processedIds.size === items.length) {
        onFinish(keptItems, deletedItems);
    }
  }, [processedIds.size, items.length, onFinish, keptItems, deletedItems]);

  const handleDragEnd = async (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsDragging(false);
    
    const threshold = 80; 
    const velocityThreshold = 400;
    const velocity = info.velocity.x;
    
    if (info.offset.x > threshold || velocity > velocityThreshold) {
      await triggerSwipe(SwipeDirection.RIGHT, velocity);
    } else if (info.offset.x < -threshold || velocity < -velocityThreshold) {
      await triggerSwipe(SwipeDirection.LEFT, velocity);
    } else {
        animate(x, 0, { type: 'spring', stiffness: 400, damping: 25 });
    }
  };

  const triggerSwipe = async (direction: SwipeDirection, velocity: number = 0) => {
    const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 1000;
    const targetX = direction === SwipeDirection.RIGHT ? screenWidth + 100 : -screenWidth - 100;
    
    if (!currentItem) return;

    await animate(x, targetX, { 
        type: 'spring', 
        stiffness: 200, 
        damping: 30,
        velocity: velocity 
    }).finished;

    const isKeep = direction === SwipeDirection.LEFT;
    
    // Update state
    if (isKeep) {
        setKeptItems(prev => [...prev, currentItem]);
    } else {
        setDeletedItems(prev => [...prev, currentItem]);
    }

    // Reset position instantly for the "new" current card (which was nextItem)
    x.set(0);
  };

  // Empty State for Filter
  if (!currentItem && processedIds.size < items.length) {
     return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-white p-6 text-center">
            <button
                onClick={onBack}
                className="absolute top-6 left-6 z-50 p-3 text-slate-400/80 hover:text-slate-600 hover:bg-slate-200/30 rounded-full transition-all"
            >
                <ArrowLeft size={28} />
            </button>

             <div className="bg-white p-8 rounded-[2.5rem] shadow-xl flex flex-col items-center max-w-sm">
                 <div className="bg-blue-50 p-6 rounded-full mb-6">
                    <CheckCircle2 size={48} className="text-blue-500" />
                 </div>
                 <h2 className="text-2xl font-black text-slate-800 mb-2">
                    No more {filter === 'image' ? 'Photos' : 'Videos'}!
                 </h2>
                 <p className="text-slate-500 mb-8 font-medium">
                    You've sorted all the {filter === 'image' ? 'photos' : 'videos'}. 
                    Switch filters to finish the rest?
                 </p>
                 <button 
                    onClick={() => setFilter('ALL')}
                    className="px-8 py-4 bg-blue-500 text-white rounded-2xl font-bold shadow-lg shadow-blue-500/30 hover:bg-blue-600 transition-all"
                 >
                    Show Remaining ({items.length - processedIds.size})
                 </button>
             </div>
        </div>
     );
  }

  if (!currentItem) return null; // Should be handled by auto-finish effect

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-white overflow-hidden select-none touch-none">
      
      {/* Back Button */}
      <button
        onClick={onBack}
        className="absolute top-6 left-6 z-50 p-3 text-slate-400/80 hover:text-slate-600 hover:bg-slate-200/30 rounded-full transition-all"
      >
        <ArrowLeft size={28} />
      </button>

      {/* Filter Toggle */}
      <div className="absolute top-6 right-6 z-50 bg-white/60 backdrop-blur-md p-1.5 rounded-full shadow-sm border border-white/50 flex items-center gap-1">
        <button 
            onClick={() => setFilter('ALL')} 
            className={`p-2.5 rounded-full transition-all ${filter === 'ALL' ? 'bg-white shadow-md text-blue-600 scale-105' : 'text-slate-400 hover:bg-white/40'}`}
            title="All Items"
        >
            <LayoutGrid size={20} />
        </button>
        <button 
            onClick={() => setFilter('image')} 
            className={`p-2.5 rounded-full transition-all ${filter === 'image' ? 'bg-white shadow-md text-blue-600 scale-105' : 'text-slate-400 hover:bg-white/40'}`}
            title="Photos Only"
        >
            <ImageIcon size={20} />
        </button>
        <button 
            onClick={() => setFilter('video')} 
            className={`p-2.5 rounded-full transition-all ${filter === 'video' ? 'bg-white shadow-md text-blue-600 scale-105' : 'text-slate-400 hover:bg-white/40'}`}
            title="Videos Only"
        >
            <Film size={20} />
        </button>
      </div>

      {/* Top Progress Indicator */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 bg-white/40 backdrop-blur-md px-5 py-1.5 rounded-full shadow-sm border border-white/40 pointer-events-none">
        <span className="text-sm font-bold text-slate-500 tracking-wide">
            {processedIds.size + 1} / {items.length}
        </span>
      </div>

      {/* Card Stack Area */}
      <div className="relative w-full max-w-md aspect-[3/4] flex-shrink-0 px-4 perspective-1000">
        <div className="relative w-full h-full">
            
            {/* Background Card (The "Next" item) */}
            {nextItem && (
                <motion.div 
                    key={nextItem.id + "-bg"}
                    style={{ scale: backgroundScale, filter: backgroundFilter }}
                    className="absolute inset-0 rounded-[2rem] bg-black overflow-hidden shadow-xl border-[12px] border-white transform translate-y-4"
                >
                    {nextItem.type === 'video' ? (
                        <video 
                            key={nextItem.id}
                            src={nextItem.url}
                            className="w-full h-full object-contain"
                            muted
                            playsInline
                            preload="auto"
                        />
                    ) : (
                        <img 
                            key={nextItem.id}
                            src={nextItem.url} 
                            alt="next" 
                            className="w-full h-full object-contain" 
                            decoding="async"
                            loading="eager"
                        />
                    )}
                </motion.div>
            )}

            {/* Active Card */}
            <motion.div
                key={currentItem.id}
                style={{ x, rotate }}
                drag="x"
                dragMomentum={false}
                onDragStart={() => setIsDragging(true)}
                onDragEnd={handleDragEnd}
                whileTap={{ cursor: "grabbing" }}
                className="absolute inset-0 bg-black rounded-[2rem] shadow-2xl cursor-grab active:cursor-grabbing overflow-hidden border-[12px] border-white z-10"
            >
                {/* File Size Indicator */}
                <div className="absolute top-4 right-4 z-10 pointer-events-none">
                    <div className="bg-white/90 backdrop-blur-md text-slate-700 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm">
                        {formatFileSize(currentItem.file.size)}
                    </div>
                </div>

                {currentItem.type === 'video' ? (
                    <video 
                        key={currentItem.id}
                        src={currentItem.url} 
                        className="w-full h-full object-contain pointer-events-none bg-black" 
                        autoPlay 
                        muted 
                        loop 
                        playsInline
                    />
                ) : (
                    <img 
                        key={currentItem.id}
                        src={currentItem.url} 
                        alt="current" 
                        className="w-full h-full object-contain pointer-events-none select-none bg-black" 
                        draggable={false}
                        decoding="sync"
                        loading="eager"
                    />
                )}

                {/* KEEP OVERLAY */}
                <motion.div 
                    style={{ opacity: keepOverlayOpacity }}
                    className="absolute inset-0 bg-gradient-to-r from-green-500/60 via-emerald-400/50 to-transparent z-20 pointer-events-none backdrop-blur-sm"
                />
                <motion.div 
                    style={{ opacity: keepOverlayOpacity, scale: keepIconScale, rotate: keepIconRotate }}
                    className="absolute inset-0 z-30 pointer-events-none flex flex-col items-center justify-center gap-4 left-0 pr-20"
                >
                    <div className="bg-white p-6 rounded-full shadow-2xl border-4 border-green-200 text-green-500 relative transform -rotate-12">
                         <Heart size={56} fill="currentColor" className="drop-shadow-sm" />
                         <div className="absolute -top-2 -right-2 bg-yellow-400 p-2 rounded-full shadow-md text-white">
                            <Sparkles size={20} />
                         </div>
                    </div>
                    <motion.span 
                        style={{ y: textTranslateY }}
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 0.6, repeat: Infinity, repeatType: "reverse" }}
                        className="text-white font-black text-6xl tracking-widest drop-shadow-[0_4px_8px_rgba(0,0,0,0.3)] stroke-black -rotate-12"
                    >
                        KEEP
                    </motion.span>
                </motion.div>

                {/* TRASH OVERLAY */}
                <motion.div 
                    style={{ opacity: deleteOverlayOpacity }}
                    className="absolute inset-0 bg-gradient-to-l from-red-500/60 via-rose-400/50 to-transparent z-20 pointer-events-none backdrop-blur-sm"
                />
                <motion.div 
                    style={{ opacity: deleteOverlayOpacity, scale: deleteIconScale, rotate: deleteIconRotate }}
                    className="absolute inset-0 z-30 pointer-events-none flex flex-col items-center justify-center gap-4 pl-20"
                >
                    <div className="bg-white p-6 rounded-full shadow-2xl border-4 border-red-200 text-red-500 relative transform rotate-12">
                        <Trash2 size={56} className="drop-shadow-sm" />
                        <div className="absolute -top-1 -left-1 bg-slate-800 p-2 rounded-full shadow-md text-white">
                            <X size={18} />
                        </div>
                    </div>
                    <motion.span 
                        style={{ y: textTranslateY }}
                        animate={{ scale: [1, 1.1, 1], rotate: [0, -3, 0, 3, 0] }}
                        transition={{ duration: 0.4, repeat: Infinity }}
                        className="text-white font-black text-6xl tracking-widest drop-shadow-[0_4px_8px_rgba(0,0,0,0.3)] rotate-12"
                    >
                        DELETE
                    </motion.span>
                </motion.div>
                
                {/* Type Indicator */}
                <div className="absolute bottom-6 left-0 w-full flex justify-center z-10 pointer-events-none">
                        <div className="bg-white/90 backdrop-blur-md text-slate-700 px-4 py-1.5 rounded-full font-bold text-xs shadow-sm flex items-center gap-2">
                        {currentItem.type === 'video' ? (
                            <>
                                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                                VIDEO
                            </>
                        ) : (
                            <>
                                <div className="w-2 h-2 rounded-full bg-purple-500" />
                                PHOTO
                            </>
                        )}
                        </div>
                </div>

            </motion.div>
        </div>
      </div>
      
      {/* Instruction Hint */}
      <div className="absolute bottom-8 flex items-center justify-between w-64 text-slate-400 text-xs font-bold tracking-widest uppercase opacity-60">
         <span className="flex items-center gap-1">
            <ArrowLeft size={12} /> Keep
         </span>
         <span className="flex items-center gap-1">
            Delete <ArrowLeft size={12} className="rotate-180" />
         </span>
      </div>

      {/* Smart Preloader for upcoming items in filtered deck.
          Optimized window size (4 items) and async decoding to prevent UI blocking. 
      */}
      <div className="absolute w-0 h-0 opacity-0 overflow-hidden pointer-events-none">
         {deck.slice(2, 6).map(item => (
            item.type === 'video' ? 
            <video 
                key={item.id} 
                src={item.url} 
                preload="auto"
                muted 
                playsInline
                className="w-0 h-0"
            /> :
            <img 
                key={item.id} 
                src={item.url} 
                decoding="async"
                loading="eager"
                alt="preload" 
                className="w-0 h-0"
            />
         ))}
      </div>

    </div>
  );
};

export default SwipeDeck;