---
name: "image-generation"
description: "Generate images using Alibaba Cloud DashScope API (text-to-image and image-to-image). Invoke when user wants to generate AI art, transform photos to artistic styles, or create images from text prompts."
---

# Image Generation Skill

This skill provides image generation capabilities using Alibaba Cloud DashScope API.

## Supported Features

1. **Text-to-Image (文生图)**
   - Model: `wanx2.1-t2i-plus`
   - Generate images from text descriptions
   - Supports various styles and sizes

2. **Image-to-Image (图生图)**
   - Model: `wanx2.1-imageedit`
   - Transform existing images to artistic styles
   - Supports: oil painting, watercolor, ink wash, cyberpunk, vintage film, anime, sketch, pixel art

## API Configuration

Requires environment variable:
```bash
DASHSCOPE_API_KEY=your_api_key_here
```

## Usage Examples

### Text-to-Image
```typescript
import { textToImage } from '@/services/dashscope';

const imageUrl = await textToImage('一只可爱的猫咪，油画风格');
```

### Image-to-Image (Style Transfer)
```typescript
import { imageToImage } from '@/services/dashscope';

const imageUrl = await imageToImage(
  base64Image,
  '转换成油画风格',
  (status, progress) => console.log(status, progress)
);
```

## Available Art Styles

| Style ID | Name | Description |
|----------|------|-------------|
| oil-painting | 油画艺术 | 古典油画质感 |
| watercolor | 水彩梦幻 | 柔和透明质感 |
| ink-wash | 国风水墨 | 东方意境美学 |
| cyberpunk | 赛博朋克 | 霓虹科幻风格 |
| vintage-film | 复古胶片 | 80年代怀旧风 |
| anime | 动漫二次元 | 日式漫画风格 |
| sketch | 铅笔素描 | 手绘线条质感 |
| pixel-art | 像素复古 | 8-bit游戏风 |

## API Endpoints

- Submit task: `POST /api/v1/services/aigc/image2image/image-synthesis`
- Query task: `GET /api/v1/tasks/{task_id}`
- Text-to-image: `POST /api/v1/services/aigc/text2image/image-synthesis`

## Response Format

```typescript
interface TaskResponse {
  request_id: string;
  output: {
    task_id: string;
    task_status: 'PENDING' | 'RUNNING' | 'SUCCEEDED' | 'FAILED';
    results?: Array<{ url: string }>;
  };
}
```

## Error Handling

- Check API key configuration
- Handle async task polling
- Download result within 24 hours (URL expires)
