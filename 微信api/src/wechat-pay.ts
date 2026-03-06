import axios, { AxiosError } from 'axios';
import { WECHAT_PAY_CONFIG } from './config';
import {
  buildHeaders,
  generateOutTradeNo,
  generateNonceStr,
  generateTimestamp,
  decryptCallbackData,
  verifySignature,
} from './utils';
import {
  CreatePayCodeRequest,
  CreatePayCodeResponse,
  QueryOrderResponse,
  PayNotifyData,
  DecryptedPayResult,
  TradeState,
  WechatPayError,
} from './types';

/**
 * 微信支付服务类
 * 文档: https://pay.weixin.qq.com/wiki/doc/apiv3/apis/chapter3_4_1.shtml
 */
export class WechatPayService {
  private baseURL: string;

  constructor() {
    this.baseURL = WECHAT_PAY_CONFIG.baseURL;
  }

  /**
   * 创建 Native 支付付款码 (二维码)
   * 用户扫码后完成支付
   */
  async createNativePayCode(params: {
    description: string;
    amount: number;           // 金额(元)
    outTradeNo?: string;      // 可选，不传则自动生成
    attach?: string;          // 附加数据
  }): Promise<CreatePayCodeResponse> {
    const url = '/v3/pay/transactions/native';
    const outTradeNo = params.outTradeNo || generateOutTradeNo();

    const body: CreatePayCodeRequest = {
      appid: WECHAT_PAY_CONFIG.appid,
      mchid: WECHAT_PAY_CONFIG.mchid,
      description: params.description,
      out_trade_no: outTradeNo,
      notify_url: WECHAT_PAY_CONFIG.notifyUrl,
      amount: {
        total: Math.round(params.amount * 100), // 转换为分
        currency: 'CNY',
      },
      scene_info: {
        payer_client_ip: '127.0.0.1', // 实际使用时获取用户真实IP
      },
    };

    if (params.attach) {
      body.attach = params.attach;
    }

    const bodyString = JSON.stringify(body);
    const headers = buildHeaders('POST', url, bodyString);

    try {
      const response = await axios.post<CreatePayCodeResponse>(
        `${this.baseURL}${url}`,
        body,
        { headers }
      );

      console.log('✅ 付款码创建成功');
      console.log('订单号:', outTradeNo);
      console.log('二维码内容:', response.data.code_url);

      return response.data;
    } catch (error) {
      this.handleError(error as AxiosError);
      throw error;
    }
  }

  /**
   * 查询订单状态
   * 可以通过商户订单号或微信支付订单号查询
   */
  async queryOrder(params: {
    outTradeNo?: string;
    transactionId?: string;
  }): Promise<QueryOrderResponse> {
    if (!params.outTradeNo && !params.transactionId) {
      throw new Error('请提供商户订单号(outTradeNo)或微信支付订单号(transactionId)');
    }

    let url: string;
    if (params.transactionId) {
      url = `/v3/pay/transactions/id/${params.transactionId}`;
    } else {
      url = `/v3/pay/transactions/out-trade-no/${params.outTradeNo}`;
    }
    url += `?mchid=${WECHAT_PAY_CONFIG.mchid}`;

    const headers = buildHeaders('GET', url, '');

    try {
      const response = await axios.get<QueryOrderResponse>(
        `${this.baseURL}${url}`,
        { headers }
      );

      console.log('📋 订单查询结果:');
      console.log('  订单号:', response.data.out_trade_no);
      console.log('  交易状态:', response.data.trade_state);
      console.log('  状态描述:', response.data.trade_state_desc);

      if (response.data.trade_state === TradeState.SUCCESS) {
        console.log('  ✅ 支付成功!');
        console.log('  微信支付订单号:', response.data.transaction_id);
        console.log('  支付时间:', response.data.success_time);
        console.log('  支付金额:', (response.data.amount.total / 100).toFixed(2), '元');
      }

      return response.data;
    } catch (error) {
      this.handleError(error as AxiosError);
      throw error;
    }
  }

  /**
   * 关闭订单
   * 只能关闭未支付的订单
   */
  async closeOrder(outTradeNo: string): Promise<void> {
    const url = `/v3/pay/transactions/out-trade-no/${outTradeNo}/close`;
    const body = JSON.stringify({ mchid: WECHAT_PAY_CONFIG.mchid });
    const headers = buildHeaders('POST', url, body);

    try {
      await axios.post(`${this.baseURL}${url}`, { mchid: WECHAT_PAY_CONFIG.mchid }, { headers });
      console.log('✅ 订单已关闭:', outTradeNo);
    } catch (error) {
      this.handleError(error as AxiosError);
      throw error;
    }
  }

