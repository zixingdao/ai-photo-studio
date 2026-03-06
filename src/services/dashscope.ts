/**
 * DashScope AI 服务
 * 使用 Qwen-Image-Edit-2511 进行图生图（更好的角色一致性）
 * 使用 wan2.6-t2i 进行文生图
 */

import { getApiKey } from '@/ai/lib/platforms';
import { API_CONFIG } from '@/constants';
import type { ArtStyle } from '@/types';
import type { ScenicSpot } from '@/types/scenic';

// 自定义错误类
export class DashScopeError extends Error {
  code: string;
  status: number;
  retryable: boolean;
  
  constructor(
    message: string,
    code: string,
    status: number,
    retryable: boolean = false
  ) {
    super(message);
    this.name = 'DashScopeError';
    this.code = code;
    this.status = status;
    this.retryable = retryable;
  }
}

const PLATFORM_ID = 'dashscope';

// 模型常量
export const IMAGE_EDIT_MODEL = 'qwen-image-edit';  // 图生图 - 标准版
export const IMAGE_EDIT_MAX_MODEL = 'qwen-image-edit-max';  // 图生图 - 增强版（更好的质量）
export const TEXT_TO_IMAGE_MODEL = 'wan2.6-t2i';  // 文生图
export const TEXT_MODEL = 'qwen-max';
export const VOICE_MODEL = 'qwen-omni-turbo-realtime';

// 可用模型列表
export const AVAILABLE_IMAGE_EDIT_MODELS = [
  { id: IMAGE_EDIT_MODEL, name: '标准版', description: '速度快，效果良好' },
  { id: IMAGE_EDIT_MAX_MODEL, name: '增强版', description: '质量更高，细节更丰富' }
] as const;

// API 路径
const isDev = typeof window !== 'undefined' && window.location.hostname === 'localhost';
const API_BASE_URL = isDev 
  ? '/api/dashscope'
  : API_CONFIG.DASHSCOPE_BASE_URL;

// wan2.6 系列模型都使用 multimodal-generation API
const MULTIMODAL_API_URL = isDev
  ? '/api/multimodal'
  : `${API_CONFIG.DASHSCOPE_BASE_URL}/services/aigc/multimodal-generation`;

interface TaskResponse {
  request_id: string;
  output: {
    task_id?: string;
    task_status?: 'PENDING' | 'RUNNING' | 'SUCCEEDED' | 'FAILED';
    choices?: Array<{
      finish_reason: string;
      message: {
        content: Array<{
          type: string;
          image?: string;
          text?: string;
        }>;
        role: string;
      };
    }>;
    finished?: boolean;
    results?: Array<{
      url: string;
      orig_prompt?: string;
      actual_prompt?: string;
    }>;
    task_metrics?: {
      TOTAL: number;
      SUCCEEDED: number;
      FAILED: number;
    };
    message?: string;
  };
  usage?: {
    image_count: number;
    input_tokens?: number;
    output_tokens?: number;
    total_tokens?: number;
    size?: string;
  };
  code?: string;
  message?: string;
}

/**
 * 获取 API Key
 */
function getApiKeyOrThrow(): string {
  const apiKey = getApiKey(PLATFORM_ID);
  if (!apiKey) {
    throw new Error('DashScope API Key not configured');
  }
  return apiKey;
}

/**
 * 使用 Qwen-Image-Edit 模型进行图生图
 * 该模型专注于图像编辑和角色一致性
 * 使用 MultiModalConversation API
 * @param imageBase64 输入图片 base64（需要包含 data:image/xxx;base64, 前缀）
 * @param prompt 风格提示词
 * @param model 模型ID，可选 'qwen-image-edit' 或 'qwen-image-edit-max'
 * @returns 生成图片的 URL
 */
