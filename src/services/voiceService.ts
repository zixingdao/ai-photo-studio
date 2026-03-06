import { VOICE_MODEL } from './dashscope';

// const API_KEY = import.meta.env.VITE_DASHSCOPE_API_KEY || '';

export class VoiceService {
  private ws: WebSocket | null = null;
  private onMessageCallback: ((text: string) => void) | null = null;
  private onStatusCallback: ((status: 'connected' | 'disconnected' | 'speaking') => void) | null = null;

  connect(
    onMessage: (text: string) => void,
    onStatus: (status: 'connected' | 'disconnected' | 'speaking') => void
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      this.onMessageCallback = onMessage;
      this.onStatusCallback = onStatus;

      const wsUrl = `wss://dashscope.aliyuncs.com/api-ws/v1/inference/realtime?model=${VOICE_MODEL}`;
      
      this.ws = new WebSocket(wsUrl);
      
      this.ws.onopen = () => {
        console.log('Voice WebSocket connected');
        this.onStatusCallback?.('connected');
        
        // 发送初始化消息
        this.ws?.send(JSON.stringify({
          type: 'connection_established'
        }));
        
        resolve();
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'text' && data.content) {
            this.onMessageCallback?.(data.content);
          } else if (data.type === 'audio') {
            this.onStatusCallback?.('speaking');
          }
        } catch (e) {
          console.error('Failed to parse voice message:', e);
        }
      };

      this.ws.onerror = (error) => {
        console.error('Voice WebSocket error:', error);
        reject(error);
      };

      this.ws.onclose = () => {
        console.log('Voice WebSocket closed');
        this.onStatusCallback?.('disconnected');
        this.ws = null;
      };
    });
  }

  sendAudio(audioData: ArrayBuffer): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'input_audio_buffer.append',
        audio: Array.from(new Uint8Array(audioData))
      }));
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

export const voiceService = new VoiceService();
