import { create } from 'zustand';
import client from '../api/client';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '../data/catalogFallback';

export const useProductStore = create((set) => ({
  products: FALLBACK_PRODUCTS,
  categories: FALLBACK_CATEGORIES,
  isLoading: false,
  fetchProducts: async (params = {}) => {
    set({ isLoading: true });
    try {
      const response = await client.get('/products', { params });
      const productsData = response.data?.data?.data || response.data?.data || [];
      set({
        products: productsData.length > 0 ? productsData : FALLBACK_PRODUCTS,
        isLoading: false,
      });
    } catch {
      set({ products: FALLBACK_PRODUCTS, isLoading: false });
    }
  },
  fetchCategories: async () => {
    try {
      const response = await client.get('/categories');
      const cats = response.data?.data || [];
      set({ categories: cats.length > 0 ? cats : FALLBACK_CATEGORIES });
    } catch {
      set({ categories: FALLBACK_CATEGORIES });
    }
  },
}));
