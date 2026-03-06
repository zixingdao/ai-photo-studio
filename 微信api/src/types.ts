/**
 * 微信支付相关类型定义
 */

// 创建付款码请求参数
export interface CreatePayCodeRequest {
  appid: string;              // 应用ID
  mchid: string;              // 商户号
  description: string;        // 商品描述
  out_trade_no: string;       // 商户订单号
  notify_url?: string;        // 通知地址
  amount: {
    total: number;            // 总金额(分)
    currency?: string;        // 货币类型，默认 CNY
  };
  scene_info?: {
    payer_client_ip: string;  // 用户终端IP
  };
  // 其他可选参数...
  time_expire?: string;       // 订单失效时间
  attach?: string;            // 附加数据
  goods_tag?: string;         // 订单优惠标记
  support_fapiao?: boolean;   // 电子发票入口开放标识
  detail?: {
    cost_price?: number;      // 订单原价
    invoice_id?: string;      // 商品小票ID
    goods_detail?: Array<{
      merchant_goods_id: string;
      wechatpay_goods_id?: string;
      goods_name: string;
      quantity: number;
      unit_price: number;
    }>;
  };
}

// 创建付款码响应
export interface CreatePayCodeResponse {
  code_url: string;           // 付款码URL (二维码内容)
  prepay_id: string;          // 预支付交易会话标识
}

// 查询订单响应
export interface QueryOrderResponse {
  appid: string;
  mchid: string;
  out_trade_no: string;
  transaction_id?: string;    // 微信支付订单号
  trade_type?: string;        // 交易类型
  trade_state: string;        // 交易状态
  trade_state_desc: string;   // 交易状态描述
  bank_type?: string;         // 付款银行
  attach?: string;            // 附加数据
  success_time?: string;      // 支付完成时间
  payer?: {
    openid: string;           // 用户标识
  };
  amount: {
    total: number;
    payer_total?: number;
    currency?: string;
    payer_currency?: string;
  };
}

// 支付结果通知 (回调)
export interface PayNotifyData {
  id: string;                 // 通知ID
  create_time: string;        // 通知创建时间
  event_type: string;         // 通知类型
  resource_type: string;      // 通知数据类型
  resource: {
    original_type: string;
    algorithm: string;
    ciphertext: string;       // 加密数据
    associated_data: string;
    nonce: string;
  };
  summary: string;            // 回调摘要
}

// 解密后的支付结果
export interface DecryptedPayResult {
  appid: string;
  mchid: string;
  out_trade_no: string;
  transaction_id: string;
  trade_type: string;
  trade_state: string;
  bank_type: string;
  attach?: string;
  success_time: string;
  payer: {
    openid: string;
  };
  amount: {
    total: number;
    payer_total: number;
    currency: string;
    payer_currency: string;
  };
}

// 交易状态枚举
export enum TradeState {
  SUCCESS = 'SUCCESS',           // 支付成功
  REFUND = 'REFUND',             // 转入退款
  NOTPAY = 'NOTPAY',             // 未支付
  CLOSED = 'CLOSED',             // 已关闭
  REVOKED = 'REVOKED',           // 已撤销(付款码支付)
  USERPAYING = 'USERPAYING',     // 用户支付中(付款码支付)
  PAYERROR = 'PAYERROR',         // 支付失败
}

// API 响应错误
export interface WechatPayError {
  code: string;
  message: string;
  detail?: {
    field?: string;
    value?: string;
    issue?: string;
    location?: string;
  };
}
