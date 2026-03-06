import { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Download, SwitchCamera, Image as ImageIcon, Sparkles, Camera, Printer } from 'lucide-react';
import { CameraPreview } from '@/components/camera/CameraPreview';
import { FloatingSelectors } from '@/components/camera/FloatingSelectors';
import { useCameraStore, useGenerationStore, useStyleStore, useGalleryStore } from '@/stores';
import { useImageGeneration } from '@/hooks';
import { downloadWithWatermark } from '@/utils/watermark';
import { printArtPhoto, PHOTO_SIZES, type PhotoSize } from '@/utils/print';
import { PreviewPanel } from './PreviewPanel';
import { GalleryPanel } from './GalleryPanel';
import {
  PageContainer,
  Header,
  HeaderLeft,
  LogoText,
  LogoSubtext,
  HeaderButton,
  MainContent,
  LeftSection,
  CameraContainer,
  ShutterButton,
  ShutterInner,
  RetakeButton,
  CountdownOverlay,
  CountdownNumber,
  LoadingOverlay,
  LoadingSpinner,
  LoadingText,
  ErrorText,
  ProgressBar,
  ProgressFill,
  ProgressText,
  ResultContainer,
  ResultTitle,
  ResultImageContainer,
  ResultImage,
  ButtonGroup,
  ActionButton,
  Footer,
  GenerateButton,
  NoPhotoAlert,
  NoPhotoIcon,
  NoPhotoText,
} from './styles';

