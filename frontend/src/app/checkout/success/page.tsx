'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Check, Clock3, Printer, ReceiptText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/axios';

interface OrderReceipt {
  _id: string;
  orderNumber: string;
  createdAt: string;
  orderItems: Array<{ _id: string; productName?: string; name: string; qty: number; price: number; subtotal: number }>;
  shippingAddress: { fullName: string; address?: string; addressLine1?: string; city: string; state: string; pincode: string; phone: string };
  pricing?: { subtotal: number; discount: number; shipping: number; delivery: number; total: number };
  deliveryPrice?: number;
  totalPrice: number;
  deliveryDistance?: number;
  paymentMethod: string;
  paymentStatus: string;
  emailNotification?: { status: 'pending' | 'sent' | 'failed'; attemptedAt?: string; message?: string };
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order');
  const { getToken } = useAuth();
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [loading, setLoading] = useState(true);
  const dbStatus = receipt?.emailNotification?.status;
  const queryStatus = searchParams.get('notification');
  const notificationStatus =
    dbStatus && dbStatus !== 'pending' ? dbStatus : queryStatus || dbStatus;
  const notificationError =
    (dbStatus && dbStatus !== 'pending' ? receipt?.emailNotification?.message : null) ||
    searchParams.get('emailError') ||
    receipt?.emailNotification?.message;

