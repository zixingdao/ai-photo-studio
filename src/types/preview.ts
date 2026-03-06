// 预览图路径管理
// 路径格式: /previews/{styleId}_{scenicId}.jpg

export interface PreviewImageKey {
  styleId: string;
  scenicId: string;
}

export function getPreviewImagePath(styleId: string, scenicId: string): string {
  return `/previews/${styleId}_${scenicId}.jpg`;
}

// 所有需要生成的预览图组合
// 6种风格 × 6个景点 = 36张预览图
export const PREVIEW_COMBINATIONS: PreviewImageKey[] = [
  // 平潭印象 + 各景点
  { styleId: 'pingtan', scenicId: 'lanyanlei' },
  { styleId: 'pingtan', scenicId: 'shipaiyang' },
  { styleId: 'pingtan', scenicId: 'fengtian' },
  { styleId: 'pingtan', scenicId: 'longwangtou' },
  { styleId: 'pingtan', scenicId: 'houyan' },
  { styleId: 'pingtan', scenicId: 'none' },
  
  // 水彩梦幻 + 各景点
  { styleId: 'watercolor', scenicId: 'lanyanlei' },
  { styleId: 'watercolor', scenicId: 'shipaiyang' },
  { styleId: 'watercolor', scenicId: 'fengtian' },
  { styleId: 'watercolor', scenicId: 'longwangtou' },
  { styleId: 'watercolor', scenicId: 'houyan' },
  { styleId: 'watercolor', scenicId: 'none' },
  
  // 国风水墨 + 各景点
  { styleId: 'ink-wash', scenicId: 'lanyanlei' },
  { styleId: 'ink-wash', scenicId: 'shipaiyang' },
  { styleId: 'ink-wash', scenicId: 'fengtian' },
  { styleId: 'ink-wash', scenicId: 'longwangtou' },
  { styleId: 'ink-wash', scenicId: 'houyan' },
  { styleId: 'ink-wash', scenicId: 'none' },
  
  // 赛博朋克 + 各景点
  { styleId: 'cyberpunk', scenicId: 'lanyanlei' },
  { styleId: 'cyberpunk', scenicId: 'shipaiyang' },
  { styleId: 'cyberpunk', scenicId: 'fengtian' },
  { styleId: 'cyberpunk', scenicId: 'longwangtou' },
  { styleId: 'cyberpunk', scenicId: 'houyan' },
  { styleId: 'cyberpunk', scenicId: 'none' },
  
  // 复古胶片 + 各景点
  { styleId: 'vintage-film', scenicId: 'lanyanlei' },
  { styleId: 'vintage-film', scenicId: 'shipaiyang' },
  { styleId: 'vintage-film', scenicId: 'fengtian' },
  { styleId: 'vintage-film', scenicId: 'longwangtou' },
  { styleId: 'vintage-film', scenicId: 'houyan' },
  { styleId: 'vintage-film', scenicId: 'none' },
  
  // 动漫二次元 + 各景点
  { styleId: 'anime', scenicId: 'lanyanlei' },
  { styleId: 'anime', scenicId: 'shipaiyang' },
  { styleId: 'anime', scenicId: 'fengtian' },
  { styleId: 'anime', scenicId: 'longwangtou' },
  { styleId: 'anime', scenicId: 'houyan' },
  { styleId: 'anime', scenicId: 'none' },
];

// 预览图生成提示词模板 - 加入平潭元素
export const PREVIEW_PROMPT_TEMPLATES: Record<string, string> = {
  'pingtan': 'A beautiful young Chinese woman portrait, Pingtan Island artistic style, Fujian coastal scenery in background, {scenic}, soft ocean blues and sunset warm tones, artistic masterpiece, high quality',
  'watercolor': 'A beautiful young Chinese woman portrait, watercolor painting style, Pingtan Island scenery, {scenic}, soft watercolor washes, artistic masterpiece, high quality',
  'ink-wash': 'A beautiful young Chinese woman portrait, traditional Chinese ink wash painting style, Pingtan Island landscape, {scenic}, elegant Chinese painting aesthetic, artistic masterpiece',
  'cyberpunk': 'A beautiful young Chinese woman portrait, cyberpunk style, futuristic Pingtan Island, {scenic}, neon lights, sci-fi aesthetic, artistic masterpiece',
  'vintage-film': 'A beautiful young Chinese woman portrait, vintage film photography style, 1980s Pingtan Island, {scenic}, nostalgic atmosphere, film grain, artistic masterpiece',
  'anime': 'A beautiful young Chinese woman portrait, anime manga art style, Japanese animation, Pingtan Island scenery, {scenic}, vibrant colors, artistic masterpiece',
};

// 景点描述映射 - 英文描述用于预览图生成
export const SCENIC_DESCRIPTIONS: Record<string, string> = {
  'lanyanlei': 'with glowing blue bioluminescent sea at night, blue tears phenomenon',
  'shipaiyang': 'with coastal rock formations, iconic stone sails in ocean',
  'fengtian': 'with white wind turbines on hills, clean energy landscape',
  'longwangtou': 'with beautiful beach and golden sunrise over ocean',
  'houyan': 'with red coastal road, 68 nautical miles to Taiwan',
  'none': 'with soft gradient background',
};
