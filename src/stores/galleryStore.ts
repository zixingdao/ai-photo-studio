import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface GalleryItem {
  id: string;
  imageUrl: string;
  styleName: string;
  scenicName: string;
  watermarkType: string;
  createdAt: number;
  isCleared: boolean; // 标记是否被清空
}

interface GalleryStore {
  items: GalleryItem[];
  
  // Actions
  addItem: (item: Omit<GalleryItem, 'id' | 'createdAt' | 'isCleared'>) => void;
  clearHistory: () => void; // 清空历史（标记为已清空）
  deleteItem: (id: string) => void; // 彻底删除单张
  restoreItem: (id: string) => void; // 恢复被清空的图片
  getVisibleItems: () => GalleryItem[]; // 获取未清空的图片
}

export const useGalleryStore = create<GalleryStore>()(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (item) => {
        const newItem: GalleryItem = {
          ...item,
          id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          createdAt: Date.now(),
          isCleared: false,
        };
        set((state) => ({
          items: [newItem, ...state.items],
        }));
      },
      
      clearHistory: () => {
        set((state) => ({
          items: state.items.map((item) => ({
            ...item,
            isCleared: true,
          })),
        }));
      },
      
      deleteItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },
      
      restoreItem: (id) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, isCleared: false } : item
          ),
        }));
      },
      
      getVisibleItems: () => {
        return get().items.filter((item) => !item.isCleared);
      },
    }),
    {
      name: 'gallery-storage',
    }
  )
);
