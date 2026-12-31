'use client';

import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    setTimeout(() => {
      setStatus('success');
      setEmail('');

      setTimeout(() => {
        setStatus('idle');
      }, 3000);
    }, 600);
  };

  return (
    <section className="relative overflow-hidden border-t border-[#173c31]/15 bg-[#173c31] px-4 py-20 text-[#f6f4e9] sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.65 }}
        className="mx-auto max-w-2xl text-center"
      >
        <p className="text-[0.65rem] font-semibold tracking-[0.22em] text-[#d7e65b] uppercase mb-3">
          Stay in the know
        </p>
        <h3 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight mb-4">
          Join the House List
        </h3>
        <p className="text-[#d2ded6] mb-9 text-sm sm:text-base leading-relaxed">
          Get first word on new colorways, handloom weaves, and small-batch Ayan Bastralaya releases.
        </p>

        <form onSubmit={handleSubmit} className="relative max-w-md mx-auto">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={status === 'loading' || status === 'success'}
            placeholder="Your email address"
            className="w-full border border-white/25 bg-white/10 px-5 py-4 pr-14 text-sm text-white placeholder:text-white/60 focus:outline-none focus:border-[#d7e65b] transition-colors disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={status === 'loading' || status === 'success'}
            aria-label="Subscribe to newsletter"
            className="absolute right-1.5 top-1.5 bottom-1.5 px-4 flex items-center justify-center bg-[#d7e65b] text-[#173c31] hover:bg-white transition-colors disabled:opacity-50"
          >
            {status === 'loading' ? (
              <div className="w-4 h-4 border-2 border-[#173c31] border-t-transparent rounded-full animate-spin" />
            ) : status === 'success' ? (
              <CheckCircle2 size={18} className="text-[#173c31]" />
            ) : (
              <ArrowRight size={18} />
            )}
          </button>
        </form>
        {status === 'success' && (
          <p className="mt-4 text-sm font-medium text-[#d7e65b]">Thank you for subscribing!</p>
        )}
      </motion.div>
    </section>
  );
}
