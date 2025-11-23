import React, { useRef, useState } from 'react';
import { Sparkles, ArrowRight, ArrowLeft, Image as ImageIcon, ScanLine, Smartphone, PlayCircle, FolderOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Capacitor } from '@capacitor/core';

interface IntroProps {
  onFilesSelected: (files: File[]) => void;
  onDemoSelected: () => void;
}

const Intro: React.FC<IntroProps> = ({ onFilesSelected, onDemoSelected }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<number>(0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(Array.from(e.target.files));
    }
  };

  const handleAccessGallery = async () => {
    // If we are on a native device (Android/iOS)
    if (Capacitor.isNativePlatform()) {
        // NOTE: For true automatic scanning without a picker, 
        // you must install @capacitor-community/media and implement Media.getMedias() here.
        // For now, we fall back to the picker which works out of the box.
        
        // alert("To scan automatically without selection, install @capacitor-community/media");
        fileInputRef.current?.click();
    } else {
        // Web Fallback
        fileInputRef.current?.click();
    }
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  return (
    <div className="flex flex-col items-center justify-center h-full p-6 text-center bg-gradient-to-br from-blue-50 to-white relative overflow-hidden font-sans select-none">
      
      {/* Playful Blobs */}
      <motion.div 
        animate={{ rotate: 360, scale: [1, 1.1, 1] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute top-[-15%] right-[-15%] w-[400px] h-[400px] bg-blue-200/40 rounded-full blur-[80px] pointer-events-none" 
      />
      <motion.div 
        animate={{ rotate: -360, scale: [1, 1.2, 1] }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-[-15%] left-[-15%] w-[350px] h-[350px] bg-purple-200/40 rounded-full blur-[60px] pointer-events-none" 
      />

      {/* Back Button (Transparent) */}
      <AnimatePresence>
        {step > 0 && (
            <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onClick={prevStep}
                className="absolute top-6 left-6 z-50 p-3 text-slate-400/80 hover:text-slate-600 hover:bg-slate-200/30 rounded-full transition-all"
            >
                <ArrowLeft size={28} />
            </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence mode='wait'>
        
        {/* Step 0: Welcome */}
        {step === 0 && (
            <motion.div 
                key="step0"
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: -100 }}
                className="w-full max-w-sm flex flex-col items-center z-10"
            >
                <div className="bg-white p-6 rounded-[2rem] shadow-xl mb-8 relative rotate-3 group">
                    <div className="absolute -top-3 -right-3 bg-yellow-400 text-white p-2 rounded-full shadow-md group-hover:scale-110 transition-transform">
                        <Sparkles size={24} fill="currentColor" />
                    </div>
                    <div className="w-24 h-24 bg-gradient-to-tr from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                        <ImageIcon size={48} />
                    </div>
                </div>

                <h1 className="text-5xl font-black text-slate-800 mb-4 tracking-tight">
                    SwipeClean
                </h1>
                <p className="text-slate-500 text-xl mb-12 max-w-[260px] leading-relaxed font-semibold">
                    The fun way to clean up your messy gallery.
                </p>

                <button 
                    onClick={nextStep}
                    className="group relative px-10 py-5 bg-slate-800 text-white rounded-2xl font-bold text-xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all flex items-center gap-3"
                >
                    Let's Start
                    <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                </button>
            </motion.div>
        )}

        {/* Step 1: How it Works */}
        {step === 1 && (
            <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                className="w-full max-w-sm flex flex-col items-center z-10 px-6"
            >
                <h2 className="text-3xl font-extrabold text-slate-800 mb-8">How it works</h2>

                {/* Transparent Info Box */}
                <div className="w-full bg-white/40 backdrop-blur-lg p-8 rounded-[2rem] border border-white/60 shadow-lg mb-10">
                    <div className="space-y-6 text-center">
                         <div>
                            <p className="text-lg text-slate-500 font-bold mb-1 uppercase tracking-wide text-[10px]">To Keep</p>
                            <p className="text-2xl text-slate-700 font-black flex items-center justify-center gap-2">
                                <ArrowLeft size={20} className="text-green-500" />
                                Swipe Left
                            </p>
                         </div>
                         
                         <div className="w-16 h-1 bg-slate-200/50 rounded-full mx-auto"></div>

                         <div>
                            <p className="text-lg text-slate-500 font-bold mb-1 uppercase tracking-wide text-[10px]">To Delete</p>
                            <p className="text-2xl text-slate-700 font-black flex items-center justify-center gap-2">
                                Swipe Right
                                <ArrowRight size={20} className="text-red-500" />
                            </p>
                         </div>
                    </div>
                </div>

                <p className="text-slate-500 font-medium mb-10 max-w-xs text-center">
                    Don't worry, nothing is deleted until you review at the end!
                </p>

                <button 
                    onClick={nextStep}
                    className="w-full py-4 bg-blue-500 text-white font-bold text-xl rounded-2xl shadow-lg shadow-blue-500/30 hover:bg-blue-600 transition-all"
                >
                    Cool, got it!
                </button>
            </motion.div>
        )}

        {/* Step 2: Permission Request */}
        {step === 2 && (
            <motion.div 
                key="step2"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", bounce: 0.4 }}
                className="w-full max-w-sm bg-white rounded-[2.5rem] shadow-2xl p-8 flex flex-col items-center relative z-10"
            >
                <div className="mb-6 bg-blue-50 p-5 rounded-full relative">
                     <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-0 border-2 border-dashed border-blue-200 rounded-full"
                     />
                    <Smartphone size={40} className="text-blue-500" />
                </div>

                <h2 className="text-2xl font-black text-slate-800 mb-3">
                    Allow Access?
                </h2>
                
                <p className="text-slate-500 text-base mb-8 leading-relaxed font-medium">
                    SwipeClean needs access to your internal storage to find photos and videos.
                </p>

                <div className="w-full space-y-3">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleAccessGallery}
                        className="w-full py-5 bg-blue-500 text-white font-bold text-xl rounded-2xl shadow-xl shadow-blue-500/30 hover:bg-blue-600 transition-colors flex items-center justify-center gap-3"
                    >
                        <FolderOpen size={24} />
                        Grant Permission
                    </motion.button>

                     <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={onDemoSelected}
                        className="w-full py-3 bg-white text-slate-600 font-bold text-sm rounded-2xl border-2 border-slate-100 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                    >
                        <PlayCircle size={18} className="text-slate-400" />
                        Try Demo Mode (Simulate Scan)
                    </motion.button>
                </div>

                <div className="mt-6 flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-wider opacity-70">
                    <ShieldCheck size={12} />
                    <span>Private & Secure</span>
                </div>
            </motion.div>
        )}

      </AnimatePresence>

      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        multiple
        accept="image/*,video/*"
        onChange={handleFileChange}
      />
    </div>
  );
};

export default Intro;
import { ShieldCheck } from 'lucide-react';