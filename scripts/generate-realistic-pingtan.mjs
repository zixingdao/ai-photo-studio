#!/usr/bin/env node

/**
 * 生成真实感平潭印象风格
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
  const outputPath = process.argv[3] || './output_realistic_pingtan.jpg';
  
  if (!inputImage) {
    console.error('用法: node generate-realistic-pingtan.mjs <输入图片路径> [输出图片路径]');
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
  
  console.log('🎨 生成真实感平潭印象风格...\n');
  
  const imageBase64 = getImageBase64(inputImage);
  console.log(`✓ 已加载图片: ${inputImage}\n`);
  
  // 真实感平潭印象提示词（中文）
  const prompt = `【关键指令 - 面部保持与美颜】
1. 必须完全保持人物的面部、表情和姿势不变 - 这是最高优先级
2. 应用微妙的美颜效果：光滑皮肤、自然妆容、明亮眼睛、柔和面部轮廓
3. 让人物看起来稍微年轻2-3岁，同时保持自然外观
4. 完全保留所有面部特征、身份和表情，与原始照片一致
5. 不改变脸型、眼型、鼻子、嘴巴或任何独特特征

将这张照片转换为真实的平潭海岛风格，同时保持人物的真实感。

【关键 - 保持真实感】
- 人物必须看起来像真实照片，而不是绘画或插画
- 保持自然的皮肤质感和面部光照
- 人物不要使用艺术滤镜或绘画效果
- 整体保持照片级别的真实质量

平潭海岛氛围：
- 自然的海边光照，带有柔和的海风感觉
- 福建平潭海岛的真实氛围，有蓝天碧海
- 典型的海边温暖日落或清新晨光
- 微妙的增强效果，让照片看起来像是在美丽的平潭海滩拍摄的
- 真实的背景，带有自然的海岸风景

结果应该看起来像是一张在平潭岛拍摄的高质量真实照片，人物看起来自然美丽，场景具有真实的 coastal 魅力。真实感、自然、生动`;
  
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
