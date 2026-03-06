/**
 * 佳能打印服务器
 * 
 * 使用佳能 SDK 风格的 API 进行打印
 * 
 * 真实佳能 SDK 获取方式:
 * 1. 访问佳能开发者网站: https://www.canon.com/support/sdk.html
 * 2. 申请开发者账号
 * 3. 下载对应平台的 SDK (Windows/Android/iOS)
 * 4. 集成 SDK 到项目中
 */

const http = require('http');
const { CanonPrintSDK, PRINT_QUALITY } = require('./canon-print-sdk.cjs');

// 服务配置
const PORT = 3001;

// 初始化佳能 SDK
const canonSDK = new CanonPrintSDK();

// 启动时初始化
async function initialize() {
  console.log('[服务器] 正在初始化佳能打印 SDK...');
  await canonSDK.initialize();
  
  // 设置默认打印机
  const targetPrinter = 'Canon E470 series (副本 1)';
  if (canonSDK.getPrinters().includes(targetPrinter)) {
    canonSDK.setDefaultPrinter(targetPrinter);
  }
}

// 创建 HTTP 服务
const server = http.createServer(async (req, res) => {
  // 设置 CORS 头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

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
      const { 
        imageData, 
        printerName = canonSDK.defaultPrinter, 
        photoSize = '4寸',
        quality = 'PHOTO',
        copies = 1
      } = data;

      if (!imageData) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '缺少图片数据' }));
        return;
      }

      console.log('\n========== 佳能打印服务 ==========');
      console.log(`[请求] 打印机: ${printerName}`);
      console.log(`[请求] 尺寸: ${photoSize}`);
      console.log(`[请求] 质量: ${quality}`);
      console.log(`[请求] 份数: ${copies}`);

      // 保存 base64 图片到临时文件
      const fs = require('fs');
      const path = require('path');
      const os = require('os');
      
      const base64Image = imageData.replace(/^data:image\/\w+;base64,/, '');
      const buffer = Buffer.from(base64Image, 'base64');
      const tempPath = path.join(os.tmpdir(), `canon_print_${Date.now()}.jpg`);
      
      fs.writeFileSync(tempPath, buffer);
      console.log(`[处理] 临时文件: ${tempPath}`);

      // 使用佳能 SDK 创建打印任务
      const job = canonSDK.createPrintJob()
        .setImage(tempPath)
        .setPaperSize(photoSize)
        .setQuality(PRINT_QUALITY[quality] || PRINT_QUALITY.PHOTO)
        .setCopies(copies)
        .setPrinter(printerName);

      // 执行打印
      console.log('[处理] 提交打印任务...');
      const result = await job.print();

      // 延迟清理临时文件
      setTimeout(() => {
        try {
          fs.unlinkSync(tempPath);
          console.log('[清理] 临时文件已删除');
        } catch (e) {
          // 忽略清理错误
        }
      }, 10000);

      // 返回结果
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        message: '打印任务已提交',
        printer: printerName,
        size: photoSize,
        method: result.method,
      }));

      console.log('[响应] 打印任务完成');
      console.log(`[信息] 打印方式: ${result.method === 'silent' ? '静默打印' : '对话框模式'}`);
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
async function startServer() {
  await initialize();
  
  server.listen(PORT, () => {
    console.log('\n🖨️  佳能打印服务器已启动');
    console.log(`📍 地址: http://localhost:${PORT}`);
    console.log(`🖨️  默认打印机: ${canonSDK.defaultPrinter || '未设置'}`);
    console.log('\n📋 可用打印机:');
    canonSDK.getPrinters().forEach(p => {
      console.log(`   ${p === canonSDK.defaultPrinter ? '✓' : ' '} ${p}`);
    });
    console.log('\n💡 使用方式:');
    console.log('   POST http://localhost:3001');
    console.log('   Body: { imageData: "base64...", photoSize: "4寸", quality: "PHOTO" }');
    console.log('\n⚠️  注意:');
    console.log('   - 佳能 SDK 模拟实现');
    console.log('   - 真实静默打印需要佳能官方 SDK DLL');
    console.log('   - 当前使用 Windows 打印 API\n');
  });
}

// 优雅退出
process.on('SIGINT', () => {
  console.log('\n👋 正在关闭打印服务器...');
  server.close(() => {
    console.log('✅ 服务器已关闭');
    process.exit(0);
  });
});

// 启动
startServer().catch(err => {
  console.error('启动失败:', err);
  process.exit(1);
});
