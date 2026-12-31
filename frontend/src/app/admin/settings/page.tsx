'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';;
import api from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { toast } from 'react-hot-toast';

interface HomepageRow {
  title: string;
  terms: string[];
  enabled: boolean;
}

interface StoreSettings {
  storeName?: string;
  storeEmail?: string;
  storePhone?: string;
  currency?: string;
  homepageEyebrow?: string;
  homepageTitle?: string;
  homepageDescription?: string;
  homepageRows?: HomepageRow[];
  shopLatitude?: number;
  shopLongitude?: number;
  maxDeliveryDistance?: number;
  maxDeliveryDays?: number;
  shippingFee?: number;
  deliveryFee?: number;
  freeShippingThreshold?: number;
  [key: string]: string | number | boolean | HomepageRow[] | undefined;
}

export default function AdminSettingsPage() {
  const { getToken } = useAuth();
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const token = await getToken();
        const { data } = await api.get('/admin/settings', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSettings(data);
      } catch {
        toast.error('Failed to load settings');
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, [getToken]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.type === 'number' ? Number(e.target.value) : e.target.value;
    setSettings({ ...settings, [e.target.name]: value });
  };

  const handleRowsChange = (value: string) => {
    const homepageRows = value.split('\n').map((line: string) => {
      const [title, terms = ''] = line.split('|');
      return { title: title.trim(), terms: terms.split(',').map((term: string) => term.trim()).filter(Boolean), enabled: true };
    }).filter((row) => row.title);
    setSettings({ ...settings, homepageRows });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const token = await getToken();
      await api.put('/admin/settings', settings, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Settings updated successfully');
    } catch {
      toast.error('Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 animate-pulse text-muted-foreground">Loading settings...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Store Settings</h1>
        <p className="text-muted-foreground mt-1">Manage global store configurations and delivery rules.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-8">

        <div className="space-y-6 rounded-xl border bg-white p-6 shadow-sm">
          <div>
            <h2 className="mb-1 text-lg font-semibold">Homepage Showroom</h2>
            <p className="text-sm text-muted-foreground">Edit the copy and product rail labels shown on the landing page.</p>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Eyebrow</label>
              <input name="homepageEyebrow" value={settings?.homepageEyebrow || ''} onChange={handleChange} className="w-full rounded-md border bg-muted/20 px-3 py-2 text-sm outline-none focus:border-primary" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Headline</label>
              <input name="homepageTitle" value={settings?.homepageTitle || ''} onChange={handleChange} className="w-full rounded-md border bg-muted/20 px-3 py-2 text-sm outline-none focus:border-primary" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Description</label>
              <textarea name="homepageDescription" value={settings?.homepageDescription || ''} onChange={(e) => setSettings({ ...settings, homepageDescription: e.target.value })} rows={3} className="w-full rounded-md border bg-muted/20 px-3 py-2 text-sm outline-none focus:border-primary" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Product rails</label>
              <textarea value={(settings?.homepageRows || []).map((row: { title: string; terms?: string[] }) => `${row.title}|${(row.terms || []).join(', ')}`).join('\n')} onChange={(e) => handleRowsChange(e.target.value)} rows={5} className="w-full rounded-md border bg-muted/20 px-3 py-2 text-sm outline-none focus:border-primary" />
              <p className="mt-2 text-xs text-muted-foreground">One row per line: label|matching product words. Product names and categories decide where they&apos;ll appear.</p>
            </div>
          </div>
        </div>
        
        {/* General Store Details */}
        <div className="bg-white p-6 border rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold mb-4">General Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Store Name</label>
              <input name="storeName" value={settings?.storeName || ''} onChange={handleChange} className="w-full rounded-md border bg-muted/20 px-3 py-2 text-sm outline-none focus:border-black transition-all" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Store Email</label>
              <input type="email" name="storeEmail" value={settings?.storeEmail || ''} onChange={handleChange} className="w-full rounded-md border bg-muted/20 px-3 py-2 text-sm outline-none focus:border-black transition-all" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Store Phone</label>
              <input name="storePhone" value={settings?.storePhone || ''} onChange={handleChange} className="w-full rounded-md border bg-muted/20 px-3 py-2 text-sm outline-none focus:border-black transition-all" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Currency</label>
              <input name="currency" value={settings?.currency || ''} onChange={handleChange} className="w-full rounded-md border bg-muted/20 px-3 py-2 text-sm outline-none focus:border-black transition-all" />
            </div>
          </div>
        </div>

        {/* Delivery & Logistics */}
        <div className="bg-white p-6 border rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Delivery & Logistics</h2>
          <div className="bg-primary/5 p-4 rounded-lg mb-6 border border-primary/20">
            <h4 className="font-semibold text-primary mb-1">Geographic Delivery Rules</h4>
            <p className="text-sm text-primary/80">
              Customers outside the configured range are asked to visit the shop.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Shipping Cost (₹)</label>
              <input type="number" min="0" step="0.01" name="shippingFee" value={settings?.shippingFee ?? ''} onChange={handleChange} className="w-full rounded-md border bg-muted/20 px-3 py-2 text-sm outline-none focus:border-black transition-all" />
              <p className="mt-1 text-xs text-muted-foreground">Applied to every order.</p>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Delivery Cost (₹)</label>
              <input type="number" min="0" step="0.01" name="deliveryFee" value={settings?.deliveryFee ?? ''} onChange={handleChange} className="w-full rounded-md border bg-muted/20 px-3 py-2 text-sm outline-none focus:border-black transition-all" />
              <p className="mt-1 text-xs text-muted-foreground">Added to every delivered order.</p>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Shop Latitude (Store Location)</label>
              <input type="number" step="any" name="shopLatitude" value={settings?.shopLatitude || ''} onChange={handleChange} className="w-full rounded-md border bg-muted/20 px-3 py-2 text-sm outline-none focus:border-black transition-all" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Shop Longitude (Store Location)</label>
              <input type="number" step="any" name="shopLongitude" value={settings?.shopLongitude || ''} onChange={handleChange} className="w-full rounded-md border bg-muted/20 px-3 py-2 text-sm outline-none focus:border-black transition-all" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Max Delivery Distance (KM)</label>
              <input type="number" min="0" max="20000" step="0.1" name="maxDeliveryDistance" value={settings?.maxDeliveryDistance ?? ''} onChange={handleChange} className="w-full rounded-md border bg-muted/20 px-3 py-2 text-sm outline-none focus:border-black transition-all" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Max Delivery Time (Days)</label>
              <input type="number" name="maxDeliveryDays" value={settings?.maxDeliveryDays || ''} onChange={handleChange} className="w-full rounded-md border bg-muted/20 px-3 py-2 text-sm outline-none focus:border-black transition-all" />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button type="submit" disabled={saving} size="lg">
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </form>
    </div>
  );
}
