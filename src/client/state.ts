export interface AppState {
    currentImage: string | null;
    selectedStyle: string;
    stylePrompt: string;
    selectedWatermark: string;
    selectedProduct: string;
    selectedFrame: string;
    generatedImage: string | null;
    isGenerating: boolean;
    isRecording: boolean;
    hasCamera: boolean;
}

export const state: AppState = {
    currentImage: null,
    selectedStyle: 'bluetears',
    stylePrompt: '',
    selectedWatermark: 'calligraphy',
    selectedProduct: 'digital',
    selectedFrame: 'bluetears',
    generatedImage: null,
    isGenerating: false,
    isRecording: false,
    hasCamera: false
};
