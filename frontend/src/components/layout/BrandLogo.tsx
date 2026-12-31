interface BrandLogoProps {
  light?: boolean;
  compact?: boolean;
}

export default function BrandLogo({ light = false, compact = false }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${light ? 'text-white' : 'text-foreground'}`}>
      <svg className="h-10 w-10 shrink-0" viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <path d="M22 8c0-2.2 1.5-3.8 3.5-3.8 1.8 0 3 1.2 3 2.8 0 1.2-.8 2-2 2.8L22 13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M22 13 5 23l17-5 17 5-17-10Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 24.5h20v15H12z" fill={light ? '#173c31' : '#f3f1e8'} stroke="currentColor" strokeWidth="1.5" />
        <path d="M15 27.5h14M15 36.5h14" stroke="#D7E65B" strokeWidth="1" strokeDasharray="1.5 2" />
        <path d="m15.5 34 3.2-5 3.1 5m-4.9-1.6h3.6M23.5 29h3a1.8 1.8 0 0 1 0 3.6h-3m0-3.6v7h3.2a1.8 1.8 0 0 0 0-3.6h-3.2" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-serif text-[1.05rem] font-bold tracking-[0.01em] sm:text-lg">Ayan</span>
          <span className="mt-1 text-[0.56rem] font-semibold uppercase tracking-[0.18em]">Bastralaya</span>
        </span>
      )}
    </span>
  );
}