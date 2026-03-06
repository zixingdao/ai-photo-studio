/**
 * 本地打印服务 (Node.js)
 * 
 * 用途: 开发测试阶段直接控制打印机，跳过浏览器打印对话框
 * 未来替换: 将此逻辑替换为 Android APK 的原生打印代码
 * 
 * Android 替换方案:
 * - 使用 Android PrintManager API
 * - 或使用第三方打印 SDK (如佳能提供)
 * - 通过 WebView 与原生代码通信
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const os = require('os');

// ==================== 配置区域 ====================

// 默认打印机名称
// TODO: APK 阶段替换为 Android 的打印机选择逻辑
const DEFAULT_PRINTER = 'Canon E470 series (副本 1)';

// 照片尺寸配置 (单位: 毫米)
// TODO: APK 阶段使用 Android 的打印尺寸常量
const PHOTO_SIZES = {
  '4寸': {
    name: '4寸照片',
    width: 100,
    height: 150,
    description: '4×6英寸 (10×15cm)',
  },
  '7寸': {
    name: '7寸照片',
    width: 127,
    height: 178,
    description: '5×7英寸 (12.7×17.8cm)',
  },
};

// 服务端口
const PORT = 3001;

// ==================== 工具函数 ====================

/**
 * 将 base64 数据保存为临时文件
 * @param {string} base64Data - base64 编码的图片数据
 * @param {string} filename - 文件名
 * @returns {Promise<string>} 临时文件路径
 * 
 * TODO: APK 阶段
 * - 改为保存到 Android 的缓存目录
 * - 使用 FileProvider 分享文件给打印服务
 */
function saveBase64ToTemp(base64Data, filename) {
  return new Promise((resolve, reject) => {
    // 移除 base64 前缀 (如: data:image/jpeg;base64,)
    const base64Image = base64Data.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Image, 'base64');
    
    // 使用系统临时目录
    const tempDir = os.tmpdir();
    const tempPath = path.join(tempDir, filename);
    
    fs.writeFile(tempPath, buffer, (err) => {
      if (err) {
        reject(err);
      } else {
        resolve(tempPath);
      }
    });
  });
}

/**
 * 使用系统命令直接打印
 * @param {string} imagePath - 图片文件路径
 * @param {string} printerName - 打印机名称
 * @param {string} photoSize - 照片尺寸 (4寸/7寸)
 * @returns {Promise<void>}
 * 
 * TODO: APK 阶段替换方案:
 * 
 * 方案1: 使用 Android PrintManager
 * ```java
 * PrintManager printManager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
 * PrintDocumentAdapter printAdapter = new PhotoPrintAdapter(imagePath);
 * PrintAttributes attributes = new PrintAttributes.Builder()
 *     .setMediaSize(PrintAttributes.MediaSize.UNKNOWN_LANDSCAPE)
 *     .setResolution(new PrintAttributes.Resolution("id", "label", 300, 300))
 *     .build();
 * printManager.print("PhotoPrint", printAdapter, attributes);
 * ```
 * 
 * 方案2: 使用 Canon 打印 SDK (如果提供)
 * ```java
 * CanonPrintSDK.print(imagePath, printerName, photoSize);
 * ```
 * 
 * 方案3: 通过 Intent 发送到系统打印
 * ```java
 * Intent printIntent = new Intent(Intent.ACTION_SEND);
 * printIntent.setType("image/*");
 * printIntent.putExtra(Intent.EXTRA_STREAM, imageUri);
 * startActivity(Intent.createChooser(printIntent, "打印照片"));
 * ```
 */
