import React, { useState } from 'react';
import { motion, useMotionValue, useTransform, PanInfo, animate } from 'framer-motion';
import { MediaItem, SwipeDirection } from '../types';
import { ArrowLeft, Trash2, Heart, Sparkles, X } from 'lucide-react';

interface SwipeDeckProps {
  items: MediaItem[];
  onFinish: (kept: MediaItem[], deleted: MediaItem[]) => void;
  onBack: () => void;
}

const SwipeDeck: React.FC<SwipeDeckProps> = ({ items, onFinish, onBack }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [keptItems, setKeptItems] = useState<MediaItem[]>([]);
  const [deletedItems, setDeletedItems] = useState<MediaItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  
  // Motion values for the active card
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]); 
  
  // Overlays Logic
  // Swipe Left -> Keep -> Green Overlay
  const keepOverlayOpacity = useTransform(x, [-150, -20], [1, 0]);
  const keepIconScale = useTransform(x, [-150, -20], [1.2, 0.8]); 
  const keepIconRotate = useTransform(x, [-150, -20], [-15, 0]);

  // Swipe Right -> Delete -> Red Overlay
  const deleteOverlayOpacity = useTransform(x, [20, 150], [0, 1]);
  const deleteIconScale = useTransform(x, [20, 150], [0.8, 1.2]); 
  const deleteIconRotate = useTransform(x, [20, 150], [0, 15]);

  // Text specific movement (Lifts up slightly at extremes)
  const textTranslateY = useTransform(x, [-150, 0, 150], [-15, 0, -15]);

  // Scale/Opacity for the background card (creating the stack effect)
  const backgroundScale = useTransform(x, [-200, 0, 200], [1, 0.95, 1], { clamp: true });
  const backgroundOpacity = useTransform(x, [-200, 0, 200], [1, 0.5, 1], { clamp: true });

  const currentItem = items[currentIndex];
  const nextItem = items[currentIndex + 1];

  const handleDragEnd = async (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsDragging(false);
    
    // Smooth 1:1 dragging requires slightly larger thresholds to avoid accidental swipes
    const threshold = 80; 
    const velocityThreshold = 400; // Requires a decent flick
    const velocity = info.velocity.x;
    
    // Swipe Right -> Delete (Positive X)
    if (info.offset.x > threshold || velocity > velocityThreshold) {
      await triggerSwipe(SwipeDirection.RIGHT, velocity);
    } 
    // Swipe Left -> Keep (Negative X)
    else if (info.offset.x < -threshold || velocity < -velocityThreshold) {
      await triggerSwipe(SwipeDirection.LEFT, velocity);
    } else {
        // Snap back to center if not swiped far enough
        // Natural spring snapback
        animate(x, 0, { type: 'spring', stiffness: 400, damping: 25 });
    }
  };

  const triggerSwipe = async (direction: SwipeDirection, velocity: number = 0) => {
    // Calculate a target far off screen, based on direction
    // Use window width to ensure it clears any screen size
    const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 1000;
    const targetX = direction === SwipeDirection.RIGHT ? screenWidth + 100 : -screenWidth - 100;
    
    // Use a spring animation that inherits the velocity for a smooth "throw" effect
    await animate(x, targetX, { 
        type: 'spring', 
        stiffness: 200, 
        damping: 30,
        velocity: velocity 
    }).finished;

    // 2. Logic: Left is Keep, Right is Delete
    const isKeep = direction === SwipeDirection.LEFT;
    
    // Update local state arrays (for final report)
    if (isKeep) {
        setKeptItems(prev => [...prev, currentItem]);
    } else {
        setDeletedItems(prev => [...prev, currentItem]);
    }

    // 3. Move to next card
    const nextIdx = currentIndex + 1;
    if (nextIdx >= items.length) {
        onFinish(
            isKeep ? [...keptItems, currentItem] : keptItems,
            !isKeep ? [...deletedItems, currentItem] : deletedItems
        );
    } else {
        setCurrentIndex(nextIdx);
        x.set(0); // Reset position instantly for the new card
    }
  };

  if (!currentItem) return null;

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-white overflow-hidden select-none touch-none">
      
      {/* Back Button - Transparent/Subtle */}
      <button
        onClick={onBack}
        className="absolute top-6 left-6 z-50 p-3 text-slate-400/80 hover:text-slate-600 hover:bg-slate-200/30 rounded-full transition-all"
      >
        <ArrowLeft size={28} />
      </button>

      {/* Top Progress Indicator */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 bg-white/40 backdrop-blur-md px-5 py-1.5 rounded-full shadow-sm border border-white/40">
        <span className="text-sm font-bold text-slate-500 tracking-wide">
            {currentIndex + 1} / {items.length}
        </span>
      </div>

      {/* Card Stack Area */}
      <div className="relative w-full max-w-md aspect-[3/4] flex-shrink-0 px-4 perspective-1000">
        <div className="relative w-full h-full">
            
            {/* Background Card (The "Next" item) */}
            {nextItem && (
                <motion.div 
                    style={{ scale: backgroundScale, opacity: backgroundOpacity }}
                    className="absolute inset-0 rounded-[2rem] bg-black overflow-hidden shadow-xl border-[12px] border-white transform translate-y-4"
                >
                    {nextItem.type === 'video' ? (
                        <div className="w-full h-full flex items-center justify-center bg-black">
                             <VideoIcon />
                        </div>
                    ) : (
                        <img 
                            src={nextItem.url} 
                            alt="next" 
                            className="w-full h-full object-contain filter brightness-[0.7]" 
                        />
                    )}
                </motion.div>
            )}

            {/* Active Card */}
            <motion.div
                key={currentItem.id}
                style={{ x, rotate }}
                drag="x"
                // No constraints for free 1:1 movement
                dragMomentum={false} // We handle momentum manually for consistent exit speed
                onDragStart={() => setIsDragging(true)}
                onDragEnd={handleDragEnd}
                whileTap={{ cursor: "grabbing" }}
                className="absolute inset-0 bg-black rounded-[2rem] shadow-2xl cursor-grab active:cursor-grabbing overflow-hidden border-[12px] border-white z-10"
            >
                {currentItem.type === 'video' ? (
                    <video 
                        src={currentItem.url} 
                        className="w-full h-full object-contain pointer-events-none bg-black" 
                        autoPlay 
                        muted 
                        loop 
                        playsInline
                    />
                ) : (
                    <img 
                        src={currentItem.url} 
                        alt="current" 
                        className="w-full h-full object-contain pointer-events-none select-none bg-black" 
                        draggable={false}
                    />
                )}

                {/* KEEP OVERLAY (Left Swipe) */}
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

                {/* TRASH OVERLAY (Right Swipe) */}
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

    </div>
  );
};

const VideoIcon = () => (
    <svg className="w-16 h-16 text-slate-500" fill="currentColor" viewBox="0 0 24 24">
        <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

export default SwipeDeck;