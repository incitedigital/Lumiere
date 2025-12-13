export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface LandmarkData {
  name: string;
  description: string;
  groundingChunks: GroundingChunk[];
}

export interface TourState {
  status: 'idle' | 'analyzing' | 'searching' | 'synthesizing' | 'ready' | 'error';
  imageUri: string | null;
  landmarkData: LandmarkData | null;
  audioBuffer: AudioBuffer | null;
  errorMsg?: string;
}

export enum AppStep {
  CAPTURE = 0,
  PROCESSING = 1,
  RESULT = 2
}