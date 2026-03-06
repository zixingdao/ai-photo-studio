export class VoiceService {
    private ws: WebSocket | null = null;
    private onMessage: (text: string) => void;
    private onStatusChange: (type: string) => void;

    constructor(onMessage: (text: string) => void, onStatusChange: (type: string) => void) {
        this.onMessage = onMessage;
        this.onStatusChange = onStatusChange;
    }

    async start() {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}/ws`;
        this.ws = new WebSocket(wsUrl);
        
        this.ws.onopen = () => {
            this.ws?.send(JSON.stringify({ type: 'connect', model: 'qwen3-omni-flash-realtime' }));
        };
        
        this.ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            this.handleMessage(data);
        };

        this.ws.onclose = () => {
            this.ws = null;
        };

        // 发送初始化配置
        setTimeout(() => {
            const sessionUpdate = {
                type: 'session.update',
                session: {
                    modalities: ['text', 'audio'],
                    instructions: `你是"小潭"，平潭智能AI拍照机的语音助手。说话亲切热情，对平潭文化很了解，会推荐拍照风格，回复控制在30字以内，口语化。`,
                    voice: 'cherry',
                    turn_detection: { type: 'server_vad', threshold: 0.5, silence_duration_ms: 800 }
                }
            };
            this.send(sessionUpdate);
        }, 500);
    }

    private handleMessage(data: any) {
        switch (data.type) {
            case 'connected':
                this.onMessage('我在听，请说话~');
                this.onStatusChange('connected');
                break;
            case 'response.text.delta':
                if (data.delta) this.onMessage(data.delta);
                break;
            case 'input_audio_buffer.speech_started':
                this.onMessage('听到啦，你说...');
                this.onStatusChange('speaking');
                break;
            case 'error':
                this.onMessage('抱歉，我没听清楚，能再说一遍吗？');
                break;
        }
    }

    send(data: any) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(data));
        }
    }

    stop() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
    }

    get isConnected() {
        return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
    }
}
