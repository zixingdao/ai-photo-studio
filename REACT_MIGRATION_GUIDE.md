# 平潭AI艺术相机 - React + TypeScript 迁移文档（纯前端版）

## 📋 文档信息

- **版本**: v2.0
- **迁移目标**: 原生 TS → React + TypeScript（纯前端）
- **状态**: 规划中
- **架构**: 纯前端，大模型 API 直接在前端 service 调用

---

## 1. 技术栈选型

| 层级 | 技术 | 版本 | 说明 |
|------|------|------|------|
| **框架** | React | ^18.2.0 | UI 框架 |
| **语言** | TypeScript | ^5.0.0 | 类型安全 |
| **构建工具** | Vite | ^5.0.0 | 构建工具 |
| **样式方案** | Tailwind CSS | ^3.4.0 + shadcn/ui | 原子化 CSS |
| **状态管理** | Zustand | ^4.5.0 | 轻量状态管理 |
| **HTTP 客户端** | Axios | ^1.6.0 | API 请求 |
| **AI SDK** | DashScope SDK | ^2.0.0 | 阿里云大模型 |
| **动画** | Framer Motion | ^11.0.0 | 交互动画 |
| **图标** | Lucide React | ^0.300.0 | 图标库 |

---

## 2. 项目目录结构

```
ai-photo-software/
├── public/                       # 静态资源
│   └── uploads/                  # 本地图片存储
├── src/
│   ├── main.tsx                  # 应用入口
│   ├── App.tsx                   # 根组件
│   ├── routes/                   # 路由配置
│   │   └── index.tsx
│   ├── pages/                    # 页面组件
│   │   ├── CameraPage.tsx        # 主相机页面
│   │   ├── ResultPage.tsx        # 结果展示页面
│   │   └── PaymentPage.tsx       # 支付页面
│   ├── components/               # 业务组件
│   │   ├── camera/
│   │   │   ├── CameraPreview.tsx      # 相机预览
│   │   │   ├── CaptureButton.tsx      # 拍照按钮
│   │   │   ├── Countdown.tsx          # 倒计时
│   │   │   └── RetakeButton.tsx       # 重拍按钮
│   │   ├── style-selector/
│   │   │   ├── StyleCard.tsx          # 风格卡片
│   │   │   ├── StyleGrid.tsx          # 风格网格
│   │   │   └── StyleSelector.tsx      # 风格选择器
│   │   ├── watermark/
│   │   │   ├── WatermarkOptions.tsx   # 水印选项
│   │   │   └── WatermarkPreview.tsx   # 水印预览
│   │   ├── voice/
│   │   │   ├── VoiceAvatar.tsx        # 语音助手头像
│   │   │   ├── VoiceMessage.tsx       # 语音消息
│   │   │   └── VoiceButton.tsx        # 语音按钮
│   │   ├── payment/
│   │   │   ├── ProductCard.tsx        # 产品卡片
│   │   │   ├── PaymentOptions.tsx     # 支付选项
│   │   │   ├── FrameSelector.tsx      # 相框选择
│   │   │   └── QRModal.tsx            # 二维码弹窗
│   │   └── ui/                   # shadcn/ui 组件
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── dialog.tsx
│   │       └── ...
│   ├── hooks/                    # 自定义 Hooks
│   │   ├── useCamera.ts          # 相机控制
│   │   ├── useImageGeneration.ts # 图片生成
│   │   ├── usePayment.ts         # 支付流程
│   │   └── useCountdown.ts       # 倒计时
│   ├── stores/                   # Zustand 状态
│   │   ├── cameraStore.ts        # 相机状态
│   │   ├── styleStore.ts         # 风格状态
│   │   ├── generationStore.ts    # 生成状态
│   │   └── paymentStore.ts       # 支付状态
│   ├── services/                 # AI 服务（核心）
│   │   ├── dashscope.ts          # DashScope SDK 配置
│   │   ├── imageGeneration.ts    # 图生图服务
│   │   ├── textGeneration.ts     # 文生图/聊天服务
│   │   └── voiceService.ts       # 语音服务
│   ├── types/                    # TypeScript 类型
│   │   ├── camera.ts
│   │   ├── style.ts
│   │   ├── generation.ts
│   │   └── payment.ts
│   ├── utils/                    # 工具函数
│   │   ├── imageHelpers.ts       # 图片处理
│   │   ├── canvasUtils.ts        # Canvas 操作
│   │   └── storage.ts            # 本地存储
│   └── styles/                   # 全局样式
│       └── globals.css
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
└── package.json
```

