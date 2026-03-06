import { state } from './state.js';
import { elements } from './ui/elements.js';
import { showToast, showVoiceMessage, updateProgress, showResult, resetUIForRetake } from './ui/render.js';
import { addLogoWatermark } from './utils/image-helpers.js';
import { generateImageTransform } from './services/api.js';
import { VoiceService } from './services/voice-ws.js';

let voiceService: VoiceService;
let progressInterval: any = null;

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    init();
});

async function init() {
    elements.resultSection.style.display = 'none';
    elements.resultSection.classList.remove('show');
    
    bindEvents();
    await startCamera();
    initVoice();
    
    const firstStyle = elements.styleItems[0];
    if (firstStyle) {
        state.selectedStyle = firstStyle.dataset.style || 'oil-painting';
        state.stylePrompt = firstStyle.dataset.prompt || '';
    }
}

function initVoice() {
    voiceService = new VoiceService(
        (text) => showVoiceMessage(text),
        (status) => {
            if (status === 'connected') {
                elements.voiceBtn.classList.add('recording');
            } else if (status === 'speaking') {
                // 处理语音说话状态 UI
            }
        }
    );
    showVoiceMessage('你好呀！我是小潭，拍一张照片，我帮你变成艺术大片~');
}

function bindEvents() {
    elements.captureBtn.addEventListener('click', startCountdown);
    elements.retakeBtn.addEventListener('click', retakePhoto);
    elements.styleItems.forEach(item => {
        item.addEventListener('click', () => selectStyle(item));
    });
    elements.wmOptions.forEach(option => {
        option.addEventListener('click', () => selectWatermark(option));
    });
    elements.generateBtn.addEventListener('click', handleGenerateImage);
    elements.paymentCards.forEach(card => {
        card.addEventListener('click', () => selectProduct(card));
    });
    elements.frameOptions.forEach(option => {
        option.addEventListener('click', () => selectFrame(option));
    });
    elements.payBtn.addEventListener('click', handleShowPaymentQR);
    elements.voiceBtn.addEventListener('click', toggleVoiceChat);
}

async function startCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } },
            audio: false
        });
        elements.cameraVideo.srcObject = stream;
        state.hasCamera = true;
        showVoiceMessage('你好呀！我是小潭，准备好后点击拍照按钮，我帮你生成艺术风格照片~');
    } catch (err) {
        showToast('无法访问摄像头');
    }
}

function startCountdown() {
    if (!state.hasCamera) return;
    elements.captureBtn.style.display = 'none';
    elements.countdown.style.display = 'block';
    
    let count = 3;
    elements.countdown.textContent = String(count);
    
    const timer = setInterval(() => {
        count--;
        if (count > 0) {
            elements.countdown.textContent = String(count);
        } else {
            clearInterval(timer);
            elements.countdown.style.display = 'none';
            capturePhoto();
        }
    }, 1000);
}

function capturePhoto() {
    const canvas = elements.captureCanvas;
    const video = elements.cameraVideo;
    
    canvas.width = 1920;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    state.currentImage = canvas.toDataURL('image/jpeg', 0.95);
    
    elements.previewImage.src = state.currentImage;
    elements.previewImage.style.display = 'block';
    elements.cameraVideo.style.display = 'none';
    elements.captureBtn.style.display = 'none';
    elements.retakeBtn.style.display = 'flex';
    
    showToast('拍照成功！请选择艺术风格并生成');
    showVoiceMessage('拍得真好看！现在选一个喜欢的艺术风格，我帮你变成艺术大片~');
}

function retakePhoto() {
    state.currentImage = null;
    resetUIForRetake();
    showVoiceMessage('好，我们重新拍！站好位置哦~');
}

function selectStyle(item: HTMLDivElement) {
    elements.styleItems.forEach(i => i.classList.remove('active'));
    item.classList.add('active');
    
    state.selectedStyle = item.dataset.style || 'oil-painting';
    state.stylePrompt = item.dataset.prompt || '';
    
    const styleName = item.querySelector('span')?.textContent;
    showToast(`已选择：${styleName}`);
    
    // 根据风格播放不同的语音提示
    const styleMessages: Record<string, string> = {
        'oil-painting': '油画风格很有艺术感，像大师的作品！',
        'watercolor': '水彩风格很梦幻，像童话世界一样~',
        'ink-wash': '国风水墨很有东方韵味，典雅大气！',
        'cyberpunk': '赛博朋克超酷的，霓虹灯效果很科幻！',
        'vintage-film': '复古胶片很有怀旧感，像老电影一样~',
        'anime': '动漫风格很可爱，二次元的感觉！',
        'sketch': '素描风格很有艺术气息，像手绘作品！',
        'pixel-art': '像素风格很有趣，复古游戏的感觉！'
    };
    
    const message = styleMessages[state.selectedStyle] || '这个风格很棒！';
    showVoiceMessage(message);
}

