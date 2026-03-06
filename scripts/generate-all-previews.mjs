/**
 * 生成所有风格+景点组合的预览图
 * 使用 base.jpg 作为基础，通过 wan2.6-image 图生图模型生成
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 从 .env 文件读取 API Key
function loadEnv() {
  const envPath = path.join(__dirname, '../.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    const lines = envContent.split('\n');
    for (const line of lines) {
      const match = line.match(/^VITE_DASHSCOPE_API_KEY=(.+)$/);
      if (match) {
        return match[1].trim();
      }
    }
  }
  return process.env.VITE_DASHSCOPE_API_KEY || process.env.DASHSCOPE_API_KEY || '';
}

// 配置
const BASE_IMAGE_PATH = path.join(__dirname, '../public/previews/base.jpg');
const OUTPUT_DIR = path.join(__dirname, '../public/previews/generated');
const WATERMARK_OUTPUT_DIR = path.join(__dirname, '../public/previews/watermarked');
const API_KEY = loadEnv();
const MULTIMODAL_API_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation';

// 6种艺术风格
const ART_STYLES = [
  {
    id: 'pingtan',
    name: '平潭印象',
    prompt: 'Transform this photo into Pingtan Island artistic style. Keep the person\'s face, expression, and pose completely unchanged. Apply soft coastal color palette with ocean blues and sunset warm tones, gentle artistic enhancement that preserves the original background scene. Maintain photorealistic facial features while giving the image a subtle artistic island atmosphere. Natural lighting, soft contrast, suitable for any scenic background or street scene. High quality, detailed, artistic masterpiece'
  },
  {
    id: 'watercolor',
    name: '水彩梦幻',
    prompt: 'Transform this photo into a watercolor painting style. Keep the person\'s face, expression, and pose completely unchanged. Apply soft watercolor washes, gentle color bleeding, and artistic transparency. Maintain photorealistic facial features while giving the entire image a delicate watercolor aesthetic. Soft edges, flowing colors, artistic masterpiece'
  },
  {
    id: 'ink-wash',
    name: '国风水墨',
    prompt: 'Transform this photo into a traditional Chinese ink wash painting style (水墨画). Keep the person\'s face, expression, and pose completely unchanged. Apply ink wash techniques, subtle gradations of black and gray, with touches of color. Maintain photorealistic facial features while giving the entire image an elegant Chinese painting aesthetic. Flowing brushstrokes, zen atmosphere, artistic masterpiece'
  },
  {
    id: 'cyberpunk',
    name: '赛博朋克',
    prompt: 'Transform this photo into a cyberpunk style. Keep the person\'s face, expression, and pose completely unchanged. Apply neon lighting, futuristic atmosphere, vibrant purple and cyan colors, high-tech elements. Maintain photorealistic facial features while giving the entire image a sci-fi cyberpunk aesthetic. Neon glow, digital elements, cinematic lighting, artistic masterpiece'
  },
  {
    id: 'vintage-film',
    name: '复古胶片',
    prompt: 'Transform this photo into a vintage film photography style. Keep the person\'s face, expression, and pose completely unchanged. Apply film grain, warm sepia tones, soft vignette, nostalgic atmosphere like 1980s photos. Maintain photorealistic facial features while giving the entire image a retro film aesthetic. Analog feel, light leaks, vintage color grading, artistic masterpiece'
  },
  {
    id: 'anime',
    name: '动漫二次元',
    prompt: 'Transform this photo into an anime/manga art style. Keep the person\'s face structure, expression, and pose completely unchanged. Apply anime aesthetics: large expressive eyes, clean line art, vibrant colors, cel-shading. Maintain recognizable facial features while giving the entire image a Japanese anime aesthetic. Studio Ghibli inspired, detailed, artistic masterpiece'
  }
];

// 6个平潭景点
const SCENIC_SPOTS = [
  {
    id: 'lanyanlei',
    name: '蓝眼泪',
    prompt: '福建平潭蓝眼泪奇观，夜间荧光海，蓝色发光海浪拍打沙滩，夜光藻发出梦幻蓝光，浪漫夜景，平潭岛最著名的自然奇观，海岛夜色'
  },
  {
    id: 'shipaiyang',
    name: '石牌洋',
    prompt: '福建平潭石牌洋，半洋石帆奇观，两块巨型花岗岩如扬起的风帆屹立于海中，海蚀地貌，蔚蓝大海，平潭岛标志性景点，东海仙境'
  },
  {
    id: 'fengtian',
    name: '风车田',
    prompt: '福建平潭长江澳风车田，白色风力发电机群立于山海之间，蓝天白云，清新自然，平潭岛最美海岸线，网红打卡圣地'
  },
  {
    id: 'longwangtou',
    name: '龙王头',
    prompt: '福建平潭龙王头海滩，金色日出映照海面，晨曦中的沙滩，海渔广场，清晨第一缕阳光，平潭岛最美日出观赏地，坛南湾风光'
  },
  {
    id: 'houyan',
    name: '68海里',
    prompt: '福建平潭猴研岛，68海里景区，祖国大陆距离台湾岛最近的地方，红色沿海公路，海岛奇石风光，两岸情怀，日落观景圣地'
  },
  {
    id: 'none',
    name: '无背景',
    prompt: ''
  }
];

// 确保输出目录存在
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}
if (!fs.existsSync(WATERMARK_OUTPUT_DIR)) {
  fs.mkdirSync(WATERMARK_OUTPUT_DIR, { recursive: true });
}

// 读取 base.jpg 并转为 base64
function getBaseImageBase64() {
  const imageBuffer = fs.readFileSync(BASE_IMAGE_PATH);
  return `data:image/jpeg;base64,${imageBuffer.toString('base64')}`;
}

// 使用 wan2.6-image 进行图生图
async function generateImage(imageBase64, prompt) {
  try {
    const response = await fetch(`${MULTIMODAL_API_URL}/generation`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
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

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || `HTTP ${response.status}`);
    }

    const imageUrl = data.output?.choices?.[0]?.message?.content?.[0]?.image;
    if (!imageUrl) {
      throw new Error('No image in response');
    }
    
    return imageUrl;
  } catch (error) {
    console.error('生成图片失败:', error.message);
    throw error;
  }
}

// 下载图片到本地
async function downloadImage(imageUrl, outputPath) {
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error(`Download failed: ${response.statusText}`);
  }
  
  const buffer = await response.arrayBuffer();
  fs.writeFileSync(outputPath, Buffer.from(buffer));
  console.log(`  ✓ 已保存: ${outputPath}`);
}

// 添加水印到图片
async function addWatermark(inputPath, outputPath, watermarkType) {
  if (watermarkType === 'none') {
    // 复制原图
    fs.copyFileSync(inputPath, outputPath);
    console.log(`  ✓ 已复制(无水印): ${outputPath}`);
    return;
  }
  
  // 使用 sharp 添加水印
  const sharp = await import('sharp');
  const watermarkPath = path.join(__dirname, `../public/watermarks/transparent/pingtan-${watermarkType}_transparent.png`);
  
  if (!fs.existsSync(watermarkPath)) {
    console.warn(`  ⚠️ 水印文件不存在: ${watermarkPath}`);
    fs.copyFileSync(inputPath, outputPath);
    return;
  }
  
  try {
    // 获取原图尺寸
    const image = sharp.default(inputPath);
    const metadata = await image.metadata();
    const width = metadata.width;
    
    // 计算水印尺寸（占图片宽度的 15-20%）
    const watermarkWidth = Math.min(Math.floor(width * 0.18), 150);
    
    // 调整水印大小
    const resizedWatermark = await sharp.default(watermarkPath)
      .resize(watermarkWidth, null, { fit: 'inside' })
      .toBuffer();
    
    // 叠加水印（右上角）
    await image
      .composite([{
        input: resizedWatermark,
        gravity: 'northeast',
        blend: 'over'
      }])
      .toFile(outputPath);
    
    console.log(`  ✓ 已添加水印: ${outputPath}`);
  } catch (error) {
    console.error(`  ✗ 添加水印失败: ${error.message}`);
    fs.copyFileSync(inputPath, outputPath);
  }
}

// 生成组合提示词
function generatePrompt(style, scenic) {
  if (scenic.id === 'none') {
    return style.prompt;
  }
  
  // 结合风格提示词和景点提示词
  const basePrompt = style.prompt;
  const scenicPrompt = scenic.prompt;
  
  // 在风格提示词中插入景点背景描述
  // 找到合适的位置插入（在 "artistic masterpiece" 之前）
  const insertPoint = basePrompt.lastIndexOf(', artistic masterpiece');
  if (insertPoint > 0) {
    return basePrompt.slice(0, insertPoint) + ', Background: ' + scenicPrompt + basePrompt.slice(insertPoint);
  }
  
  return basePrompt + ', Background: ' + scenicPrompt;
}

// 主函数
async function main() {
  console.log('🎨 开始生成预览图...\n');
  
  if (!API_KEY) {
    console.error('❌ 错误: 未设置 DASHSCOPE_API_KEY 环境变量');
    console.log('请确保 .env 文件中包含 VITE_DASHSCOPE_API_KEY');
    process.exit(1);
  }
  
  if (!fs.existsSync(BASE_IMAGE_PATH)) {
    console.error(`❌ 错误: 基础图片不存在: ${BASE_IMAGE_PATH}`);
    process.exit(1);
  }
  
  const baseImageBase64 = getBaseImageBase64();
  console.log(`✓ 已加载基础图片: ${BASE_IMAGE_PATH}\n`);
  
  const styles = ART_STYLES;
  const scenics = SCENIC_SPOTS;
  
  const total = styles.length * scenics.length;
  let completed = 0;
  
  console.log(`📊 总共需要生成: ${styles.length} 种风格 × ${scenics.length} 个景点 = ${total} 张图片\n`);
  
  for (const style of styles) {
    console.log(`\n🖼️  风格: ${style.name} (${style.id})`);
    
    for (const scenic of scenics) {
      completed++;
      const filename = `${style.id}_${scenic.id}.jpg`;
      const outputPath = path.join(OUTPUT_DIR, filename);
      const watermarkedPath = path.join(WATERMARK_OUTPUT_DIR, filename);
      
      console.log(`\n  [${completed}/${total}] 生成: ${filename}`);
      console.log(`     景点: ${scenic.name}`);
      
      // 检查是否已存在
      if (fs.existsSync(outputPath)) {
        console.log(`     ⏭️  已存在，跳过生成`);
      } else {
        try {
          // 生成组合提示词
          const prompt = generatePrompt(style, scenic);
          console.log(`     提示词: ${prompt.substring(0, 100)}...`);
          
          // 调用 API 生成图片
          const imageUrl = await generateImage(baseImageBase64, prompt);
          
          // 下载图片
          await downloadImage(imageUrl, outputPath);
          
          // 延迟 2 秒，避免触发限流
          await new Promise(resolve => setTimeout(resolve, 2000));
        } catch (error) {
          console.error(`     ✗ 生成失败: ${error.message}`);
          continue;
        }
      }
      
      // 添加水印
      if (!fs.existsSync(watermarkedPath)) {
        try {
          // 根据风格选择对应的水印
          const watermarkType = style.id === 'pingtan' ? 'ocean' : 
                               style.id === 'ink-wash' ? 'ink' :
                               style.id === 'cyberpunk' ? 'neon' :
                               style.id === 'vintage-film' ? 'vintage' :
                               style.id === 'anime' ? 'anime' :
                               style.id === 'watercolor' ? 'watercolor' : 'ocean';
          
          await addWatermark(outputPath, watermarkedPath, watermarkType);
        } catch (error) {
          console.error(`     ✗ 添加水印失败: ${error.message}`);
        }
      } else {
        console.log(`     ⏭️  水印版已存在，跳过`);
      }
    }
  }
  
  console.log('\n\n✅ 全部完成！');
  console.log(`📁 无水印图片: ${OUTPUT_DIR}`);
  console.log(`📁 带水印图片: ${WATERMARK_OUTPUT_DIR}`);
}

main().catch(console.error);
