/**
 * AI 核心库统一导出
 * 
 * 此模块提供 AI 服务的底层核心功能，仅支持 wan2.6 系列模型：
 * - 平台配置 (platforms)
 * - 错误码处理 (errorCodes)
 */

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
} from "./platforms";

// 错误码
export {
  httpErrorCodes,
  parseErrorMessage,
  getErrorCodeInfo,
  type ErrorCodeInfo,
} from "./errorCodes";
