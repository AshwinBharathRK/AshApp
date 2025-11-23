import React, { useRef, useState } from 'react';
import { Sparkles, Trash2, Heart, ShieldCheck, ArrowRight, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface IntroProps {
  onFilesSelected: (files: File[]) => void;
}

const Intro: React.FC<IntroProps> = ({ onFilesSelected }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<number>(0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(Array.from(e.target.files));
    }
  };

  // Step 0: Welcome
  // Step 1: Tutorial
  // Step 2: Permission

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  return (
    <div className="flex flex-col items-center justify-center h-full p-6 text-center bg-gradient-to-br from-blue-50 to-white relative overflow-hidden font-sans">
      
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
                <div className="bg-white p-6 rounded-[2rem] shadow-xl mb-8 relative rotate-3">
                    <div className="absolute -top-3 -right-3 bg-yellow-400 text-white p-2 rounded-full shadow-md">
                        <Sparkles size={24} fill="currentColor" />
                    </div>
                    <div className="w-24 h-24 bg-gradient-to-tr from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                        <ImageIcon size={48} />
                    </div>
                </div>

                <h1 className="text-4xl font-black text-slate-800 mb-4 tracking-tight">
                    SwipeClean
                </h1>
                <p className="text-slate-500 text-lg mb-10 max-w-[260px] leading-relaxed font-semibold">
                    The fun way to clean up your messy gallery.
                </p>

                <button 
                    onClick={nextStep}
                    className="group relative px-8 py-4 bg-slate-800 text-white rounded-2xl font-bold text-xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all flex items-center gap-3"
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
                className="w-full max-w-sm flex flex-col items-center z-10"
            >
                <h2 className="text-3xl font-extrabold text-slate-800 mb-8">How it works</h2>

                <div className="flex gap-4 mb-10 w-full justify-center">
                    {/* Keep Card */}
                    <div className="bg-white p-6 rounded-3xl shadow-lg flex flex-col items-center gap-3 w-36 -rotate-3 border-b-4 border-green-100">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-500">
                            <Heart fill="currentColor" size={24} />
                        </div>
                        <span className="font-bold text-slate-600">Swipe Left</span>
                        <span className="text-xs font-bold bg-green-500 text-white px-3 py-1 rounded-full">KEEP</span>
                    </div>

                    {/* Delete Card */}
                    <div className="bg-white p-6 rounded-3xl shadow-lg flex flex-col items-center gap-3 w-36 rotate-3 border-b-4 border-red-100">
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-500">
                            <Trash2 size={24} />
                        </div>
                        <span className="font-bold text-slate-600">Swipe Right</span>
                         <span className="text-xs font-bold bg-red-500 text-white px-3 py-1 rounded-full">TRASH</span>
                    </div>
                </div>

                <p className="text-slate-500 font-medium mb-10">
                    Swipe freely. Nothing is deleted until you review at the end!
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
                className="w-full max-w-sm bg-white rounded-[2rem] shadow-2xl p-8 flex flex-col items-center relative z-10"
            >
                <div className="mb-6 bg-slate-100 p-4 rounded-full">
                    <ImageIcon size={32} className="text-slate-600" />
                </div>

                <h2 className="text-xl font-bold text-slate-900 mb-2">
                    Permission Required
                </h2>
                
                <p className="text-slate-500 text-sm mb-8 leading-relaxed font-medium">
                    SwipeClean needs access to your gallery so you can select the media you want to organize.
                </p>

                <div className="w-full space-y-3">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-4 bg-blue-500 text-white font-bold text-lg rounded-xl shadow-lg shadow-blue-500/30 hover:bg-blue-600 transition-colors"
                    >
                        Allow Access
                    </motion.button>
                    
                    <button className="w-full py-3 text-blue-400 font-bold text-xs uppercase tracking-wider hover:text-blue-500">
                        Maybe Later
                    </button>
                </div>

                <div className="mt-6 flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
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