import React, { useState } from 'react';
import { MediaItem } from './types';
import { fileToMediaItem } from './utils/fileHelpers';
import Intro from './components/Intro';
import SwipeDeck from './components/SwipeDeck';
import Results from './components/Results';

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

  const handleSwipingFinished = (kept: MediaItem[], deleted: MediaItem[]) => {
    setKeptItems(kept);
    setDeletedItems(deleted);
    setStep('results');
  };

  const handleReset = () => {
    // Clean up old object URLs to avoid memory leaks
    [...mediaItems, ...keptItems, ...deletedItems].forEach(item => {
        URL.revokeObjectURL(item.url);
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
    <div className="h-screen w-full bg-blue-50 text-slate-800 overflow-hidden font-sans">
      {step === 'intro' && <Intro onFilesSelected={handleFilesSelected} />}
      
      {step === 'swiping' && (
        <SwipeDeck 
            items={mediaItems} 
            onFinish={handleSwipingFinished} 
            onBack={handleReset}
        />
      )}
      
      {step === 'results' && (
        <Results 
            kept={keptItems} 
            deleted={deletedItems} 
            onReset={handleReset} 
            onBack={handleReset}
            onRestore={handleRestore}
            onMoveToTrash={handleMoveToTrash}
        />
      )}
    </div>
  );
};

export default App;