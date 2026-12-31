'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowLeft, ArrowRight, RotateCw } from 'lucide-react';
import { AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react';
import api from '@/lib/axios';

interface ShowroomProduct {
  _id: string;
  name: string;
  slug: string;
  price: number;
  images?: string[];
  colors?: string[];
  sizes?: { size?: string; color?: string }[];
  variants?: { attributes?: Record<string, string>; stock?: number }[];
  category?: { name: string } | string;
}

const FALLBACK_PRODUCT: ShowroomProduct = {
  _id: 'ayan-studio-tee',
  name: 'The everyday tee',
  slug: '',
  price: 799,
  images: [
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=85&w=1200&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?q=85&w=1200&auto=format&fit=crop',
  ],
  colors: ['Ivory', 'Forest', 'Ink'],
  sizes: [{ size: 'S' }, { size: 'M' }, { size: 'L' }, { size: 'XL' }],
};

export default function HeroSection() {
  const [products, setProducts] = useState<ShowroomProduct[]>([FALLBACK_PRODUCT]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [viewIndex, setViewIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const dragX = useMotionValue(0);
  const imageRotate = useTransform(dragX, [-180, 0, 180], [-9, 0, 9]);
  const product = products[selectedIndex] || FALLBACK_PRODUCT;
  const images = product.images?.length ? product.images : FALLBACK_PRODUCT.images!;
  const productColors = product.colors?.length
    ? product.colors
    : [...new Set((product.sizes || []).map((item) => item.color).filter(Boolean))] as string[];
  const productSizes = [...new Set([
    ...(product.sizes || []).map((item) => item.size),
    ...(product.variants || []).map((variant) => variant.attributes?.Size || variant.attributes?.size),
  ].filter(Boolean))] as string[];

  useEffect(() => {
    api.get('/products?limit=8&sort=-createdAt')
      .then(({ data }) => {
        if (data.products?.length) setProducts(data.products);
      })
      .catch(() => undefined);
  }, []);

  const selectProduct = (index: number) => {
    setSelectedIndex(index);
    setViewIndex(0);
    setSelectedColor('');
  };

  const moveProduct = (direction: number) => {
    selectProduct((selectedIndex + direction + products.length) % products.length);
  };

  return (
    <section className="relative isolate min-h-190 overflow-hidden bg-[#173c31] text-[#f6f4e9] md:min-h-[min(900px,100svh)]">
      <div className="absolute inset-0 -z-10 opacity-25" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_68%_45%,rgba(215,230,91,0.18),transparent_38%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_49.9%,rgba(246,244,233,0.08)_50%,transparent_50.1%),linear-gradient(rgba(246,244,233,0.05)_1px,transparent_1px)] bg-size-[100%_100%,100%_72px]" />
      </div>

      <div className="mx-auto grid min-h-190 max-w-360 grid-cols-1 items-center px-5 pb-16 pt-28 sm:px-10 md:min-h-[min(900px,100svh)] md:grid-cols-[0.86fr_1.14fr] md:px-12 lg:px-20">
        <div className="relative z-10 order-2 max-w-xl pb-3 md:order-1 md:pb-0">
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }} className="mb-5 flex items-center gap-3 text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[#d7e65b]">
            <span className="h-px w-8 bg-[#d7e65b]" /> Ayan Bastralaya · Drop 01
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.25 }} className="max-w-[10ch] font-serif text-[clamp(3.35rem,7vw,6.6rem)] leading-[0.9]">
            Made for <span className="italic text-[#d7e65b]">your</span> every day.
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.4 }} className="mt-6 max-w-md text-sm leading-7 text-white/70 sm:text-base">
            Good fabric. Better fit. Pieces you reach for again and again.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.55 }} className="mt-8 flex flex-wrap items-center gap-5">
            <Link href={product.slug ? `/product/${product.slug}` : '/shop'} className="inline-flex min-h-12 items-center gap-3 bg-[#d7e65b] px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#173c31] transition-colors hover:bg-white">
              Meet the collection <ArrowRight size={16} />
            </Link>
            <span className="text-xs text-white/60">From ₹{product.price?.toLocaleString('en-IN')}</span>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-12 flex items-center gap-3 text-[0.62rem] uppercase tracking-[0.15em] text-white/50">
            <span className="grid h-8 w-8 place-items-center rounded-full border border-white/25"><ArrowDown size={14} /></span>
            Scroll to explore
          </motion.div>
        </div>

        <div className="relative order-1 flex min-h-97.5 items-center justify-center md:order-2 md:min-h-155">
          <div className="absolute left-1/2 top-1/2 h-[78%] w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-white/10" />
          <motion.div initial={{ opacity: 0, scale: 0.92, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease: [0.2, 0.7, 0.2, 1] }} className="relative z-10 flex h-82.5 w-full max-w-130 cursor-grab items-center justify-center active:cursor-grabbing sm:h-110 md:h-150" drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.4} style={{ x: dragX }} onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 65) moveProduct(info.offset.x > 0 ? -1 : 1); }}>
            <div className="absolute bottom-[8%] h-10 w-[68%] rounded-[50%] bg-black/35 blur-2xl" />
            <AnimatePresence mode="wait">
              <motion.div key={`${product._id}-${viewIndex}`} initial={{ opacity: 0, scale: 0.9, rotate: -5, y: 14 }} animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }} exit={{ opacity: 0, scale: 0.92, rotate: 5, y: -12 }} transition={{ duration: 0.42, ease: 'easeOut' }} className="relative h-[94%] w-[82%] overflow-hidden bg-[#e8e4d8] shadow-[0_35px_80px_rgba(0,0,0,0.28)]" style={{ rotate: imageRotate }}>
                <img src={images[viewIndex % images.length]} alt={`${product.name} product view ${viewIndex + 1}`} draggable={false} className="h-full w-full select-none object-cover" />
                <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/20 via-transparent to-white/10" />
              </motion.div>
            </AnimatePresence>
            <div className="pointer-events-none absolute left-2 top-[18%] -rotate-90 text-[0.58rem] font-medium uppercase tracking-[0.22em] text-white/55 md:left-[-4%]">Everyday, considered</div>
          </motion.div>

          <div className="absolute right-0 top-[15%] z-20 flex flex-col gap-2 sm:right-[2%]">
            <button type="button" title="Previous piece" onClick={() => moveProduct(-1)} className="grid h-10 w-10 place-items-center border border-white/30 bg-[#173c31]/60 transition hover:bg-white hover:text-[#173c31]"><ArrowLeft size={17} /></button>
            <button type="button" title="Next piece" onClick={() => moveProduct(1)} className="grid h-10 w-10 place-items-center border border-white/30 bg-[#173c31]/60 transition hover:bg-white hover:text-[#173c31]"><ArrowRight size={17} /></button>
          </div>
          <button type="button" title="View another product image" onClick={() => setViewIndex((current) => (current + 1) % images.length)} className="absolute bottom-[15%] right-[4%] z-20 grid h-10 w-10 place-items-center border border-white/30 bg-[#173c31]/60 transition hover:bg-white hover:text-[#173c31] md:bottom-[13%] md:right-[8%]"><RotateCw size={16} /></button>

          <motion.div key={product._id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} className="absolute bottom-1 left-0 z-20 w-[72%] max-w-82.5 border-l border-[#d7e65b] bg-[#173c31]/85 py-2 pl-4 backdrop-blur-sm md:bottom-[11%] md:left-[4%]">
            <p className="text-[0.58rem] uppercase tracking-[0.17em] text-[#d7e65b]">{typeof product.category === 'object' ? product.category?.name : 'The daily edit'}</p>
            <p className="mt-1 truncate font-serif text-xl">{product.name}</p>
            <p className="mt-1 text-xs text-white/65">₹{product.price?.toLocaleString('en-IN')}</p>
            {productColors.length > 0 && <div className="mt-3 flex items-center gap-2">{productColors.slice(0, 5).map((color, index) => <button key={color} type="button" title={color} onClick={() => setSelectedColor(color)} className={`h-3.5 w-3.5 rounded-full border border-white/60 transition-transform ${selectedColor === color ? 'scale-125 ring-2 ring-[#d7e65b] ring-offset-2 ring-offset-[#173c31]' : ''}`} style={{ backgroundColor: /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(color) ? color : ['#e9e3d1', '#34493e', '#1d2931', '#b95d43', '#c4aa78'][index % 5] }} />)}<span className="ml-1 text-[0.62rem] text-white/55">{selectedColor || `${productColors.length} colors`}</span></div>}
            {productSizes.length > 0 && <p className="mt-2 text-[0.62rem] text-white/55">Sizes {productSizes.slice(0, 5).join(' · ')}</p>}
          </motion.div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 flex h-12 items-center overflow-hidden border-t border-white/15 bg-[#102e26]/55">
        <motion.div animate={{ x: ['0%', '-50%'] }} transition={{ duration: 32, repeat: Infinity, ease: 'linear' }} className="flex min-w-max items-center gap-8 whitespace-nowrap px-6 text-[0.61rem] font-medium uppercase tracking-[0.17em] text-white/65">
          {Array.from({ length: 8 }, (_, index) => <span key={index} className="flex items-center gap-8">Easy everyday pieces <span className="text-[#d7e65b]">✳</span> Thoughtful fits <span className="text-[#d7e65b]">✳</span> Made to be worn on repeat <span className="text-[#d7e65b]">✳</span></span>)}
        </motion.div>
      </div>
    </section>
  );
}