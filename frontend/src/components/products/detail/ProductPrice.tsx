'use client';

import { motion } from 'motion/react';

interface ProductPriceProps {
  price: number;
  compareAtPrice?: number;
}

export default function ProductPrice({ price, compareAtPrice }: ProductPriceProps) {
  const hasDiscount = Boolean(compareAtPrice && compareAtPrice > price);
  const savings = hasDiscount ? compareAtPrice! - price : 0;
  const discountPercent = hasDiscount
    ? Math.round((savings / compareAtPrice!) * 100)
    : 0;

  return (
    <motion.div
      key={`${price}-${compareAtPrice}`}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-wrap items-center gap-3.5"
    >
      <span className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#173c31]">
        ₹{price.toLocaleString('en-IN')}
      </span>
      {hasDiscount && (
        <>
          <span className="text-lg text-[#52715d] line-through decoration-[#52715d]/60">
            ₹{compareAtPrice?.toLocaleString('en-IN')}
          </span>
          <span className="bg-[#b9503e] px-2.5 py-1 text-[11px] font-bold tracking-[0.14em] uppercase text-white">
            {discountPercent}% OFF
          </span>
          <span className="text-xs font-medium text-[#52715d]">
            Save ₹{savings.toLocaleString('en-IN')}
          </span>
        </>
      )}
    </motion.div>
  );
}
