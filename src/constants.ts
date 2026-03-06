// 相机配置
export const CAMERA_CONFIG = {
  RESOLUTION: {
    width: 1920,
    height: 1080,
  },
  QUALITY: 0.95,
  COUNTDOWN_SECONDS: 3,
} as const;

// AI 生成配置
export const GENERATION_CONFIG = {
  DEFAULT_TIMEOUT: 20, // 秒
  PROGRESS_UPDATE_INTERVAL: 100, // 毫秒
  MAX_RETRIES: 3,
  RETRY_BACKOFF_MS: 1000,
} as const;

// 存储配置
export const STORAGE_CONFIG = {
  GALLERY_MAX_ITEMS: 50,
  STYLE_STORE_KEY: 'pingtan-style-store',
  GALLERY_STORE_KEY: 'pingtan-gallery-store',
} as const;

// API 配置
export const API_CONFIG = {
  DASHSCOPE_BASE_URL: 'https://dashscope.aliyuncs.com/api/v1',
  TIMEOUT: 60000, // 60秒
} as const;
