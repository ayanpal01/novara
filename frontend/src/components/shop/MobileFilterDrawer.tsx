'use client';

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';

interface MobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  minPrice: string;
  maxPrice: string;
  setMinPrice: (val: string) => void;
  setMaxPrice: (val: string) => void;
  selectedSize: string;
  setSelectedSize: (val: string) => void;
  onClearFilters: () => void;
  hasFilters: boolean;
}

const SIZE_OPTIONS = ['S', 'M', 'L', 'XL', '30', '32', '34', '36'];

export default function MobileFilterDrawer({
  isOpen,
  onClose,
  minPrice,
  maxPrice,
  setMinPrice,
  setMaxPrice,
  selectedSize,
  setSelectedSize,
  onClearFilters,
  hasFilters
}: MobileFilterDrawerProps) {
  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="bottom" className="h-[80vh] rounded-t-2xl flex flex-col p-0 bg-[#f3f1e8] text-[#193d32]">
        <SheetHeader className="px-6 py-4 border-b border-[#173c31]/15 flex flex-row items-center justify-between sticky top-0 bg-[#f3f1e8] z-10">
          <SheetTitle className="font-serif text-2xl font-normal m-0">Price & Size</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#52715d] mb-3.5">Price Range</h3>
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#52715d] text-sm">₹</span>
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full pl-7 pr-3 py-3 bg-white/80 border border-[#173c31]/20 focus:border-[#173c31] focus:outline-none text-sm"
                />
              </div>
              <span className="text-[#52715d]">–</span>
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#52715d] text-sm">₹</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full pl-7 pr-3 py-3 bg-white/80 border border-[#173c31]/20 focus:border-[#173c31] focus:outline-none text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#52715d] mb-3.5">Size</h3>
            <div className="grid grid-cols-4 gap-2.5">
              {SIZE_OPTIONS.map((sz) => {
                const active = selectedSize.toLowerCase() === sz.toLowerCase();
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(active ? '' : sz.toLowerCase())}
                    className={`py-2.5 text-xs font-semibold uppercase border transition-colors ${
                      active
                        ? 'border-[#173c31] bg-[#173c31] text-white'
                        : 'border-[#173c31]/20 bg-white/70 text-[#173c31]'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        <div className="p-4 border-t border-[#173c31]/15 bg-[#f3f1e8] grid grid-cols-2 gap-4 pb-8">
          <Button
            variant="outline"
            className="w-full py-6 rounded-none border-[#173c31]/25 font-semibold uppercase tracking-widest text-xs"
            onClick={onClearFilters}
            disabled={!hasFilters}
          >
            Clear Price & Size
          </Button>
          <Button
            className="w-full py-6 rounded-none bg-[#173c31] text-white font-semibold uppercase tracking-widest text-xs hover:bg-[#b9503e]"
            onClick={onClose}
          >
            Show Results
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
