'use client';

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Star, ShieldCheck, Truck, RefreshCcw, Sparkles, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import toast from 'react-hot-toast';
import { useCartStore } from '@/lib/store';

import ProductPrice from './ProductPrice';
import QuantitySelector from './QuantitySelector';
import ProductVariantSelector from './ProductVariantSelector';
import AddToCartSection from './AddToCartSection';
import ProductAccordion from './ProductAccordion';
import { useWishlist } from '@/hooks/useWishlist';

interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  description: string;
  shortDescription?: string;
  subCategory?: string;
  brand?: string;
  images: string[];
  stock: number;
  category?: { name: string; slug: string } | string;
  options?: Array<{ name: string; values: Array<{ label: string; value: string; hex?: string }> }>;
  variants?: Array<{
    _id: string;
    attributes: Record<string, string>;
    sku?: string;
    price?: number;
    compareAtPrice?: number;
    inventory: { quantity: number; trackInventory: boolean };
    images?: string[];
    isActive: boolean;
  }>;
  rating: number;
  numReviews: number;
}

interface ProductInfoProps {
  product: Product;
  onVariantImagesChange?: (images: string[] | null) => void;
  onColorHexChange?: (hex: string | null) => void;
}

export default function ProductInfo({ product, onVariantImagesChange, onColorHexChange }: ProductInfoProps) {
  const searchParams = useSearchParams();
  const { addItem, setIsOpen } = useCartStore();
  const { isWishlisted, isPending, toggle: toggleWishlist } = useWishlist(product._id);

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const defaults: Record<string, string> = {};
    product.options?.forEach((option) => {
      if (option.values.length) defaults[option.name] = option.values[0].value;
    });
    const requestedColor = searchParams.get('color');
    const colorOption = product.options?.find((option) => /colou?r/i.test(option.name));
    if (requestedColor && colorOption) {
      const selectedColor = colorOption.values.find(
        (value) =>
          value.value.toLowerCase() === requestedColor.toLowerCase() ||
          value.label.toLowerCase() === requestedColor.toLowerCase()
      );
      if (selectedColor) defaults[colorOption.name] = selectedColor.value;
    }
    return defaults;
  });
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const activeVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) return null;
    if (Object.keys(selectedOptions).length === 0) return null;

    return product.variants.find((variant) => {
      if (!variant.attributes) return false;
      return Object.entries(selectedOptions).every(([key, value]) => {
        const variantAttrKey = Object.keys(variant.attributes).find((k) => k.toLowerCase() === key.toLowerCase());
        return variantAttrKey && String(variant.attributes[variantAttrKey]).toLowerCase() === String(value).toLowerCase();
      });
    });
  }, [selectedOptions, product.variants]);

  useEffect(() => {
    const colorOption = product.options?.find((option) => /colou?r/i.test(option.name));
    const selectedColor = colorOption && selectedOptions[colorOption.name];
    const selectedColorObj = colorOption?.values.find((value) => value.value === selectedColor);
    onColorHexChange?.(selectedColorObj?.hex || null);

    const primaryVariantImg = activeVariant?.images?.[0];
    if (primaryVariantImg) {
      const merged = [primaryVariantImg, ...product.images.filter((img) => img !== primaryVariantImg)];
      onVariantImagesChange?.(merged);
      return;
    }

    const colorIndex = colorOption?.values.findIndex((value) => value.value === selectedColor) ?? -1;
    const colorImage = colorIndex >= 0 ? product.images[colorIndex] : undefined;
    if (colorImage) {
      const merged = [colorImage, ...product.images.filter((img) => img !== colorImage)];
      onVariantImagesChange?.(merged);
    } else {
      onVariantImagesChange?.(null);
    }
  }, [activeVariant, onColorHexChange, onVariantImagesChange, product.images, product.options, selectedOptions]);

  const currentStock = activeVariant
    ? activeVariant.isActive
      ? activeVariant.inventory.quantity
      : 0
    : product.stock;

  const isOutOfStock = currentStock === 0;
  const displayPrice = activeVariant?.price || product.price;
  const displayComparePrice = activeVariant?.compareAtPrice || product.compareAtPrice;

  const getIsAvailable = (optionName: string, value: string) => {
    if (!product.variants || product.variants.length === 0) return true;
    const hasAnyAttributes = product.variants.some((v) => v.attributes && Object.keys(v.attributes).length > 0);
    if (!hasAnyAttributes) return true;

    return product.variants.some((variant) => {
      if (!variant.attributes) return false;
      const variantAttrKey = Object.keys(variant.attributes).find((k) => k.toLowerCase() === optionName.toLowerCase());
      if (variantAttrKey && String(variant.attributes[variantAttrKey]).toLowerCase() === String(value).toLowerCase()) {
        return variant.isActive && (variant.inventory?.quantity > 0 || !variant.inventory);
      }
      return false;
    });
  };

  const handleSelectOption = (name: string, value: string) => {
    setSelectedOptions((prev) => ({ ...prev, [name]: value }));
    setQuantity(1);
  };

  const handleAddToCart = () => {
    if (product.options && product.options.length > 0) {
      const missingOptions = product.options.filter((opt) => !selectedOptions[opt.name]);
      if (missingOptions.length > 0) {
        toast.error(`Please select ${missingOptions.map((o) => o.name).join(', ')}`);
        return;
      }
    }

    if (isOutOfStock) {
      toast.error('This item is currently out of stock');
      return;
    }

    setIsAdding(true);

    setTimeout(() => {
      addItem({
        _id: product._id,
        name: product.name,
        slug: product.slug,
        price: displayPrice,
        compareAtPrice: displayComparePrice,
        image: activeVariant?.images?.[0] || product.images?.[0] || '',
        size: selectedOptions['Size'] || selectedOptions['size'] || '',
        color:
          selectedOptions['Color'] ||
          selectedOptions['color'] ||
          selectedOptions['Colour'] ||
          selectedOptions['colour'] ||
          '',
        variant: activeVariant
          ? {
              _id: activeVariant._id,
              sku: activeVariant.sku,
              attributes: activeVariant.attributes,
            }
          : undefined,
        qty: quantity,
        stock: currentStock,
      });

      setIsAdding(false);
      setIsAdded(true);
      toast.success('Added to your bag!');
      setIsOpen(true);

      setTimeout(() => setIsAdded(false), 1800);
    }, 350);
  };

  const categoryName = product.category
    ? typeof product.category === 'object'
      ? product.category.name || 'Collection'
      : 'Category'
    : 'Collection';

  let buttonText = 'Add to Bag';
  if (product.options?.some((opt) => !selectedOptions[opt.name])) {
    const missing = product.options.find((opt) => !selectedOptions[opt.name])?.name;
    buttonText = `Select ${missing}`;
  } else if (isOutOfStock) {
    buttonText = 'Out of Stock';
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col lg:sticky lg:top-24 h-fit pb-12 lg:pb-0"
    >
      <div className="flex flex-wrap items-center gap-2.5 mb-3">
        <span className="inline-flex items-center gap-1.5 border border-[#173c31]/15 bg-white/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#52715d]">
          <Sparkles size={11} className="text-[#b9503e]" /> {categoryName}
          {product.subCategory ? ` · ${product.subCategory}` : ''}
        </span>
        {currentStock > 0 && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2a5c45]">
            <CheckCircle2 size={12} /> Ready to ship
          </span>
        )}
      </div>

      <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal mb-4 tracking-tight text-[#173c31] leading-[1.06]">
        {product.name}
      </h1>

      <div
        className="flex items-center gap-4 mb-6 cursor-pointer group w-fit"
        onClick={() => {
          document.getElementById('reviews-section')?.scrollIntoView({ behavior: 'smooth' });
        }}
      >
        <div className="flex items-center gap-1.5 bg-[#eae6da] px-2.5 py-1 text-[#173c31]">
          <Star size={14} className="fill-[#173c31] text-[#173c31]" />
          <span className="text-xs font-bold">{product.rating ? product.rating.toFixed(1) : '4.8'}</span>
        </div>
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#52715d] underline-offset-4 group-hover:text-[#173c31] group-hover:underline transition-all">
          {product.numReviews || 0} Verified Reviews
        </span>
        {activeVariant?.sku && (
          <span className="text-[11px] font-mono text-[#52715d]/80">SKU: {activeVariant.sku}</span>
        )}
      </div>

      <div className="mb-6">
        <ProductPrice price={displayPrice} compareAtPrice={displayComparePrice} />
      </div>

      <p className="text-[#52715d] text-sm sm:text-base leading-relaxed mb-8 max-w-xl border-l-2 border-[#b9503e]/40 pl-4">
        {product.description}
      </p>

      {/* Dynamic Options */}
      {product.options && product.options.length > 0 && (
        <div className="mb-7 p-5 bg-white/60 border border-[#173c31]/12 backdrop-blur-sm">
          <ProductVariantSelector
            options={product.options}
            selectedOptions={selectedOptions}
            onSelectOption={handleSelectOption}
            getIsAvailable={getIsAvailable}
          />
        </div>
      )}

      {/* Stock Warning */}
      <AnimatePresence mode="wait">
        {currentStock > 0 && currentStock <= 6 && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-4 text-xs font-bold uppercase tracking-[0.12em] text-[#b9503e] flex items-center gap-2"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#b9503e] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#b9503e]" />
            </span>
            Only {currentStock} left in this combination — order soon
          </motion.p>
        )}
      </AnimatePresence>

      {/* Purchase Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8 items-start sm:items-stretch">
        <QuantitySelector
          quantity={quantity}
          setQuantity={setQuantity}
          max={currentStock || 1}
          disabled={isOutOfStock}
        />

        <div className="flex-1 w-full">
          <AddToCartSection
            onAdd={handleAddToCart}
            isAdding={isAdding}
            isAdded={isAdded}
            disabled={isOutOfStock}
            buttonText={buttonText}
            isWishlisted={isWishlisted}
            onToggleWishlist={() => { if (!isPending) void toggleWishlist(); }}
          />
        </div>
      </div>

      {/* Animated Trust Grid */}
      <div className="grid grid-cols-3 gap-2.5 mb-8">
        {[
          { icon: Truck, title: 'Free Shipping', sub: 'Orders over ₹999' },
          { icon: RefreshCcw, title: '7-Day Exchange', sub: 'Hassle-free returns' },
          { icon: ShieldCheck, title: 'Payment', sub: 'Cash on Delivery' },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.25 + idx * 0.08 }}
              className="border border-[#173c31]/12 bg-white/55 p-3 text-center"
            >
              <Icon size={16} className="mx-auto mb-1.5 text-[#173c31]" strokeWidth={1.6} />
              <p className="text-[11px] font-semibold text-[#173c31]">{item.title}</p>
              <p className="text-[10px] text-[#52715d]">{item.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Details Accordion */}
      <ProductAccordion description={product.description} />
    </motion.div>
  );
}
