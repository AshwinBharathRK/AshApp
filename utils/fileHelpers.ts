import { MediaItem } from '../types';
import { Capacitor } from '@capacitor/core';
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
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const resizeImage = async (file: File, maxWidth = 512): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const scale = maxWidth / img.width;
      
      if (scale >= 1) {
        URL.revokeObjectURL(img.src);
        blobToBase64(file).then(resolve);
        return;
      }

      canvas.width = maxWidth;
      canvas.height = img.height * scale;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        resolve(dataUrl.split(',')[1]);
      } else {
        blobToBase64(file).then(resolve);
      }
      URL.revokeObjectURL(img.src);
    };
  });
};

export const fetchNativeMedia = async (): Promise<MediaItem[]> => {
    try {
        let permissionStatus = await Capacitor.Plugins.Permissions.query({ name: 'photos' });

        if (permissionStatus.state === 'prompt' || permissionStatus.state === 'prompt-with-rationale') {
            permissionStatus = await Capacitor.Plugins.Permissions.request({ name: 'photos' });
        }

        if (permissionStatus.state !== 'granted') {
            console.error("Permission to access photo gallery was denied.");
            return [];
        }
        
        const response = await Media.getMedias({});

        const items: MediaItem[] = [];

        for (const asset of response.medias) {
            const webPath = Capacitor.convertFileSrc(asset.path!);
            
            const fakeFile = {
                name: asset.path!.split('/').pop() || 'image.jpg',
                type: asset.type === 'video' ? 'video/mp4' : 'image/jpeg',
                size: asset.size
            } as unknown as File;

            items.push({
                id: generateId(),
                file: fakeFile,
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

export const generateDemoMedia = async (): Promise<MediaItem[]> => {
    const demoItems: MediaItem[] = [];
    const count = 30;
    
    for (let i = 0; i < count; i++) {
        const id = generateId();
        const width = 600 + Math.floor(Math.random() * 200);
        const height = 800 + Math.floor(Math.random() * 200);
        const isVideo = Math.random() > 0.8;
        
        let url = `https://picsum.photos/${width}/${height}?random=${id}`;
        let fileType = 'image/jpeg';
        let size = Math.floor(Math.random() * 5000000) + 500000;

        if (isVideo) {
             url = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4';
             fileType = 'video/mp4';
             size = 15000000;
        }

        const file = new File([""], `demo_${id}.${isVideo ? 'mp4' : 'jpg'}`, { type: fileType });

        demoItems.push({
            id,
            file,
            url,
            type: isVideo ? 'video' : 'image',
            size: size
        });
    }
    
    return demoItems.sort(() => Math.random() - 0.5);
};
