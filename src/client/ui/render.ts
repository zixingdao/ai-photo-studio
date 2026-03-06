import { elements } from './elements.js';

export function showToast(message: string) {
    elements.toast.textContent = message;
    elements.toast.classList.add('show');
    setTimeout(() => elements.toast.classList.remove('show'), 3000);
}

export function showVoiceMessage(text: string) {
    elements.voiceMessage.textContent = text;
}

export function updateProgress(percent: number, timeLeft: number, tip: string) {
    elements.waveProgress.style.width = `${percent}%`;
    elements.progressPercent.textContent = `${percent}%`;
    elements.progressTimeSea.textContent = `约${timeLeft}秒`;
    elements.loadingTip.textContent = tip;
}

export function showResult(imageUrl: string) {
    elements.previewImage.src = imageUrl;
    elements.previewImage.style.display = 'block';
    elements.resultImage.src = imageUrl;
    
    document.querySelector('.main-content')?.classList.add('has-result');
    elements.resultSection.style.display = 'flex';
    elements.resultSection.classList.add('show');
    
    const sidePanel = document.querySelector('.side-panel');
    if (sidePanel) sidePanel.scrollTop = 0;
}

export function resetUIForRetake() {
    elements.previewImage.style.display = 'none';
    elements.cameraVideo.style.display = 'block';
    elements.captureBtn.style.display = 'block';
    elements.retakeBtn.style.display = 'none';
    
    elements.resultSection.classList.remove('show');
    elements.resultSection.style.display = 'none';
    document.querySelector('.main-content')?.classList.remove('has-result');
}
