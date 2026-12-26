'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MerchantPortalService, Merchant, MerchantWallet } from '@/services/merchant.service';
import { Badge } from '@/components/ui/badge';
import { Store, MapPin, Wallet, Users, Package, ShoppingCart, ArrowRight } from 'lucide-react';

export default function MerchantPortalPage() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [selected, setSelected] = useState<Merchant | null>(null);
  const [wallet, setWallet] = useState<MerchantWallet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    MerchantPortalService.getMyMerchants()
      .then((list) => {
        setMerchants(list);
        if (list.length > 0) setSelected(list[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selected?.id) {
      MerchantPortalService.getWallet(selected.id).then(setWallet).catch(() => setWallet(null));
    }
  }, [selected?.id]);

  if (loading) {
    return <div className="py-12 text-center text-sm text-slate-500">Memuat Seller Center...</div>;
  }

  if (!selected) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
        <Store className="h-10 w-10 text-pink-600 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Belum Ada Toko Merchant</h2>
        <p className="text-sm text-slate-500">Akun Anda belum terhubung dengan merchant aktif.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-pink-600/10 text-pink-600 flex items-center justify-center">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{selected.name}</h1>
              <Badge variant={selected.status === 'ACTIVE' ? 'default' : 'secondary'}>{selected.status}</Badge>
            </div>
            <p className="text-xs text-slate-500 font-mono">{selected.code}</p>
          </div>
        </div>

        {merchants.length > 1 && (
          <select
            value={selected.id}
            onChange={(e) => setSelected(merchants.find((m) => m.id === Number(e.target.value)) || null)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
          >
            {merchants.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1">
          <p className="text-xs text-slate-500 flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> Alamat Origin Pengiriman</p>
          <p className="text-sm font-medium text-slate-900 dark:text-white">{selected.addressLine || '-'}</p>
          <p className="text-xs text-slate-500">{[selected.cityName, selected.provinceName].filter(Boolean).join(', ')}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1">
          <p className="text-xs text-slate-500 flex items-center gap-1.5"><Wallet className="h-3.5 w-3.5" /> Saldo Tersedia</p>
          <p className="text-2xl font-bold text-emerald-600">
            Rp {Number(wallet?.availableBalance ?? 0).toLocaleString('id-ID')}
          </p>
          <p className="text-xs text-slate-500">Rekening: {selected.bankName || '-'} {selected.accountNumber || ''}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1">
          <p className="text-xs text-slate-500">PIC Toko</p>
          <p className="text-sm font-medium text-slate-900 dark:text-white">{selected.picName || '-'}</p>
          <p className="text-xs text-slate-500">{selected.picPhone || '-'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: 'Master Produk', desc: 'Kelola produk & stok toko', href: '/admin/products', icon: Package },
          { title: 'Order Masuk', desc: 'Proses pesanan pembeli', href: '/admin/orders', icon: ShoppingCart },
          { title: 'Keuangan & Withdraw', desc: 'Tarik saldo penjualan', href: '/admin/merchant-finance', icon: Wallet },
          { title: 'Tim Merchant', desc: 'Atur staff & akses menu', href: '/admin/merchant-team', icon: Users },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-pink-500/50 transition flex items-center justify-between"
          >
            <div className="space-y-1">
              <card.icon className="h-5 w-5 text-pink-600" />
              <p className="font-semibold text-sm text-slate-900 dark:text-white">{card.title}</p>
              <p className="text-xs text-slate-500">{card.desc}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Link>
        ))}
      </div>
    </div>
  );
}
