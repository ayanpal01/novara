'use client';

import Link from 'next/link';
import { motion } from 'motion/react';

export default function PromotionalBanner() {
  return (
    <section className="relative flex min-h-[520px] items-center justify-center overflow-hidden px-4 py-28 sm:px-6 lg:px-8">
      <div className="absolute inset-0 z-10 bg-[#173c31]/45" />
      <img 
        src="https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=2071&auto=format&fit=crop" 
        alt="Seasonal Edit" 
        className="absolute inset-0 w-full h-full object-cover"
        style={{ objectPosition: 'center 30%' }}
      />
      
      <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="relative z-20 mx-auto max-w-3xl text-center">
        <h2 className="mb-4 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-[#d7e65b]">The color edit</h2>
        <h3 className="mb-6 font-serif text-5xl leading-[0.95] text-white sm:text-6xl md:text-7xl">
          One good tee.<br/>A dozen ways.
        </h3>
        <p className="mb-10 text-base font-light text-gray-100 sm:text-lg">
          Find your shade, find your fit, make it yours.
        </p>
        
        <Link 
          href="/shop"
          className="inline-flex min-h-12 items-center bg-[#d7e65b] px-7 text-xs font-bold uppercase tracking-[0.14em] text-[#173c31] transition-colors hover:bg-white"
        >
          Shop the Edit
        </Link>
      </motion.div>
    </section>
  );
}
