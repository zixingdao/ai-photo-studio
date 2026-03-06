export interface ArtStyle {
  id: string;
  name: string;
  description: string;
  icon: string;
  prompt: string;
}

// 水印类型 - 与风格一一对应
export type WatermarkType = 
  | 'pingtan'
  | 'watercolor'
  | 'ink-wash'
  | 'cyberpunk'
  | 'vintage-film'
  | 'anime'
  | 'none';

export interface WatermarkOption {
  type: WatermarkType;
  name: string;
  description: string;
  image: string; // 水印图片路径
  style: 'light' | 'dark'; // 适合浅色还是深色背景
}

export const ART_STYLES: ArtStyle[] = [
  {
    id: 'pingtan',
    name: '平潭印象',
    description: '海岛真实风格',
    icon: '🏝️',
    // 平潭印象风格：只换背景，不添加额外风格描述
    prompt: `应用平潭岛海岸摄影风格。蓝色海洋和天空色调，温暖自然光线，清新海风氛围，照片级真实质感。`
  },
  {
    id: 'watercolor',
    name: '水彩梦幻',
    description: '柔和透明质感',
    icon: '💧',
    prompt: `应用水彩绘画风格。柔和的色彩晕染，流动的透明效果，梦幻艺术氛围。`
  },
  {
    id: 'ink-wash',
    name: '国风水墨',
    description: '东方意境美学',
    icon: '🎋',
    prompt: `应用中国水墨画风格。黑灰色调，流畅的笔触，禅意东方美学。`
  },
  {
    id: 'cyberpunk',
    name: '赛博朋克',
    description: '霓虹科幻风格',
    icon: '⚡',
    prompt: `应用赛博朋克风格。霓虹灯光效果，紫色和青色色调，未来科技氛围。`
  },
  {
    id: 'vintage-film',
    name: '复古胶片',
    description: '80年代怀旧风',
    icon: '📷',
    prompt: `应用复古胶片摄影风格。胶片颗粒质感，温暖棕褐色调，80年代怀旧氛围。`
  },
  {
    id: 'anime',
    name: '动漫二次元',
    description: '日式漫画风格',
    icon: '🌸',
    prompt: `转换为动漫艺术风格。清晰的线条艺术，赛璐珞着色，鲜艳的动漫色彩。`
  }
];

// 水印选项 - 与风格一一对应（使用透明背景版本）
export const WATERMARK_OPTIONS: WatermarkOption[] = [
  { 
    type: 'pingtan', 
    name: '平潭印象', 
    description: '海岛风格"平潭"印记',
    image: '/watermarks/transparent/pingtan-ocean_transparent.png',
    style: 'dark'
  },
  { 
    type: 'watercolor', 
    name: '水彩梦幻', 
    description: '水彩风格"平潭"印记',
    image: '/watermarks/transparent/pingtan-watercolor_transparent.png',
    style: 'dark'
  },
  { 
    type: 'ink-wash', 
    name: '国风水墨', 
    description: '水墨风格"平潭"印记',
    image: '/watermarks/transparent/pingtan-ink_transparent.png',
    style: 'light'
  },
  { 
    type: 'cyberpunk', 
    name: '赛博朋克', 
    description: '霓虹风格"平潭"印记',
    image: '/watermarks/transparent/pingtan-neon_transparent.png',
    style: 'dark'
  },
  { 
    type: 'vintage-film', 
    name: '复古胶片', 
    description: '复古风格"平潭"印记',
    image: '/watermarks/transparent/pingtan-vintage_transparent.png',
    style: 'dark'
  },
  { 
    type: 'anime', 
    name: '动漫二次元', 
    description: '动漫风格"平潭"印记',
    image: '/watermarks/transparent/pingtan-anime_transparent.png',
    style: 'light'
  },
  { 
    type: 'none', 
    name: '无印记', 
    description: '不添加印记',
    image: '',
    style: 'light'
  }
];

// 根据艺术风格自动选择对应水印
export const STYLE_WATERMARK_MAP: Record<string, WatermarkType> = {
  'pingtan': 'pingtan',
  'watercolor': 'watercolor',
  'ink-wash': 'ink-wash',
  'cyberpunk': 'cyberpunk',
  'vintage-film': 'vintage-film',
  'anime': 'anime'
};