---

## 3. 组件架构设计

### 3.1 组件层次图

```
App
├── Routes
│   └── CameraPage (主页面)
│       ├── Header (头部 Logo)
│       ├── MainContent
│       │   ├── DisplaySection (左侧显示区)
│       │   │   ├── CameraPreview (相机预览)
│       │   │   ├── CaptureButton (拍照按钮)
│       │   │   ├── Countdown (倒计时)
│       │   │   ├── GeneratingOverlay (生成中遮罩)
│       │   │   └── VoiceAssistant (语音助手)
│       │   └── ControlPanel (右侧控制面板)
│       │       ├── StyleSelector (风格选择)
│       │       ├── WatermarkSelector (水印选择)
│       │       └── GenerateButton (生成按钮)
│       └── ResultSection (结果区 - 条件渲染)
│           ├── ResultDisplay (结果展示)
│           ├── PaymentOptions (支付选项)
│           └── FrameSelector (相框选择)
└── QRModal (支付弹窗)
```

### 3.2 核心组件接口

#### CameraPreview 组件
```typescript
interface CameraPreviewProps {
  stream: MediaStream | null;
  isActive: boolean;
  onCapture: (imageData: string) => void;
  capturedImage: string | null;
}
```

#### StyleCard 组件
```typescript
interface StyleCardProps {
  style: ArtStyle;
  isActive: boolean;
  onSelect: (style: ArtStyle) => void;
}

interface ArtStyle {
  id: string;
  name: string;
  description: string;
  icon: string;
  prompt: string;
}
```

#### VoiceAssistant 组件
```typescript
interface VoiceAssistantProps {
  message: string;
  isRecording: boolean;
  onToggleVoice: () => void;
}
```

---

## 4. 状态管理设计 (Zustand)

### 4.1 Store 划分

```typescript
// stores/cameraStore.ts
interface CameraState {
  stream: MediaStream | null;
  capturedImage: string | null;
  isCapturing: boolean;
  countdown: number;
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  capture: () => void;
  retake: () => void;
}

// stores/styleStore.ts
interface StyleState {
  selectedStyle: ArtStyle | null;
  selectedWatermark: WatermarkType;
  setStyle: (style: ArtStyle) => void;
  setWatermark: (type: WatermarkType) => void;
}

// stores/generationStore.ts
interface GenerationState {
  isGenerating: boolean;
  progress: number;
  resultImage: string | null;
  error: string | null;
  generate: (image: string, style: ArtStyle) => Promise<void>;
  reset: () => void;
}

// stores/paymentStore.ts
interface PaymentState {
  selectedProduct: ProductType;
  selectedFrame: FrameType;
  isProcessing: boolean;
  selectProduct: (product: ProductType) => void;
  selectFrame: (frame: FrameType) => void;
  processPayment: () => Promise<void>;
}
```

---

## 5. AI 服务层设计（核心）

### 5.1 服务架构

```
services/
├── dashscope.ts          # SDK 初始化
├── imageGeneration.ts    # 图生图
├── textGeneration.ts     # 文生图/聊天
└── voiceService.ts       # 语音服务
```

### 5.2 DashScope 配置

```typescript
// services/dashscope.ts
import { DashScope } from '@dashscope/sdk';

const apiKey = import.meta.env.VITE_DASHSCOPE_API_KEY;

export const dashscope = new DashScope({
  apiKey,
  baseURL: 'https://dashscope.aliyuncs.com/api/v1',
});

export const IMAGE_MODEL = 'wanx2.1-i2i';
export const TEXT_MODEL = 'qwen-max';
export const VOICE_MODEL = 'qwen-omni-turbo-realtime';
```

### 5.3 图生图服务

