#!/usr/bin/env node

/**
 * 生成预览原图 - 真实美女在街边拍照
 * 使用 wan2.6-t2i 文生图模型
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_KEY = process.env.DASHSCOPE_API_KEY || 'sk-0adecb47d78b40e0b24b445430dce33c';

async function generateBasePreview() {
  console.log('🎨 生成预览原图（真实美女街边拍照）...\n');
  
  const prompt = `A beautiful young Chinese woman, natural makeup, casual street style, standing on a city sidewalk, urban background with buildings and trees, natural daylight, candid photo style, realistic photography, high quality, photorealistic, shot on iPhone, Instagram style, lifestyle photography, authentic moment`;
  
  try {
    // 使用异步调用
    const response = await fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/text2image/image-synthesis', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'X-DashScope-Async': 'enable',
      },
      body: JSON.stringify({
        model: 'wan2.6-t2i',
        input: { 
          prompt: prompt
        },
        parameters: {
          n: 1,
          size: '1024*1024',
        },
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error('Response:', JSON.stringify(data, null, 2));
      throw new Error(data.message || `HTTP ${response.status}`);
    }

    console.log('📥 任务已提交，ID:', data.output?.task_id);
    
    // 轮询等待结果
    const taskId = data.output?.task_id;
    if (!taskId) throw new Error('No task ID');
    
    for (let i = 0; i < 60; i++) {
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const resultResponse = await fetch(`https://dashscope.aliyuncs.com/api/v1/tasks/${taskId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
        },
      });
      
      const result = await resultResponse.json();
      const status = result.output?.task_status;
      
      process.stdout.write(`\r⏳ 第 ${i + 1} 次查询，状态: ${status}`);
      
      if (status === 'SUCCEEDED') {
        const imageUrl = result.output?.results?.[0]?.url;
        if (imageUrl) {
          console.log('\n✅ 图片生成成功!');
          console.log('🖼️  URL:', imageUrl);
          
          // 下载图片
          const downloadResponse = await fetch(imageUrl);
          const buffer = await downloadResponse.arrayBuffer();
          
          const outputDir = path.join(process.cwd(), 'public', 'previews');
          if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
          }
          
          const outputPath = path.join(outputDir, 'base.jpg');
          fs.writeFileSync(outputPath, Buffer.from(buffer));
          console.log('💾 已保存:', outputPath);
          return;
        }
      } else if (status === 'FAILED') {
        throw new Error(result.output?.message || '任务失败');
      }
    }
    
    throw new Error('任务超时');
    
  } catch (error) {
    console.error('\n❌ 错误:', error.message);
    process.exit(1);
  }
}

// 运行
generateBasePreview();
