import type { WatermarkType } from '@/types';

/**
 * 加载图片
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * 将图片转换为 base64
 */
export function imageToBase64(image: HTMLImageElement, quality: number = 0.95): string {
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Failed to get canvas context');
  ctx.drawImage(image, 0, 0);
  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * 下载图片
 */
export function downloadImage(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * 添加水印并下载
 */
export async function downloadWithWatermark(
  imageUrl: string,
  watermarkType: WatermarkType,
  filename: string
): Promise<void> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Failed to get canvas context');

  // 加载原图
  const img = await loadImage(imageUrl);
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;

  // 绘制原图
  ctx.drawImage(img, 0, 0);

  // 添加水印（如果不是 'none'）
  if (watermarkType !== 'none') {
    drawWatermark(ctx, canvas.width, canvas.height, watermarkType);
  }

  // 下载
  const dataUrl = canvas.toDataURL('image/png');
  downloadImage(dataUrl, filename);
}

/**
 * 在 canvas 上绘制水印
 */
function drawWatermark(
  ctx: CanvasRenderingContext2D,
  width: number,
  _height: number,
  type: WatermarkType
): void {
  const style = getWatermarkStyle(type, width);
  const text = '平潭';

  ctx.font = style.font;
  ctx.fillStyle = style.color;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';

  const x = width - style.padding;
  const y = style.padding;

  // 添加文字阴影增强可读性
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;

  ctx.fillText(text, x, y);

  // 重置阴影
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

interface WatermarkStyle {
  font: string;
  color: string;
  padding: number;
}

function getWatermarkStyle(type: WatermarkType, imageWidth: number): WatermarkStyle {
  const fontSize = Math.max(24, Math.floor(imageWidth * 0.04));
  const padding = Math.max(20, Math.floor(imageWidth * 0.03));

  // 根据水印类型返回对应的样式
  switch (type) {
    case 'ink-wash':
      // 水墨风格 - 使用红色
      return {
        font: `bold ${fontSize}px "KaiTi", "STKaiti", serif`,
        color: 'rgba(220, 38, 38, 0.9)',
        padding,
      };
    case 'cyberpunk':
      // 赛博朋克风格 - 使用霓虹色
      return {
        font: `bold ${fontSize}px "Helvetica Neue", Arial, sans-serif`,
        color: 'rgba(0, 255, 255, 0.95)',
        padding,
      };
    case 'anime':
      // 动漫风格 - 使用粉色
      return {
        font: `bold ${fontSize}px "Helvetica Neue", Arial, sans-serif`,
        color: 'rgba(255, 105, 180, 0.95)',
        padding,
      };
    case 'pingtan':
    case 'watercolor':
    case 'vintage-film':
    case 'none':
    default:
      // 默认白色
      return {
        font: `bold ${fontSize}px "KaiTi", serif`,
        color: 'rgba(255, 255, 255, 0.9)',
        padding,
      };
  }
}

/**
 * 压缩图片
 */
export async function compressImage(
  imageUrl: string,
  maxWidth: number = 1920,
  quality: number = 0.9
): Promise<string> {
  const img = await loadImage(imageUrl);

  // 计算新尺寸
  let { width, height } = img;
  if (width > maxWidth) {
    height = (height * maxWidth) / width;
    width = maxWidth;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Failed to get canvas context');

  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * 创建缩略图
 */
export async function createThumbnail(
  imageUrl: string,
  maxSize: number = 300
): Promise<string> {
  const img = await loadImage(imageUrl);

  let { width, height } = img;
  const ratio = Math.min(maxSize / width, maxSize / height);
  width *= ratio;
  height *= ratio;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Failed to get canvas context');

  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', 0.8);
}