export async function imageToImage(
  imageBase64: string,
  prompt: string,
  model: string = IMAGE_EDIT_MODEL
): Promise<string> {
  const apiKey = getApiKeyOrThrow();

  // Qwen-Image-Edit 使用 multimodal-generation API
  const response = await fetch(`${MULTIMODAL_API_URL}/generation`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: model,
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

  const data: TaskResponse = await response.json();

  // 记录错误详情用于调试
  if (!response.ok) {
    console.error('DashScope API Error:', {
      status: response.status,
      code: data.code,
      message: data.message,
      requestId: data.request_id,
    });
    const retryable = response.status >= 500 || response.status === 429;
    throw new DashScopeError(
      data.message || `HTTP ${response.status}`,
      data.code || 'UNKNOWN_ERROR',
      response.status,
      retryable
    );
  }

  // 检查业务错误
  if (data.code) {
    throw new DashScopeError(
      data.message || 'API returned error code',
      data.code,
      response.status,
      false
    );
  }

  // Qwen-Image-Edit 返回结果格式
  if (data.output?.choices?.[0]?.message?.content?.[0]?.image) {
    return data.output.choices[0].message.content[0].image;
  }

  throw new DashScopeError(
    'No image in response',
    'NO_IMAGE',
    response.status,
    false
  );
}

/**
 * 使用 wan2.6-t2i 模型进行文生图
 * @param prompt 提示词
 * @returns 生成图片的 URL
 */
export async function textToImage(prompt: string): Promise<string> {
  const apiKey = getApiKeyOrThrow();
  
  const response = await fetch(`${MULTIMODAL_API_URL}/generation`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: TEXT_TO_IMAGE_MODEL,
      input: {
        messages: [
          {
            role: 'user',
            content: [
              { text: prompt }
            ]
          }
        ]
      },
      parameters: {
        prompt_extend: true,
        watermark: false,
        n: 1,
        size: '1024*1024'
      }
    }),
  });

  const data: TaskResponse = await response.json();
  
  if (!response.ok) {
    const retryable = response.status >= 500 || response.status === 429;
    throw new DashScopeError(
      data.message || `HTTP ${response.status}`,
      data.code || 'UNKNOWN_ERROR',
      response.status,
      retryable
    );
  }

  // 检查业务错误
  if (data.code) {
    throw new DashScopeError(
      data.message || 'API returned error code',
      data.code,
      response.status,
      false
    );
  }

  // wan2.6-t2i 同步返回结果
  if (data.output?.choices?.[0]?.message?.content?.[0]?.image) {
    return data.output.choices[0].message.content[0].image;
  }

  throw new DashScopeError(
    'No image in response',
    'NO_IMAGE',
    response.status,
    false
  );
}

/**
 * 聊天对话
 * @param message 用户消息
 * @returns AI 回复
 */
export async function chat(message: string): Promise<string> {
  const apiKey = getApiKeyOrThrow();
  
  const response = await fetch(`${API_BASE_URL}/services/aigc/text-generation/generation`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: TEXT_MODEL,
      input: {
        messages: [{ role: 'user', content: message }],
      },
    }),
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || `HTTP ${response.status}`);
  }

  return data.output?.text || '';
}

/**
 * 检查 API Key 是否配置
 */
export function isApiKeyConfigured(): boolean {
  try {
    getApiKeyOrThrow();
    return true;
  } catch {
    return false;
  }
}

/**
 * 生成带风格转换的图像
 * 封装了图生图功能，适配项目需求
 * 风格和背景独立：风格决定艺术效果，背景决定场景
 * 
 * 提示词最佳实践（基于Qwen-Image-Edit）：
 * 1. 明确指定替换背景 Replace the background with...
 * 2. 明确指定保持人物不变 while keeping...unchanged
 * 3. 指定光线和色调匹配 adjusting lighting and color to match
 * 4. 添加美颜和年轻化描述
 */
export async function generateArtStyleImage(
  image: string,
  style: ArtStyle,
  scenic?: ScenicSpot,
  model: string = IMAGE_EDIT_MODEL
): Promise<string> {
  // 
  // 人物一致性最佳实践（基于Qwen-Image-Edit + Midjourney --cref + IPAdapter-FaceID）
  // 1. 明确指定只改背景，其他完全不变
  // 2. 使用identity preservation技术
  // 3. 强调像素级保持
  //
  
  // 核心指令：只修改背景，人物100%保持
  const identityPrompt = `重要：只修改背景环境，人物必须保持与输入图像100%一致。保留精确的面部身份、面部特征、表情、皮肤纹理、发型、体型、姿势、服装和所有视觉特征。`;

  // 构建提示词
  let prompt: string;

  // 平潭印象风格：只换背景，不添加额外风格描述
  const isPingtanStyle = style.id === 'pingtan';

  if (scenic && scenic.id !== 'none') {
    // 背景替换模式 - Qwen-Image-Edit最佳实践
    if (isPingtanStyle) {
      // 平潭印象：只替换背景，不添加风格描述
      prompt = `${identityPrompt} 只将背景改为：${scenic.prompt}。保持身份完美保留。自然匹配光线。`;
    } else {
      // 其他风格：背景 + 风格
      prompt = `${identityPrompt} 只将背景改为：${scenic.prompt}。${style.prompt} 保持身份完美保留。自然匹配光线。`;
    }
  } else {
    // 仅应用风格
    if (isPingtanStyle) {
      // 平潭印象无背景：使用默认平潭背景描述
      prompt = `${identityPrompt} 只将背景改为：平潭海岛风景，蓝天碧海，自然海滩环境。保持身份完美保留。自然匹配光线。`;
    } else {
      prompt = `${identityPrompt} ${style.prompt} 保持身份完美保留。`;
    }
  }
  
  return imageToImage(image, prompt, model);
}

// 导出类型
export type { TaskResponse };
