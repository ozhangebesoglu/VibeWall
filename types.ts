export interface GeneratedImage {
  id: string;
  url: string; // Base64 data URL
  prompt: string;
  aspectRatio: string;
}

export enum ImageResolution {
  R_1K = '1K',
  R_2K = '2K',
  R_4K = '4K',
}

export enum AspectRatio {
  AR_1_1 = '1:1',
  AR_2_3 = '2:3',
  AR_3_2 = '3:2',
  AR_3_4 = '3:4',
  AR_4_3 = '4:3',
  AR_9_16 = '9:16',
  AR_16_9 = '16:9',
  AR_21_9 = '21:9',
}

// Extend AIStudio interface for key selection.
// The window.aistudio property is already declared in the environment with type AIStudio.
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}
