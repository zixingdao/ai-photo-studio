#!/usr/bin/env node

/**
 * 生成水彩梦幻 + 无背景的预览图
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 从 .env 文件读取 API Key
function loadEnv() {
  const envPath = path.join(__dirname, '../.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    const lines = envContent.split('\n');
    for (const line of lines) {
      const match = line.match(/^VITE_DASHSCOPE_API_KEY=(.+)$/);
      if (match) {
        return match[1].trim();
      }
    }
  }
  return process.env.VITE_DASHSCOPE_API_KEY || process.env.DASHSCOPE_API_KEY || '';
}

// 配置
const BASE_IMAGE_PATH = path.join(__dirname, '../public/previews/base.jpg');
const OUTPUT_DIR = path.join(__dirname, '../public/previews/generated');
const WATERMARK_OUTPUT_DIR = path.join(__dirname, '../public/previews/watermarked');
const API_KEY = loadEnv();
const MULTIMODAL_API_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation';

// 确保输出目录存在
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}
if (!fs.existsSync(WATERMARK_OUTPUT_DIR)) {
  fs.mkdirSync(WATERMARK_OUTPUT_DIR, { recursive: true });
}

// 读取 base.jpg 并转为 base64
function getBaseImageBase64() {
  const imageBuffer = fs.readFileSync(BASE_IMAGE_PATH);
  return `data:image/jpeg;base64,${imageBuffer.toString('base64')}`;
}

// 使用 wan2.6-image 进行图生图
async function generateImage(imageBase64, prompt) {
  try {
    const response = await fetch(`${MULTIMODAL_API_URL}/generation`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'wan2.6-image',
        input: {
          messages: [{
            role: 'user',
            content: [
              { text: prompt },
              { image: imageBase64 }
            ]
          }]
        },
        parameters: {
          prompt_extend: true,
          watermark: false,
          n: 1,
          size: '1024*1024',
          enable_interleave: false
        }
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || `HTTP ${response.status}`);
    }

    const imageUrl = data.output?.choices?.[0]?.message?.content?.[0]?.image;
    if (!imageUrl) {
      throw new Error('No image in response');
    }
    
    return imageUrl;
  } catch (error) {
    console.error('生成图片失败:', error.message);
    throw error;
  }
}

// 下载图片到本地
async function downloadImage(imageUrl, outputPath) {
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error(`Download failed: ${response.statusText}`);
  }
  
  const buffer = await response.arrayBuffer();
  fs.writeFileSync(outputPath, Buffer.from(buffer));
  console.log(`  ✓ 已保存: ${outputPath}`);
}

// 添加水印到图片
async function addWatermark(inputPath, outputPath, watermarkType) {
  if (watermarkType === 'none') {
    fs.copyFileSync(inputPath, outputPath);
    console.log(`  ✓ 已复制(无水印): ${outputPath}`);
    return;
  }
  
  const sharp = await import('sharp');
  const watermarkPath = path.join(__dirname, `../public/watermarks/transparent/pingtan-${watermarkType}_transparent.png`);
  
  if (!fs.existsSync(watermarkPath)) {
    console.warn(`  ⚠️ 水印文件不存在: ${watermarkPath}`);
    fs.copyFileSync(inputPath, outputPath);
    return;
  }
  
  try {
    const image = sharp.default(inputPath);
    const metadata = await image.metadata();
    const width = metadata.width;
    
    const watermarkWidth = Math.min(Math.floor(width * 0.18), 150);
    
    const resizedWatermark = await sharp.default(watermarkPath)
      .resize(watermarkWidth, null, { fit: 'inside' })
      .toBuffer();
    
    await image
      .composite([{
        input: resizedWatermark,
        gravity: 'northeast',
        blend: 'over'
      }])
      .toFile(outputPath);
    
    console.log(`  ✓ 已添加水印: ${outputPath}`);
  } catch (error) {
    console.error(`  ✗ 添加水印失败: ${error.message}`);
    fs.copyFileSync(inputPath, outputPath);
  }
}

// 主函数
async function main() {
  console.log('🎨 生成水彩梦幻 + 无背景预览图...\n');
  
  if (!API_KEY) {
    console.error('❌ 错误: 未设置 DASHSCOPE_API_KEY 环境变量');
    process.exit(1);
  }
  
  if (!fs.existsSync(BASE_IMAGE_PATH)) {
    console.error(`❌ 错误: 基础图片不存在: ${BASE_IMAGE_PATH}`);
    process.exit(1);
  }
  
  const baseImageBase64 = getBaseImageBase64();
  console.log(`✓ 已加载基础图片\n`);
  
  const filename = 'watercolor_none.jpg';
  const outputPath = path.join(OUTPUT_DIR, filename);
  const watermarkedPath = path.join(WATERMARK_OUTPUT_DIR, filename);
  
  console.log(`🎨 生成: 水彩梦幻 + 无背景`);
  
  const prompt = `Transform this photo into a beautiful watercolor painting style. Keep the person's face, expression, and pose completely unchanged. 

Apply dreamy watercolor effects:
- Soft, flowing watercolor brushstrokes
- Gentle color bleeding and gradients
- Pastel tones with soft blues, pinks, and purples
- Dreamy, ethereal atmosphere
- Artistic paper texture
- Soft focus background with watercolor washes
- Maintain the subject clearly while giving everything a painterly watercolor quality

The result should look like a professional watercolor portrait painting. Soft lighting, gentle colors, artistic masterpiece`;
  
  try {
    console.log(`   📝 生成图片...`);
    const imageUrl = await generateImage(baseImageBase64, prompt);
    
    // 下载图片
    await downloadImage(imageUrl, outputPath);
    
    // 添加水印（使用 ocean 风格）
    await addWatermark(outputPath, watermarkedPath, 'ocean');
    
    console.log('\n✅ 生成完成！');
    
  } catch (error) {
    console.error(`   ✗ 生成失败: ${error.message}`);
    process.exit(1);
  }
}

main().catch(console.error);
