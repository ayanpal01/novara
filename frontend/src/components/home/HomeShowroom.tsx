'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import api from '@/lib/axios';
import BenefitsSection from './BenefitsSection';
import NewsletterSection from './NewsletterSection';

interface ProductOptionValue {
  label: string;
  value: string;
  hex?: string;
}

interface StoreProduct {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  subCategory?: string;
  category?: { name: string; slug: string } | string;
  status?: string;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  options?: { name: string; values: ProductOptionValue[] }[];
  variants?: { attributes?: Record<string, string>; images?: string[]; isActive?: boolean }[];
}

interface HomepageRowConfig {
  title: string;
  terms: string[];
  enabled: boolean;
}

interface HomepageContent {
  eyebrow: string;
  title: string;
  description: string;
  rows: HomepageRowConfig[];
}

const DEFAULT_CONTENT: HomepageContent = {
  eyebrow: 'AYAN BASTRALAYA · EVERYDAY, CONSIDERED',
  title: 'Pieces made to be worn on repeat.',
  description: 'Handloom heritage meets modern everyday tailoring — breathable cottons, pure Bengal linen, structured denim, and festive drapes.',
  rows: [
    { title: 'T-Shirts', terms: ['t-shirt', 't shirt', 'tee', 'tshirt'], enabled: true },
    { title: 'Shirts', terms: ['shirt'], enabled: true },
    { title: 'Jeans', terms: ['jeans', 'denim'], enabled: true },
    { title: 'Saris', terms: ['sari', 'saree'], enabled: true },
  ],
};

function categoryName(product: StoreProduct) {
  if (!product?.category) return '';
  return typeof product.category === 'object' ? (product.category.name || '') : product.category;
}