function selectWatermark(option: HTMLDivElement) {
    elements.wmOptions.forEach(o => o.classList.remove('active'));
    option.classList.add('active');
    state.selectedWatermark = option.dataset.wm || 'calligraphy';
}

async function handleGenerateImage() {
    if (!state.currentImage) {
        showToast('请先拍照');
        return;
    }

    if (state.isGenerating) return;

    state.isGenerating = true;
    elements.generateBtn.disabled = true;
    elements.generatingOverlay.style.display = 'flex';
    
    const totalTime = 45; // 艺术风格生成通常更快
    let elapsedTime = 0;
    updateProgress(0, totalTime, '正在分析画面...');
    
    progressInterval = window.setInterval(() => {
        elapsedTime++;
        const percent = Math.min(Math.round((elapsedTime / totalTime) * 100), 95);
        
        // 艺术风格生成进度提示
        const artTips = [
            '正在分析画面构图...',
            '正在应用艺术风格...',
            '正在渲染色彩效果...',
            '正在完善细节处理...'
        ];
        const tipIndex = Math.floor(elapsedTime / 11) % artTips.length;
        const currentTip = artTips[tipIndex] || '正在创作中...';
        updateProgress(percent, Math.max(totalTime - elapsedTime, 0), currentTip);
    }, 1000);
    
    showVoiceMessage('正在创作中，请稍候，艺术大作即将呈现~');

    try {
        const resultUrl = await generateImageTransform(state.currentImage, state.stylePrompt, state.selectedStyle || undefined);
        const watermarkedImage = await addLogoWatermark(resultUrl, state.selectedWatermark);
        state.generatedImage = watermarkedImage;
        
        showResult(watermarkedImage);
        showVoiceMessage('艺术创作完成！你的艺术大片生成好啦~');
    } catch (error: any) {
        showToast('生成失败：' + error.message);
        showVoiceMessage('哎呀，创作出了点小问题，请重试一下~');
    } finally {
        state.isGenerating = false;
        elements.generateBtn.disabled = false;
        elements.generatingOverlay.style.display = 'none';
        if (progressInterval) clearInterval(progressInterval);
        updateProgress(100, 0, '创作完成！');
    }
}

function selectProduct(card: HTMLDivElement) {
    elements.paymentCards.forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    state.selectedProduct = card.dataset.product || 'digital';
    const price = card.dataset.price || '9.9';
    elements.payAmount.textContent = `¥${price}`;
    elements.frameSelection.style.display = state.selectedProduct === 'frame' ? 'block' : 'none';
}

function selectFrame(option: HTMLDivElement) {
    elements.frameOptions.forEach(o => o.classList.remove('selected'));
    option.classList.add('selected');
    state.selectedFrame = option.dataset.frame || 'bluetears';
}

function handleShowPaymentQR() {
    // TODO: 接入真实支付接口
    const price = elements.payAmount.textContent;
    elements.qrAmount.textContent = price || '';
    elements.qrModal.classList.add('show');
    setTimeout(() => {
        closeQrModal();
        handlePaymentSuccess();
    }, 3000);
}

function closeQrModal() {
    elements.qrModal.classList.remove('show');
}

(window as any).closeQrModal = closeQrModal;

function handlePaymentSuccess() {
    if (state.selectedProduct === 'digital') {
        if (state.generatedImage) {
            const link = document.createElement('a');
            link.href = state.generatedImage;
            link.download = `平潭记忆_${Date.now()}.jpg`;
            link.click();
        }
        showVoiceMessage('照片已保存！欢迎分享到你的朋友圈~');
        showToast('下载成功！');
    } else {
        showVoiceMessage('订单已确认！请稍等，您的照片正在打印中...');
        showToast('打印任务已提交');
    }
}

async function toggleVoiceChat() {
    if (state.isRecording) {
        stopVoiceChat();
    } else {
        await startVoiceChat();
    }
}

async function startVoiceChat() {
    if (!voiceService) {
        showToast('语音服务未初始化，请刷新页面重试');
        return;
    }
    try {
        state.isRecording = true;
        await voiceService.start();
    } catch (error) {
        showToast('语音连接失败');
        stopVoiceChat();
    }
}

function stopVoiceChat() {
    elements.voiceBtn.classList.remove('recording');
    state.isRecording = false;
    voiceService.stop();
}
