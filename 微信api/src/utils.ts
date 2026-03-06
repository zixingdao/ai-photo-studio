import crypto from 'crypto';
import { WECHAT_PAY_CONFIG } from './config';

/**
 * 生成随机字符串
 */
export function generateNonceStr(length: number = 32): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * 生成时间戳
 */
export function generateTimestamp(): number {
  return Math.floor(Date.now() / 1000);
}

/**
 * 生成订单号
 */
export function generateOutTradeNo(): string {
  const timestamp = Date.now().toString();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `ORDER${timestamp}${random}`;
}

/**
 * 构建请求签名 (API v3)
 * 文档: https://pay.weixin.qq.com/wiki/doc/apiv3/wechatpay/wechatpay4_0.shtml
 */
export function buildAuthorization(
  method: string,
  url: string,
  body: string,
  nonceStr: string,
  timestamp: number
): string {
  const message = `${method}\n${url}\n${timestamp}\n${nonceStr}\n${body}\n`;

  // 使用商户私钥签名
  const signature = crypto
    .createSign('RSA-SHA256')
    .update(message)
    .sign(WECHAT_PAY_CONFIG.privateKey, 'base64');

  // 构建 Authorization 头
  const authorization = `WECHATPAY2-SHA256-RSA2048 mchid="${WECHAT_PAY_CONFIG.mchid}",nonce_str="${nonceStr}",signature="${signature}",timestamp="${timestamp}",serial_no="${WECHAT_PAY_CONFIG.serialNo}"`;

  return authorization;
}

/**
 * 验证微信支付回调签名
 */
export function verifySignature(
  timestamp: string,
  nonce: string,
  body: string,
  signature: string,
  serial: string
): boolean {
  const message = `${timestamp}\n${nonce}\n${body}\n`;

  try {
    const verify = crypto.createVerify('RSA-SHA256');
    verify.update(message);
    return verify.verify(WECHAT_PAY_CONFIG.platformCert, signature, 'base64');
  } catch (error) {
    console.error('验签失败:', error);
    return false;
  }
}

/**
 * 解密回调数据 (API v3)
 */
export function decryptCallbackData(
  associatedData: string,
  nonce: string,
  ciphertext: string
): any {
  const key = Buffer.from(WECHAT_PAY_CONFIG.apiV3Key);
  const encryptedData = Buffer.from(ciphertext, 'base64');
  const authTag = encryptedData.slice(-16);
  const data = encryptedData.slice(0, -16);

  try {
    // @ts-ignore - createDecipheriv 在 Node.js 12+ 中可用
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(nonce));
    decipher.setAuthTag(authTag);
    decipher.setAAD(Buffer.from(associatedData));

    let decrypted = decipher.update(data, undefined, 'utf8');
    decrypted += decipher.final('utf8');

    return JSON.parse(decrypted);
  } catch (error) {
    console.error('解密失败:', error);
    throw new Error('解密回调数据失败');
  }
}

/**
 * 构建请求头
 */
export function buildHeaders(
  method: string,
  url: string,
  body: string
): Record<string, string> {
  const nonceStr = generateNonceStr();
  const timestamp = generateTimestamp();
  const authorization = buildAuthorization(method, url, body, nonceStr, timestamp);

  return {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'Authorization': authorization,
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  };
}
