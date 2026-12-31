'use client';

import { useState } from 'react';
import { Check, Ruler } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface OptionValue {
  label: string;
  value: string;
  hex?: string;
}

interface Option {
  name: string;
  values: OptionValue[];
}

interface ProductVariantSelectorProps {
  options: Option[];
  selectedOptions: Record<string, string>;
  onSelectOption: (optionName: string, value: string) => void;
  getIsAvailable: (optionName: string, value: string) => boolean;
}

const LIGHT_HEXES = new Set([
  '#ffffff', '#fff', '#f5f4ef', '#f7f6f2', '#f8f7f3', '#f3f2ee',
  '#f1ede0', '#f4f4f0', '#efe6cf', '#efece6', '#e5dec9', '#e8dfc8'
]);

export default function ProductVariantSelector({
  options,
  selectedOptions,
  onSelectOption,
  getIsAvailable
}: ProductVariantSelectorProps) {
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  if (!options || options.length === 0) return null;

  return (
    <>
      <div className="space-y-6">
        {options.map((option) => {
          const isColor = option.name.toLowerCase() === 'color' || option.name.toLowerCase() === 'colour';
          const selectedValueObj = option.values.find((v) => v.value === selectedOptions[option.name]);

          return (
            <div key={option.name}>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#52715d]">
                  {option.name}: <span className="text-[#173c31] font-bold">{selectedValueObj?.label || ''}</span>
                </h3>
                {option.name.toLowerCase() === 'size' && (
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-4 text-[#52715d] hover:text-[#b9503e] transition-colors"
                  >
                    <Ruler size={13} /> Size Guide
                  </button>
                )}
              </div>

              {isColor ? (
                <div className="flex flex-wrap gap-3.5">
                  {option.values.map((val) => {
                    const selected = selectedOptions[option.name] === val.value;
                    const available = getIsAvailable(option.name, val.value);
                    const isLight = Boolean(val.hex && LIGHT_HEXES.has(val.hex.toLowerCase()));

                    return (
                      <div key={val.value} className="flex flex-col items-center gap-1.5">
                        <motion.button
                          type="button"
                          whileHover={available ? { scale: 1.1 } : undefined}
                          whileTap={available ? { scale: 0.92 } : undefined}
                          onClick={() => onSelectOption(option.name, val.value)}
                          disabled={!available}
                          className={cn(
                            'relative w-11 h-11 rounded-full flex items-center justify-center transition-opacity',
                            !available && 'opacity-35 cursor-not-allowed'
                          )}
                          title={val.label}
                          aria-label={`Select color ${val.label}`}
                        >
                          {selected && (
                            <motion.span
                              layoutId="active-color-halo"
                              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                              className="absolute inset-0 rounded-full border-2 border-[#173c31]"
                            />
                          )}
                          <span
                            className="relative z-10 w-8.5 h-8.5 rounded-full border border-black/15 flex items-center justify-center shadow-inner"
                            style={{ backgroundColor: val.hex || val.value.toLowerCase() }}
                          >
                            {selected && (
                              <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                              >
                                <Check size={14} className={isLight ? 'text-[#173c31]' : 'text-white'} />
                              </motion.span>
                            )}
                          </span>
                          {!available && (
                            <div className="absolute inset-0 flex items-center justify-center rotate-45 z-20">
                              <div className="w-full h-px bg-[#173c31]/60" />
                            </div>
                          )}
                        </motion.button>
                        <span className={cn('text-[10px] uppercase font-semibold tracking-wider', selected ? 'text-[#173c31]' : 'text-[#52715d]')}>
                          {val.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {option.values.map((val) => {
                    const selected = selectedOptions[option.name] === val.value;
                    const available = getIsAvailable(option.name, val.value);

                    return (
                      <motion.button
                        type="button"
                        key={val.value}
                        whileHover={available ? { y: -1 } : undefined}
                        whileTap={available ? { scale: 0.96 } : undefined}
                        disabled={!available}
                        onClick={() => onSelectOption(option.name, val.value)}
                        className={cn(
                          'relative min-w-[3.5rem] px-4 py-2.5 text-xs font-semibold border transition-colors overflow-hidden uppercase tracking-wider',
                          selected
                            ? 'border-[#173c31] text-[#f6f4e9]'
                            : 'border-[#173c31]/25 bg-white/75 text-[#173c31] hover:border-[#173c31]',
                          !available && 'opacity-40 cursor-not-allowed bg-muted/50'
                        )}
                      >
                        {selected && (
                          <motion.span
                            layoutId={`active-size-bg-${option.name}`}
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 bg-[#173c31]"
                          />
                        )}
                        <span className="relative z-10">{val.label}</span>
                        {!available && (
                          <div className="absolute inset-0 flex items-center justify-center z-20">
                            <div className="w-full h-px bg-[#173c31]/25 -rotate-45 scale-150" />
                          </div>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Dialog open={sizeGuideOpen} onOpenChange={setSizeGuideOpen}>
        <DialogContent className="bg-[#f3f1e8] text-[#193d32] max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl font-normal">Size & Measurement Guide</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 text-sm">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#52715d] mb-2">T-Shirts & Shirts (inches)</h4>
              <div className="grid grid-cols-4 border border-[#173c31]/15 text-xs">
                <div className="bg-[#173c31]/8 p-2 font-semibold">Size</div>
                <div className="bg-[#173c31]/8 p-2 font-semibold">Chest</div>
                <div className="bg-[#173c31]/8 p-2 font-semibold">Shoulder</div>
                <div className="bg-[#173c31]/8 p-2 font-semibold">Length</div>
                <div className="p-2 border-t border-[#173c31]/10">S</div><div className="p-2 border-t border-[#173c31]/10">38–40</div><div className="p-2 border-t border-[#173c31]/10">17.5</div><div className="p-2 border-t border-[#173c31]/10">27.5</div>
                <div className="p-2 border-t border-[#173c31]/10">M</div><div className="p-2 border-t border-[#173c31]/10">40–42</div><div className="p-2 border-t border-[#173c31]/10">18.2</div><div className="p-2 border-t border-[#173c31]/10">28.5</div>
                <div className="p-2 border-t border-[#173c31]/10">L</div><div className="p-2 border-t border-[#173c31]/10">42–44</div><div className="p-2 border-t border-[#173c31]/10">19.0</div><div className="p-2 border-t border-[#173c31]/10">29.5</div>
                <div className="p-2 border-t border-[#173c31]/10">XL</div><div className="p-2 border-t border-[#173c31]/10">44–46</div><div className="p-2 border-t border-[#173c31]/10">19.8</div><div className="p-2 border-t border-[#173c31]/10">30.5</div>
              </div>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#52715d] mb-2">Jeans Waist Sizes & Sari Drapes</h4>
              <p className="text-xs text-[#52715d] leading-relaxed">
                Denim sizes 30, 32, 34, and 36 correspond to waist measurements in inches with a 31.5-inch standard inseam.
                Saris are offered in 5.5m (Classic), 6.0m (Long Drape), and 6.3m (includes 0.8m unstitched blouse fabric).
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
