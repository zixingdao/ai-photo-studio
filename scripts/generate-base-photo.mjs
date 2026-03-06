#!/usr/bin/env node

/**
 * 生成预览原图 - 站在马路一侧拍摄，背景是马路和对面人行道+树木
 * 使用 wan2.6-t2i 模型，multimodal-generation API
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_KEY = process.env.DASHSCOPE_API_KEY || 'sk-0adecb47d78b40e0b24b445430dce33c';
const API_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation';

async function generateBasePhoto() {
  console.log('🎨 生成预览原图（站在马路一侧，背景是马路和对面人行道+树木）...\n');
  
  // 提示词：站在马路的一侧拍摄，背景是马路和对面
  const prompt = 'A beautiful young Chinese woman facing camera directly, looking at lens, natural makeup, smiling gently, wearing conservative modest clothing like a loose sweater or long sleeve shirt, standing on one side of the road, photographed from the same side of road, asphalt road behind her extending into distance, the opposite sidewalk with trees on that side visible in background, natural daylight, realistic photography, high quality, photorealistic, shot on DSLR camera, 50mm lens, shallow depth of field, professional portrait photography, front view portrait';
  
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'wan2.6-t2i',
        input: {
          messages: [
            {
              role: 'user',
              content: [
                {
                  text: prompt
                }
              ]
            }
          ]
        },
        parameters: {
          prompt_extend: true,
          watermark: false,
          n: 1,
          negative_prompt: 'blurry, low quality, distorted face, extra fingers, cartoon, anime, painting, photo booth, machine frame, viewfinder overlay, phone screen, revealing clothes, short skirt, low cut, sexy outfit, bikini, swimsuit, dirt road, rural path, countryside trail, side view, profile, looking away, ocean, sea, road signs, buildings, cars',
          size: '1024*1024'
        }
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error('API Response:', JSON.stringify(data, null, 2));
      throw new Error(data.message || `HTTP ${response.status}`);
    }

    const imageUrl = data.output?.choices?.[0]?.message?.content?.[0]?.image;
    if (!imageUrl) {
      throw new Error('No image URL in response');
    }
    
    console.log('✅ 图片生成成功!');
    console.log('🖼️  URL:', imageUrl);
    
    const downloadResponse = await fetch(imageUrl);
    const buffer = await downloadResponse.arrayBuffer();
    
    const outputDir = path.join(process.cwd(), 'public', 'previews');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    const outputPath = path.join(outputDir, 'base.jpg');
    fs.writeFileSync(outputPath, Buffer.from(buffer));
    console.log('💾 已保存:', outputPath);
    console.log('文件大小:', buffer.byteLength, 'bytes');
    
  } catch (error) {
    console.error('\n❌ 错误:', error.message);
    process.exit(1);
  }
}

generateBasePhoto();
