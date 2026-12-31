'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShoppingBag, Menu, Search, Heart, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUser } from '@/contexts/AuthContext';
import MobileMenu from './MobileMenu';
import { useState, useEffect, FormEvent } from 'react';
import { useCartStore, useCartCount } from '@/lib/store';
import CartSheet from '../cart/CartSheet';
import BrandLogo from './BrandLogo';

const NAV_LINKS = [
  { label: 'Shop All', href: '/shop' },
];

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const { isLoaded, isSignedIn, user } = useUser();

  const { toggleCart } = useCartStore();
  const cartCount = useCartCount();
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === '/';

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 18);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    setIsSearchOpen(false);
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-all duration-300 ${
        isScrolled || !isHome
          ? 'border-b border-[#173c31]/12 bg-[#f3f1e8]/92 py-3 shadow-[0_6px_28px_-18px_rgba(23,60,49,0.28)] backdrop-blur-md'
          : 'border-b border-[#173c31]/10 bg-[#f3f1e8]/75 py-4 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto max-w-360 px-5 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-8 lg:gap-12">
            <Link href="/" className="flex items-center gap-2 shrink-0" aria-label="Ayan Bastralaya home">
              <BrandLogo />
            </Link>

            <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
              {NAV_LINKS.map((item) => {
                const isActive =
                  item.href === '/shop'
                    ? pathname === '/shop'
                    : pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative py-1 text-[0.72rem] font-semibold uppercase tracking-[0.14em] transition-colors ${
                      isActive
                        ? 'text-[#b9503e]'
                        : 'text-[#173c31]/85 hover:text-[#173c31]'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#b9503e]" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {isSearchOpen ? (
              <form
                onSubmit={handleSearchSubmit}
                className="hidden sm:flex items-center border border-[#173c31]/25 bg-white/80 px-3 py-1.5 transition-all"
              >
                <Search className="mr-2 h-4 w-4 text-[#52715d]" strokeWidth={1.6} />
                <input
                  type="text"
                  autoFocus
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Search linen, saris, denim..."
                  className="w-44 bg-transparent text-xs text-[#173c31] placeholder:text-[#52715d]/70 focus:outline-none lg:w-56"
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="ml-1 text-[#52715d] hover:text-[#173c31]"
                  aria-label="Close search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsSearchOpen(true)}
                className="hidden sm:flex rounded-full text-[#173c31] hover:bg-[#173c31]/8"
                aria-label="Open search"
              >
                <Search className="h-4.5 w-4.5" strokeWidth={1.6} />
              </Button>
            )}

            {mounted && isLoaded && isSignedIn && (
              <Link
                href="/wishlist"
                className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full text-[#173c31] transition-colors hover:bg-[#173c31]/8"
                aria-label="Wishlist"
              >
                <Heart className="h-4.5 w-4.5" strokeWidth={1.6} />
              </Link>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="relative rounded-full text-[#173c31] hover:bg-[#173c31]/8"
              onClick={toggleCart}
              aria-label="Shopping Bag"
            >
              <ShoppingBag className="h-4.5 w-4.5" strokeWidth={1.6} />
              {mounted && cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#173c31] px-1 text-[10px] font-bold text-[#f6f4e9]">
                  {cartCount}
                </span>
              )}
            </Button>

            <div className="hidden sm:flex items-center gap-2 ml-1">
              {!isLoaded ? null : !isSignedIn ? (
                <Link href="/sign-in">
                  <Button className="h-9 rounded-none bg-[#173c31] px-5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#f6f4e9] hover:bg-[#b9503e]">
                    Sign In
                  </Button>
                </Link>
              ) : (
                <Link
                  href="/profile"
                  className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-[#173c31]/25 bg-[#e7e4d8]"
                  aria-label="Account profile"
                >
                  {user?.imageUrl ? (
                    <img src={user.imageUrl} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-xs font-bold text-[#173c31]">
                      {user?.fullName?.charAt(0) || user?.primaryEmailAddress?.emailAddress?.charAt(0) || 'U'}
                    </span>
                  )}
                </Link>
              )}
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden rounded-full text-[#173c31] hover:bg-[#173c31]/8"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Toggle menu"
            >
              <Menu className="h-5 w-5" strokeWidth={1.6} />
            </Button>
          </div>
        </div>
      </div>

      <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
      <CartSheet />
    </header>
  );
}
