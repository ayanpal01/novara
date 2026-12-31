'use client';

import { useEffect, useRef, useState } from 'react';
import { useCartStore, useCartTotal } from '@/lib/store';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { Plus, ChevronRight, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth, useUser } from '@/contexts/AuthContext';;
import Link from 'next/link';

import AddressCard, { Address } from '@/components/address/AddressCard';
import AddressForm, { AddressFormValues } from '@/components/address/AddressForm';
import { sendOrderEmailFallback } from '@/lib/sendOrderEmail';

export default function CheckoutPage() {
  const { cartItems, clearCart, updateItemPricing } = useCartStore();
  const total = useCartTotal();
  const router = useRouter();
  const { isLoaded, getToken } = useAuth();
  const { isSignedIn } = useUser();
  
  const [mounted, setMounted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const orderPlacedRef = useRef(false);
  const syncedPriceKeysRef = useRef(new Set<string>());
  const [deliveryStatus, setDeliveryStatus] = useState<{ eligible?: boolean, distance?: number, message?: string, maxDistance?: number } | null>(null);
  const [checkingDelivery, setCheckingDelivery] = useState(false);
  const [deliveryPricing, setDeliveryPricing] = useState({ shippingFee: 50, deliveryFee: 10, maxDeliveryDistance: 20 });

  // Address states
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [loadingAddresses, setLoadingAddresses] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    api.get('/delivery/pricing')
      .then(({ data }) => setDeliveryPricing(data))
      .catch((error) => console.error('Could not load delivery pricing', error));
  }, []);

  useEffect(() => {
    cartItems.forEach((item) => {
      const variantId = item.variant?._id;
      const key = `${item._id}:${variantId || 'base'}`;
      if (syncedPriceKeysRef.current.has(key)) return;
      syncedPriceKeysRef.current.add(key);

      api.get(`/products/slug/${item.slug}`).then(({ data }) => {
        const variant = variantId ? data.variants?.find((entry: { _id: string }) => entry._id === variantId) : undefined;
        const price = variant?.price ?? data.price;
        const compareAtPrice = Math.max(variant?.compareAtPrice ?? data.compareAtPrice ?? price, price);
        updateItemPricing(item._id, variantId, price, compareAtPrice);
      }).catch((error) => {
        console.error(`Could not refresh price for ${item.name}`, error);
      });
    });
  }, [cartItems, updateItemPricing]);

  // Prevent accessing checkout if cart is empty
  useEffect(() => {
    if (mounted && cartItems.length === 0 && !orderPlacedRef.current) {
      router.replace('/cart');
    }
  }, [mounted, cartItems, router]);

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        if (!isSignedIn) return;
        const token = await getToken();
        const res = await api.get('/users/addresses', { headers: { Authorization: `Bearer ${token}` } });
        
        const addresses = res.data || [];
        setSavedAddresses(addresses);
        
        // Auto-select the default address
        const defaultAddr = addresses.find((a: Address) => a.isDefault);
        if (defaultAddr) setSelectedAddressId(defaultAddr._id);
        else if (addresses.length > 0) setSelectedAddressId(addresses[0]._id);
      } catch (err) {
        console.error('Failed to fetch addresses', err);
      } finally {
        setLoadingAddresses(false);
      }
    };
    
    fetchAddresses();
  }, [isLoaded, isSignedIn, getToken]);

  // Check delivery eligibility whenever address changes
  useEffect(() => {
    let isCurrent = true;

    const checkDelivery = async () => {
      if (!selectedAddressId || !savedAddresses.length) {
        setDeliveryStatus(null);
        setCheckingDelivery(false);
        return;
      }
      const addr = savedAddresses.find(a => a._id === selectedAddressId);
      const latitude = Number((addr as any)?.latitude);
      const longitude = Number((addr as any)?.longitude);
      if (!addr || (addr as any).latitude == null || (addr as any).longitude == null ||
          !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        setDeliveryStatus({ eligible: false, message: 'Please edit your address to include delivery coordinates (Location).' });
        setCheckingDelivery(false);
        return;
      }
      
      try {
        setCheckingDelivery(true);
        setDeliveryStatus(null);
        const { data } = await api.post('/delivery/check', {
          latitude,
          longitude
        });
        const distance = typeof data.distance === 'number' ? data.distance : Number.NaN;
        const maxDistance = typeof data.maxDistance === 'number' ? data.maxDistance : deliveryPricing.maxDeliveryDistance;
        const eligible = data.isEligible === true && Number.isFinite(distance) && distance <= maxDistance;
        setDeliveryStatus({
          eligible,
          distance: Number.isFinite(distance) ? distance : undefined,
          message: eligible
            ? 'Delivery is available to your location.'
            : Number.isFinite(distance) && distance > maxDistance
              ? `Sorry, we deliver only within ${maxDistance} km. Please visit our shop to place your order.`
              : 'Unable to verify delivery eligibility. Please try again.',
          maxDistance
        });
      } catch (error: any) {
        console.error('Failed to check delivery', error);
        if (isCurrent) setDeliveryStatus({ eligible: false, message: 'Failed to check delivery eligibility. Please try again.' });
      } finally {
        if (isCurrent) setCheckingDelivery(false);
      }
    };
    
    checkDelivery();
    return () => { isCurrent = false; };
  }, [selectedAddressId, savedAddresses, deliveryPricing.maxDeliveryDistance]);

  const handleAddAddress = async (data: AddressFormValues) => {
    const token = await getToken();
    const res = await api.post('/users/addresses', data, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const updatedAddresses = res.data;
    setSavedAddresses(updatedAddresses);
    setIsAddingAddress(false);
    
    // Auto-select the newly added address (it will be the last one in the array)
    const newAddr = updatedAddresses[updatedAddresses.length - 1];
    if (newAddr) setSelectedAddressId(newAddr._id);
    
    toast.success('Address added successfully');
  };

  const handlePayment = async () => {
    if (!isSignedIn) {
      toast.error('Please sign in to place an order');
      return;
    }

    if (savedAddresses.length > 0 && !selectedAddressId) {
      toast.error('Please select a delivery address');
      return;
    }

    if (savedAddresses.length === 0) {
      toast.error('Please add a delivery address first');
      setIsAddingAddress(true);
      return;
    }

    const selectedAddress = savedAddresses.find(a => a._id === selectedAddressId);
    if (!selectedAddress) return;

    try {
      setIsProcessing(true);
      const token = await getToken();
      
      const orderData = {
        orderItems: cartItems.map((item: any) => ({
          product: item._id, // legacy/fallback
          variantId: item.variant?._id,
          size: item.size,
          color: item.color,
          qty: item.qty,
        })),
        shippingAddress: selectedAddress
      };

      const { data } = await api.post('/orders', orderData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      let emailResult: { sent: boolean; message: string } = {
        sent: data.emailNotification?.status === 'sent',
        message: data.emailNotification?.message || ''
      };

      // If the backend could not reach Web3Forms directly (e.g. Cloudflare 403), retry from the browser
      if (!emailResult.sent && data.notificationPayload) {
        emailResult = await sendOrderEmailFallback(data.notificationPayload, data.notificationReportToken);
      }

      toast.success('Order placed successfully!');
      if (!emailResult.sent) {
        toast.error(`Order saved, but store email failed: ${emailResult.message || 'Email service unavailable.'}`, { duration: 10000 });
      }
      orderPlacedRef.current = true;
      clearCart();
      const notificationStatus = emailResult.sent ? 'sent' : 'failed';
      const notificationError = emailResult.sent ? '' : `&emailError=${encodeURIComponent(emailResult.message)}`;
      router.replace(`/checkout/success?order=${data.dbOrderId}&notification=${notificationStatus}${notificationError}`);

    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to place order');
      setIsProcessing(false);
    }
  };

  if (!mounted || cartItems.length === 0) return null;

  // Backend recalculates these values from the current product records.
  const listedPrice = cartItems.reduce((sum, item) => sum + Math.max(item.compareAtPrice || item.price, item.price) * item.qty, 0);
  const discountPrice = cartItems.reduce((sum, item) => sum + Math.max(0, (item.compareAtPrice || item.price) - item.price) * item.qty, 0);
  const discountPercent = listedPrice > 0 ? Math.round((discountPrice / listedPrice) * 100) : 0;
  const shippingPrice = deliveryPricing.shippingFee;
  const deliveryPrice = deliveryPricing.deliveryFee;
  const grandTotal = total + shippingPrice + deliveryPrice;

  const selectedAddressObj = savedAddresses.find(a => a._id === selectedAddressId);

  return (
    <div className="bg-[#fcfcfc] min-h-screen">
      {/* Premium Minimal Header */}
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-6xl">
          <Link href="/" className="font-serif text-2xl font-bold tracking-tight">Ayan Bastralaya</Link>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Lock size={14} />
            <span>Secure Checkout</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 max-w-6xl py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          
          {/* Main Checkout Flow */}
          <div className="lg:col-span-7 space-y-12">
            
            {/* Delivery Information */}
            <section>
              <h2 className="text-xl font-bold tracking-tight mb-6 flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-black text-white text-xs">1</span>
                Delivery Information
              </h2>
              
              {!isSignedIn ? (
                <div className="bg-white p-6 border rounded-xl shadow-sm text-center">
                  <p className="text-muted-foreground mb-4">Please sign in to proceed with checkout.</p>
                  <Link href="/sign-in?redirect_url=/checkout">
                    <Button>Sign In</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-6">
                  
                  {loadingAddresses ? (
                    <div className="h-48 bg-muted/20 animate-pulse rounded-xl border" />
                  ) : (
                    <>
                      {/* Saved Addresses List */}
                      {savedAddresses.length > 0 && !isAddingAddress && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 gap-4">
                            {savedAddresses.map(addr => (
                              <AddressCard
                                key={addr._id}
                                address={addr}
                                selectable={true}
                                isSelected={selectedAddressId === addr._id}
                                onSelect={(a) => setSelectedAddressId(a._id)}
                              />
                            ))}
                          </div>
                          
                          <Button variant="outline" className="w-full h-12 border-dashed" onClick={() => setIsAddingAddress(true)}>
                            <Plus size={16} className="mr-2" /> Add a new address
                          </Button>
                        </div>
                      )}

                      {/* Add New Address Form */}
                      {(savedAddresses.length === 0 || isAddingAddress) && (
                        <AddressForm 
                          isFirstAddress={savedAddresses.length === 0}
                          onSubmit={handleAddAddress}
                          onCancel={() => setIsAddingAddress(false)}
                        />
                      )}
                    </>
                  )}
                </div>
              )}
            </section>

            {/* Payment Section */}
            <section className={!selectedAddressId || isAddingAddress ? 'opacity-50 pointer-events-none' : ''}>
              <h2 className="text-xl font-bold tracking-tight mb-6 flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-black text-white text-xs">2</span>
                Payment
              </h2>
              <div className="bg-white p-6 border rounded-xl shadow-sm mb-6">
                <h3 className="font-semibold mb-2">Delivery Eligibility</h3>
                <p className="text-sm text-muted-foreground mb-4">We currently deliver within {deliveryStatus?.maxDistance ?? deliveryPricing.maxDeliveryDistance} km of our store.</p>
                
                {checkingDelivery ? (
                  <div className="p-4 bg-muted/20 animate-pulse rounded border text-sm text-center">Checking delivery distance...</div>
                ) : deliveryStatus ? (
                  <div className={`p-4 rounded border text-sm ${deliveryStatus.eligible ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                    <p className="font-semibold">{deliveryStatus.eligible ? 'Delivery Available' : 'Delivery Not Available'}</p>
                    <p>{deliveryStatus.message}</p>
                    {deliveryStatus.distance !== undefined && (
                      <p className="mt-2 text-xs opacity-80">Distance from store: {deliveryStatus.distance} km</p>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-muted/20 rounded border text-sm text-center text-muted-foreground">Select an address to check delivery availability.</div>
                )}
              </div>
              
              <div className="bg-white p-6 border rounded-xl shadow-sm">
                <div className="mb-6 flex items-center gap-4 rounded-lg border border-black bg-muted/10 p-4 ring-1 ring-black">
                  <div className="flex h-8 w-12 shrink-0 items-center justify-center rounded border border-black/20 bg-muted text-xs font-bold text-black">COD</div>
                  <div>
                    <h4 className="font-semibold">Cash on Delivery</h4>
                    <p className="text-xs text-muted-foreground">Pay when your order arrives</p>
                  </div>
                </div>

                <Button 
                  onClick={handlePayment} 
                  size="lg" 
                  className="w-full text-base h-14 font-semibold group" 
                  disabled={isProcessing || !isSignedIn || !selectedAddressId || isAddingAddress || checkingDelivery || !deliveryStatus?.eligible}
                >
                  {isProcessing ? 'Processing...' : 'Place Order'}
                  {!isProcessing && <ChevronRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />}
                </Button>
                
              </div>
            </section>

          </div>

          {/* Sticky Order Summary Column */}
          <div className="lg:col-span-5 relative">
            <div className="bg-white rounded-xl p-6 sm:p-8 shadow-sm border lg:sticky lg:top-8">
              
              {/* If an address is selected, show a compact snapshot above summary */}
              {selectedAddressObj && !isAddingAddress && (
                <div className="mb-6 pb-6 border-b border-dashed">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Deliver To</h3>
                    <button onClick={() => {
                        setIsAddingAddress(false);
                        const addressesEl = document.getElementById('delivery-section');
                        if (addressesEl) addressesEl.scrollIntoView({ behavior: 'smooth' });
                      }} 
                      className="text-xs font-semibold underline text-primary"
                    >
                      Change
                    </button>
                  </div>
                  <p className="font-semibold text-sm">{selectedAddressObj.name}</p>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{selectedAddressObj.address}</p>
                  <p className="text-sm text-muted-foreground line-clamp-1">{selectedAddressObj.city}, {selectedAddressObj.pincode}</p>
                </div>
              )}

              <h2 className="text-lg font-bold tracking-tight mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6 max-h-[45vh] overflow-y-auto pr-2 custom-scrollbar">
                {cartItems.map((item: any) => (
                  <div key={`${item._id}-${item.variant?._id || 'base'}`} className="flex gap-4 group">
                    <div className="w-20 h-24 rounded-md overflow-hidden bg-muted shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <h4 className="font-semibold text-sm line-clamp-1">{item.name}</h4>
                      <div className="text-xs text-muted-foreground mt-1 space-y-0.5">
                        {item.variant?.attributes && Object.entries(item.variant.attributes).map(([key, val]) => (
                          <p key={key}>{key}: <span className="uppercase">{String(val)}</span></p>
                        ))}
                        {!item.variant && item.size && <p>Size: <span className="uppercase">{item.size}</span></p>}
                        <p>Qty: {item.qty}</p>
                      </div>
                      <div className="font-semibold text-sm mt-2">₹{(item.price * item.qty).toFixed(2)}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed pt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Price</span>
                  <span className="font-medium">₹{listedPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium">{shippingPrice === 0 ? 'Free' : `₹${shippingPrice.toFixed(2)}`}</span>
                </div>
                {discountPrice > 0 && <div className="flex justify-between text-emerald-700">
                  <span className="text-muted-foreground">Discount ({discountPercent}%)</span>
                  <span className="font-medium">-₹{discountPrice.toFixed(2)}</span>
                </div>}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="font-medium">₹{deliveryPrice.toFixed(2)}</span>
                </div>
              </div>

              <div className="border-t border-black/10 mt-4 pt-4 flex justify-between items-center">
                <span className="font-bold text-base">Total</span>
                <div className="text-right">
                  <span className="font-black text-2xl tracking-tight">₹{grandTotal.toFixed(2)}</span>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Cash on delivery</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
