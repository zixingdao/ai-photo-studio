/**
 * AI 功能统一导出
 * 仅保留 wan2.6 系列图像生成功能
 */

// ==================== AI 核心库 ====================
// 平台配置
export {
  platforms,
  getPlatform,
  getModel,
  getAllPlatforms,
  getImagePlatforms,
  getApiKey,
  type PlatformConfig,
  type ModelConfig,
} from './lib/platforms';

// 错误码
export {
  dashscopeErrorCodes,
  httpErrorCodes,
  parseErrorMessage,
  getErrorCodeInfo,
  type ErrorCodeInfo,
} from './lib/errorCodes';

// ==================== 图像生成服务 ====================
export {
  generateImage,
  checkImageTask,
  waitForImage,
} from './image-generation';

export type {
  ImageGenerationParams,
  ImageGenerationResult,
} from './image-generation';
