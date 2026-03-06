#!/usr/bin/env node

/**
 * 重新生成平潭印象风格图片，加入美颜效果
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

// 平潭印象风格 + 各背景组合
const PINGTAN_COMBINATIONS = [
  {
    scenicId: 'none',
    scenicName: '无背景',
    backgroundDesc: 'soft gradient background with ocean blue and sky tones'
  },
  {
    scenicId: 'lanyanlei',
    scenicName: '蓝眼泪',
    backgroundDesc: '平潭蓝眼泪海滩夜景，荧光蓝色海浪，梦幻般的蓝色发光波浪'
  },
  {
    scenicId: 'shipaiyang',
    scenicName: '石牌洋',
    backgroundDesc: '平潭石牌洋景区，海蚀柱地貌，奇特的海蚀地貌景观'
  },
  {
    scenicId: 'fengtian',
    scenicName: '风车田',
    backgroundDesc: '平潭长江澳风车田，白色风力发电机，海边日落景色'
  },
  {
    scenicId: 'longwangtou',
    scenicName: '龙王头',
    backgroundDesc: '平潭龙王头海滩，金色日出，沙滩海浪，海渔广场'
  },
  {
    scenicId: 'houyan',
    scenicName: '68海里',
    backgroundDesc: '平潭猴研岛68海里景区，红色沿海公路，海岛岩石，日落海景'
  }
];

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
async function addWatermark(inputPath, outputPath) {
  const sharp = await import('sharp');
  const watermarkPath = path.join(__dirname, '../public/watermarks/transparent/pingtan-ocean_transparent.png');
  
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
  console.log('🎨 重新生成平潭印象风格图片（带美颜）...\n');
  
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
  
  for (const item of PINGTAN_COMBINATIONS) {
    const filename = `pingtan_${item.scenicId}.jpg`;
    const outputPath = path.join(OUTPUT_DIR, filename);
    const watermarkedPath = path.join(WATERMARK_OUTPUT_DIR, filename);
    
    console.log(`\n🎨 生成: 平潭印象 + ${item.scenicName}`);
    
    // 删除旧文件
    if (fs.existsSync(outputPath)) {
      fs.unlinkSync(outputPath);
      console.log(`   🗑️  已删除旧文件`);
    }
    if (fs.existsSync(watermarkedPath)) {
      fs.unlinkSync(watermarkedPath);
      console.log(`   🗑️  已删除旧水印文件`);
    }
    
    const prompt = `Transform this photo into Pingtan Island artistic style with beauty enhancement. 

IMPORTANT - Beauty enhancement for the person:
- Smooth and flawless skin texture
- Natural makeup look with subtle enhancement
- Bright and expressive eyes
- Soft facial contouring
- Healthy glowing complexion
- Keep the face recognizable but enhance beauty naturally

Background: ${item.backgroundDesc}

Style characteristics:
- Soft coastal color palette with ocean blues and warm sunset tones
- Gentle artistic enhancement
- Natural lighting with soft contrast
- Dreamy coastal atmosphere
- High quality, detailed, artistic masterpiece`;
    
    try {
      console.log(`   📝 生成图片...`);
      const imageUrl = await generateImage(baseImageBase64, prompt);
      
      // 下载图片
      await downloadImage(imageUrl, outputPath);
      
      // 添加水印
      await addWatermark(outputPath, watermarkedPath);
      
      // 延迟避免限流
      await new Promise(resolve => setTimeout(resolve, 3000));
      
    } catch (error) {
      console.error(`   ✗ 生成失败: ${error.message}`);
    }
  }
  
  console.log('\n\n✅ 全部生成完成！');
}

main().catch(console.error);
