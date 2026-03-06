#!/usr/bin/env node

/**
 * 修复特定的预览图
 * 重新生成有问题的图片组合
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

// 需要修复的组合
const FIX_LIST = [
  {
    styleId: 'cyberpunk',
    styleName: '赛博朋克',
    scenicId: 'longwangtou',
    scenicName: '龙王头',
    // 优化后的提示词 - 强调保留平潭龙王头的海滩日出特征
    prompt: `Transform this photo into a cyberpunk style. Keep the person's face, expression, and pose completely unchanged. 

IMPORTANT: The background must be 福建平潭龙王头海滩 (Longwangtou Beach, Pingtan) with these specific features:
- Golden sunrise over the ocean
- Sandy beach in the foreground
- Sea fishing square (海渔广场) elements
- Morning light and dawn atmosphere
- Coastal scenery of Pingtan Island

Apply cyberpunk aesthetics to this beach scene:
- Neon lighting effects on the waves and sand
- Futuristic glowing elements in the sky
- Vibrant purple and cyan colors reflecting on the water
- High-tech holographic elements floating above the sea
- Digital rain or light particles in the air
- Maintain the beach sunrise composition while adding sci-fi atmosphere

The result should be: recognizable Longwangtou beach at sunrise + cyberpunk neon effects. Cinematic lighting, artistic masterpiece`
  },
  {
    styleId: 'pingtan',
    styleName: '平潭印象',
    scenicId: 'houyan',
    scenicName: '68海里',
    // 生成平潭印象 + 68海里的图片
    prompt: `Transform this photo into Pingtan Island artistic style. Keep the person's face, expression, and pose completely unchanged. 

Background: 福建平潭猴研岛海边风景 (Houyan Island Coastal Scenery):
- Beautiful red coastal highway along the blue sea
- Unique island rock formations and coastal landscape
- Golden sunset view over the ocean
- Famous tourist attraction with landmark stone markers
- Peaceful coastal scenery at dusk
- Popular sunset viewing spot

Apply soft coastal color palette with ocean blues and sunset warm orange tones, gentle artistic enhancement that preserves the beautiful coastal background. Natural lighting, soft contrast. High quality, detailed, artistic masterpiece`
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
  console.log('🔧 开始修复特定预览图...\n');
  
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
  
  for (const item of FIX_LIST) {
    const filename = `${item.styleId}_${item.scenicId}.jpg`;
    const outputPath = path.join(OUTPUT_DIR, filename);
    const watermarkedPath = path.join(WATERMARK_OUTPUT_DIR, filename);
    
    console.log(`\n🎨 修复: ${item.styleName} + ${item.scenicName}`);
    console.log(`   文件: ${filename}`);
    
    try {
      // 删除旧文件（如果存在）
      if (fs.existsSync(outputPath)) {
        fs.unlinkSync(outputPath);
        console.log(`   🗑️  已删除旧文件`);
      }
      if (fs.existsSync(watermarkedPath)) {
        fs.unlinkSync(watermarkedPath);
        console.log(`   🗑️  已删除旧水印文件`);
      }
      
      // 生成新图片
      console.log(`   📝 提示词: ${item.prompt.substring(0, 80)}...`);
      const imageUrl = await generateImage(baseImageBase64, item.prompt);
      
      // 下载图片
      await downloadImage(imageUrl, outputPath);
      
      // 添加水印
      const watermarkType = item.styleId === 'pingtan' ? 'ocean' : 
                           item.styleId === 'cyberpunk' ? 'neon' : 'ocean';
      await addWatermark(outputPath, watermarkedPath, watermarkType);
      
      // 延迟避免限流
      await new Promise(resolve => setTimeout(resolve, 3000));
      
    } catch (error) {
      console.error(`   ✗ 修复失败: ${error.message}`);
    }
  }
  
  console.log('\n\n✅ 修复完成！');
}

main().catch(console.error);
