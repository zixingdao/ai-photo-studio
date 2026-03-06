/**
 * 水印叠加工具
 * 将水印图片叠加到主图片上
 */

import { WATERMARK_OPTIONS } from '@/types';

/**
 * 在图片上叠加水印
 * @param mainImageUrl 主图片 URL
 * @param watermarkType 水印类型
 * @returns 带水印的图片 DataURL
 */
export async function addWatermark(
  mainImageUrl: string,
  watermarkType: string
): Promise<string> {
  // 如果不需要水印，直接返回原图
  if (watermarkType === 'none') {
    return mainImageUrl;
  }

  // 获取水印配置
  const watermarkOption = WATERMARK_OPTIONS.find(w => w.type === watermarkType);
  if (!watermarkOption || !watermarkOption.image) {
    return mainImageUrl;
  }

  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('无法创建 canvas 上下文'));
      return;
    }

    // 加载主图片
    const mainImg = new Image();
    mainImg.crossOrigin = 'anonymous';
    
    mainImg.onload = () => {
      // 设置 canvas 尺寸
      canvas.width = mainImg.width;
      canvas.height = mainImg.height;
      
      // 绘制主图片
      ctx.drawImage(mainImg, 0, 0);
      
      // 加载水印图片
      const watermarkImg = new Image();
      watermarkImg.crossOrigin = 'anonymous';
      
      watermarkImg.onload = () => {
        // 计算水印尺寸（占主图宽度的 15-20%）
        const watermarkWidth = Math.min(canvas.width * 0.18, 150);
        const scale = watermarkWidth / watermarkImg.width;
        const watermarkHeight = watermarkImg.height * scale;
        
        // 计算位置（右上角，留一些边距）
        const padding = Math.min(canvas.width * 0.03, 20);
        const x = canvas.width - watermarkWidth - padding;
        const y = padding;
        
        // 设置透明度
        ctx.globalAlpha = 0.9;
        
        // 绘制水印
        ctx.drawImage(watermarkImg, x, y, watermarkWidth, watermarkHeight);
        
        // 恢复透明度
        ctx.globalAlpha = 1;
        
        // 返回结果
        resolve(canvas.toDataURL('image/png', 0.95));
      };
      
      watermarkImg.onerror = () => {
        // 水印加载失败，返回原图
        resolve(mainImageUrl);
      };
      
      watermarkImg.src = watermarkOption.image;
    };
    
    mainImg.onerror = () => {
      reject(new Error('主图片加载失败'));
    };
    
    mainImg.src = mainImageUrl;
  });
}

/**
 * 下载带水印的图片
 * @param imageUrl 图片 URL
 * @param watermarkType 水印类型
 * @param filename 文件名
 */
export async function downloadWithWatermark(
  imageUrl: string,
  watermarkType: string,
  filename: string
): Promise<void> {
  try {
    const watermarkedImage = await addWatermark(imageUrl, watermarkType);
    
    const link = document.createElement('a');
    link.href = watermarkedImage;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error('下载失败:', error);
    // 如果失败，尝试直接下载原图
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = filename;
    link.click();
  }
}
