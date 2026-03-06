import express, { type Request, type Response } from 'express';
import multer from 'multer';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import morgan from 'morgan';
import { createServer } from 'http';
import logger from './middleware/logger.js';
import type { ImageGenerationRequest } from '../shared/types.js';

dotenv.config();

const app = express();
const server = createServer(app);
const port = 3000;
const MY_API_KEY = process.env.DASHSCOPE_API_KEY || '';

if (!MY_API_KEY) {
    logger.warn('⚠️  未检测到 DASHSCOPE_API_KEY，AI 相关功能将无法正常使用！请在 .env 文件中配置。');
}

// 配置 morgan 使用 winston 记录 HTTP 请求
app.use(morgan('combined', {
    stream: {
        write: (message: string) => logger.info(message.trim())
    }
}));

// 配置 multer 用于文件上传
const storage = multer.diskStorage({
    destination: (_req: Request, _file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
        const uploadDir = 'uploads/';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir);
        }
        cb(null, uploadDir);
    },
    filename: (_req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// ==================== wan2.6 系列模型服务 ====================

const MULTIMODAL_API_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation';

interface DashScopeResponse {
  output?: {
    choices?: Array<{
      message?: {
        content?: Array<{
          image?: string;
        }>;
      };
    }>;
  };
  message?: string;
}

/**
 * 使用 wan2.6-t2i 进行文生图
 */
async function wan26TextToImage(apiKey: string, prompt: string): Promise<{imageUrl?: string, error?: string}> {
    try {
        const response = await fetch(`${MULTIMODAL_API_URL}/generation`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'wan2.6-t2i',
                input: {
                    messages: [{ role: 'user', content: [{ text: prompt }] }]
                },
                parameters: {
                    prompt_extend: true,
                    watermark: false,
                    n: 1,
                    size: '1024*1024'
                }
            }),
        });

        const data = await response.json() as DashScopeResponse;
        
        if (!response.ok) {
            throw new Error(data.message || `HTTP ${response.status}`);
        }

        const imageUrl = data.output?.choices?.[0]?.message?.content?.[0]?.image;
        if (imageUrl) {
            return { imageUrl };
        }
        
        return { error: 'No image in response' };
    } catch (error: any) {
        logger.error(`wan2.6-t2i 文生图异常: ${error.message}`);
        return { error: error.message };
    }
}

/**
 * 使用 wan2.6-image 进行图生图
 */
async function wan26ImageToImage(
    apiKey: string, 
    imagePath: string, 
    prompt: string
): Promise<{imageUrl?: string, error?: string}> {
    try {
        // 读取图片并转为 base64
        const imageBuffer = fs.readFileSync(imagePath);
        const imageBase64 = `data:image/jpeg;base64,${imageBuffer.toString('base64')}`;
        
        const response = await fetch(`${MULTIMODAL_API_URL}/generation`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'wan2.6-image',
                input: {
                    messages: [{
                        role: 'user',
                        content: [
                            { text: prompt },
                            { image: imageBase64 }
                        ]
                    }]
                },
                parameters: {
                    prompt_extend: true,
                    watermark: false,
                    n: 1,
                    size: '1024*1024',
                    enable_interleave: false
                }
            }),
        });

        const data = await response.json() as DashScopeResponse;
        
        if (!response.ok) {
            throw new Error(data.message || `HTTP ${response.status}`);
        }

        const imageUrl = data.output?.choices?.[0]?.message?.content?.[0]?.image;
        if (imageUrl) {
            return { imageUrl };
        }
        
        return { error: 'No image in response' };
    } catch (error: any) {
        logger.error(`wan2.6-image 图生图异常: ${error.message}`);
        return { error: error.message };
    }
}

/**
 * 下载图片并保存到本地
 */
