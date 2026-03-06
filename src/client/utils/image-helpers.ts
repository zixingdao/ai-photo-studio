export async function addLogoWatermark(imageUrl: string, style: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas not supported'));

        const img = new Image();
        img.crossOrigin = 'anonymous';
        
        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            
            const fontSize = Math.floor(canvas.width * 0.08);
            const padding = Math.floor(canvas.width * 0.03);
            const x = canvas.width - padding;
            const y = padding + fontSize * 0.8;
            
            ctx.save();
            ctx.textAlign = 'right';
            
            switch (style) {
                case 'calligraphy':
                    ctx.font = `bold ${fontSize}px "STXingkai", "KaiTi", serif`;
                    ctx.fillStyle = '#FFFFFF';
                    ctx.shadowColor = 'rgba(10, 132, 255, 0.6)';
                    ctx.shadowBlur = 10;
                    ctx.fillText('平潭', x, y);
                    break;
                case 'modern':
                    ctx.font = `300 ${fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`;
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
                    ctx.letterSpacing = `${fontSize * 0.2}px`;
                    ctx.fillText('PINGTAN', x, y);
                    break;
                case 'wave':
                    const gradient = ctx.createLinearGradient(x - fontSize * 2, y - fontSize, x, y);
                    gradient.addColorStop(0, '#00c6ff');
                    gradient.addColorStop(0.5, '#30D5C8');
                    gradient.addColorStop(1, '#0072ff');
                    ctx.font = `bold ${fontSize}px "STXingkai", "KaiTi", serif`;
                    ctx.fillStyle = gradient;
                    ctx.shadowColor = 'rgba(48, 213, 200, 0.8)';
                    ctx.shadowBlur = 20;
                    ctx.fillText('平潭', x, y);
                    break;
                case 'stone':
                    ctx.font = `bold ${fontSize}px "STKaiti", "KaiTi", serif`;
                    ctx.fillStyle = '#6B5344';
                    ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
                    ctx.shadowBlur = 2;
                    ctx.shadowOffsetX = 1;
                    ctx.shadowOffsetY = 1;
                    ctx.fillText('平潭', x, y);
                    break;
            }
            ctx.restore();
            resolve(canvas.toDataURL('image/jpeg', 0.95));
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = imageUrl;
    });
}

export async function base64ToBlob(base64: string): Promise<Blob> {
    const parts = base64.split(',');
    const contentType = parts[0]?.match(/:(.*?);/)?.[1];
    const byteString = atob(parts[1] || '');
    const n = byteString.length;
    const u8arr = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
        u8arr[i] = byteString.charCodeAt(i);
    }
    return new Blob([u8arr], { type: contentType || '' });
}
