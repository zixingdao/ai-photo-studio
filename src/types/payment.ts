export type ProductType = 'digital' | 'print' | 'frame';
export type FrameType = 'oil' | 'chinese' | 'modern' | 'vintage';

export interface Product {
  type: ProductType;
  name: string;
  price: number;
  icon: string;
  description: string;
  isRecommended?: boolean;
}

export interface FrameOption {
  type: FrameType;
  name: string;
  icon: string;
  gradient: string;
}

export const PRODUCTS: Product[] = [
  {
    type: 'digital',
    name: '电子版',
    price: 9.9,
    icon: '📱',
    description: '高清图片，扫码下载'
  },
  {
    type: 'print',
    name: '打印版',
    price: 19.9,
    icon: '🖨️',
    description: '6寸相纸打印'
  },
  {
    type: 'frame',
    name: '艺术相框版',
    price: 39.9,
    icon: '🖼️',
    description: '打印+平潭特色相框',
    isRecommended: true
  }
];

export const FRAME_OPTIONS: FrameOption[] = [
  {
    type: 'oil',
    name: '油画框',
    icon: '🖼️',
    gradient: 'linear-gradient(135deg, #8B4513 0%, #D2691E 100%)'
  },
  {
    type: 'chinese',
    name: '国风框',
    icon: '🎋',
    gradient: 'linear-gradient(135deg, #2F4F4F 0%, #696969 100%)'
  },
  {
    type: 'modern',
    name: '现代框',
    icon: '⚡',
    gradient: 'linear-gradient(135deg, #000000 0%, #434343 100%)'
  },
  {
    type: 'vintage',
    name: '复古框',
    icon: '📷',
    gradient: 'linear-gradient(135deg, #8B7355 0%, #A0826D 100%)'
  }
];
