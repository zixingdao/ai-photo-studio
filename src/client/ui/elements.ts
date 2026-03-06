export const elements = {
    previewArea: document.getElementById('preview-area') as HTMLDivElement,
    previewImage: document.getElementById('preview-image') as HTMLImageElement,
    cameraVideo: document.getElementById('camera-video') as HTMLVideoElement,
    captureCanvas: document.getElementById('capture-canvas') as HTMLCanvasElement,
    captureBtn: document.getElementById('capture-btn') as HTMLButtonElement,
    retakeBtn: document.getElementById('retake-btn') as HTMLButtonElement,
    countdown: document.getElementById('countdown') as HTMLDivElement,
    generatingOverlay: document.getElementById('generating-overlay') as HTMLDivElement,
    loadingTip: document.getElementById('loading-tip') as HTMLParagraphElement,
    waveProgress: document.getElementById('wave-progress') as HTMLDivElement,
    progressPercent: document.getElementById('progress-percent') as HTMLDivElement,
    progressTimeSea: document.getElementById('progress-time-sea') as HTMLSpanElement,
    styleItems: document.querySelectorAll('.style-item') as NodeListOf<HTMLDivElement>,
    wmOptions: document.querySelectorAll('.wm-option') as NodeListOf<HTMLDivElement>,
    generateBtn: document.getElementById('generate-btn') as HTMLButtonElement,
    resultSection: document.getElementById('result-section') as HTMLDivElement,
    resultImage: document.getElementById('result-image') as HTMLImageElement,
    paymentCards: document.querySelectorAll('.payment-card') as NodeListOf<HTMLDivElement>,
    frameSelection: document.getElementById('frame-selection') as HTMLDivElement,
    frameOptions: document.querySelectorAll('.frame-option') as NodeListOf<HTMLDivElement>,
    payBtn: document.getElementById('pay-btn') as HTMLButtonElement,
    payAmount: document.getElementById('pay-amount') as HTMLSpanElement,
    qrModal: document.getElementById('qr-modal') as HTMLDivElement,
    qrAmount: document.getElementById('qr-amount') as HTMLDivElement,
    voiceBtn: document.getElementById('voice-btn') as HTMLButtonElement,
    voiceMessage: document.getElementById('voice-message') as HTMLDivElement,
    toast: document.getElementById('toast') as HTMLDivElement
};

export const loadingTips = [
    '正在分析您的人像特征...',
    '正在生成平潭特色场景...',
    '正在融合人像与背景...',
    '正在添加平潭专属印记...'
];