```typescript
// services/imageGeneration.ts
import { dashscope, IMAGE_MODEL } from './dashscope';

export interface ImageTransformOptions {
  image: string;        // base64 图片
  prompt: string;       // 风格提示词
  styleType?: string;   // 风格类型
}

export async function transformImage(options: ImageTransformOptions): Promise<string> {
  const response = await dashscope.images.generate({
    model: IMAGE_MODEL,
    input: {
      image: options.image,
      prompt: options.prompt,
    },
    parameters: {
      style: options.styleType,
    },
  });
  
  return response.output.url;
}
```

### 5.4 文生图服务

```typescript
// services/textGeneration.ts
import { dashscope, TEXT_MODEL } from './dashscope';

export async function generateTextToImage(prompt: string): Promise<string> {
  const response = await dashscope.images.generate({
    model: 'wanx2.1-t2i',
    input: { prompt },
  });
  
  return response.output.url;
}

export async function chatWithAI(message: string): Promise<string> {
  const response = await dashscope.chat.completions.create({
    model: TEXT_MODEL,
    messages: [{ role: 'user', content: message }],
  });
  
  return response.choices[0].message.content;
}
```

### 5.5 语音服务

```typescript
// services/voiceService.ts
import { VOICE_MODEL } from './dashscope';

export class VoiceService {
  private ws: WebSocket | null = null;
  
  connect() {
    const apiKey = import.meta.env.VITE_DASHSCOPE_API_KEY;
    this.ws = new WebSocket(
      `wss://dashscope.aliyuncs.com/api-ws/v1/inference/realtime?model=${VOICE_MODEL}`,
      [],
      {
        headers: { Authorization: `Bearer ${apiKey}` }
      }
    );
    return this.ws;
  }
  
  disconnect() {
    this.ws?.close();
    this.ws = null;
  }
}
```

---

## 6. 自定义 Hooks 设计

### 6.1 useCamera Hook

```typescript
// hooks/useCamera.ts
import { useState, useCallback, useRef } from 'react';

export function useCamera() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 1920, height: 1080 }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError('无法访问摄像头');
    }
  }, []);
  
  const capture = useCallback(() => {
    if (!videoRef.current || !stream) return null;
    
    const canvas = document.createElement('canvas');
    canvas.width = 1920;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.95);
  }, [stream]);
  
  const stopCamera = useCallback(() => {
    stream?.getTracks().forEach(track => track.stop());
    setStream(null);
  }, [stream]);
  
  return { videoRef, stream, startCamera, capture, stopCamera, error };
}
```

### 6.2 useImageGeneration Hook

```typescript
// hooks/useImageGeneration.ts
import { useState, useCallback } from 'react';
import { transformImage } from '@/services/imageGeneration';
import type { ArtStyle } from '@/types/style';

export function useImageGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const generate = useCallback(async (image: string, style: ArtStyle) => {
    setIsGenerating(true);
    setProgress(0);
    setError(null);
    
    // 模拟进度
    const progressInterval = setInterval(() => {
      setProgress(p => Math.min(p + 2, 90));
    }, 1000);
    
    try {
      const resultUrl = await transformImage({
        image,
        prompt: style.prompt,
        styleType: style.id,
      });
      
      setResultImage(resultUrl);
      setProgress(100);
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成失败');
    } finally {
      clearInterval(progressInterval);
      setIsGenerating(false);
    }
  }, []);
  
  const reset = useCallback(() => {
    setResultImage(null);
    setProgress(0);
    setError(null);
  }, []);
  
  return { isGenerating, progress, resultImage, error, generate, reset };
}
```

### 6.3 useCountdown Hook

```typescript
// hooks/useCountdown.ts
import { useState, useCallback, useEffect, useRef } from 'react';

