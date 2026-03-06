import { base64ToBlob } from '../utils/image-helpers.js';

export async function generateImageTransform(currentImage: string, stylePrompt: string, styleType?: string): Promise<string> {
    const blob = await base64ToBlob(currentImage);
    const file = new File([blob], 'photo.jpg', { type: 'image/jpeg' });
    
    const formData = new FormData();
    formData.append('image', file);
    formData.append('prompt', stylePrompt);
    if (styleType) {
        formData.append('styleType', styleType);
    }

    const response = await fetch('/api/image-to-image', {
        method: 'POST',
        body: formData
    });

    const data = await response.json();
    if (data.imageUrl) {
        return data.imageUrl;
    } else {
        throw new Error(data.error || '生成失败');
    }
}
