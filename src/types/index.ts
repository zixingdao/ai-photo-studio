export * from './style';
export * from './payment';

export interface CameraState {
  stream: MediaStream | null;
  capturedImage: string | null;
  isCapturing: boolean;
}

export interface GenerationState {
  isGenerating: boolean;
  progress: number;
  resultImage: string | null;
  error: string | null;
}

export interface VoiceState {
  isConnected: boolean;
  isRecording: boolean;
  lastMessage: string;
}