function categorySlug(product: StoreProduct) {
  if (!product?.category) return '';
  return typeof product.category === 'object' ? (product.category.slug || '') : '';
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesRow(product: StoreProduct, row: HomepageRowConfig) {
  const catName = categoryName(product).trim().toLowerCase();
  const catSlug = categorySlug(product).trim().toLowerCase();
  const rowTitle = row.title.trim().toLowerCase();
  const rowSlug = rowTitle.replace(/[^a-z0-9]+/g, '-');

  // Prefer exact category match so "Resort Shirts" never bleeds into "T-Shirts"
  if (catName === rowTitle || catSlug === rowSlug) return true;
  if (catName && ['t-shirts', 'shirts', 'jeans', 'saris'].includes(catSlug) && catSlug !== rowSlug) {
    return false;
  }

  const haystack = `${product.subCategory || ''} ${catName} ${product.name}`.toLowerCase();
  const terms = (row.terms || [row.title]).map((t) => t.toLowerCase().trim()).filter(Boolean);
  return terms.some((term) => new RegExp(`\\b${escapeRegex(term)}s?\\b`, 'i').test(haystack));
}

function getColorOption(product: StoreProduct) {
  return product.options?.find((option) => /colou?r/i.test(option.name));
}

function getSizeOption(product: StoreProduct) {
  return product.options?.find((option) => /size/i.test(option.name));
}

function getImageForColor(product: StoreProduct, colorValue: string | null, colorIndex: number) {
  if (!colorValue) return product.images?.[0];
  const matchedVariant = product.variants?.find((variant) => {
    if (!variant.attributes || !variant.images?.length) return false;
    return Object.entries(variant.attributes).some(
      ([k, v]) => /colou?r/i.test(k) && String(v).toLowerCase() === colorValue.toLowerCase()
    );
  });
  if (matchedVariant?.images?.[0]) return matchedVariant.images[0];
  return product.images?.[colorIndex] || product.images?.[0];
}

function ShowroomProductCard({ product, index, showHanger = false }: { product: StoreProduct; index: number; showHanger?: boolean }) {
  const colorOption = getColorOption(product);
  const sizeOption = getSizeOption(product);
  const [selectedColor, setSelectedColor] = useState<string | null>(colorOption?.values?.[0]?.value || null);
  const selectedColorIndex = colorOption?.values.findIndex((v) => v.value === selectedColor) ?? 0;

  const primaryImage = getImageForColor(product, selectedColor, Math.max(selectedColorIndex, 0)) || product.images?.[0];
  const alternateImage = product.images?.find((img) => img !== primaryImage) || product.images?.[1];
  const hasDiscount = Boolean(product.compareAtPrice && product.compareAtPrice > product.price);
  const discountPct = hasDiscount
    ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100)
    : 0;

  const productHref = selectedColor
    ? { pathname: `/product/${product.slug}`, query: { color: selectedColor } }
    : `/product/${product.slug}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.24) }}
      className="group relative w-full min-w-0"
    >
      {showHanger && (
        <>
          <span className="absolute left-1/2 top-0 z-10 h-3 w-px -translate-x-1/2 bg-[#9e8d70]" />
          <span className="absolute left-1/2 top-2.75 z-10 h-3 w-6 -translate-x-1/2 -translate-y-1/2 rotate-45 border-l border-t border-[#9e8d70]" />
        </>
      )}

      <Link href={productHref} className={showHanger ? 'block pt-7' : 'block'} aria-label={`View ${product.name}`}>
        <div className="relative aspect-[4/5] overflow-hidden border border-[#173c31]/10 bg-[#eae6da]">
          {hasDiscount && (
            <span className="absolute left-2.5 top-2.5 z-20 bg-[#b9503e] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white shadow-sm">
              {discountPct}% OFF
            </span>
          )}

          {primaryImage ? (
            <>
              <img
                src={primaryImage}
                alt={product.name}
                loading={index < 4 ? 'eager' : 'lazy'}
                className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
              />
              {alternateImage && (
                <img
                  src={alternateImage}
                  alt={`${product.name} alternate view`}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover object-top opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="grid h-full place-items-center font-serif text-xl text-[#173c31]/40">{product.name}</div>
          )}

          <span className="absolute bottom-2.5 right-2.5 z-20 grid h-8 w-8 place-items-center bg-[#f3f1e8]/95 text-[#173c31] shadow-sm transition-all duration-300 group-hover:bg-[#d7e65b]">
            <ArrowUpRight size={15} />
          </span>
        </div>
      </Link>

      <div className="px-0.5 pb-1 pt-3">
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0">
            <Link href={productHref} className="block truncate text-sm font-semibold text-[#193d32] hover:text-[#b9503e] transition-colors">
              {product.name}
            </Link>
            <p className="mt-0.5 truncate text-[0.62rem] uppercase tracking-[0.14em] text-[#52715d]">
              {product.subCategory || categoryName(product)}
              {sizeOption?.values?.length ? ` · ${sizeOption.values.length} sizes` : ''}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <span className="block text-sm font-bold text-[#193d32]">₹{product.price.toLocaleString('en-IN')}</span>
            {hasDiscount && (
              <span className="block text-[11px] text-[#52715d] line-through">₹{product.compareAtPrice!.toLocaleString('en-IN')}</span>
            )}
          </div>
        </div>

        {colorOption?.values?.length ? (
          <div className="mt-2.5 flex items-center gap-1.5" aria-label={`Available colours for ${product.name}`}>
            {colorOption.values.map((value) => {
              const isSelected = selectedColor === value.value;
              return (
                <button
                  key={value.value}
                  type="button"
                  onMouseEnter={() => setSelectedColor(value.value)}
                  onClick={() => setSelectedColor(value.value)}
                  title={`${value.label}`}
                  aria-label={`Preview ${product.name} in ${value.label}`}
                  className={`h-4 w-4 rounded-full border transition-all ${
                    isSelected
                      ? 'scale-110 border-[#193d32] ring-1 ring-[#193d32] ring-offset-2 ring-offset-[#f3f1e8]'
                      : 'border-[#193d32]/30 hover:scale-110'
                  }`}
                  style={{ backgroundColor: value.hex || value.label.toLowerCase() }}
                />
              );
            })}
            <span className="ml-1 text-[0.62rem] text-[#52715d]">{colorOption.values.length} colours</span>
          </div>
        ) : null}
      </div>
    </motion.article>
  );
}

function CollectionSection({
  title,
  slug,
  products,
  totalInCollection,
  index,
}: {
  title: string;
  slug?: string;
  products: StoreProduct[];
  totalInCollection: number;
  index: number;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.05, 0.2) }}
      className="relative border-t border-[#173c31]/15 py-10 sm:py-14"
    >
      <div className="mx-auto mb-5 flex max-w-360 items-end justify-between px-5 sm:px-10 lg:px-16">
        <div>
          <p className="mb-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#52715d]">
            The collection · Showing {products.length} of {totalInCollection}
          </p>
          <h2 className="font-serif text-3xl leading-none text-[#193d32] sm:text-4xl">{title}</h2>
        </div>
        {slug && (
          <Link
            href={`/shop/${slug}`}
            className="inline-flex items-center gap-1.5 border-b border-[#173c31]/30 pb-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[#173c31] hover:border-[#b9503e] hover:text-[#b9503e] transition-colors"
          >
            Shop all {title} <ArrowRight size={13} />
          </Link>
        )}
      </div>

      <div className="relative">
        <div className="pointer-events-none absolute left-0 right-0 top-2 h-px bg-[#9e8d70]/55" />
        <div className="mx-auto grid max-w-360 grid-cols-2 gap-4 px-5 pt-1 sm:gap-6 sm:px-10 lg:grid-cols-4 lg:px-16">
          {products.slice(0, 4).map((product, productIndex) => (
            <ShowroomProductCard key={product._id} product={product} index={productIndex} showHanger />
          ))}
        </div>
      </div>
    </motion.section>
  );
}

export default function HomeShowroom() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [loading, setLoading] = useState(true);
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/products?limit=100'),
      api.get('/storefront/homepage'),
    ]).then(([productsResponse, contentResponse]) => {
      if (!active) return;
      setProducts((productsResponse.data.products || []).filter((product: StoreProduct) => product.status !== 'draft' && product.status !== 'archived'));
      setContent({ ...DEFAULT_CONTENT, ...contentResponse.data });
    }).catch(() => {
      api.get('/products?limit=100').then(({ data }) => {
        if (active) setProducts((data.products || []).filter((product: StoreProduct) => product.status !== 'draft' && product.status !== 'archived'));
      }).catch(() => undefined);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const spotlightProducts = useMemo(() => {
    const featured = products.filter((p) => p.isFeatured);
    return (featured.length >= 3 ? featured : products).slice(0, 4);
  }, [products]);

  const activeHeroProduct = spotlightProducts[heroIndex % Math.max(spotlightProducts.length, 1)];

  // Strictly controlled by Admin `isNewArrival` flag, capped at 4 items
  const newArrivals = useMemo(() => {
    return products.filter((product) => product.isNewArrival === true).slice(0, 4);
  }, [products]);

  const rows = useMemo(() => {
    const assigned = new Set<string>();
    const configuredRows = (content.rows || [])
      .filter((row) => row.enabled !== false)
      .map((row) => {
        const matching = products.filter((product) => !assigned.has(product._id) && matchesRow(product, row));
        matching.forEach((product) => assigned.add(product._id));
        const matchedSlug = matching[0] ? categorySlug(matching[0]) : row.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        return {
          title: row.title,
          slug: matchedSlug,
          totalCount: matching.length,
          products: matching.slice(0, 4), // Hold at most 4 items per collection
        };
      })
      .filter((row) => row.products.length > 0);

    const remaining = products.filter((product) => !assigned.has(product._id));
    const groups = new Map<string, { slug: string; items: StoreProduct[] }>();
    remaining.forEach((product) => {
      const title = categoryName(product) || product.subCategory || 'More to explore';
      const existing = groups.get(title);
      groups.set(title, {
        slug: existing?.slug || categorySlug(product),
        items: [...(existing?.items || []), product],
      });
    });

    return [
      ...configuredRows,
      ...Array.from(groups, ([title, group]) => ({
        title,
        slug: group.slug,
        totalCount: group.items.length,
        products: group.items.slice(0, 4),
      })),
    ];
  }, [content.rows, products]);

  const categoryCards = useMemo(() => {
    return rows.slice(0, 4).map((row) => ({
      title: row.title,
      slug: row.slug,
      count: row.totalCount,
      image: row.products[0]?.images?.[0],
    }));
  }, [rows]);

  return (
    <div className="min-h-screen bg-[#f3f1e8] text-[#193d32]">
      {/* Editorial Hero Section */}
      <section className="relative overflow-hidden px-5 pb-14 pt-28 sm:px-10 sm:pb-20 sm:pt-32 lg:px-16">
        <div
          className="absolute inset-0 z-0 opacity-35"
          aria-hidden="true"
          style={{
            backgroundImage:
              'linear-gradient(90deg, transparent 49.9%, rgba(23,60,49,.08) 50%, transparent 50.1%), linear-gradient(rgba(23,60,49,.03) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 100% 58px',
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 mx-auto grid max-w-360 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16"
        >
          <div className="max-w-2xl py-2 lg:py-8">
            <span className="mb-5 inline-flex items-center gap-2 border border-[#173c31]/20 bg-[#eae6da]/80 px-3.5 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-[#173c31]">
              <Sparkles size={12} className="text-[#b9503e]" /> {content.eyebrow}
            </span>
            <h1 className="max-w-[13ch] font-serif text-5xl leading-[0.95] tracking-tight text-[#173c31] sm:text-6xl lg:text-7xl">
              {content.title || 'Pieces made to be worn on repeat.'}
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-[#52715d] sm:text-base">
              {content.description}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link
                href="/shop"
                className="inline-flex min-h-12 items-center gap-3 bg-[#173c31] px-6 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[#f6f4e9] transition-colors hover:bg-[#b9503e]"
              >
                Shop all pieces <ArrowRight size={15} />
              </Link>
              <a
                href="#collections"
                className="inline-flex items-center gap-2 border-b border-[#193d32]/40 pb-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] hover:border-[#b9503e] hover:text-[#b9503e] transition-colors"
              >
                Browse by collection <ArrowDown size={14} />
              </a>
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-[#173c31]/15 pt-6">
              <div>
                <p className="font-serif text-2xl font-semibold text-[#173c31]">{products.length || 20}+</p>
                <p className="mt-0.5 text-[0.62rem] uppercase tracking-[0.14em] text-[#52715d]">Curated Styles</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-[#173c31]">2–3</p>
                <p className="mt-0.5 text-[0.62rem] uppercase tracking-[0.14em] text-[#52715d]">Colorways Each</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-[#173c31]">₹999+</p>
                <p className="mt-0.5 text-[0.62rem] uppercase tracking-[0.14em] text-[#52715d]">Free Delivery</p>
              </div>
            </div>
          </div>

          {/* Interactive Spotlight Showcase */}
          {activeHeroProduct && (
            <div className="relative mx-auto w-full max-w-xl">
              <div className="grid grid-cols-[1fr_92px] gap-4 sm:grid-cols-[1fr_112px]">
                <Link
                  href={`/product/${activeHeroProduct.slug}`}
                  className="group relative aspect-[4/5] overflow-hidden border border-[#173c31]/15 bg-[#eae6da] shadow-[0_24px_60px_-28px_rgba(23,60,49,0.35)]"
                >
                  <img
                    src={activeHeroProduct.images?.[0]}
                    alt={activeHeroProduct.name}
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#173c31]/85 via-[#173c31]/35 to-transparent p-5 text-[#f6f4e9]">
                    <p className="text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-[#d7e65b]">
                      Featured Spotlight · {categoryName(activeHeroProduct)}
                    </p>
                    <div className="mt-1 flex items-end justify-between gap-3">
                      <p className="font-serif text-2xl leading-tight">{activeHeroProduct.name}</p>
                      <span className="shrink-0 text-sm font-bold">₹{activeHeroProduct.price.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </Link>

                <div className="flex flex-col justify-between gap-3">
                  {spotlightProducts.slice(0, 3).map((item, idx) => {
                    const active = item._id === activeHeroProduct._id;
                    return (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => setHeroIndex(idx)}
                        className={`group relative flex-1 overflow-hidden border text-left transition-all ${
                          active
                            ? 'border-[#173c31] ring-2 ring-[#173c31] ring-offset-2 ring-offset-[#f3f1e8]'
                            : 'border-[#173c31]/15 opacity-75 hover:opacity-100'
                        }`}
                        aria-label={`Spotlight ${item.name}`}
                      >
                        <img
                          src={item.images?.[0]}
                          alt={item.name}
                          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </section>

      {/* Category Edit Strip */}
      <nav aria-label="Shop categories" className="border-y border-[#173c31]/15 bg-[#ece8dc]/60 px-5 sm:px-10 lg:px-16">
        <div className="mx-auto flex max-w-360 flex-wrap items-center justify-between gap-x-7 gap-y-3 py-5">
          <span className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#66805a]">Shop the edit</span>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
            {rows.map((row) => (
              <a
                key={row.title}
                href={`#rail-${encodeURIComponent(row.title)}`}
                className="inline-flex items-baseline gap-1.5 font-serif text-xl text-[#193d32] transition-colors hover:text-[#b9503e]"
              >
                <span>{row.title}</span>
                <span className="font-sans text-[10px] font-semibold text-[#66805a]">({row.totalCount})</span>
              </a>
            ))}
          </div>
          <Link href="/shop" className="inline-flex items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[#193d32] hover:text-[#b9503e]">
            All pieces <ArrowRight size={14} />
          </Link>
        </div>
      </nav>

      {/* Visual Category Cards */}
      {!loading && categoryCards.length > 0 && (
        <section className="mx-auto max-w-360 px-5 pt-14 sm:px-10 lg:px-16">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="mb-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#66805a]">Departments</p>
              <h2 className="font-serif text-3xl text-[#193d32] sm:text-4xl">Explore by craft</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
            {categoryCards.map((cat) => (
              <Link
                key={cat.title}
                href={cat.slug ? `/shop/${cat.slug}` : '/shop'}
                className="group relative aspect-[4/3] overflow-hidden border border-[#173c31]/15 bg-[#eae6da]"
              >
                {cat.image && (
                  <img
                    src={cat.image}
                    alt={cat.title}
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#173c31]/80 via-[#173c31]/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 text-[#f6f4e9]">
                  <div>
                    <h3 className="font-serif text-2xl leading-none">{cat.title}</h3>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-[#d7e65b]">{cat.count} pieces</p>
                  </div>
                  <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Admin-Controlled New Arrivals Grid (max 4) */}
      {!loading && newArrivals.length > 0 && (
        <section className="mx-auto max-w-360 px-5 py-14 sm:px-10 sm:py-16 lg:px-16">
          <div className="mb-7 flex items-end justify-between gap-5">
            <div>
              <p className="mb-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#66805a]">Curated by Ayan Bastralaya</p>
              <h2 className="font-serif text-3xl text-[#193d32] sm:text-4xl">New arrivals</h2>
            </div>
            <Link href="/shop?newArrival=true" className="hidden items-center gap-2 border-b border-[#193d32]/35 pb-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] hover:border-[#b9503e] hover:text-[#b9503e] sm:flex">
              View all new <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {newArrivals.map((product, index) => (
              <ShowroomProductCard key={product._id} product={product} index={index} />
            ))}
          </div>
        </section>
      )}

      {/* Collection Sections (at most 4 items per collection) */}
      <div id="collections" className="relative z-10 pb-10">
        {loading ? (
          <div className="mx-auto max-w-360 space-y-12 px-5 py-10 sm:px-10 lg:px-16" aria-label="Loading collections">
            {[0, 1].map((row) => (
              <div key={row} className="grid grid-cols-2 gap-6 border-t border-[#173c31]/15 pt-8 lg:grid-cols-4">
                {[0, 1, 2, 3].map((item) => (
                  <div key={item} className="h-80 animate-pulse bg-[#e7e4d8]" />
                ))}
              </div>
            ))}
          </div>
        ) : rows.length ? (
          rows.map((row, index) => (
            <div key={row.title} id={`rail-${encodeURIComponent(row.title)}`}>
              <CollectionSection
                title={row.title}
                slug={row.slug}
                products={row.products}
                totalInCollection={row.totalCount}
                index={index}
              />
            </div>
          ))
        ) : (
          <div className="mx-5 border-y border-[#173c31]/15 py-16 text-center sm:mx-10 lg:mx-16">
            <p className="font-serif text-2xl">The rails are waiting for your first collection.</p>
            <p className="mt-2 text-sm text-[#52715d]">Add products with images in the admin catalog to show them here.</p>
          </div>
        )}
      </div>

      <BenefitsSection />
      <NewsletterSection />
    </div>
  );
}
