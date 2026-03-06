/**
 * 图像生成服务 - 仅支持 wan2.6 系列模型
 */

import { getApiKey } from '../lib/platforms';

const PLATFORM_ID = 'dashscope';
const MULTIMODAL_API_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation';

export interface ImageGenerationParams {
  prompt: string;
  model?: 'wan2.6-t2i' | 'wan2.6-image';
  size?: '1024*1024' | '720*1280' | '1280*720';
  image?: string; // 用于图生图，base64 格式
}

export interface ImageGenerationResult {
  imageUrl?: string;
  taskId?: string;
  error?: string;
}

/**
 * 使用 wan2.6 系列模型生成图片
 */
export async function generateImage(params: ImageGenerationParams): Promise<ImageGenerationResult> {
  const apiKey = getApiKey(PLATFORM_ID);
  const model = params.model || 'wan2.6-t2i';
  
  try {
    const content: any[] = [{ text: params.prompt }];
    if (params.image && model === 'wan2.6-image') {
      content.push({ image: params.image });
    }
    
    const response = await fetch(`${MULTIMODAL_API_URL}/generation`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        input: {
          messages: [{ role: 'user', content }]
        },
        parameters: {
          prompt_extend: true,
          watermark: false,
          n: 1,
          size: params.size || '1024*1024',
          enable_interleave: false
        }
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || `HTTP ${response.status}`);
    }

    const imageUrl = data.output?.choices?.[0]?.message?.content?.[0]?.image;
    if (imageUrl) {
      return { imageUrl };
    }
    
    return { error: 'No image in response' };
  } catch (error: any) {
    return { error: error.message };
  }
}

/**
 * 检查任务状态（wan2.6 系列同步返回，此方法保留用于兼容性）
 */
export async function checkImageTask(_taskId: string): Promise<ImageGenerationResult> {
  // wan2.6 系列模型同步返回结果，不需要轮询
  return { error: 'wan2.6 系列模型同步返回，无需检查任务状态' };
}

/**
 * 等待图片生成完成（wan2.6 系列同步返回，此方法保留用于兼容性）
 */
export async function waitForImage(
  _taskId: string,
  _timeout?: number,
  onProgress?: (progress: number) => void
): Promise<ImageGenerationResult> {
  // wan2.6 系列模型同步返回结果
  onProgress?.(100);
  return { error: 'wan2.6 系列模型同步返回，无需等待' };
}
