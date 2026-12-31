import Link from 'next/link';
import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="border-t border-[#173c31]/15 bg-[#ece8dc] pt-16 pb-10 text-[#193d32]">
      <div className="mx-auto max-w-360 px-5 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 mb-14">
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2 mb-5">
              <BrandLogo />
            </Link>
            <p className="text-[#52715d] text-sm max-w-sm leading-relaxed">
              Handloom Bengal craftsmanship and thoughtfully tailored everyday apparel — pure cottons, linen, structured denim, and heirloom saris.
            </p>
            <p className="mt-4 text-xs uppercase tracking-[0.16em] text-[#66805a]">
              123 Fashion Street, Kolkata · Free Shipping Over ₹999
            </p>
          </div>
          <div>
            <h3 className="font-semibold tracking-[0.16em] text-xs mb-5 uppercase text-[#173c31]">Collections</h3>
            <ul className="space-y-3 text-sm text-[#52715d]">
              <li><Link href="/shop" className="hover:text-[#173c31] transition-colors">Shop All Pieces</Link></li>
              <li><Link href="/shop/t-shirts" className="hover:text-[#173c31] transition-colors">T-Shirts</Link></li>
              <li><Link href="/shop/shirts" className="hover:text-[#173c31] transition-colors">Shirts</Link></li>
              <li><Link href="/shop/jeans" className="hover:text-[#173c31] transition-colors">Jeans</Link></li>
              <li><Link href="/shop/saris" className="hover:text-[#173c31] transition-colors">Saris</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold tracking-[0.16em] text-xs mb-5 uppercase text-[#173c31]">Customer Care</h3>
            <ul className="space-y-3 text-sm text-[#52715d]">
              <li><Link href="/shop?featured=true" className="hover:text-[#173c31] transition-colors">Featured Edit</Link></li>
              <li><Link href="/profile/orders" className="hover:text-[#173c31] transition-colors">Track Order</Link></li>
              <li><Link href="/wishlist" className="hover:text-[#173c31] transition-colors">Saved Wishlist</Link></li>
              <li><Link href="/checkout" className="hover:text-[#173c31] transition-colors">Checkout</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold tracking-[0.16em] text-xs mb-5 uppercase text-[#173c31]">House</h3>
            <ul className="space-y-3 text-sm text-[#52715d]">
              <li><Link href="/#collections" className="hover:text-[#173c31] transition-colors">Showroom Rails</Link></li>
              <li><Link href="/profile" className="hover:text-[#173c31] transition-colors">My Account</Link></li>
              <li><Link href="/sign-in" className="hover:text-[#173c31] transition-colors">Sign In</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#173c31]/12 pt-7 flex flex-col sm:flex-row items-center justify-between text-xs text-[#52715d] gap-4">
          <p>&copy; {new Date().getFullYear()} Ayan Bastralaya. Crafted with care.</p>
          <div className="flex gap-6">
            <a href="#collections" className="hover:text-[#173c31] transition-colors uppercase tracking-[0.14em] text-[11px] font-semibold">Instagram</a>
            <a href="#collections" className="hover:text-[#173c31] transition-colors uppercase tracking-[0.14em] text-[11px] font-semibold">Lookbook</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
