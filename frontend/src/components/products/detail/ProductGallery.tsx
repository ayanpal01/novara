'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { Maximize2, ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogClose } from '@/components/ui/dialog';

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export default function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imageError, setImageError] = useState<Record<number, boolean>>({});

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePosition({ x, y });
  };

  const defaultImage = 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80';
  const displayImages = images?.length > 0 ? images : [defaultImage];

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % displayImages.length);
  };

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIndex((prev) => (prev - 1 + displayImages.length) % displayImages.length);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col-reverse md:flex-row gap-4 lg:gap-6 h-full"
      >
        {/* Thumbnails (Bottom row on mobile, vertical rail on desktop) */}
        <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto md:max-h-[760px] md:w-24 shrink-0 pb-1 md:pb-0 md:pr-1 showroom-rail">
          {displayImages.map((img, i) => {
            const isActive = activeIndex === i;
            return (
              <motion.button
                key={`${img}-${i}`}
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setActiveIndex(i)}
                className={cn(
                  'relative w-20 md:w-full aspect-[3/4] shrink-0 overflow-hidden bg-[#eae6da] transition-opacity',
                  isActive ? 'opacity-100' : 'opacity-65 hover:opacity-100'
                )}
                aria-label={`View image ${i + 1} of ${productName}`}
              >
                <img
                  src={imageError[i] ? defaultImage : img}
                  alt={`${productName} thumbnail ${i + 1}`}
                  onError={() => setImageError((prev) => ({ ...prev, [i]: true }))}
                  className="w-full h-full object-cover object-top"
                />
                {isActive && (
                  <motion.div
                    layoutId="active-thumb-indicator"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 border-2 border-[#173c31] pointer-events-none"
                  />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Main Image Stage */}
        <div className="relative flex-1 group">
          <div
            className="relative w-full aspect-[4/5] md:aspect-[4/5] lg:aspect-[3/4] bg-[#eae6da] border border-[#173c31]/12 overflow-hidden cursor-zoom-in shadow-[0_28px_64px_-32px_rgba(23,60,49,0.32)]"
            onMouseEnter={() => setIsZoomed(true)}
            onMouseLeave={() => setIsZoomed(false)}
            onMouseMove={handleMouseMove}
            onClick={() => setIsModalOpen(true)}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={`${displayImages[activeIndex]}-${activeIndex}`}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.015 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 w-full h-full"
              >
                <img
                  src={imageError[activeIndex] ? defaultImage : displayImages[activeIndex]}
                  alt={productName}
                  onError={() => setImageError((prev) => ({ ...prev, [activeIndex]: true }))}
                  className={cn(
                    'w-full h-full object-cover object-top transition-transform duration-200 ease-out',
                    isZoomed ? 'scale-[1.85]' : 'scale-100'
                  )}
                  style={
                    isZoomed
                      ? { transformOrigin: `${mousePosition.x}% ${mousePosition.y}%` }
                      : { transformOrigin: 'center center' }
                  }
                />
              </motion.div>
            </AnimatePresence>

            {/* Floating Counter & Zoom Hint */}
            <div className="pointer-events-none absolute left-4 top-4 z-10 flex items-center gap-2">
              <span className="bg-[#f3f1e8]/90 backdrop-blur-md px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#173c31] border border-[#173c31]/10">
                {String(activeIndex + 1).padStart(2, '0')} / {String(displayImages.length).padStart(2, '0')}
              </span>
            </div>

            <div className="pointer-events-none absolute bottom-4 left-4 z-10 hidden md:flex items-center gap-1.5 bg-[#173c31]/80 backdrop-blur-md px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f6f4e9] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <ZoomIn size={12} /> Hover to inspect · Click to expand
            </div>

            {/* Expand Button */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              className="absolute top-4 right-4 w-10 h-10 bg-[#f3f1e8]/90 backdrop-blur-md flex items-center justify-center text-[#173c31] border border-[#173c31]/15 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#d7e65b] z-10 hidden md:flex"
              onClick={(e) => {
                e.stopPropagation();
                setIsModalOpen(true);
              }}
              aria-label="Open fullscreen gallery"
            >
              <Maximize2 size={16} />
            </motion.button>

            {/* Navigation Arrows */}
            {displayImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#f3f1e8]/90 backdrop-blur-md border border-[#173c31]/15 flex items-center justify-center text-[#173c31] shadow-sm z-10 md:opacity-0 md:group-hover:opacity-100 transition-all hover:bg-[#173c31] hover:text-white"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#f3f1e8]/90 backdrop-blur-md border border-[#173c31]/15 flex items-center justify-center text-[#173c31] shadow-sm z-10 md:opacity-0 md:group-hover:opacity-100 transition-all hover:bg-[#173c31] hover:text-white"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>
        </div>
      </motion.div>

      {/* Fullscreen Lightbox Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-[100vw] max-h-[100vh] w-screen h-screen p-0 m-0 rounded-none border-none bg-[#173c31]/95 backdrop-blur-md z-[100]">
          <DialogTitle className="sr-only">Product Image Gallery</DialogTitle>
          <div className="relative w-full h-full flex items-center justify-center p-4 md:p-12">
            <DialogClose className="absolute top-6 right-6 w-12 h-12 bg-[#f3f1e8] rounded-full flex items-center justify-center text-[#173c31] hover:bg-[#d7e65b] transition-colors z-50">
              <X size={22} />
            </DialogClose>

            <AnimatePresence mode="wait">
              <motion.img
                key={activeIndex}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                src={imageError[activeIndex] ? defaultImage : displayImages[activeIndex]}
                alt={productName}
                className="max-w-full max-h-[85vh] object-contain shadow-2xl"
              />
            </AnimatePresence>

            {displayImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous image"
                  className="absolute left-4 md:left-10 top-1/2 -translate-y-1/2 w-12 h-12 bg-[#f3f1e8]/90 rounded-full flex items-center justify-center text-[#173c31] hover:bg-[#d7e65b] transition-colors z-10"
                >
                  <ChevronLeft size={26} strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next image"
                  className="absolute right-4 md:right-10 top-1/2 -translate-y-1/2 w-12 h-12 bg-[#f3f1e8]/90 rounded-full flex items-center justify-center text-[#173c31] hover:bg-[#d7e65b] transition-colors z-10"
                >
                  <ChevronRight size={26} strokeWidth={1.6} />
                </button>
              </>
            )}

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2.5 px-5 py-2.5 bg-[#f3f1e8]/90 backdrop-blur rounded-full">
              {displayImages.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  className={cn(
                    'h-2 rounded-full transition-all duration-300',
                    activeIndex === i ? 'w-6 bg-[#173c31]' : 'w-2 bg-[#173c31]/30 hover:bg-[#173c31]/60'
                  )}
                  aria-label={`Select image ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
