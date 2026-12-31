'use client';

import Link from 'next/link';

interface ShopHeaderProps {
  totalProducts: number;
  category?: string;
}

export default function ShopHeader({ totalProducts, category }: ShopHeaderProps) {
  return (
    <div className="flex items-center justify-between pt-4 pb-3">
      <nav className="text-[11px] text-[#52715d] uppercase tracking-[0.16em] font-semibold flex items-center gap-2">
        <Link href="/" className="hover:text-[#173c31] transition-colors">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#173c31] transition-colors">Shop</Link>
        {category && (
          <>
            <span>/</span>
            <span className="text-[#173c31] capitalize">{category.replace(/-/g, ' ')}</span>
          </>
        )}
      </nav>
      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#52715d]">
        {totalProducts} {totalProducts === 1 ? 'piece' : 'pieces'}
      </div>
    </div>
  );
}
