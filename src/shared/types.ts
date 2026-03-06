/**
 * 共享类型定义 - 仅保留 wan2.6 系列模型相关
 */

// --- 基础 API 响应 ---
export interface BaseResponse {
    error?: string;
}

// --- 文生图相关 ---
export interface ImageGenerationRequest {
    prompt: string;
    size?: '1024*1024' | '720*1280' | '1280*720';
}

export interface ImageGenerationResponse extends BaseResponse {
    imageUrl?: string;
    localPath?: string;
}

// --- 任务状态 ---
export type TaskStatus = 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED' | 'UNKNOWN';

export interface TaskStatusResponse extends BaseResponse {
    status: TaskStatus;
    imageUrl?: string;
}

// --- 全局配置 ---
export interface ProjectConfig {
    models: {
        textToImage: string;
        imageToImage: string;
    };
    endpoints: {
        textToImage: string;
        imageToImage: string;
    };
}

// 仅使用 wan2.6 系列模型的默认配置
export const DEFAULT_CONFIG: ProjectConfig = {
    models: {
        textToImage: 'wan2.6-t2i',
        imageToImage: 'wan2.6-image',
    },
    endpoints: {
        textToImage: '/api/text-to-image',
        imageToImage: '/api/image-to-image',
    },
};
