export interface MediaItem {
  id: string;
  file: File;
  url: string;
  type: 'image' | 'video';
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
