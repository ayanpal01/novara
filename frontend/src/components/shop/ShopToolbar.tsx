'use client';

import { Search, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ShopToolbarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sort: string;
  setSort: (sort: string) => void;
  onOpenMobileFilters: () => void;
}

export default function ShopToolbar({
  searchQuery,
  setSearchQuery,
  sort,
  setSort,
  onOpenMobileFilters
}: ShopToolbarProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-3 border-y border-[#173c31]/15 mb-6">
      <div className="flex-1 min-w-0">
        <div className="relative w-full sm:max-w-xs shrink-0">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#52715d]" />
          <input
            type="text"
            placeholder="Search pieces, fabrics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white/70 border border-[#173c31]/20 focus:border-[#173c31] focus:outline-none text-sm text-[#173c31] placeholder:text-[#52715d]/70 transition-colors"
          />
        </div>

      </div>

      <div className="flex items-center justify-end gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-[0.12em] text-[#52715d] hidden sm:inline">Sort:</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-white/60 border border-[#173c31]/20 px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#173c31] outline-none cursor-pointer"
          >
            <option value="-createdAt">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="-rating">Highest Rated</option>
          </select>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onOpenMobileFilters}
          className="flex items-center gap-2 border-[#173c31]/25 text-xs font-semibold uppercase tracking-widest lg:hidden"
        >
          <SlidersHorizontal size={14} /> Filters
        </Button>
      </div>
    </div>
  );
}
