'use client';

interface FilterSidebarProps {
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

export default function FilterSidebar({
  minPrice,
  maxPrice,
  setMinPrice,
  setMaxPrice,
  selectedSize,
  setSelectedSize,
  onClearFilters,
  hasFilters
}: FilterSidebarProps) {
  return (
    <aside className="w-60 shrink-0 hidden lg:block sticky top-24 h-[calc(100vh-8rem)] overflow-y-auto pr-5">
      <div className="space-y-8">
        {/* Price Range */}
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#52715d] mb-3.5">
            Price Range
          </h3>
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#52715d] text-xs">₹</span>
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full pl-6 pr-2 py-2 bg-white/70 border border-[#173c31]/20 focus:border-[#173c31] focus:outline-none text-sm text-[#173c31]"
              />
            </div>
            <span className="text-[#52715d]">–</span>
            <div className="relative flex-1">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#52715d] text-xs">₹</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full pl-6 pr-2 py-2 bg-white/70 border border-[#173c31]/20 focus:border-[#173c31] focus:outline-none text-sm text-[#173c31]"
              />
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {[
              { label: 'Under ₹1k', min: '', max: '1000' },
              { label: '₹1k–₹2.5k', min: '1000', max: '2500' },
              { label: '₹2.5k+', min: '2500', max: '' },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setMinPrice(preset.min);
                  setMaxPrice(preset.max);
                }}
                className="border border-[#173c31]/20 bg-white/50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#173c31] hover:bg-[#173c31] hover:text-white transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Size */}
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#52715d] mb-3.5">
            Size
          </h3>
          <div className="grid grid-cols-4 gap-2">
            {SIZE_OPTIONS.map((sz) => {
              const active = selectedSize.toLowerCase() === sz.toLowerCase();
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(active ? '' : sz.toLowerCase())}
                  className={`py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                    active
                      ? 'border-[#173c31] bg-[#173c31] text-[#f6f4e9]'
                      : 'border-[#173c31]/20 bg-white/60 text-[#173c31] hover:border-[#173c31]'
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clear Filters */}
        {hasFilters && (
          <div className="pt-4 border-t border-[#173c31]/15">
            <button
              type="button"
              onClick={onClearFilters}
              className="w-full py-2.5 border border-[#173c31]/25 bg-white/60 text-[#173c31] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#173c31] hover:text-white transition-colors"
            >
              Clear Price & Size
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