  useEffect(() => {
    let active = true;
    const loadReceipt = async () => {
      if (!orderId) {
        setLoading(false);
        return;
      }
      try {
        const token = await getToken();
        const { data } = await api.get(`/orders/${orderId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (active) setReceipt(data);
      } catch (error) {
        console.error('Could not load the order receipt', error);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadReceipt();
    return () => { active = false; };
  }, [getToken, orderId]);

  const pricing = receipt?.pricing;
  const total = pricing?.total ?? receipt?.totalPrice ?? 0;
  const discount = pricing?.discount ?? 0;
  const discountPercent = pricing?.subtotal ? Math.round((discount / pricing.subtotal) * 100) : 0;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#eef3ee] px-4 py-10 sm:px-6">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.95),transparent_62%)]" />
      <main role="dialog" aria-modal="true" aria-labelledby="success-title" className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-[#d7e1d8] bg-white shadow-[0_24px_80px_rgba(27,54,39,0.14)]">
        <div className="h-1.5 bg-[#173c31]" />
        <div className="px-6 pb-7 pt-8 sm:px-10 sm:pb-9 sm:pt-10">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#e6f4eb] text-[#177245]">
            <Check size={27} strokeWidth={2.5} />
          </div>
          <p className="text-center text-[11px] font-bold uppercase tracking-[0.16em] text-[#507261]">Ayan Bastralaya · Order received</p>
          <h1 id="success-title" className="mt-2 text-center font-serif text-3xl font-semibold text-[#173c31]">Order placed successfully</h1>
          <p className="mx-auto mt-3 max-w-md text-center text-sm leading-6 text-[#65756c]">
            Your Cash on Delivery order is awaiting shop verification. Payment is due when your order arrives.
          </p>

          {notificationStatus === 'sent' && (
            <div role="status" className="mt-5 rounded-lg border border-[#b8dfc4] bg-[#effaf2] p-3 text-center text-sm text-[#23613b]">
              Order notification email was sent to the store.
            </div>
          )}
          {notificationStatus === 'failed' && (
            <div role="alert" className="mt-5 rounded-lg border border-[#e7c7a6] bg-[#fff7ed] p-3 text-sm text-[#7c4116]">
              <p className="font-semibold">Your order is saved, but the store email notification could not be sent.</p>
              <p className="mt-1 wrap-break-word">{notificationError || 'No provider response was returned.'}</p>
            </div>
          )}
          {notificationStatus === 'pending' && (
            <div role="status" className="mt-5 rounded-lg border border-[#e7d8b8] bg-[#fbf7ed] p-3 text-center text-sm text-[#5b513d]">
              Checking store email notification status…
            </div>
          )}

          <div className="mt-7 flex items-start gap-3 rounded-lg border border-[#e7d8b8] bg-[#fbf7ed] p-4 text-sm text-[#5b513d]">
            <Clock3 size={18} className="mt-0.5 shrink-0" />
            <p><span className="font-semibold">What happens next?</span> We&apos;ll review the order and contact you if we need to confirm any details.</p>
          </div>

          <section id="customer-order-receipt" className="mt-6 overflow-hidden rounded-xl border border-dashed border-[#cbd6cc] bg-[#fcfdfb]">
            <div className="flex items-center justify-between border-b border-dashed border-[#cbd6cc] px-5 py-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#173c31]"><ReceiptText size={17} /> COD order receipt</div>
              {receipt && <span className="text-xs font-semibold text-[#66766c]">{receipt.orderNumber}</span>}
            </div>
            {loading ? (
              <div className="space-y-3 p-5"><div className="h-4 animate-pulse rounded bg-[#edf1ed]" /><div className="h-4 w-2/3 animate-pulse rounded bg-[#edf1ed]" /></div>
            ) : receipt ? (
              <div className="p-5">
                <div className="mb-4 flex justify-between gap-4 text-xs text-[#68776d]">
                  <span>{new Date(receipt.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                  <span>{receipt.paymentMethod === 'COD' ? 'Cash on Delivery' : receipt.paymentMethod}</span>
                </div>
                <div className="space-y-3">
                  {receipt.orderItems.map((item) => (
                    <div key={item._id} className="flex justify-between gap-4 text-sm">
                      <span className="text-[#46584d]">{item.productName || item.name} <span className="text-[#859187]">× {item.qty}</span></span>
                      <span className="shrink-0 font-medium text-[#233c2f]">₹{Number(item.subtotal || item.price * item.qty).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="my-4 border-t border-dashed border-[#cbd6cc]" />
                <div className="space-y-2 text-sm text-[#65756c]">
                  <div className="flex justify-between"><span>Price</span><span>₹{Number(pricing?.subtotal ?? total).toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>Shipping</span><span>{pricing?.shipping ? `₹${Number(pricing.shipping).toFixed(2)}` : 'Free'}</span></div>
                  {discount > 0 && <div className="flex justify-between text-[#177245]"><span>Discount ({discountPercent}%)</span><span>-₹{Number(discount).toFixed(2)}</span></div>}
                  <div className="flex justify-between"><span>Delivery</span><span>₹{Number(pricing?.delivery ?? receipt?.deliveryPrice ?? 10).toFixed(2)}</span></div>
                </div>
                <div className="mt-4 flex items-end justify-between border-t border-[#dce4dc] pt-4">
                  <div><p className="text-xs font-semibold uppercase tracking-wider text-[#6e7c71]">Amount due on delivery</p><p className="mt-1 text-[11px] text-[#859187]">Not a payment confirmation</p></div>
                  <p className="text-xl font-bold text-[#173c31]">₹{Number(total).toFixed(2)}</p>
                </div>
                <div className="mt-4 rounded-md bg-[#edf4ee] px-3 py-2 text-xs text-[#4c6855]">
                  Deliver to {receipt.shippingAddress.fullName}, {receipt.shippingAddress.city}, {receipt.shippingAddress.pincode}
                </div>
              </div>
            ) : (
              <div className="p-5 text-sm text-[#68776d]">Your order is received. The receipt is temporarily unavailable; open order details to view it.</div>
            )}
          </section>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row receipt-actions">
            <Button onClick={() => window.print()} variant="outline" className="h-11 flex-1 gap-2 border-[#b9c9bd] text-[#173c31]">
              <Printer size={16} /> Print receipt
            </Button>
            {orderId && <Link href={`/profile/orders/${orderId}`} className="flex-1"><Button className="h-11 w-full gap-2 bg-[#173c31] hover:bg-[#245443]">View order <ArrowRight size={16} /></Button></Link>}
          </div>
          <Link href="/shop" className="mt-4 block text-center text-xs font-semibold text-[#68776d] underline underline-offset-4">Continue shopping</Link>
        </div>
      </main>
      <style jsx global>{`
        @media print {
          body * { visibility: hidden !important; }
          #customer-order-receipt, #customer-order-receipt * { visibility: visible !important; }
          #customer-order-receipt { position: absolute; inset: 0 auto auto 0; width: 100%; border: 0 !important; }
          .receipt-actions { display: none !important; }
        }
      `}</style>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#eef3ee] text-sm text-[#65756c]">Loading order receipt...</div>}><SuccessContent /></Suspense>;
}