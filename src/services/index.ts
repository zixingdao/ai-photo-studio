/**
 * Services 统一导出
 */

// AI 基座相关
export * from '@/ai/lib/platforms';
export * from '@/ai/lib/errorCodes';

// 本地 AI 服务
export * from './dashscope';
export * from './voiceService';
export * from './aiService';

// 默认导出
export { default as aiService } from './aiService';
