'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/axios';
import ProductCard from '@/components/products/ProductCard';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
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

export default function NewArrivals() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNewArrivals = async () => {
      try {
        const { data } = await api.get('/products?sort=-createdAt&limit=4');
        setProducts(data.products || []);
      } catch (error) {
        console.error("Error fetching new arrivals", error);
      } finally {
        setLoading(false);
      }
    };
    fetchNewArrivals();
  }, []);

  return (
    <motion.section initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6 }} className="mx-auto max-w-7xl border-t border-border px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
        <div>
          <h2 className="mb-2 text-[0.65rem] font-semibold uppercase tracking-[0.19em] text-primary">Fresh off the rail</h2>
          <h3 className="font-serif text-4xl sm:text-5xl">Just landed</h3>
          <p className="mt-3 text-muted-foreground">New pieces, picked for your everyday rotation.</p>
        </div>
        <Link href="/shop?sort=-createdAt" className="group flex items-center gap-2 text-sm font-bold uppercase tracking-wider hover:text-primary transition-colors">
          View All <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </Link>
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
          <p className="col-span-full border-y border-border py-12 text-center text-muted-foreground">No new arrivals found.</p>
        )}
      </div>
    </motion.section>
  );
}