export function CameraPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [showNoPhotoAlert, setShowNoPhotoAlert] = useState(false);
  const [selectedPhotoSize, setSelectedPhotoSize] = useState<PhotoSize>('4寸');
  const [showPrintOptions, setShowPrintOptions] = useState(false);

  const { 
    stream, 
    capturedImage, 
    isCapturing, 
    countdown, 
    error,
    startCamera, 
    stopCamera,
    retake,
    capture
  } = useCameraStore();
  
  const { selectedStyle, selectedScenic, selectedWatermark, setStyle, setScenic } = useStyleStore();
  const { isGenerating, progress, status, resultImage, error: generationError, generateImage } = useImageGeneration();
  const { addItem, clearHistory, getVisibleItems } = useGalleryStore();

  const galleryItems = getVisibleItems();

  // 启动相机
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  // 倒计时拍照
  const startCountdown = useCallback(() => {
    useCameraStore.setState({ isCapturing: true, countdown: 3 });
    let count = 3;
    
    const timer = setInterval(() => {
      count--;
      if (count > 0) {
        useCameraStore.setState({ countdown: count });
      } else {
        clearInterval(timer);
        useCameraStore.setState({ countdown: 0 });
        capture(); // 使用 store 中的 capture 方法
      }
    }, 1000);
  }, [capture]);

  // 切换预览显示
  const togglePreview = useCallback(() => {
    setShowPreview(prev => !prev);
  }, []);

  // 处理生成图片
  const handleGenerate = useCallback(async () => {
    if (!capturedImage) {
      setShowNoPhotoAlert(true);
      setTimeout(() => setShowNoPhotoAlert(false), 2000);
      return;
    }
    
    const result = await generateImage(capturedImage, selectedStyle, selectedScenic);
    
    if (result) {
      addItem({
        imageUrl: result,
        styleName: selectedStyle.name,
        scenicName: selectedScenic.name,
        watermarkType: selectedWatermark,
      });
    }
  }, [capturedImage, selectedStyle, selectedScenic, selectedWatermark, generateImage, addItem]);

  // 处理重拍
  const handleRetake = useCallback(async () => {
    await retake();
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [retake, stream]);

  // 处理下载
  const handleDownload = useCallback(async () => {
    if (!resultImage) return;
    setIsDownloading(true);
    try {
      await downloadWithWatermark(
        resultImage,
        selectedWatermark,
        `平潭记忆_${Date.now()}.png`
      );
    } finally {
      setIsDownloading(false);
    }
  }, [resultImage, selectedWatermark]);

  // 处理重置
  const handleReset = useCallback(() => {
    useGenerationStore.getState().reset();
  }, []);

  // 处理打印
  const handlePrint = useCallback(async () => {
    if (!resultImage) return;
    setIsPrinting(true);
    try {
      await printArtPhoto(resultImage, selectedStyle.name, selectedScenic.name, selectedPhotoSize);
    } catch (error) {
      console.error('打印失败:', error);
      alert('打印失败，请检查打印机连接');
    } finally {
      setIsPrinting(false);
      setShowPrintOptions(false);
    }
  }, [resultImage, selectedStyle.name, selectedScenic.name, selectedPhotoSize]);

  return (
    <PageContainer>
      {/* 顶部导航 */}
      <Header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <HeaderLeft>
          <LogoText>平潭</LogoText>
          <LogoSubtext>AI ART</LogoSubtext>
        </HeaderLeft>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <HeaderButton 
            active={showPreview}
            onClick={togglePreview}
          >
            <SwitchCamera style={{ width: '1rem', height: '1rem' }} />
            <span>预览</span>
          </HeaderButton>
          <HeaderButton onClick={() => setShowGallery(true)}>
            <ImageIcon style={{ width: '1rem', height: '1rem' }} />
            <span>相册</span>
          </HeaderButton>
        </div>
      </Header>

      {/* 主内容区域 */}
      <MainContent>
        {/* 左侧 - 相机和选择器 */}
        <LeftSection>
          <CameraContainer>
            <CameraPreview
              ref={videoRef}
              stream={stream}
              capturedImage={capturedImage}
              isCapturing={isCapturing}
              countdown={countdown}
              error={error}
            />

            {/* 拍照按钮 */}
            {!capturedImage && !isCapturing && (
              <ShutterButton
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={startCountdown}
              >
                <ShutterInner />
              </ShutterButton>
            )}

            {/* 重拍按钮 */}
            {capturedImage && !isGenerating && !resultImage && (
              <RetakeButton
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleRetake}
              >
                <RefreshCw style={{ width: '1rem', height: '1rem' }} />
                <span>重拍</span>
              </RetakeButton>
            )}

            {/* 生成按钮 - 始终显示 */}
            {!isGenerating && !resultImage && (
              <GenerateButton
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleGenerate}
              >
                <Sparkles style={{ width: '1.25rem', height: '1.25rem' }} />
                <span>生成艺术照</span>
              </GenerateButton>
            )}

            {/* 倒计时 */}
            {isCapturing && countdown > 0 && (
              <CountdownOverlay
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <CountdownNumber
                  key={countdown}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 1.5, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {countdown}
                </CountdownNumber>
              </CountdownOverlay>
            )}

            {/* 生成中 */}
            {isGenerating && (
              <LoadingOverlay>
                <LoadingSpinner
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                />
                <LoadingText>{status || '正在生成艺术风格...'}</LoadingText>
                <ProgressBar>
                  <ProgressFill
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                  />
                </ProgressBar>
                <ProgressText>{Math.round(progress)}%</ProgressText>
                {generationError && (
                  <ErrorText>{generationError}</ErrorText>
                )}
              </LoadingOverlay>
            )}

            {/* 结果显示 */}
            {resultImage && (
              <ResultContainer
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <ResultTitle>
                  <span>🎉</span>
                  <span>艺术创作完成！</span>
                </ResultTitle>
                <ResultImageContainer>
                  <ResultImage src={resultImage} alt="Generated" />
                </ResultImageContainer>
                
                {/* 打印尺寸选择 */}
                {showPrintOptions && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      display: 'flex',
                      gap: '0.5rem',
                      marginBottom: '1rem',
                      padding: '0.75rem',
                      background: 'rgba(255,255,255,0.1)',
                      borderRadius: '0.5rem',
                    }}
                  >
                    <span style={{ color: 'white', fontSize: '0.875rem', marginRight: '0.5rem' }}>
                      选择尺寸:
                    </span>
                    {(Object.keys(PHOTO_SIZES) as PhotoSize[]).map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedPhotoSize(size)}
                        style={{
                          padding: '0.25rem 0.75rem',
                          borderRadius: '0.375rem',
                          border: 'none',
                          background: selectedPhotoSize === size ? '#0ea5e9' : 'rgba(255,255,255,0.2)',
                          color: 'white',
                          fontSize: '0.875rem',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                        }}
                      >
                        {size}
                      </button>
                    ))}
                  </motion.div>
                )}
                
                <ButtonGroup>
                  <ActionButton
                    variant="outline"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleReset}
                  >
                    <RefreshCw style={{ width: '1rem', height: '1rem' }} />
                    重新生成
                  </ActionButton>
                  <ActionButton
                    variant="outline"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => showPrintOptions ? handlePrint() : setShowPrintOptions(true)}
                    disabled={isPrinting}
                  >
                    {isPrinting ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          style={{ width: '1rem', height: '1rem', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%' }}
                        />
                        打印中...
                      </>
                    ) : (
                      <>
                        <Printer style={{ width: '1rem', height: '1rem' }} />
                        {showPrintOptions ? `打印 ${selectedPhotoSize}` : '打印照片'}
                      </>
                    )}
                  </ActionButton>
                  {showPrintOptions && (
                    <ActionButton
                      variant="outline"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowPrintOptions(false)}
                    >
                      取消
                    </ActionButton>
                  )}
                  <ActionButton
                    variant="primary"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleDownload}
                    disabled={isDownloading}
                  >
                    {isDownloading ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          style={{ width: '1rem', height: '1rem', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%' }}
                        />
                        处理中...
                      </>
                    ) : (
                      <>
                        <Download style={{ width: '1rem', height: '1rem' }} />
                        下载图片
                      </>
                    )}
                  </ActionButton>
                </ButtonGroup>
              </ResultContainer>
            )}
          </CameraContainer>

          {/* 选择器 - 相机下方，始终显示（未生成结果时） */}
          {!resultImage && <FloatingSelectors />}
        </LeftSection>
      </MainContent>

      {/* 预览侧边面板 */}
      <PreviewPanel
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        selectedStyle={selectedStyle}
        selectedScenic={selectedScenic}
        isGenerating={isGenerating}
        resultImage={resultImage}
        onStyleChange={setStyle}
        onScenicChange={setScenic}
        onGenerate={handleGenerate}
      />

      {/* 相册侧边面板 */}
      <GalleryPanel
        isOpen={showGallery}
        onClose={() => setShowGallery(false)}
        items={galleryItems}
        onClearHistory={clearHistory}
      />

      {/* 未拍照提示弹窗 */}
      {showNoPhotoAlert && (
        <NoPhotoAlert
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
        >
          <NoPhotoIcon>
            <Camera style={{ width: '2rem', height: '2rem' }} />
          </NoPhotoIcon>
          <NoPhotoText>未进行拍照</NoPhotoText>
        </NoPhotoAlert>
      )}

      {/* 底部 */}
      <Footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        Made with ❤️ in 平潭 | 艺术创造价值 · 科技传递美好
      </Footer>
    </PageContainer>
  );
}
