/**
 * AI 服务统一入口
 * 整合图像生成、文本生成、语音等所有 AI 功能
 */

import {
  imageToImage,
  textToImage,
  chat,
  isApiKeyConfigured,
  generateArtStyleImage,
  IMAGE_EDIT_MODEL,
  TEXT_TO_IMAGE_MODEL,
  TEXT_MODEL,
  VOICE_MODEL,
} from './dashscope';

import { voiceService, VoiceService } from './voiceService';

// 导出所有 AI 服务
export {
  // 图像生成
  imageToImage,
  textToImage,
  generateArtStyleImage,
  
  // 文本生成
  chat,
  
  // 语音服务
  voiceService,
  VoiceService,
  
  // 工具函数
  isApiKeyConfigured,
  
  // 模型常量
  IMAGE_EDIT_MODEL,
  TEXT_TO_IMAGE_MODEL,
  TEXT_MODEL,
  VOICE_MODEL,
};

// 默认导出
export default {
  image: {
    toImage: imageToImage,
    fromText: textToImage,
    generateArtStyle: generateArtStyleImage,
  },
  text: {
    chat,
  },
  voice: {
    service: voiceService,
  },
  isConfigured: isApiKeyConfigured,
};
