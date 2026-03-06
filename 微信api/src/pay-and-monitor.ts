/**
 * 完整支付流程：生成二维码 + 监控回调 + 轮询查询
 */

import QRCode from 'qrcode';
import path from 'path';
import { wechatPay } from './wechat-pay';
import { TradeState } from './types';

/**
 * 生成二维码并监控支付
 */
async function generateQRCodeAndMonitor() {
  console.log('========== 微信支付 - 生成二维码并监控 ==========\n');

  try {
    // 1. 先生成订单号
    const orderNo = 'ORDER' + Date.now();
    console.log('📝 步骤1: 创建付款码...');
    console.log('订单号:', orderNo);

    // 2. 创建付款码（使用指定的订单号）
    const payCode = await wechatPay.createNativePayCode({
      description: '测试商品-手工编织包',
      amount: 0.01,  // 0.01元
      outTradeNo: orderNo,  // 使用指定的订单号
      attach: '{"order_type":"test","user_id":"12345"}',
    });

    console.log('✅ 付款码创建成功');
    console.log('二维码内容:', payCode.code_url);

    // 3. 生成二维码图片
    console.log('\n🖼️ 步骤2: 生成二维码图片...');
    const outputPath = path.join(__dirname, '..', 'qrcode.png');
    
    await QRCode.toFile(outputPath, payCode.code_url, {
      width: 400,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    });

    console.log('✅ 二维码图片已生成:', outputPath);

    // 4. 开始监控支付状态
    console.log('\n⏳ 步骤3: 开始监控支付状态...');
    console.log('请使用微信扫描二维码完成支付\n');
    console.log('监控方式:');
    console.log('  1. 回调通知 (如果配置了回调URL)');
    console.log('  2. 轮询查询 (每3秒查询一次)');
    console.log('');

    // 5. 轮询查询订单状态
    await pollOrderStatus(orderNo);

  } catch (error) {
    console.error('\n❌ 流程失败:', error);
    throw error;
  }
}

/**
 * 轮询查询订单状态
 */
async function pollOrderStatus(outTradeNo: string): Promise<void> {
  const maxAttempts = 60;  // 最多查询60次（3分钟）
  const interval = 3000;   // 每3秒查询一次

  for (let i = 0; i < maxAttempts; i++) {
    process.stdout.write(`\r  第 ${i + 1}/${maxAttempts} 次查询...`);

    try {
      const result = await wechatPay.queryOrder({ outTradeNo });

      if (result.trade_state === TradeState.SUCCESS) {
        console.log('\n\n✅ 检测到支付成功!');
        console.log('  订单号:', outTradeNo);
        console.log('  微信支付订单号:', result.transaction_id);
        console.log('  支付金额:', (result.amount.total / 100).toFixed(2), '元');
        console.log('  支付时间:', result.success_time);
        console.log('  用户OpenID:', result.payer?.openid);
        return;
      }

      if (result.trade_state === TradeState.CLOSED ||
          result.trade_state === TradeState.REVOKED ||
          result.trade_state === TradeState.PAYERROR) {
        console.log('\n\n❌ 订单已关闭或支付失败');
        console.log('  状态:', result.trade_state);
        console.log('  描述:', result.trade_state_desc);
        return;
      }

      // 等待后继续轮询
      await sleep(interval);
    } catch (error: any) {
      // 如果是订单不存在，继续等待
      if (error.response?.data?.code === 'ORDER_NOT_EXIST') {
        await sleep(interval);
        continue;
      }
      console.error('\n  查询失败:', error.message);
      await sleep(interval);
    }
  }

  console.log('\n\n⏰ 轮询超时，订单可能仍在支付中');
  console.log('  你可以稍后手动查询订单状态');
}

/**
 * 延迟函数
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// 执行
console.log(`
🚀 启动支付监控脚本
================================
时间: ${new Date().toLocaleString()}
================================
`);

generateQRCodeAndMonitor()
  .then(() => {
    console.log('\n========== 流程完成 ==========');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n========== 流程失败 ==========');
    process.exit(1);
  });
