/**
 * AI 平台配置
 * 集中管理所有 AI 服务提供商的配置信息
 * 使用 qwen-image-edit 系列进行图生图，wan2.6-t2i 进行文生图
 */

export interface ModelConfig {
  id: string;
  name: string;
  description?: string;
  contextLength?: number;
  supportsStreaming?: boolean;
  supportsTools?: boolean;
  supportsVision?: boolean;
}

export interface PlatformConfig {
  name: string;
  description?: string;
  api: string;
  models: Record<string, ModelConfig>;
  envKey: string;
  baseURL?: string;
  defaultModel?: string;
}

export const platforms: Record<string, PlatformConfig> = {
  dashscope: {
    name: "阿里云 DashScope",
    description: "阿里云灵积模型服务 - 使用 qwen-image-edit 图生图，wan2.6-t2i 文生图",
    api: "openai-completions",
    models: {
      "qwen-image-edit": {
        id: "qwen-image-edit",
        name: "通义万相-图像编辑-标准版",
        description: "图生图标准版，速度快，效果良好，保持角色一致性",
        supportsStreaming: false,
      },
      "qwen-image-edit-max": {
        id: "qwen-image-edit-max",
        name: "通义万相-图像编辑-增强版",
        description: "图生图增强版，质量更高，细节更丰富",
        supportsStreaming: false,
      },
      "wan2.6-t2i": {
        id: "wan2.6-t2i",
        name: "万相 2.6 文生图",
        description: "万相 2.6 文生图模型",
        supportsStreaming: false,
      },
      "qwen-max": {
        id: "qwen-max",
        name: "通义千问-Max",
        description: "通义千问大语言模型",
        supportsStreaming: true,
      },
      "qwen-omni-turbo-realtime": {
        id: "qwen-omni-turbo-realtime",
        name: "通义千问-Omni-Turbo-Realtime",
        description: "实时语音对话模型",
        supportsStreaming: true,
      },
    },
    envKey: "VITE_DASHSCOPE_API_KEY",
    baseURL: "https://dashscope.aliyuncs.com/api/v1",
    defaultModel: "qwen-image-edit",
  },
};

export function getPlatform(platformId: string): PlatformConfig | undefined {
  return platforms[platformId];
}

export function getModel(platformId: string, modelId: string): ModelConfig | undefined {
  const platform = platforms[platformId];
  if (!platform) return undefined;
  return platform.models[modelId];
}

export function getAllPlatforms(): Array<{ id: string; config: PlatformConfig }> {
  return Object.entries(platforms).map(([id, config]) => ({ id, config }));
}

export function getImagePlatforms(): Array<{ id: string; config: PlatformConfig }> {
  return Object.entries(platforms)
    .filter(([_, config]) =>
      config.models["qwen-image-edit"] ||
      config.models["qwen-image-edit-max"] ||
      config.models["wan2.6-t2i"]
    )
    .map(([id, config]) => ({ id, config }));
}

/**
 * 获取 API Key（从环境变量或参数）
 * 仅在浏览器环境中使用 import.meta.env
 */
export function getApiKey(platformId: string, explicitKey?: string): string {
  if (explicitKey) return explicitKey;

  const platform = platforms[platformId];
  if (!platform) {
    throw new Error(`Unknown platform: ${platformId}`);
  }

  // 浏览器环境使用 import.meta.env
  const env = import.meta.env;
  if (env) {
    const key = env[platform.envKey] as string | undefined;
    if (key) return key;
  }

  throw new Error(`API key not found. Set ${platform.envKey} environment variable or pass apiKey parameter.`);
}
