'use client';

import { Award, Truck, RefreshCcw, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

const BENEFITS = [
  {
    icon: Award,
    title: 'Premium Quality',
    description: 'Curated products made to stand out.'
  },
  {
    icon: Truck,
    title: 'Fast Delivery',
    description: 'Reliable delivery within 20-25 km of our store.'
  },
  {
    icon: RefreshCcw,
    title: 'Easy Returns',
    description: 'Simple and hassle-free returns.'
  },
  {
    icon: ShieldCheck,
    title: 'Secure Payments',
    description: 'Your payments are safe and protected.'
  }
];

export default function BenefitsSection() {
  return (
    <section className="mx-auto max-w-7xl border-t border-border px-4 py-20 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
        {BENEFITS.map((benefit, i) => {
          const Icon = benefit.icon;
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: i * 0.08 }} className="group flex flex-col items-start border-l border-border pl-5 text-left">
              <div className="mb-5 grid h-11 w-11 place-items-center bg-accent text-accent-foreground transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon size={24} strokeWidth={1.5} />
              </div>
              <h4 className="text-lg font-bold mb-2 tracking-tight">{benefit.title}</h4>
              <p className="text-muted-foreground text-sm leading-relaxed">{benefit.description}</p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