  /**
   * 处理支付结果通知 (回调)
   * 需要在服务器上暴露一个接口给微信支付调用
   */
  handlePayNotify(
    headers: {
      'wechatpay-timestamp': string;
      'wechatpay-nonce': string;
      'wechatpay-signature': string;
      'wechatpay-serial': string;
    },
    body: PayNotifyData
  ): DecryptedPayResult | null {
    console.log('📩 收到支付回调通知');

    // 1. 验证签名
    const isValid = verifySignature(
      headers['wechatpay-timestamp'],
      headers['wechatpay-nonce'],
      JSON.stringify(body),
      headers['wechatpay-signature'],
      headers['wechatpay-serial']
    );

    if (!isValid) {
      console.error('❌ 签名验证失败，可能是伪造请求');
      return null;
    }

    // 2. 解密数据
    const decryptedData = decryptCallbackData(
      body.resource.associated_data,
      body.resource.nonce,
      body.resource.ciphertext
    );

    console.log('✅ 回调验证成功，支付结果:');
    console.log('  商户订单号:', decryptedData.out_trade_no);
    console.log('  微信支付订单号:', decryptedData.transaction_id);
    console.log('  交易状态:', decryptedData.trade_state);
    console.log('  支付金额:', (decryptedData.amount.total / 100).toFixed(2), '元');
    console.log('  支付时间:', decryptedData.success_time);
    console.log('  用户OpenID:', decryptedData.payer.openid);

    // 3. 处理业务逻辑
    if (decryptedData.trade_state === TradeState.SUCCESS) {
      // TODO: 在这里处理支付成功后的业务逻辑
      // 例如：更新订单状态、发货、发送通知等
      this.onPaySuccess(decryptedData);
    }

    return decryptedData;
  }

  /**
   * 支付成功后的业务处理
   * 子类可以重写此方法
   */
  protected onPaySuccess(data: DecryptedPayResult): void {
    console.log('💰 支付成功，执行后续业务处理...');
    console.log('  订单号:', data.out_trade_no);
    console.log('  金额:', (data.amount.total / 100).toFixed(2), '元');
    // 在这里添加你的业务逻辑
  }

  /**
   * 轮询查询订单状态
   * 用于没有回调接口的情况
   */
  async pollOrderStatus(
    outTradeNo: string,
    options: {
      interval?: number;      // 轮询间隔(毫秒)，默认3秒
      maxAttempts?: number;   // 最大轮询次数，默认20次
      onSuccess?: (data: QueryOrderResponse) => void;
      onTimeout?: () => void;
    } = {}
  ): Promise<void> {
    const { interval = 3000, maxAttempts = 20, onSuccess, onTimeout } = options;

    console.log(`⏳ 开始轮询订单状态: ${outTradeNo}`);

    for (let i = 0; i < maxAttempts; i++) {
      console.log(`  第 ${i + 1}/${maxAttempts} 次查询...`);

      const result = await this.queryOrder({ outTradeNo });

      if (result.trade_state === TradeState.SUCCESS) {
        console.log('✅ 检测到支付成功!');
        onSuccess?.(result);
        return;
      }

      if (result.trade_state === TradeState.CLOSED ||
          result.trade_state === TradeState.REVOKED ||
          result.trade_state === TradeState.PAYERROR) {
        console.log('❌ 订单已关闭或支付失败');
        onTimeout?.();
        return;
      }

      // 等待后继续轮询
      await this.sleep(interval);
    }

    console.log('⏰ 轮询超时，订单可能仍在支付中');
    onTimeout?.();
  }

  /**
   * 延迟函数
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * 错误处理
   */
  private handleError(error: AxiosError): void {
    if (error.response) {
      const data = error.response.data as WechatPayError;
      console.error('❌ 微信支付API错误:');
      console.error('  状态码:', error.response.status);
      console.error('  错误码:', data.code);
      console.error('  错误信息:', data.message);
      if (data.detail) {
        console.error('  详情:', data.detail);
      }
    } else {
      console.error('❌ 请求错误:', error.message);
    }
  }
}

// 导出单例
export const wechatPay = new WechatPayService();
