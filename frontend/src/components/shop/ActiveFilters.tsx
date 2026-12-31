'use client';

import { X } from 'lucide-react';

interface ActiveFiltersProps {
  category: string;
  minPrice: string;
  maxPrice: string;
  searchQuery: string;
  selectedSize?: string;
  featuredOnly?: boolean;
  inStockOnly?: boolean;
  onClearCategory: () => void;
  onClearPrice: () => void;
  onClearSearch: () => void;
  onClearSize?: () => void;
  onClearFeatured?: () => void;
  onClearInStock?: () => void;
  onClearAll: () => void;
}

export default function ActiveFilters({
  category,
  minPrice,
  maxPrice,
  searchQuery,
  selectedSize,
  featuredOnly,
  inStockOnly,
  onClearCategory,
  onClearPrice,
  onClearSearch,
  onClearSize,
  onClearFeatured,
  onClearInStock,
  onClearAll
}: ActiveFiltersProps) {
  const hasFilters = category || minPrice || maxPrice || searchQuery || selectedSize || featuredOnly || inStockOnly;

  if (!hasFilters) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 mb-6">
      <span className="text-[11px] text-[#52715d] font-semibold uppercase tracking-[0.14em] mr-1">
        Active:
      </span>

      {category && (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#eae6da] border border-[#173c31]/15 text-[#173c31] text-xs font-medium">
          <span className="capitalize">{category}</span>
          <button type="button" onClick={onClearCategory} className="hover:text-[#b9503e]"><X size={12} /></button>
        </span>
      )}

      {featuredOnly && onClearFeatured && (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#eae6da] border border-[#173c31]/15 text-[#173c31] text-xs font-medium">
          <span>Featured</span>
          <button type="button" onClick={onClearFeatured} className="hover:text-[#b9503e]"><X size={12} /></button>
        </span>
      )}

      {selectedSize && onClearSize && (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#eae6da] border border-[#173c31]/15 text-[#173c31] text-xs font-medium">
          <span className="uppercase">Size: {selectedSize}</span>
          <button type="button" onClick={onClearSize} className="hover:text-[#b9503e]"><X size={12} /></button>
        </span>
      )}

      {(minPrice || maxPrice) && (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#eae6da] border border-[#173c31]/15 text-[#173c31] text-xs font-medium">
          <span>₹{minPrice || '0'} – {maxPrice ? `₹${maxPrice}` : 'Max'}</span>
          <button type="button" onClick={onClearPrice} className="hover:text-[#b9503e]"><X size={12} /></button>
        </span>
      )}

      {inStockOnly && onClearInStock && (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#eae6da] border border-[#173c31]/15 text-[#173c31] text-xs font-medium">
          <span>In Stock</span>
          <button type="button" onClick={onClearInStock} className="hover:text-[#b9503e]"><X size={12} /></button>
        </span>
      )}

      {searchQuery && (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#eae6da] border border-[#173c31]/15 text-[#173c31] text-xs font-medium">
          <span>&ldquo;{searchQuery}&rdquo;</span>
          <button type="button" onClick={onClearSearch} className="hover:text-[#b9503e]"><X size={12} /></button>
        </span>
      )}

      <button
        type="button"
        onClick={onClearAll}
        className="text-xs font-semibold text-[#52715d] hover:text-[#b9503e] uppercase tracking-[0.14em] transition-colors ml-2 border-b border-transparent hover:border-[#b9503e]"
      >
        Clear All
      </button>
    </div>
  );
}
