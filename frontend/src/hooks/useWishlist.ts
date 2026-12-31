import { useEffect } from 'react';
import { useAuth, useUser } from '@/contexts/AuthContext';
import { clearWishlist, loadWishlist, toggleWishlistProduct, useWishlistStore } from '@/lib/wishlist';
import toast from 'react-hot-toast';

export function useWishlist(productId: string) {
  const { getToken } = useAuth();
  const { isLoaded, isSignedIn } = useUser();
  const isWishlisted = useWishlistStore((state) => state.productIds.includes(productId));
  const isPending = useWishlistStore((state) => state.pendingIds.includes(productId));

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      if (isLoaded && !isSignedIn) {
        clearWishlist();
      }
      return;
    }
    getToken().then((token) => token ? loadWishlist(token) : undefined).catch((error) => {
      console.error('Failed to load wishlist state', error);
    });
  }, [getToken, isLoaded, isSignedIn]);

  const toggle = async () => {
    if (!isLoaded || !isSignedIn) {
      toast('Sign in to save items to your wishlist', { icon: '♡' });
      return;
    }

    try {
      const token = await getToken();
      if (!token) throw new Error('Authentication token is unavailable');
      await toggleWishlistProduct(token, productId);
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
    } catch (error) {
      console.error('Failed to update wishlist', error);
      toast.error('Could not update wishlist. Please try again.');
    }
  };

  return { isWishlisted, isPending, toggle };
}