export function useCountdown(initialCount: number = 3) {
  const [count, setCount] = useState(initialCount);
  const [isCounting, setIsCounting] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  const start = useCallback(() => {
    setCount(initialCount);
    setIsCounting(true);
  }, [initialCount]);
  
  const stop = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setIsCounting(false);
  }, []);
  
  useEffect(() => {
    if (isCounting && count > 0) {
      timerRef.current = setInterval(() => {
        setCount(c => {
          if (c <= 1) {
            stop();
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isCounting, count, stop]);
  
  return { count, isCounting, start, stop };
}
```

---

## 7. 环境变量配置

```bash
# .env
VITE_DASHSCOPE_API_KEY=your_api_key_here
VITE_APP_NAME=平潭AI艺术相机
VITE_APP_VERSION=2.0.0
```

---

## 8. 样式方案 (Tailwind + shadcn/ui)

### 8.1 主题配置

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        ocean: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        }
      },
      animation: {
        'wave': 'wave 3s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
      }
    }
  }
}
```

### 8.2 需要安装的 shadcn 组件

```bash
npx shadcn add button
npx shadcn add card
npx shadcn add dialog
npx shadcn add progress
npx shadcn add toast
npx shadcn add tooltip
```

---

## 9. 迁移步骤

### Phase 1: 项目初始化
1. 创建新的 React + Vite + TS 项目
2. 配置 Tailwind CSS 和 shadcn/ui
3. 安装 Zustand、Framer Motion、@dashscope/sdk
4. 设置项目目录结构

### Phase 2: 基础组件开发
1. 开发 UI 基础组件 (Button, Card, Modal)
2. 开发相机相关组件 (CameraPreview, CaptureButton)
3. 开发风格选择组件 (StyleCard, StyleGrid)

### Phase 3: AI 服务层实现
1. 配置 DashScope SDK
2. 实现 imageGeneration.ts
3. 实现 textGeneration.ts
4. 实现 voiceService.ts

### Phase 4: 状态管理实现
1. 实现 cameraStore
2. 实现 styleStore
3. 实现 generationStore

### Phase 5: 业务逻辑实现
1. 实现 useCamera hook
2. 实现 useImageGeneration hook
3. 实现 useCountdown hook

### Phase 6: 页面组装
1. 组装 CameraPage
2. 集成支付流程
3. 添加动画效果

### Phase 7: 测试与优化
1. 功能测试
2. 性能优化
3. 响应式适配

---

## 10. 文件映射关系

| 原文件 | 新位置 | 说明 |
|--------|--------|------|
| index.html | index.html | 保持 |
| src/client/pingtan-camera.ts | src/pages/CameraPage.tsx | 拆分为组件 |
| src/client/state.ts | src/stores/*.ts | 拆分为多个 store |
| src/client/ui/elements.ts | src/components/ui/* | 使用 shadcn |
| src/client/ui/render.ts | src/components/* | 拆分为组件 |
| src/client/utils/image-helpers.ts | src/utils/imageHelpers.ts | 迁移 |
| src/client/services/api.ts | src/services/imageGeneration.ts | 改为直接调用 DashScope |
| src/client/services/voice-ws.ts | src/services/voiceService.ts | 简化 WebSocket |
| src/server/services/*.ts | src/services/*.ts | 后端服务迁移到前端 |
| public/styles/pingtan-camera.css | src/styles/globals.css | Tailwind 替代 |

---

## 11. 依赖对比

### 原项目依赖
```json
{
  "dependencies": {
    "axios": "^1.13.4",
    "express": "^5.2.1",
    "openai": "^6.17.0",
    "ws": "^8.19.0"
  }
}
```

### 新项目依赖
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.0",
    "zustand": "^4.5.0",
    "@dashscope/sdk": "^2.0.0",
    "framer-motion": "^11.0.0",
    "lucide-react": "^0.300.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.0.0",
    "vite": "^5.0.0"
  }
}
```

---

## 12. 注意事项

1. **API Key 安全** - 纯前端项目 API Key 会暴露，建议：
   - 使用环境变量
   - 限制 API Key 权限（仅图片生成）
   - 添加请求频率限制

2. **Canvas 操作** - 图片水印功能保持现有实现，封装为工具函数

3. **状态持久化** - 使用 zustand persist 中间件保存用户选择

4. **错误处理** - 统一错误边界和 Toast 提示

5. **性能优化** - 使用 React.memo 和 useMemo 优化重渲染

6. **跨域问题** - DashScope API 支持 CORS，前端可直接调用

---

*文档创建时间: 2026-02-21*
*版本: v2.0（纯前端版）*
