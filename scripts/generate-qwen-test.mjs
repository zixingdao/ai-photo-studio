#!/usr/bin/env node

/**
 * 使用 Qwen-Image-Edit 生成平潭印象风格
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
  const outputPath = process.argv[3] || './output_qwen_pingtan.jpg';
  
  if (!inputImage) {
    console.error('用法: node generate-qwen-test.mjs <输入图片路径> [输出图片路径]');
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
  
  console.log('🎨 使用 Qwen-Image-Edit 生成平潭印象风格...\n');
  
  const imageBase64 = getImageBase64(inputImage);
  console.log(`✓ 已加载图片: ${inputImage}\n`);
  
  // 平潭印象 + 无背景 提示词
  const prompt = `【人物一致性 - 绝对最高优先级】
使用提供的参考图像作为人物身份锚点，严格保持以下特征：

【面部特征锁定 - 权重2.0】
(参考图像中的完全相同的面部:2.0)
(一模一样的脸型和轮廓:2.0)
(完全一致的五官位置:2.0)
(相同的眼睛形状和神态:1.9)
(相同的鼻子形状:1.9)
(相同的嘴巴和嘴唇:1.9)
(相同的面部比例:1.9)
(相同的肤色和肤质:1.8)
(相同的发型和发色:1.8)
(相同的表情和情绪:1.8)

【禁止修改 - 权重2.0】
(绝不改变脸型:2.0)
(绝不改变眼型:2.0)
(绝不改变鼻型:2.0)
(绝不改变嘴型:2.0)
(绝不改变面部结构:2.0)
(绝不改变面部比例:2.0)

将这张照片转换为平潭海岛真实照片风格，使用柔和渐变背景。

【背景处理 - 权重1.5】
(柔和渐变背景:1.5)
(海洋蓝到温暖日落色调:1.3)
(干净简洁的背景:1.4)
(海岸色调:1.2)

【人物处理 - 权重1.9】
(人物完全保持原样:1.9)
(仅背景变化:1.8)
(面部绝对不变:2.0)
(照片级真实人物:1.9)

结果必须是同一个人物在柔和海岸色调背景前拍摄的真实照片。绝对保持人物一致性！`;
  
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
