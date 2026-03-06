/**
 * 微信支付 HTTPS 生产环境服务器
 */

import https from 'https';
import fs from 'fs';
import path from 'path';
import express from 'express';
import { wechatPay } from './wechat-pay';
import { PayNotifyData } from './types';

const app = express();
const PORT = process.env.PORT || 443; // HTTPS 默认端口 443

// 解析 JSON 请求体
app.use(express.json());

/**
 * 微信支付回调接口
 */
app.post('/api/wechat/notify', (req, res) => {
  console.log('\n📩 收到微信支付回调');
  console.log('时间:', new Date().toISOString());

  try {
    const headers = {
      'wechatpay-timestamp': req.headers['wechatpay-timestamp'] as string,
      'wechatpay-nonce': req.headers['wechatpay-nonce'] as string,
      'wechatpay-signature': req.headers['wechatpay-signature'] as string,
      'wechatpay-serial': req.headers['wechatpay-serial'] as string,
    };

    if (!headers['wechatpay-signature']) {
      console.error('❌ 缺少签名信息');
      return res.status(400).json({ code: 'FAIL', message: '缺少签名信息' });
    }

    const body: PayNotifyData = req.body;
    const result = wechatPay.handlePayNotify(headers, body);

    if (result) {
      res.status(200).json({ code: 'SUCCESS', message: '成功' });
    } else {
      res.status(400).json({ code: 'FAIL', message: '签名验证失败' });
    }
  } catch (error) {
    console.error('❌ 处理回调失败:', error);
    res.status(500).json({ code: 'FAIL', message: '处理失败' });
  }
});

/**
 * 创建订单接口
 */
app.post('/api/order/create', async (req, res) => {
  try {
    const { description, amount } = req.body;

    if (!description || !amount) {
      return res.status(400).json({
        code: 'PARAM_ERROR',
        message: '缺少必要参数: description, amount',
      });
    }

    const payCode = await wechatPay.createNativePayCode({
      description,
      amount,
    });

    res.json({
      code: 'SUCCESS',
      data: {
        codeUrl: payCode.code_url,
        prepayId: payCode.prepay_id,
      },
    });
  } catch (error) {
    console.error('创建订单失败:', error);
    res.status(500).json({
      code: 'SYSTEM_ERROR',
      message: '创建订单失败',
    });
  }
});

/**
 * 查询订单接口
 */
app.get('/api/order/query', async (req, res) => {
  try {
    const { outTradeNo, transactionId } = req.query as {
      outTradeNo?: string;
      transactionId?: string;
    };

    const result = await wechatPay.queryOrder({
      outTradeNo,
      transactionId,
    });

    res.json({
      code: 'SUCCESS',
      data: result,
    });
  } catch (error) {
    console.error('查询订单失败:', error);
    res.status(500).json({
      code: 'SYSTEM_ERROR',
      message: '查询订单失败',
    });
  }
});

/**
 * 关闭订单接口
 */
app.post('/api/order/close', async (req, res) => {
  try {
    const { outTradeNo } = req.body;

    if (!outTradeNo) {
      return res.status(400).json({
        code: 'PARAM_ERROR',
        message: '缺少必要参数: outTradeNo',
      });
    }

    await wechatPay.closeOrder(outTradeNo);

    res.json({
      code: 'SUCCESS',
      message: '订单已关闭',
    });
  } catch (error) {
    console.error('关闭订单失败:', error);
    res.status(500).json({
      code: 'SYSTEM_ERROR',
      message: '关闭订单失败',
    });
  }
});

/**
 * 健康检查
 */
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    env: 'production'
  });
});

/**
 * 首页
 */
app.get('/', (req, res) => {
  res.json({
    message: '微信支付 API 服务',
    version: '1.0.0',
    env: 'production',
    timestamp: new Date().toISOString(),
  });
});

// 读取 SSL 证书
const sslOptions = {
  key: fs.readFileSync(path.join(__dirname, '..', '域名ssl', 'shaoyangfangyan.cn.key')),
  cert: fs.readFileSync(path.join(__dirname, '..', '域名ssl', 'shaoyangfangyan.cn.pem')),
};

// 创建 HTTPS 服务器
const server = https.createServer(sslOptions, app);

server.listen(PORT, () => {
  console.log(`
🚀 微信支付生产环境服务器已启动
================================
协议: HTTPS
端口: ${PORT}
域名: shaoyangfangyan.cn
回调地址: https://shaoyangfangyan.cn/api/wechat/notify

API 接口:
  GET  /                      - 首页
  POST /api/order/create      - 创建订单
  GET  /api/order/query       - 查询订单
  POST /api/order/close       - 关闭订单
  POST /api/wechat/notify     - 微信支付回调
  GET  /health                - 健康检查

重要配置:
1. 确保域名已解析到服务器IP
2. 确保防火墙开放 443 端口
3. 在微信支付商户平台配置回调URL:
   https://shaoyangfangyan.cn/api/wechat/notify
================================
  `);
});

export default server;