function printImage(imagePath, printerName, photoSize = '4寸') {
  return new Promise((resolve, reject) => {
    const size = PHOTO_SIZES[photoSize];
    if (!size) {
      reject(new Error(`不支持的尺寸: ${photoSize}`));
      return;
    }

    console.log(`[打印任务] 打印机: ${printerName}`);
    console.log(`[打印任务] 尺寸: ${size.name} (${size.width}x${size.height}mm)`);
    console.log(`[打印任务] 文件: ${imagePath}`);

    // Windows 系统使用 PowerShell 打印
    // 注意: 这种方式会打开打印对话框，无法完全静默打印
    // 要实现完全静默打印，需要打印机厂商提供的专用驱动或 SDK
    
    // 构建 PowerShell 命令
    // 使用 Windows 照片查看器或画图打印
    const psCommand = `
      $printer = "${printerName}";
      $image = "${imagePath.replace(/\\/g, '\\')}";
      
      # 使用默认关联程序打印
      Start-Process -FilePath $image -Verb Print -PassThru | ForEach-Object {
        # 等待打印对话框出现 (可选，如果需要自动确认)
        Start-Sleep -Milliseconds 500
      }
    `;

    // 执行 PowerShell 命令
    const command = `powershell.exe -Command "${psCommand.replace(/"/g, '\"')}"`;
    
    console.log(`[打印任务] 执行命令...`);
    
    exec(command, { timeout: 30000 }, (error, stdout, stderr) => {
      if (error) {
        console.error('[打印任务] 错误:', error);
        reject(error);
      } else {
        console.log('[打印任务] 已发送到打印机');
        console.log('[打印任务] 注意: 如果打印对话框出现，需要手动确认');
        resolve();
      }
    });
  });
}

/**
 * 清理临时文件
 * @param {string} filePath - 文件路径
 * 
 * TODO: APK 阶段
 * - 清理 Android 缓存目录
 * - 注意权限管理 (READ_EXTERNAL_STORAGE/WRITE_EXTERNAL_STORAGE)
 */
function cleanupTempFile(filePath) {
  fs.unlink(filePath, (err) => {
    if (err) {
      console.warn('[清理] 删除临时文件失败:', err.message);
    } else {
      console.log('[清理] 临时文件已删除:', path.basename(filePath));
    }
  });
}

// ==================== HTTP 服务 ====================

const server = http.createServer(async (req, res) => {
  // 设置 CORS 头，允许前端访问
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // 处理预检请求
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // 只处理 POST 请求
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  // 解析请求体
  let body = '';
  req.on('data', chunk => {
    body += chunk.toString();
  });

  req.on('end', async () => {
    try {
      const data = JSON.parse(body);
      const { imageData, printerName = DEFAULT_PRINTER, photoSize = '4寸' } = data;

      if (!imageData) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '缺少图片数据' }));
        return;
      }

      console.log('\n========== 收到打印请求 ==========');
      console.log(`[请求] 打印机: ${printerName}`);
      console.log(`[请求] 尺寸: ${photoSize}`);

      // 生成临时文件名
      const timestamp = Date.now();
      const filename = `print_${timestamp}.jpg`;

      // 保存 base64 图片到临时文件
      console.log('[处理] 保存临时文件...');
      const tempPath = await saveBase64ToTemp(imageData, filename);
      console.log(`[处理] 临时文件: ${tempPath}`);

      // 执行打印
      console.log('[处理] 开始打印...');
      await printImage(tempPath, printerName, photoSize);

      // 延迟清理临时文件 (给打印程序足够时间读取)
      setTimeout(() => {
        cleanupTempFile(tempPath);
      }, 10000);

      // 返回成功响应
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        message: '打印任务已发送',
        printer: printerName,
        size: photoSize,
      }));

      console.log('[响应] 打印任务已接受');
      console.log('================================\n');

    } catch (error) {
      console.error('[错误]', error);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        error: '打印失败',
        message: error.message,
      }));
    }
  });
});

// 启动服务
server.listen(PORT, () => {
  console.log('\n🖨️  本地打印服务已启动');
  console.log(`📍 地址: http://localhost:${PORT}`);
  console.log(`🖨️  默认打印机: ${DEFAULT_PRINTER}`);
  console.log('\n📋 支持的尺寸:');
  Object.entries(PHOTO_SIZES).forEach(([key, value]) => {
    console.log(`   - ${key}: ${value.description}`);
  });
  console.log('\n💡 使用方式:');
  console.log('   POST http://localhost:3001');
  console.log('   Body: { imageData: "base64...", printerName: "...", photoSize: "4寸" }');
  console.log('\n⚠️  注意: Windows 系统可能会显示打印对话框');
  console.log('   要实现完全静默打印，需要打印机厂商 SDK\n');
});

// 优雅退出
process.on('SIGINT', () => {
  console.log('\n👋 正在关闭打印服务...');
  server.close(() => {
    console.log('✅ 服务已关闭');
    process.exit(0);
  });
});
