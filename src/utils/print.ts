/**
 * 打印服务 - 前端接口
 * 
 * 当前实现: 调用本地 Node.js 打印服务 (开发测试)
 * APK 阶段: 替换为原生 Android 打印代码
 * 
 * Android 替换说明:
 * 1. 移除 fetch 调用本地服务的代码
 * 2. 使用 WebView.addJavascriptInterface 暴露原生打印方法
 * 3. 或使用 Capacitor/Cordova 插件调用原生打印
 */

// 打印服务地址 (开发环境)
// APK 阶段: 删除此常量，改为调用原生代码
const PRINT_SERVER_URL = 'http://localhost:3001';

// 默认打印机名称
// APK 阶段: 改为 Android 的打印机配置
const DEFAULT_PRINTER = 'Canon E470 series (副本 1)';

// 照片尺寸配置
// APK 阶段: 保持此配置，与 Android 端共享
export const PHOTO_SIZES = {
  '4寸': {
    name: '4寸照片',
    width: '100mm',
    height: '150mm',
    description: '4×6英寸 (10×15cm)',
  },
  '7寸': {
    name: '7寸照片',
    width: '127mm',
    height: '178mm',
    description: '5×7英寸 (12.7×17.8cm)',
  },
} as const;

export type PhotoSize = keyof typeof PHOTO_SIZES;

/**
 * 打印图片 - 调用本地服务
 * 
 * @param imageUrl 图片 URL 或 base64 数据
 * @param _printerName 打印机名称 (当前未使用，保留给 APK 阶段)
 * @param options 打印选项
 * 
 * TODO: APK 阶段重写此函数
 * ```typescript
 * // 使用 Capacitor 插件示例
 * import { PrintPlugin } from 'capacitor-print-plugin';
 * 
 * export async function printImage(
 *   imageUrl: string,
 *   printerName: string = DEFAULT_PRINTER,
 *   options: { photoSize?: PhotoSize } = {}
 * ): Promise<void> {
 *   await PrintPlugin.print({
 *     imageData: imageUrl,
 *     printerName,
 *     photoSize: options.photoSize || '4寸',
 *   });
 * }
 * ```
 */
export async function printImage(
  imageUrl: string,
  _printerName: string = DEFAULT_PRINTER,
  options: {
    photoSize?: PhotoSize;
  } = {}
): Promise<void> {
  const { photoSize = '4寸' } = options;

  // 如果是 URL，先转换为 base64
  let imageData = imageUrl;
  if (imageUrl.startsWith('http')) {
    imageData = await convertImageToBase64(imageUrl);
  }

  // 调用本地打印服务
  // APK 阶段: 替换为调用原生打印代码
  const response = await fetch(PRINT_SERVER_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      imageData,
      printerName: DEFAULT_PRINTER,
      photoSize,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || '打印失败');
  }

  return response.json();
}

/**
 * 将图片 URL 转换为 base64
 * 
 * APK 阶段: 
 * - Android 可以直接使用文件路径
 * - 不需要转换为 base64
 */
async function convertImageToBase64(imageUrl: string): Promise<string> {
  const response = await fetch(imageUrl);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * 获取可用打印机列表
 * 
 * 当前: 返回硬编码列表
 * APK 阶段: 调用 Android PrintManager 获取真实列表
 */
export async function getPrinters(): Promise<string[]> {
  // APK 阶段:
  // return await PrintPlugin.getPrinters();
  
  return [
    'Canon E470 series (副本 1)',
    'Canon E470 series',
    'HP DeskJet 1200 series',
    'Microsoft Print to PDF',
    '导出为WPS PDF'
  ];
}

/**
 * 检查打印机是否可用
 * 
 * APK 阶段: 调用 Android 打印服务检查
 */
export function isPrinterAvailable(_printerName: string = DEFAULT_PRINTER): boolean {
  // APK 阶段:
  // return PrintPlugin.isPrinterAvailable(printerName);
  
  return true;
}

/**
 * 打印生成的艺术照片
 * 
 * @param imageUrl 图片 URL
 * @param styleName 风格名称 (用于日志)
 * @param scenicName 景点名称 (用于日志)
 * @param photoSize 照片尺寸
 * 
 * APK 阶段: 此函数逻辑保持不变，printImage 内部实现会替换
 */
export async function printArtPhoto(
  imageUrl: string,
  styleName: string,
  scenicName: string,
  photoSize: PhotoSize = '4寸'
): Promise<void> {
  console.log(`[打印] ${styleName} - ${scenicName} - ${PHOTO_SIZES[photoSize].name}`);
  
  try {
    await printImage(imageUrl, DEFAULT_PRINTER, {
      photoSize,
    });
    
    console.log('[打印] 任务已发送');
  } catch (error) {
    console.error('[打印] 失败:', error);
    throw error;
  }
}

// ==================== APK 阶段原生接口示例 ====================

/**
 * 以下为 APK 阶段可能需要的原生接口定义
 * 实际实现取决于选择的方案 (Capacitor/Cordova/原生 WebView)
 */

/*
// 方案1: Capacitor 插件接口
interface PrintPlugin {
  print(options: {
    imageData: string;
    printerName: string;
    photoSize: PhotoSize;
  }): Promise<void>;
  
  getPrinters(): Promise<string[]>;
  
  isPrinterAvailable(printerName: string): Promise<boolean>;
}

// 方案2: WebView JavascriptInterface
interface AndroidPrintInterface {
  printImage(imageBase64: string, printerName: string, photoSize: string): void;
  getPrinters(): string; // JSON string
  isPrinterAvailable(printerName: string): boolean;
}

// 方案3: 使用 window 对象暴露 (需要在 Android 端注入)
declare global {
  interface Window {
    AndroidPrint?: AndroidPrintInterface;
  }
}
*/
