import { create } from 'zustand';
import api from '@/lib/axios';

interface WishlistStore {
  productIds: string[];
  pendingIds: string[];
  setProductIds: (ids: string[]) => void;
  setPending: (productId: string, pending: boolean) => void;
  clear: () => void;
}

export const useWishlistStore = create<WishlistStore>((set) => ({
  productIds: [],
  pendingIds: [],
  setProductIds: (productIds) => set({ productIds }),
  setPending: (productId, pending) => set((state) => ({
    pendingIds: pending
      ? [...new Set([...state.pendingIds, productId])]
      : state.pendingIds.filter((id) => id !== productId)
  })),
  clear: () => set({ productIds: [], pendingIds: [] })
}));

let loadedToken: string | null = null;
let activeToken: string | null = null;
let loadingToken: string | null = null;
let loadRequest: Promise<void> | null = null;

export async function loadWishlist(token: string) {
  activeToken = token;
  if (loadedToken === token) return;
  if (loadingToken === token && loadRequest) return loadRequest;

  loadingToken = token;
  const request = api.get('/wishlist', {
    headers: { Authorization: `Bearer ${token}` }
  }).then(({ data }) => {
    const productIds = Array.isArray(data) ? data.map((product: { _id: string }) => product._id) : [];
    if (activeToken === token) {
      useWishlistStore.getState().setProductIds(productIds);
      loadedToken = token;
    }
  }).finally(() => {
    if (loadingToken === token) {
      loadRequest = null;
      loadingToken = null;
    }
  });

  loadRequest = request;
  return loadRequest;
}

export function clearWishlist() {
  activeToken = null;
  loadedToken = null;
  useWishlistStore.getState().clear();
}

export async function toggleWishlistProduct(token: string, productId: string) {
  activeToken = token;
  const store = useWishlistStore.getState();
  if (store.pendingIds.includes(productId)) return;

  store.setPending(productId, true);
  try {
    const { data } = await api.post('/wishlist', { productId }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (activeToken === token) {
      const productIds = Array.isArray(data) ? data.map((product: { _id: string }) => product._id) : [];
      useWishlistStore.getState().setProductIds(productIds);
    }
  } finally {
    useWishlistStore.getState().setPending(productId, false);
  }
}