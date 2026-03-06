#!/usr/bin/env node

/**
 * 生成石牌洋背景平潭风格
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
const API_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation';

// 读取图片并转为 base64
function getImageBase64(imagePath) {
  const imageBuffer = fs.readFileSync(imagePath);
  const ext = path.extname(imagePath).toLowerCase();
  const mimeType = ext === '.png' ? 'image/png' : 'image/jpeg';
  return `data:${mimeType};base64,${imageBuffer.toString('base64')}`;
}

// 使用 Qwen-Image-Edit 进行图生图
async function generateImage(imageBase64, prompt) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'qwen-image-edit',
        input: {
          messages: [
            {
              role: 'user',
              content: [
                { image: imageBase64 },
                { text: prompt }
              ]
            }
          ]
        },
        parameters: {
          watermark: false
        }
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || `HTTP ${response.status}`);
    }

    // Qwen-Image-Edit 返回结果格式
    if (data.output?.choices?.[0]?.message?.content?.[0]?.image) {
      return data.output.choices[0].message.content[0].image;
    }
    
    throw new Error('No image in response');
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
  const outputPath = process.argv[3] || './output_shipaiyang.jpg';
  
  if (!inputImage) {
    console.error('用法: node generate-shipaiyang.mjs <输入图片路径> [输出图片路径]');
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
  
  console.log('🎨 生成石牌洋背景平潭风格...\n');
  
  const imageBase64 = getImageBase64(inputImage);
  console.log(`✓ 已加载图片: ${inputImage}\n`);
  
  // 石牌洋背景 + 平潭风格 提示词
  const scenicPrompt = '福建平潭石牌洋场景。半洋石帆奇观，两块巨型花岗岩如扬起的风帆屹立于海中，海蚀地貌，蔚蓝大海，平潭岛标志性景点，东海仙境';
  const stylePrompt = 'Apply Pingtan Island coastal photography style. Blue ocean and sky tones, warm natural lighting, fresh sea breeze atmosphere, photorealistic quality.';
  const consistencyPrompt = 'CRITICAL: The person in the image must remain EXACTLY the same. Keep face features, facial expression, body pose, gestures, clothing, hairstyle, and all personal characteristics completely unchanged. Do NOT alter the person\'s appearance in any way.';
  const beautyPrompt = 'Apply subtle beauty enhancement: smooth skin texture, natural healthy complexion, bright eyes, energetic look. Make the person appear 3-5 years younger while maintaining natural appearance.';
  
  const prompt = `${consistencyPrompt} Replace ONLY the background with ${scenicPrompt}。${beautyPrompt} ${stylePrompt} Adjust lighting and color to match the new environment naturally. The person must remain photorealistic and unchanged.`;
  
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
