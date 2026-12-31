'use client';

import { useCallback, useEffect, useState, use } from 'react';
import { motion } from 'motion/react';
import api from '@/lib/axios';
import ProductGallery from '@/components/products/detail/ProductGallery';
import ProductInfo from '@/components/products/detail/ProductInfo';
import ProductReviews from '@/components/products/detail/ProductReviews';
import ProductCard from '@/components/products/ProductCard';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface ProductRecord {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  subCategory?: string;
  brand?: string;
  images: string[];
  price: number;
  compareAtPrice?: number;
  stock: number;
  rating: number;
  numReviews: number;
  reviews?: { _id: string; name: string; rating: number; comment: string; createdAt: string }[];
  category?: { name: string; slug: string } | string;
  options?: { name: string; values: { label: string; value: string; hex?: string }[] }[];
  variants?: { _id: string; attributes: Record<string, string>; price?: number; compareAtPrice?: number; inventory: { quantity: number; trackInventory: boolean }; images?: string[]; isActive: boolean }[];
}

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [product, setProduct] = useState<ProductRecord | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<ProductRecord[]>([]);
  const [variantImages, setVariantImages] = useState<string[] | null>(null);
  const [activeColorHex, setActiveColorHex] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const handleVariantImagesChange = useCallback((images: string[] | null) => {
    setVariantImages(images);
  }, []);

  const handleColorHexChange = useCallback((hex: string | null) => {
    setActiveColorHex(hex);
  }, []);

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/products/slug/${slug}`);
        setProduct(data as ProductRecord);

        if (data.category) {
          const categorySlug = typeof data.category === 'object' ? data.category.slug : undefined;
          let query = '?limit=6';
          if (categorySlug) query += `&category=${categorySlug}`;

          const relatedRes = await api.get(`/products${query}`);
          const filtered = (relatedRes.data.products as ProductRecord[])
            .filter((relatedProduct) => relatedProduct._id !== data._id)
            .slice(0, 4);
          setRelatedProducts(filtered);
        }
      } catch {
        setError('Product not found');
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchProductDetails();
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f3f1e8]">
        <div className="mx-auto px-5 sm:px-10 lg:px-16 py-12 max-w-360">
          <div className="h-4 w-64 bg-[#e7e4d8] animate-pulse mb-10" />
          <div className="flex flex-col lg:flex-row gap-12 xl:gap-16">
            <div className="w-full lg:w-[56%] aspect-[4/5] bg-[#e7e4d8] animate-pulse" />
            <div className="w-full lg:w-[44%] space-y-6 pt-4">
              <div className="h-4 bg-[#e7e4d8] animate-pulse w-32" />
              <div className="h-12 bg-[#e7e4d8] animate-pulse w-3/4" />
              <div className="h-8 bg-[#e7e4d8] animate-pulse w-1/3" />
              <div className="h-24 bg-[#e7e4d8] animate-pulse w-full" />
              <div className="h-14 bg-[#e7e4d8] animate-pulse w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-[75vh] bg-[#f3f1e8] px-4 py-32 text-center flex flex-col items-center justify-center">
        <h1 className="font-serif text-4xl sm:text-5xl text-[#173c31] mb-4">Product Not Found</h1>
        <p className="text-[#52715d] text-base mb-10 max-w-md">
          {error || "The piece you're looking for may have been moved or is no longer available."}
        </p>
        <Link
          href="/shop"
          className="px-8 py-4 bg-[#173c31] text-[#f6f4e9] font-semibold uppercase tracking-[0.16em] text-xs hover:bg-[#b9503e] transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  const categoryName = product.category
    ? typeof product.category === 'object'
      ? product.category.name || 'Shop'
      : 'Category'
    : 'Shop';
  const categorySlug = product.category
    ? typeof product.category === 'object'
      ? product.category.slug || 'all'
      : 'all'
    : 'all';

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#f3f1e8] pb-24 text-[#193d32]">
      {/* Color-Reactive Ambient Aura */}
      <motion.div
        aria-hidden="true"
        animate={{ backgroundColor: activeColorHex || '#d7e65b' }}
        transition={{ duration: 0.75, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 left-[8%] h-[420px] w-[420px] rounded-full opacity-20 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-40 right-[5%] h-[340px] w-[340px] rounded-full bg-[#b9503e]/10 blur-[120px]"
      />

      <div className="relative z-10 mx-auto px-5 sm:px-10 lg:px-16 py-6 lg:py-10 max-w-360">
        {/* Editorial Breadcrumb */}
        <motion.nav
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-[11px] text-[#52715d] uppercase tracking-[0.16em] font-semibold mb-8 lg:mb-10 flex flex-wrap items-center gap-2"
        >
          <Link href="/" className="hover:text-[#173c31] transition-colors">Home</Link>
          <span className="opacity-40">/</span>
          <Link href="/shop" className="hover:text-[#173c31] transition-colors">Shop</Link>
          <span className="opacity-40">/</span>
          <Link href={`/shop/${categorySlug}`} className="hover:text-[#173c31] transition-colors line-clamp-1">{categoryName}</Link>
          <span className="opacity-40">/</span>
          <span className="text-[#173c31] line-clamp-1">{product.name}</span>
        </motion.nav>

        {/* Main Split Product Showcase */}
        <div className="flex flex-col lg:flex-row gap-10 xl:gap-16 mb-24 relative">
          <div className="w-full lg:w-[56%] xl:w-[58%]">
            <ProductGallery
              key={variantImages?.[0] || 'default'}
              images={variantImages?.length ? variantImages : product.images}
              productName={product.name}
            />
          </div>

          <div className="w-full lg:w-[44%] xl:w-[42%]">
            <ProductInfo
              key={product._id}
              product={product}
              onVariantImagesChange={handleVariantImagesChange}
              onColorHexChange={handleColorHexChange}
            />
          </div>
        </div>

        {/* Reviews Section */}
        <motion.div
          id="reviews-section"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.55 }}
          className="scroll-mt-32 max-w-6xl mx-auto border-t border-[#173c31]/15 pt-16"
        >
          <ProductReviews productId={product._id} reviews={product.reviews} />
        </motion.div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6 }}
            className="mt-24 pt-14 border-t border-[#173c31]/15 max-w-360 mx-auto"
          >
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#52715d] mb-1.5">Complete the look</p>
                <h2 className="font-serif text-3xl lg:text-4xl text-[#173c31]">You May Also Like</h2>
              </div>
              <Link
                href={`/shop/${categorySlug}`}
                className="hidden sm:inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#173c31] hover:text-[#b9503e] transition-colors border-b border-[#173c31]/30 hover:border-[#b9503e] pb-1"
              >
                View All {categoryName} <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-7">
              {relatedProducts.map((p, i) => (
                <ProductCard key={p._id} product={p} index={i} />
              ))}
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
}
