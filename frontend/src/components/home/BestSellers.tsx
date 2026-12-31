'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/axios';
import ProductCard from '@/components/products/ProductCard';
import { motion } from 'motion/react';

interface StoreProduct {
  _id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  category?: { name: string; slug: string } | string;
  images: string[];
  rating: number;
  numReviews: number;
  stock?: number;
}

export default function BestSellers() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBestSellers = async () => {
      try {
        const { data } = await api.get('/products?featured=true&limit=4');
        setProducts(data.products || []);
      } catch (error) {
        console.error("Error fetching best sellers", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBestSellers();
  }, []);

  return (
    <motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-70px' }} transition={{ duration: 0.65 }} className="mx-auto max-w-7xl border-t border-border px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-12 flex flex-col items-start text-left">
        <h2 className="mb-2 text-[0.65rem] font-semibold uppercase tracking-[0.19em] text-primary">Worn on repeat</h2>
        <h3 className="font-serif text-4xl sm:text-5xl">The favorites</h3>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-7 lg:grid-cols-4">
        {loading ? (
          [1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="mb-4 aspect-[4/5] bg-muted"></div>
              <div className="h-4 bg-muted w-3/4 mb-2 rounded"></div>
              <div className="h-4 bg-muted w-1/4 rounded"></div>
            </div>
          ))
        ) : products.length > 0 ? (
          products.map((product, i) => (
            <ProductCard key={product._id} product={product} index={i} />
          ))
        ) : (
          <p className="col-span-full border-y border-border py-12 text-center text-muted-foreground">No best sellers found.</p>
        )}
      </div>
    </motion.section>
  );
}