async function downloadImage(imageUrl: string, filename: string): Promise<string | null> {
    try {
        const uploadDir = 'uploads/';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        
        const response = await fetch(imageUrl);
        if (!response.ok) {
            throw new Error(`Download failed: ${response.statusText}`);
        }
        
        const buffer = await response.arrayBuffer();
        const filePath = path.join(uploadDir, filename);
        fs.writeFileSync(filePath, Buffer.from(buffer));
        
        logger.info(`图片已保存: ${filePath}`);
        return `/uploads/${filename}`;
    } catch (error: any) {
        logger.error(`下载图片失败: ${error.message}`);
        return null;
    }
}

// ==================== API 路由 ====================

// 健康检查
app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', model: 'wan2.6' });
});

// 文生图接口
app.post('/api/text-to-image', async (req: Request, res: Response) => {
    const { prompt } = req.body as ImageGenerationRequest;
    if (!prompt) return res.status(400).json({ error: 'Prompt is required' });

    logger.info(`收到文生图请求: ${prompt.substring(0, 50)}...`);

    const result = await wan26TextToImage(MY_API_KEY, prompt);
    
    if (result.imageUrl) {
        logger.info(`文生图成功`);
        res.json({ imageUrl: result.imageUrl });
    } else {
        logger.error(`文生图失败: ${result.error}`);
        res.status(500).json({ error: result.error || '生成失败' });
    }
});

// 图生图接口 - 艺术风格化
app.post('/api/image-to-image', upload.single('image'), async (req: Request, res: Response) => {
    try {
        const { prompt } = req.body;
        const file = req.file;

        if (!prompt || !file) {
            logger.warn('图生图请求缺少参数');
            return res.status(400).json({ error: 'Prompt and image are required' });
        }

        logger.info(`收到图生图请求: prompt=${prompt.substring(0, 50)}..., 图片: ${file.filename}`);
        
        const result = await wan26ImageToImage(MY_API_KEY, file.path, prompt);
        
        if (result.imageUrl) {
            logger.info(`图生图成功`);
            res.json({ imageUrl: result.imageUrl });
        } else {
            logger.error(`图生图失败: ${result.error}`);
            res.status(500).json({ error: result.error || '生成失败' });
        }
    } catch (error: any) {
        logger.error(`图生图接口异常: ${error.message}`);
        if (!res.headersSent) {
            res.status(500).json({ error: '服务器内部错误: ' + error.message });
        }
    }
});

// 生成风格预览图并保存到本地
app.post('/api/generate-style-image', async (req: Request, res: Response) => {
    const { prompt, filename } = req.body;
    if (!prompt) return res.status(400).json({ error: 'Prompt is required' });

    logger.info(`生成风格图片: ${filename || 'unknown'}`);
    
    const result = await wan26TextToImage(MY_API_KEY, prompt);
    
    if (result.imageUrl) {
        // 下载到本地
        const localFilename = filename || `style_${Date.now()}.png`;
        const localPath = await downloadImage(result.imageUrl, localFilename);
        
        if (localPath) {
            res.json({ 
                success: true, 
                localPath,
                originalUrl: result.imageUrl 
            });
        } else {
            res.json({ 
                success: true, 
                imageUrl: result.imageUrl,
                warning: '图片未保存到本地' 
            });
        }
    } else {
        res.status(500).json({ error: result.error || '生成失败' });
    }
});

// 获取已生成的风格图片列表
app.get('/api/style-images', (_req: Request, res: Response) => {
    try {
        const uploadDir = 'uploads/';
        if (!fs.existsSync(uploadDir)) {
            return res.json({ images: [] });
        }
        
        const files = fs.readdirSync(uploadDir)
            .filter((f: string) => f.startsWith('style_'))
            .map((f: string) => ({
                filename: f,
                path: `/uploads/${f}`
            }));
        
        res.json({ images: files });
    } catch (error: any) {
        logger.error(`获取风格图片列表失败: ${error.message}`);
        res.status(500).json({ error: '获取图片列表失败' });
    }
});

server.listen(port, () => {
    logger.info(`服务器运行在 http://localhost:${port}`);
    logger.info(`使用模型: wan2.6 系列`);
});
