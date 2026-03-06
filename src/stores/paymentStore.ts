import { create } from 'zustand';
import type { ProductType, FrameType } from '@/types';

interface PaymentStore {
  selectedProduct: ProductType;
  selectedFrame: FrameType;
  isProcessing: boolean;
  showQRModal: boolean;
  
  // Actions
  selectProduct: (product: ProductType) => void;
  selectFrame: (frame: FrameType) => void;
  setIsProcessing: (isProcessing: boolean) => void;
  setShowQRModal: (show: boolean) => void;
  processPayment: () => Promise<void>;
  reset: () => void;
}

export const usePaymentStore = create<PaymentStore>((set) => ({
  selectedProduct: 'digital',
  selectedFrame: 'oil',
  isProcessing: false,
  showQRModal: false,

  selectProduct: (product) => set({ selectedProduct: product }),
  selectFrame: (frame) => set({ selectedFrame: frame }),
  setIsProcessing: (isProcessing) => set({ isProcessing }),
  setShowQRModal: (show) => set({ showQRModal: show }),

  processPayment: async () => {
    set({ isProcessing: true, showQRModal: true });
    
    // 模拟支付处理
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    set({ isProcessing: false, showQRModal: false });
  },

  reset: () => {
    set({
      selectedProduct: 'digital',
      selectedFrame: 'oil',
      isProcessing: false,
      showQRModal: false,
    });
  },
}));
