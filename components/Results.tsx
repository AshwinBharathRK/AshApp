import React from 'react';
import { MediaItem } from '../types';
import { Trash2, Check, RefreshCw, ArrowLeft, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ResultsProps {
  kept: MediaItem[];
  deleted: MediaItem[];
  onReset: () => void;
  onBack: () => void;
  onRestore: (item: MediaItem) => void;
  onMoveToTrash: (item: MediaItem) => void;
}

const Results: React.FC<ResultsProps> = ({ kept, deleted, onReset, onBack, onRestore, onMoveToTrash }) => {
  
  const layoutSpring = {
    type: "spring",
    stiffness: 400,
    damping: 30,
    mass: 1
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 text-slate-800 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-6 pt-10 bg-white shadow-sm z-20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <button 
                    onClick={onBack}
                    className="p-2 -ml-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
                >
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h2 className="text-2xl font-black text-slate-800">All Done!</h2>
                    <p className="text-slate-500 text-sm font-medium">Review your choices.</p>
                </div>
            </div>
            <button 
                onClick={onReset}
                className="p-3 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-100 transition-colors"
            >
                <RefreshCw size={20} />
            </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-8 no-scrollbar bg-slate-50 scroll-smooth">
        
        {/* Deleted Section */}
        <section>
          <div className="flex items-center justify-between mb-4 px-2">
             <div className="flex items-center gap-2">
                <div className="p-2 bg-red-100 rounded-lg text-red-500">
                    <Trash2 size={18} />
                </div>
                <h3 className="font-bold text-lg text-slate-700">Deleting ({deleted.length})</h3>
             </div>
          </div>
          
          {deleted.length === 0 ? (
            <div className="text-center py-8 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                <p className="text-slate-400 font-medium text-sm">Nothing to delete!</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              <AnimatePresence mode="popLayout">
                {deleted.map((item) => (
                    <motion.div 
                        key={item.id} 
                        layout
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
                        transition={layoutSpring}
                        className="aspect-square relative group bg-red-50 rounded-xl overflow-hidden shadow-sm border border-red-100"
                    >
                        {item.type === 'video' ? (
                            <video src={item.url} className="w-full h-full object-cover opacity-60 grayscale transition-all group-hover:opacity-100 group-hover:grayscale-0" />
                        ) : (
                            <img src={item.url} alt="deleted" className="w-full h-full object-cover opacity-60 grayscale transition-all group-hover:opacity-100 group-hover:grayscale-0" />
                        )}
                        
                        {/* Overlay with Restore Button */}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/30 transition-colors">
                            <button 
                                onClick={() => onRestore(item)}
                                className="bg-white text-green-600 p-2 rounded-full shadow-lg transform scale-90 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all active:scale-95"
                                title="Restore to Keep"
                            >
                                <RotateCcw size={20} strokeWidth={3} />
                            </button>
                        </div>
                        
                        <div className="absolute bottom-1 right-1 pointer-events-none">
                             <Trash2 className="text-red-500/50 w-4 h-4" />
                        </div>
                    </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>

        {/* Kept Section */}
        <section>
          <div className="flex items-center justify-between mb-4 px-2 pt-2">
             <div className="flex items-center gap-2">
                <div className="p-2 bg-green-100 rounded-lg text-green-600">
                    <Check size={18} />
                </div>
                <h3 className="font-bold text-lg text-slate-700">Keeping ({kept.length})</h3>
             </div>
          </div>

          {kept.length === 0 ? (
            <div className="text-center py-8 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                <p className="text-slate-400 font-medium text-sm">Deleted everything? Bold.</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              <AnimatePresence mode="popLayout">
                {kept.map((item) => (
                    <motion.div 
                        key={item.id}
                        layout
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
                        transition={layoutSpring}
                        className="aspect-square relative group bg-white rounded-xl overflow-hidden shadow-sm border border-slate-100"
                    >
                    {item.type === 'video' ? (
                        <video src={item.url} className="w-full h-full object-cover" />
                    ) : (
                        <img src={item.url} alt="kept" className="w-full h-full object-cover" />
                    )}

                    {/* Overlay with Trash Button */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                         <button 
                            onClick={() => onMoveToTrash(item)}
                            className="bg-white text-red-500 p-2 rounded-full shadow-lg transform scale-90 hover:scale-110 transition-transform active:scale-95"
                            title="Move to Trash"
                         >
                            <Trash2 size={20} strokeWidth={2.5} />
                         </button>
                    </div>
                    </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>
        
        <div className="h-20" /> 
      </div>
    </div>
  );
};

export default Results;