import { MediaItem } from '../types';
import { Capacitor } from '@capacitor/core';
// We import these dynamically or use require to avoid breaking web build if types aren't perfect, 
// but for this snippet we assume the plugin is installed.
import { Media } from '@capacitor-community/media';

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 15);
};

export const fileToMediaItem = (file: File): MediaItem => {
  return {
    id: generateId(),
    file,
    url: URL.createObjectURL(file),
    type: file.type.startsWith('video') ? 'video' : 'image',
    size: file.size
  };
};

export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

// Helper to resize image before sending to AI to save bandwidth/tokens
export const resizeImage = async (file: File, maxWidth = 512): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const scale = maxWidth / img.width;
      
      if (scale >= 1) {
        // Image is small enough
        URL.revokeObjectURL(img.src);
        blobToBase64(file).then(resolve);
        return;
      }

      canvas.width = maxWidth;
      canvas.height = img.height * scale;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        // Get base64 directly
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        resolve(dataUrl.split(',')[1]);
      } else {
        blobToBase64(file).then(resolve);
      }
      URL.revokeObjectURL(img.src);
    };
  });
};

// --- NATIVE ANDROID HELPERS ---

export const fetchNativeMedia = async (): Promise<MediaItem[]> => {
    try {
        // Request permissions first
        const permissionStatus = await Media.getMediasAlbums(); // Triggers permission prompt if needed
        
        // Fetch photos and videos (limit to 100 for performance demo)
        const response = await Media.getMedias({
            quantity: 100,
            sort: 'creationDate',
        });

        const items: MediaItem[] = [];

        for (const asset of response.medias) {
            // Convert native path (file://) to Webview safe path (https://)
            const webPath = Capacitor.convertFileSrc(asset.path);
            
            // Create a fake File object shell just to keep types happy, 
            // but we primarily use the 'url' and 'size'
            const fakeFile = {
                name: asset.path.split('/').pop() || 'image.jpg',
                type: asset.type === 'video' ? 'video/mp4' : 'image/jpeg',
                size: asset.size
            } as unknown as File;

            items.push({
                id: generateId(),
                file: fakeFile, // Mock file
                url: webPath,
                type: asset.type === 'video' ? 'video' : 'image',
                size: asset.size
            });
        }
        
        return items;

    } catch (e) {
        console.error("Error fetching native media:", e);
        return [];
    }
};

// --- DEMO MODE HELPERS ---

export const generateDemoMedia = async (): Promise<MediaItem[]> => {
    const demoItems: MediaItem[] = [];
    const count = 30; // Generate 30 items
    
    // Create dummy files and URLs using Lorem Picsum
    for (let i = 0; i < count; i++) {
        const id = generateId();
        const width = 600 + Math.floor(Math.random() * 200);
        const height = 800 + Math.floor(Math.random() * 200);
        const isVideo = Math.random() > 0.8; // 20% chance of video
        
        let url = `https://picsum.photos/${width}/${height}?random=${id}`;
        let fileType = 'image/jpeg';
        let size = Math.floor(Math.random() * 5000000) + 500000; // Random size 0.5MB - 5.5MB

        if (isVideo) {
             // Using a static reliable video placeholder
             url = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4';
             fileType = 'video/mp4';
             size = 15000000; // 15MB
        }

        // Create a fake File object (browsers allow this)
        const file = new File([""], `demo_${id}.${isVideo ? 'mp4' : 'jpg'}`, { type: fileType });

        demoItems.push({
            id,
            file,
            url,
            type: isVideo ? 'video' : 'image',
            size: size
        });
    }
    
    // Shuffle
    return demoItems.sort(() => Math.random() - 0.5);
};