export interface MediaItem {
  id: string;
  file: File;
  url: string;
  type: 'image' | 'video';
  size?: number; // Added for native files where we might not have a full File object
}

export enum SwipeDirection {
  LEFT = 'LEFT',
  RIGHT = 'RIGHT',
  NONE = 'NONE'
}

export interface AiResponse {
  comment: string;
  verdict: 'KEEP' | 'DELETE' | 'UNCERTAIN';
}