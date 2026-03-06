/**
 * 微信支付配置
 * 非敏感配置信息
 */

import { WECHAT_PAY_SECRETS } from './secrets';

/**
 * 微信支付完整配置
 * 敏感信息从 secrets.ts 导入
 */
export const WECHAT_PAY_CONFIG = {
  // 从敏感配置文件导入（包含：appid, mchid, apiV3Key, serialNo, privateKey, pubKeyId, publicKey, domain, notifyUrl）
  ...WECHAT_PAY_SECRETS,

  // 微信支付平台证书 (旧版，已弃用)
  // 现在使用微信支付公钥替代
  platformCert: '',

  // API 基础地址
  baseURL: 'https://api.mch.weixin.qq.com',
};

/**
 * 所需密钥和证书获取方式:
 *
 * 1. appid: 微信公众平台或开放平台获取
 *    https://mp.weixin.qq.com
 *
 * 2. mchid: 微信支付商户平台获取
 *    https://pay.weixin.qq.com
 *
 * 3. API v3 密钥: 在商户平台设置
 *    路径: 账户中心 → API安全 → 设置APIv3密钥
 *
 * 4. 商户证书序列号: 从证书中查看
 *    路径: 证书详情或使用openssl命令提取
 *
 * 5. 商户私钥: 下载证书后从 apiclient_key.pem 文件获取
 *    路径: 账户中心 → API安全 → 申请证书
 *
 * 6. 微信支付公钥: 在商户平台下载
 *    路径: 账户中心 → API安全 → 微信支付公钥
 *
 * 7. 域名: 你的服务器域名
 *    示例: shaoyangfangyan.cn
 */
