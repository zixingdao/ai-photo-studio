#!/usr/bin/env node

/**
 * 批量生成平潭印记图片
 * - 国风水墨：白底黑字
 * - 其他风格：黑底彩色字
 * 使用 wan2.6-t2i 模型
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_KEY = process.env.DASHSCOPE_API_KEY || 'sk-0adecb47d78b40e0b24b445430dce33c';
const API_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation';

const OUTPUT_DIR = path.join(process.cwd(), 'public', 'watermarks');

// 确保输出目录存在
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// 印记配置
// 国风水墨：白底黑字
// 其他：黑底彩色
const watermarks = [
  {
    name: 'pingtan-ocean',
    prompt: 'Chinese text "平潭" in ocean wave style on pure black background, blue and cyan wave pattern flowing through characters, water ripple effect, coastal island atmosphere, high quality, clean edges, isolated on black background',
    isLight: false
  },
  {
    name: 'pingtan-watercolor',
    prompt: 'Chinese text "平潭" in watercolor painting style on pure black background, soft watercolor washes in pastel colors, gentle color bleeding, artistic transparency, high quality, clean edges, isolated on black background',
    isLight: false
  },
  {
    name: 'pingtan-ink',
    prompt: 'Chinese text "平潭" in traditional Chinese ink wash style on pure white background, black ink brush strokes, elegant calligraphy, flowing brushwork, zen atmosphere, high quality, clean edges, isolated on white',
    isLight: true
  },
  {
    name: 'pingtan-neon',
    prompt: 'Chinese text "平潭" in cyberpunk neon style on pure black background, bright cyan and magenta neon glow, electric light effect, futuristic sci-fi aesthetic, high quality, clean edges, isolated on black background',
    isLight: false
  },
  {
    name: 'pingtan-vintage',
    prompt: 'Chinese text "平潭" in vintage film style on pure black background, warm sepia and gold tones, retro 1980s aesthetic, nostalgic texture, high quality, clean edges, isolated on black background',
    isLight: false
  },
  {
    name: 'pingtan-anime',
    prompt: 'Chinese text "平潭" in Japanese anime manga style on pure black background, bold clean lines, vibrant colors, cute kawaii aesthetic, pop art style, high quality, clean edges, isolated on black background',
    isLight: false
  }
];

async function generateWatermark(watermark) {
  console.log(`\n🎨 生成: ${watermark.name} (${watermark.isLight ? '白底' : '黑底'})...`);
  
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
                  text: watermark.prompt
                }
              ]
            }
          ]
        },
        parameters: {
          prompt_extend: false,
          watermark: false,
          n: 1,
          negative_prompt: watermark.isLight 
            ? 'colorful background, gradient background, texture background, pattern background, shadow, 3d effect, blur, low quality, complex background, black background, dark background'
            : 'colorful background, gradient background, texture background, pattern background, shadow, 3d effect, blur, low quality, complex background, white background, light background',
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
    
    // 下载图片
    const downloadResponse = await fetch(imageUrl);
    const buffer = await downloadResponse.arrayBuffer();
    
    const outputPath = path.join(OUTPUT_DIR, `${watermark.name}.png`);
    fs.writeFileSync(outputPath, Buffer.from(buffer));
    console.log(`✅ 已保存: ${outputPath} (${buffer.byteLength} bytes)`);
    
    return true;
    
  } catch (error) {
    console.error(`❌ 失败: ${error.message}`);
    return false;
  }
}

async function main() {
  console.log('🚀 开始生成平潭风格印记...');
  console.log('📝 国风水墨：白底黑字');
  console.log('📝 其他风格：黑底彩色字\n');
  console.log(`📊 共 ${watermarks.length} 个印记`);
  
  let success = 0;
  let failed = 0;
  
  for (const watermark of watermarks) {
    const result = await generateWatermark(watermark);
    if (result) {
      success++;
    } else {
      failed++;
    }
    
    // 添加延迟避免限流
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  console.log('\n📈 完成统计:');
  console.log(`✅ 成功: ${success}`);
  console.log(`❌ 失败: ${failed}`);
  console.log(`📊 总计: ${watermarks.length}`);
  console.log(`\n💾 输出目录: ${OUTPUT_DIR}`);
}

main().catch(console.error);
