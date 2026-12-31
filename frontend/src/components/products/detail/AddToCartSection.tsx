'use client';

import { ShoppingBag, Check, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useUser } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';

interface AddToCartSectionProps {
  onAdd: () => void;
  isAdding: boolean;
  isAdded: boolean;
  disabled: boolean;
  buttonText: string;
  isWishlisted?: boolean;
  onToggleWishlist?: () => void;
}

export default function AddToCartSection({
  onAdd,
  isAdding,
  isAdded,
  disabled,
  buttonText,
  isWishlisted,
  onToggleWishlist
}: AddToCartSectionProps) {
  const { isLoaded, isSignedIn } = useUser();

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isLoaded || !isSignedIn) {
      toast('Sign in to save items to your wishlist', { icon: '♡' });
      return;
    }
    onToggleWishlist?.();
  };

  return (
    <div className="flex gap-3">
      <motion.button
        type="button"
        whileHover={disabled ? undefined : { scale: 1.01 }}
        whileTap={disabled ? undefined : { scale: 0.97 }}
        onClick={onAdd}
        disabled={disabled || isAdding || isAdded}
        className={`relative flex-1 h-14 px-6 text-xs font-bold uppercase tracking-[0.18em] overflow-hidden transition-colors flex items-center justify-center group ${
          disabled
            ? 'bg-[#e7e4d8] text-[#52715d] cursor-not-allowed'
            : isAdded
              ? 'bg-[#2a5c45] text-[#f6f4e9]'
              : 'bg-[#173c31] text-[#f6f4e9] hover:bg-[#b9503e]'
        }`}
      >
        {/* Subtle shimmer sweep on hover */}
        {!disabled && !isAdded && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-full w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-[350%]"
          />
        )}

        <AnimatePresence mode="wait">
          {isAdding ? (
            <motion.div
              key="adding"
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-center gap-2"
            >
              <div className="h-4 w-4 rounded-full border-2 border-[#f6f4e9] border-t-transparent animate-spin" />
              Adding to Bag...
            </motion.div>
          ) : isAdded ? (
            <motion.div
              key="added"
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className="flex items-center justify-center gap-2 text-[#d7e65b]"
            >
              <Check size={17} /> Added to Bag
            </motion.div>
          ) : (
            <motion.div
              key="default"
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-center gap-2.5"
            >
              <ShoppingBag size={16} className="transition-transform group-hover:-translate-y-0.5" />
              <span>{buttonText}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.9 }}
        onClick={handleWishlist}
        aria-label="Add to Wishlist"
        className="h-14 w-14 shrink-0 border border-[#173c31]/25 bg-white/75 flex items-center justify-center text-[#173c31] hover:border-[#b9503e] hover:text-[#b9503e] transition-colors"
      >
        <Heart
          size={19}
          className={isWishlisted ? 'fill-[#b9503e] text-[#b9503e]' : ''}
          strokeWidth={isWishlisted ? 2 : 1.5}
        />
      </motion.button>
    </div>
  );
}
