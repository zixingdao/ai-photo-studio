/**
 * DashScope API 错误码映射
 * 仅保留 wan2.6 系列模型相关错误码
 */

export interface ErrorCodeInfo {
  code: string;
  message: string;
  description: string;
}

// DashScope 生图 API 错误码
export const dashscopeErrorCodes: Record<string, ErrorCodeInfo> = {
  'InvalidApiKey': {
    code: 'InvalidApiKey',
    message: 'API Key 无效',
    description: '请检查 DASHSCOPE_API_KEY 是否正确配置',
  },
  'Throttling.RateQuota': {
    code: 'Throttling.RateQuota',
    message: '请求频率限制',
    description: '调用频率过高，请稍后再试',
  },
  'Throttling.AllocationQuota': {
    code: 'Throttling.AllocationQuota',
    message: '额度不足',
    description: 'API 调用额度不足，请检查账户余额',
  },
  'InvalidParameter': {
    code: 'InvalidParameter',
    message: '参数错误',
    description: '请求参数不正确，请检查输入',
  },
  'ModelNotFound': {
    code: 'ModelNotFound',
    message: '模型不存在',
    description: '请求的模型不存在或暂时不可用',
  },
  'ContentViolation': {
    code: 'ContentViolation',
    message: '内容审核不通过',
    description: '输入内容可能包含敏感信息，请修改后重试',
  },
  'InternalError': {
    code: 'InternalError',
    message: '服务器内部错误',
    description: '服务器内部错误，请稍后重试',
  },
  'ServiceUnavailable': {
    code: 'ServiceUnavailable',
    message: '服务暂时不可用',
    description: '服务暂时不可用，请稍后重试',
  },
};

// 通用 HTTP 错误码
export const httpErrorCodes: Record<number, string> = {
  400: '请求参数错误',
  401: '未授权，请检查 API 密钥',
  403: '禁止访问',
  404: '请求的资源不存在',
  429: '请求过于频繁，请稍后再试',
  500: '服务器内部错误',
  502: '网关错误',
  503: '服务暂时不可用',
  504: '网关超时',
};

/**
 * 解析错误信息并返回友好的中文提示
 */
export function parseErrorMessage(error: string | Error): string {
  const errorStr = error instanceof Error ? error.message : String(error);
  
  // 尝试匹配错误码
  const codeMatch = errorStr.match(/code[\s:]+([A-Za-z.]+)/i);
  if (codeMatch) {
    const code = codeMatch[1];
    const errorInfo = dashscopeErrorCodes[code];
    if (errorInfo) {
      return `[${errorInfo.code}] ${errorInfo.message}\n${errorInfo.description}`;
    }
  }
  
  // 尝试匹配 HTTP 状态码
  const httpMatch = errorStr.match(/HTTP\s+(\d+)/);
  if (httpMatch) {
    const httpCode = parseInt(httpMatch[1], 10);
    const httpMessage = httpErrorCodes[httpCode];
    if (httpMessage) {
      return `[HTTP ${httpCode}] ${httpMessage}`;
    }
  }
  
  // 返回原始错误信息
  return errorStr;
}

/**
 * 获取错误码详细信息
 */
export function getErrorCodeInfo(code: string): ErrorCodeInfo | undefined {
  return dashscopeErrorCodes[code];
}
