'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, FormEvent } from 'react';
import { Search } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useAuth, useUser } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import BrandLogo from './BrandLogo';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const { isLoaded, isSignedIn, user } = useUser();
  const { logout } = useAuth();
  const [search, setSearch] = useState('');
  const router = useRouter();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    onClose();
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="left" className="w-[310px] sm:w-[380px] bg-[#f3f1e8] text-[#193d32]">
        <SheetHeader>
          <SheetTitle className="text-left"><BrandLogo /></SheetTitle>
        </SheetHeader>

        <form onSubmit={handleSearch} className="mt-6 flex items-center border border-[#173c31]/20 bg-white/75 px-3 py-2">
          <Search className="mr-2 h-4 w-4 text-[#52715d]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full bg-transparent text-sm text-[#173c31] placeholder:text-[#52715d] focus:outline-none"
          />
        </form>

        <div className="flex flex-col gap-6 mt-8">
          <div className="flex flex-col gap-4 font-serif text-2xl">
            <Link href="/" onClick={onClose} className="hover:text-[#b9503e] transition-colors">Home</Link>
            <Link href="/shop" onClick={onClose} className="hover:text-[#b9503e] transition-colors">Shop All</Link>
          </div>
          <hr className="border-[#173c31]/15" />
          {!isLoaded ? null : !isSignedIn ? (
            <Link href="/sign-in" onClick={onClose}>
              <Button className="w-full rounded-none bg-[#173c31] py-5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#b9503e]">
                Sign In / Register
              </Button>
            </Link>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-[#e7e4d8] border border-[#173c31]/20 overflow-hidden flex items-center justify-center">
                  {user?.imageUrl ? (
                    <img src={user.imageUrl} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm font-bold">{user?.fullName?.charAt(0) || user?.primaryEmailAddress?.emailAddress?.charAt(0) || 'U'}</span>
                  )}
                </div>
                <span className="font-medium text-base">My Account</span>
              </div>
              <div className="flex flex-col gap-3 text-sm font-medium tracking-wide">
                <Link href="/profile" onClick={onClose} className="hover:text-[#b9503e] transition-colors">Profile Details</Link>
                <Link href="/profile/orders" onClick={onClose} className="hover:text-[#b9503e] transition-colors">Order History</Link>
                <Link href="/wishlist" onClick={onClose} className="hover:text-[#b9503e] transition-colors">Wishlist</Link>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-sm font-semibold p-0 text-[#b9503e] hover:bg-transparent"
                  onClick={() => {
                    logout();
                    onClose();
                  }}
                >
                  Sign Out
                </Button>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
