#!/usr/bin/env node

/**
 * 为单张图片生成指定风格的预览图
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
const API_KEY = loadEnv();
const MULTIMODAL_API_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation';

// 读取图片并转为 base64
function getImageBase64(imagePath) {
  const imageBuffer = fs.readFileSync(imagePath);
  const ext = path.extname(imagePath).toLowerCase();
  const mimeType = ext === '.png' ? 'image/png' : 'image/jpeg';
  return `data:${mimeType};base64,${imageBuffer.toString('base64')}`;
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
  console.log(`✓ 已保存: ${outputPath}`);
}

// 主函数
async function main() {
  const inputImage = process.argv[2];
  const outputPath = process.argv[3] || './output.jpg';
  
  if (!inputImage) {
    console.error('用法: node generate-single-preview.mjs <输入图片路径> [输出图片路径]');
    process.exit(1);
  }
  
  if (!API_KEY) {
    console.error('❌ 错误: 未设置 DASHSCOPE_API_KEY 环境变量');
    process.exit(1);
  }
  
  if (!fs.existsSync(inputImage)) {
    console.error(`❌ 错误: 输入图片不存在: ${inputImage}`);
    process.exit(1);
  }
  
  console.log('🎨 生成平潭印象风格（无背景）...\n');
  
  const imageBase64 = getImageBase64(inputImage);
  console.log(`✓ 已加载图片: ${inputImage}\n`);
  
  // 平潭印象 + 无背景 提示词
  const prompt = `CRITICAL INSTRUCTIONS - Face Preservation and Enhancement:
1. KEEP THE PERSON'S FACE, EXPRESSION, AND POSE COMPLETELY UNCHANGED - this is the highest priority
2. Apply subtle beauty enhancement: smooth skin texture, natural makeup, bright eyes, soft facial contouring
3. Make the person look slightly younger (2-3 years) while maintaining natural appearance
4. Preserve all facial features, identity, and expression exactly as in the original photo
5. Do not alter face shape, eye shape, nose, mouth, or any distinctive features

Transform this photo into Pingtan Island artistic style with soft gradient background.

Style characteristics:
- Soft coastal color palette with ocean blues and sunset warm tones
- Gentle artistic enhancement with soft gradient background (sky blue to warm sunset tones)
- Natural lighting with soft contrast
- Dreamy coastal atmosphere
- Clean and simple background that doesn't distract from the subject

High quality, detailed, artistic masterpiece`;
  
  try {
    console.log('📝 生成图片...');
    const imageUrl = await generateImage(imageBase64, prompt);
    
    await downloadImage(imageUrl, outputPath);
    
    console.log('\n✅ 生成完成！');
    
  } catch (error) {
    console.error(`✗ 生成失败: ${error.message}`);
    process.exit(1);
  }
}

main().catch(console.error);
