'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import api from '@/lib/axios';

import ShopHeader from '@/components/shop/ShopHeader';
import ShopToolbar from '@/components/shop/ShopToolbar';
import FilterSidebar from '@/components/shop/FilterSidebar';
import MobileFilterDrawer from '@/components/shop/MobileFilterDrawer';
import ProductSkeleton from '@/components/shop/ProductSkeleton';
import EmptyProducts from '@/components/shop/EmptyProducts';
import ProductCard from '@/components/products/ProductCard';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export default function ShopListing({ initialCategory }: { initialCategory?: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [category, setCategory] = useState(searchParams.get('category') || initialCategory || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [selectedSize, setSelectedSize] = useState(searchParams.get('size') || '');
  const [featuredOnly, setFeaturedOnly] = useState(searchParams.get('featured') === 'true');
  const [newArrivalOnly, setNewArrivalOnly] = useState(searchParams.get('newArrival') === 'true');
  const [inStockOnly, setInStockOnly] = useState(searchParams.get('inStock') === 'true');
  const [sort, setSort] = useState(searchParams.get('sort') || '-createdAt');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

  // Keep state in sync if URL searchParams change (e.g. Navbar search or Featured link)
  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    const urlFeatured = searchParams.get('featured') === 'true';
    const urlNewArrival = searchParams.get('newArrival') === 'true';
    const urlCat = searchParams.get('category') || initialCategory || '';
    setSearchQuery(urlSearch);
    setFeaturedOnly(urlFeatured);
    setNewArrivalOnly(urlNewArrival);
    if (!initialCategory) setCategory(urlCat);
  }, [searchParams, initialCategory]);

  const debouncedSearch = useDebounce(searchQuery, 400);
  const debouncedMinPrice = useDebounce(minPrice, 400);
  const debouncedMaxPrice = useDebounce(maxPrice, 400);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category) params.append('category', category);
      if (debouncedMinPrice) params.append('minPrice', debouncedMinPrice);
      if (debouncedMaxPrice) params.append('maxPrice', debouncedMaxPrice);
      if (selectedSize) params.append('size', selectedSize);
      if (featuredOnly) params.append('featured', 'true');
      if (newArrivalOnly) params.append('newArrival', 'true');
      if (inStockOnly) params.append('inStock', 'true');
      if (sort) params.append('sort', sort);
      if (debouncedSearch) params.append('search', debouncedSearch);
      params.append('page', page.toString());
      params.append('limit', '12');

      const { data } = await api.get(`/products?${params.toString()}`);
      setProducts(data.products || []);
      setTotalPages(data.pages || 1);
      setTotalProducts(data.total || 0);
    } catch (error) {
      console.error('Failed to fetch products', error);
    } finally {
      setLoading(false);
    }
  }, [category, debouncedMinPrice, debouncedMaxPrice, selectedSize, featuredOnly, newArrivalOnly, inStockOnly, sort, debouncedSearch, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category && !initialCategory) params.append('category', category);
    if (debouncedMinPrice) params.append('minPrice', debouncedMinPrice);
    if (debouncedMaxPrice) params.append('maxPrice', debouncedMaxPrice);
    if (selectedSize) params.append('size', selectedSize);
    if (featuredOnly) params.append('featured', 'true');
    if (newArrivalOnly) params.append('newArrival', 'true');
    if (inStockOnly) params.append('inStock', 'true');
    if (sort && sort !== '-createdAt') params.append('sort', sort);
    if (debouncedSearch) params.append('search', debouncedSearch);
    if (page > 1) params.append('page', page.toString());

    const query = params.toString();
    router.replace(`${pathname}${query ? `?${query}` : ''}`, { scroll: false });
  }, [category, initialCategory, debouncedMinPrice, debouncedMaxPrice, selectedSize, featuredOnly, newArrivalOnly, inStockOnly, sort, debouncedSearch, page, pathname, router]);

  useEffect(() => {
    setPage(1);
  }, [category, debouncedMinPrice, debouncedMaxPrice, selectedSize, featuredOnly, newArrivalOnly, inStockOnly, sort, debouncedSearch]);

  const handleClearAll = () => {
    setCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSelectedSize('');
    setFeaturedOnly(false);
    setNewArrivalOnly(false);
    setInStockOnly(false);
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-[#f3f1e8] text-[#193d32]">
      <div className="mx-auto px-5 sm:px-10 lg:px-16 max-w-360">
        <ShopHeader totalProducts={totalProducts} category={category} />

        <ShopToolbar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          sort={sort}
          setSort={setSort}
          onOpenMobileFilters={() => setIsMobileFilterOpen(true)}
        />

        <div className="flex items-start gap-8 pb-24">
          <FilterSidebar
            minPrice={minPrice}
            maxPrice={maxPrice}
            setMinPrice={setMinPrice}
            setMaxPrice={setMaxPrice}
            selectedSize={selectedSize}
            setSelectedSize={setSelectedSize}
            onClearFilters={() => {
              setMinPrice('');
              setMaxPrice('');
              setSelectedSize('');
            }}
            hasFilters={Boolean(minPrice || maxPrice || selectedSize)}
          />
          <MobileFilterDrawer
            isOpen={isMobileFilterOpen}
            onClose={() => setIsMobileFilterOpen(false)}
            minPrice={minPrice}
            maxPrice={maxPrice}
            setMinPrice={setMinPrice}
            setMaxPrice={setMaxPrice}
            selectedSize={selectedSize}
            setSelectedSize={setSelectedSize}
            onClearFilters={() => {
              setMinPrice('');
              setMaxPrice('');
              setSelectedSize('');
            }}
            hasFilters={Boolean(minPrice || maxPrice || selectedSize)}
          />

          <div className="w-full min-w-0">
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-7">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)
              ) : products.length > 0 ? (
                products.map((product: any, i: number) => (
                  <ProductCard key={product._id} product={product} index={i} />
                ))
              ) : (
                <div className="col-span-full">
                  <EmptyProducts onClearFilters={handleClearAll} />
                </div>
              )}
            </div>

            {!loading && totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-16">
                <Button
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="rounded-none border-[#173c31]/25 w-32 uppercase tracking-widest text-xs font-semibold"
                >
                  <ChevronLeft size={16} className="mr-1.5" /> Previous
                </Button>
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#52715d] w-20 text-center">
                  {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  disabled={page === totalPages}
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="rounded-none border-[#173c31]/25 w-32 uppercase tracking-widest text-xs font-semibold"
                >
                  Next <ChevronRight size={16} className="ml-1.5" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
