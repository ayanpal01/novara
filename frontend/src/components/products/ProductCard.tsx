'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, Star, Heart, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';
import { useUser } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useWishlist } from '@/hooks/useWishlist';

interface OptionValue {
  label: string;
  value: string;
  hex?: string;
}

interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  category?: { name: string; slug: string } | string;
  subCategory?: string;
  images: string[];
  rating: number;
  numReviews: number;
  stock?: number;
  options?: Array<{ name: string; values: OptionValue[] }>;
  variants?: Array<{ attributes?: Record<string, string>; images?: string[]; isActive?: boolean }>;
}

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { isLoaded, isSignedIn } = useUser();
  const router = useRouter();
  const [imageError, setImageError] = useState(false);
  const { isWishlisted, isPending, toggle } = useWishlist(product._id);

  const colorOption = product.options?.find((opt) => /colou?r/i.test(opt.name));
  const sizeOption = product.options?.find((opt) => /size/i.test(opt.name));
  const [selectedColor, setSelectedColor] = useState<string | null>(colorOption?.values?.[0]?.value || null);

  const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80';

  const getColorImage = () => {
    if (!product.images || product.images.length === 0 || imageError) return PLACEHOLDER_IMAGE;
    if (selectedColor) {
      const matchedVariant = product.variants?.find((v) => {
        if (!v.attributes || !v.images?.length) return false;
        return Object.entries(v.attributes).some(
          ([k, val]) => /colou?r/i.test(k) && String(val).toLowerCase() === selectedColor.toLowerCase()
        );
      });
      if (matchedVariant?.images?.[0]) return matchedVariant.images[0];
      const idx = colorOption?.values.findIndex((v) => v.value === selectedColor) ?? -1;
      if (idx >= 0 && product.images[idx]) return product.images[idx];
    }
    return product.images[0];
  };

  const defaultImage = getColorImage();
  const hoverImage = imageError || !product.images || product.images.length < 2
    ? defaultImage
    : product.images.find((img) => img !== defaultImage) || product.images[1];

  const categoryName = product.subCategory || (product.category
    ? (typeof product.category === 'object' ? (product.category.name || 'Collection') : 'Collection')
    : 'Fashion');

  const hasDiscount = Boolean(product.compareAtPrice && product.compareAtPrice > product.price);
  const discountPercent = hasDiscount
    ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100)
    : 0;

  const isOutOfStock = product.stock === 0;

  const productHref = selectedColor
    ? `/product/${product.slug}?color=${encodeURIComponent(selectedColor)}`
    : `/product/${product.slug}`;

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoaded || !isSignedIn) {
      toast('Sign in to save items to your wishlist', { icon: '♡' });
      return;
    }
    void toggle();
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.25) }}
      className="group flex flex-col"
    >
      <Link href={productHref} className="relative block">
        <div className="relative mb-3.5 aspect-[4/5] overflow-hidden border border-[#173c31]/10 bg-[#eae6da]">
          <button
            type="button"
            onClick={toggleWishlist}
            disabled={isPending}
            className="absolute right-2.5 top-2.5 z-20 grid h-8 w-8 place-items-center bg-[#f3f1e8]/90 text-[#173c31] backdrop-blur-sm transition-colors hover:text-[#b9503e]"
            aria-label="Add to Wishlist"
          >
            <Heart size={15} className={isWishlisted ? 'fill-[#b9503e] text-[#b9503e]' : ''} strokeWidth={1.6} />
          </button>

          {hasDiscount && !isOutOfStock && (
            <div className="absolute left-2.5 top-2.5 z-20 bg-[#b9503e] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
              {discountPercent}% OFF
            </div>
          )}

          {isOutOfStock && (
            <div className="absolute left-2.5 top-2.5 z-20 bg-[#173c31] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#f6f4e9]">
              Sold Out
            </div>
          )}

          <Image
            src={defaultImage}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            onError={() => setImageError(true)}
            className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
          />

          {product.images && product.images.length > 1 && !imageError && (
            <Image
              src={hoverImage}
              alt={`${product.name} alternate view`}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
              className="object-cover object-top opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}

          <div className="absolute inset-x-0 bottom-0 z-10 flex translate-y-2 gap-2 p-2.5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={(e) => {
                e.preventDefault();
                if (!isOutOfStock) router.push(productHref);
              }}
              className={`flex flex-1 items-center justify-center gap-1.5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] shadow-sm transition-colors ${
                isOutOfStock
                  ? 'cursor-not-allowed bg-[#e7e4d8] text-[#52715d]'
                  : 'bg-[#173c31]/95 text-[#f6f4e9] backdrop-blur hover:bg-[#b9503e]'
              }`}
            >
              <ShoppingBag size={13} strokeWidth={1.6} />
              <span>{isOutOfStock ? 'Out of Stock' : 'Select Size'}</span>
            </button>
            <span className="grid h-9 w-9 shrink-0 place-items-center bg-[#f3f1e8]/95 text-[#173c31] hover:bg-[#d7e65b]">
              <ArrowUpRight size={15} />
            </span>
          </div>
        </div>
      </Link>

      <div className="flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-[#52715d]">
            {categoryName}
          </span>
          <div className="flex items-center gap-1 text-[#173c31]">
            <Star size={11} className="fill-[#173c31] text-[#173c31]" />
            <span className="text-[11px] font-semibold">{product.rating ? product.rating.toFixed(1) : '4.8'}</span>
          </div>
        </div>

        <Link href={productHref} className="truncate text-sm font-semibold text-[#193d32] transition-colors hover:text-[#b9503e] sm:text-base">
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-sm font-bold text-[#193d32] sm:text-base">₹{product.price.toLocaleString('en-IN')}</span>
          {hasDiscount && (
            <span className="text-xs text-[#52715d] line-through">₹{product.compareAtPrice?.toLocaleString('en-IN')}</span>
          )}
          {sizeOption?.values?.length ? (
            <span className="ml-auto text-[10px] uppercase tracking-[0.1em] text-[#52715d]">
              {sizeOption.values.map((v) => v.label.split(' ')[0]).slice(0, 4).join(' · ')}
            </span>
          ) : null}
        </div>

        {colorOption?.values?.length ? (
          <div className="mt-2.5 flex items-center gap-1.5">
            {colorOption.values.map((val) => {
              const active = selectedColor === val.value;
              return (
                <button
                  key={val.value}
                  type="button"
                  onMouseEnter={() => setSelectedColor(val.value)}
                  onClick={() => setSelectedColor(val.value)}
                  title={val.label}
                  aria-label={`Select ${val.label}`}
                  className={`h-4 w-4 rounded-full border transition-all ${
                    active
                      ? 'scale-110 border-[#173c31] ring-1 ring-[#173c31] ring-offset-2 ring-offset-[#f3f1e8]'
                      : 'border-[#173c31]/30 hover:scale-110'
                  }`}
                  style={{ backgroundColor: val.hex || val.value }}
                />
              );
            })}
            <span className="ml-1 text-[10px] text-[#52715d]">{colorOption.values.length} colors</span>
          </div>
        ) : null}
      </div>
    </motion.article>
  );
}
