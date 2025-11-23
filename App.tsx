import React, { useState } from 'react';
import { MediaItem } from './types';
import { fileToMediaItem, generateDemoMedia } from './utils/fileHelpers';
import Intro from './components/Intro';
import SwipeDeck from './components/SwipeDeck';
import Results from './components/Results';
import { motion } from 'framer-motion';

// Simple Confetti Component
const Confetti = () => {
  const particles = Array.from({ length: 50 });
  const colors = ['#60A5FA', '#F87171', '#34D399', '#FBBF24', '#A78BFA']; // Blue, Red, Green, Yellow, Purple

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((_, i) => {
        const randomX = Math.random() * 100; // 0-100vw
        const randomDelay = Math.random() * 0.5;
        const randomDuration = 2.5 + Math.random() * 1.5;
        const randomRotate = Math.random() * 360;

        return (
          <motion.div
            key={i}
            initial={{ 
              y: '-10vh', 
              x: `${randomX}vw`, 
              rotate: 0, 
              scale: Math.random() * 0.5 + 0.5 
            }}
            animate={{ 
              y: '110vh', 
              rotate: randomRotate + 720,
              x: `${randomX + (Math.random() - 0.5) * 10}vw` // Slight drift
            }}
            transition={{ 
              duration: randomDuration, 
              delay: randomDelay, 
              ease: [0.25, 0.1, 0.25, 1] 
            }}
            className="absolute w-3 h-3 rounded-sm shadow-sm"
            style={{ backgroundColor: colors[i % colors.length] }}
          />
        );
      })}
    </div>
  );
};

const App: React.FC = () => {
  const [step, setStep] = useState<'intro' | 'swiping' | 'results'>('intro');
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [keptItems, setKeptItems] = useState<MediaItem[]>([]);
  const [deletedItems, setDeletedItems] = useState<MediaItem[]>([]);

  const handleFilesSelected = (files: File[]) => {
    const items = files.map(fileToMediaItem);
    setMediaItems(items);
    setStep('swiping');
  };

  const handleDemoSelected = async () => {
    const items = await generateDemoMedia();
    setMediaItems(items);
    setStep('swiping');
  };

  const handleSwipingFinished = (kept: MediaItem[], deleted: MediaItem[]) => {
    setKeptItems(kept);
    setDeletedItems(deleted);
    setStep('results');
  };

  const handleReset = () => {
    // Clean up old object URLs to avoid memory leaks
    [...mediaItems, ...keptItems, ...deletedItems].forEach(item => {
        // Don't revoke remote demo URLs
        if (item.url.startsWith('blob:')) {
            URL.revokeObjectURL(item.url);
        }
    });
    
    setMediaItems([]);
    setKeptItems([]);
    setDeletedItems([]);
    setStep('intro');
  };

  const handleRestore = (item: MediaItem) => {
    setDeletedItems(prev => prev.filter(i => i.id !== item.id));
    setKeptItems(prev => [item, ...prev]);
  };

  const handleMoveToTrash = (item: MediaItem) => {
    setKeptItems(prev => prev.filter(i => i.id !== item.id));
    setDeletedItems(prev => [item, ...prev]);
  };

  return (
    <div className="h-screen w-full bg-blue-50 text-slate-800 overflow-hidden font-sans relative pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      {step === 'intro' && (
        <Intro 
            onFilesSelected={handleFilesSelected} 
            onDemoSelected={handleDemoSelected}
        />
      )}
      
      {step === 'swiping' && (
        <SwipeDeck 
            items={mediaItems} 
            onFinish={handleSwipingFinished} 
            onBack={handleReset}
        />
      )}
      
      {step === 'results' && (
        <>
            <Confetti />
            <Results 
                kept={keptItems} 
                deleted={deletedItems} 
                onReset={handleReset} 
                onBack={handleReset}
                onRestore={handleRestore}
                onMoveToTrash={handleMoveToTrash}
            />
        </>
      )}
    </div>
  );
};

export default App;