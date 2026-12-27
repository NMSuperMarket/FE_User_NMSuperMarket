import { create } from 'zustand';
import client from '../api/client';
import useAuthStore from './authStore';
import { FALLBACK_PRODUCTS } from '../data/catalogFallback';

export const useCartStore = create((set, get) => ({
  cartItems: [],
  cartId: null,
  totalItems: 0,
  isLoading: false,

  fetchCart: async () => {
    if (!useAuthStore.getState().token) return;
    set({ isLoading: true });
    try {
      const res = await client.get('/customer/cart');
      if (res.data.success) {
        set({
          cartItems: res.data.data.items,
          cartId: res.data.data.cart_id,
          totalItems: res.data.data.total_items,
          isLoading: false,
        });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  addToCart: async (productId, quantity = 1, productObj = null) => {
    const token = useAuthStore.getState().token;
    if (token) {
      try {
        await client.post('/customer/cart', { product_id: productId, quantity });
        await get().fetchCart();
        return;
      } catch {
        // Fallback to local cart if backend DB is offline
      }
    }

    const items = [...get().cartItems];
    const idx = items.findIndex((i) => (i.product_id || i.product?.id) === productId);
    const prod = productObj || FALLBACK_PRODUCTS.find((p) => p.id === productId);
    if (idx >= 0) {
      items[idx] = { ...items[idx], quantity: items[idx].quantity + quantity };
    } else if (prod) {
      items.push({ id: `local-${productId}`, product_id: productId, quantity, product: prod });
    }
    const totalItems = items.reduce((s, i) => s + i.quantity, 0);
    set({ cartItems: items, totalItems });
  },

  updateQuantity: async (cartItemId, quantity) => {
    const token = useAuthStore.getState().token;
    if (token && !String(cartItemId).startsWith('local-')) {
      try {
        await client.put(`/customer/cart/${cartItemId}`, { quantity });
        await get().fetchCart();
        return;
      } catch {
        // Fallback local update
      }
    }
    const items = get()
      .cartItems.map((i) => (i.id === cartItemId ? { ...i, quantity } : i))
      .filter((i) => i.quantity > 0);
    set({ cartItems: items, totalItems: items.reduce((s, i) => s + i.quantity, 0) });
  },

  removeFromCart: async (cartItemId) => {
    const token = useAuthStore.getState().token;
    if (token && !String(cartItemId).startsWith('local-')) {
      try {
        await client.delete(`/customer/cart/${cartItemId}`);
        await get().fetchCart();
        return;
      } catch {
        // Fallback local remove
      }
    }
    const items = get().cartItems.filter((i) => i.id !== cartItemId);
    set({ cartItems: items, totalItems: items.reduce((s, i) => s + i.quantity, 0) });
  },

  clearCart: () => {
    set({ cartItems: [], totalItems: 0, cartId: null });
  },
}));
