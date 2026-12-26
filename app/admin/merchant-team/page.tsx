'use client';

import { useEffect, useState } from 'react';
import { MerchantPortalService, Merchant, MerchantMember } from '@/services/merchant.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { UserPlus, Trash2 } from 'lucide-react';

export default function MerchantTeamPage() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [members, setMembers] = useState<MerchantMember[]>([]);
  const [userIdInput, setUserIdInput] = useState('');
  const [role, setRole] = useState<MerchantMember['role']>('STAFF_INVENTORY');
  const [selectedMenus, setSelectedMenus] = useState<string[]>(['merchant_portal', 'products', 'orders']);

  const MENU_OPTIONS = [
    { key: 'merchant_portal', label: 'Dashboard Toko' },
    { key: 'order_tasks', label: 'Order Tasks' },
    { key: 'orders', label: 'Semua Pesanan' },
    { key: 'products', label: 'Produk Saya' },
    { key: 'purchase_orders', label: 'Purchase Orders' },
    { key: 'goods_receipts', label: 'Goods Receipts' },
    { key: 'stock_transactions', label: 'Mutasi Stok' },
    { key: 'merchant_finance', label: 'Saldo & Withdraw' },
    { key: 'merchant_team', label: 'Tim & Akses Staff' },
    { key: 'profile', label: 'Profil Toko' },
  ];

  const toggleMenu = (key: string) => {
    setSelectedMenus((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  useEffect(() => {
    MerchantPortalService.getMyMerchants().then((list) => {
      setMerchants(list);
      if (list.length > 0) setSelectedId(list[0].id);
    });
  }, []);

  const loadMembers = async (id: number) => {
    const list = await MerchantPortalService.getMembers(id);
    setMembers(list);
  };

  useEffect(() => {
    if (selectedId) loadMembers(selectedId);
  }, [selectedId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !userIdInput) return;
    await MerchantPortalService.addMember(selectedId, Number(userIdInput), role, selectedMenus.join(','));
    setUserIdInput('');
    await loadMembers(selectedId);
  };

  const handleRemove = async (targetUserId: number) => {
    if (!selectedId) return;
    await MerchantPortalService.removeMember(selectedId, targetUserId);
    await loadMembers(selectedId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tim Pengelola Merchant</h1>
          <p className="text-sm text-slate-500">Tambahkan staff untuk mengelola stok, order, atau keuangan toko</p>
        </div>
        {merchants.length > 1 && (
          <select
            value={selectedId ?? ''}
            onChange={(e) => setSelectedId(Number(e.target.value))}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
          >
            {merchants.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        )}
      </div>

      <form onSubmit={handleAdd} className="space-y-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            type="number"
            placeholder="User ID yang akan ditambahkan"
            value={userIdInput}
            onChange={(e) => setUserIdInput(e.target.value)}
            required
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as MerchantMember['role'])}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
          >
            <option value="MANAGER">MANAGER</option>
            <option value="STAFF_INVENTORY">STAFF_INVENTORY</option>
            <option value="STAFF_ORDER">STAFF_ORDER</option>
            <option value="STAFF_FINANCE">STAFF_FINANCE</option>
            <option value="STAFF_MARKETING">STAFF_MARKETING</option>
          </select>
          <Button type="submit" disabled={!selectedId} className="shrink-0">
            <UserPlus className="h-4 w-4 mr-2" /> Tambah Anggota
          </Button>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 mb-2">Akses Menu Staff:</p>
          <div className="flex flex-wrap gap-2">
            {MENU_OPTIONS.map((opt) => (
              <label key={opt.key} className="inline-flex items-center gap-1.5 text-xs bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedMenus.includes(opt.key)}
                  onChange={() => toggleMenu(opt.key)}
                />
                {opt.label}
              </label>
            ))}
          </div>
        </div>
      </form>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User ID</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Akses Menu</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((m) => (
            <TableRow key={m.id}>
              <TableCell data-label="User ID">#{m.userId}</TableCell>
              <TableCell data-label="Role"><Badge variant="secondary">{m.role}</Badge></TableCell>
              <TableCell data-label="Akses Menu" className="text-xs text-slate-500">
                {m.role === 'OWNER' ? 'Semua Menu Merchant' : (m.menuKeys || '-')}
              </TableCell>
              <TableCell data-label="Aksi" className="text-right">
                {m.role !== 'OWNER' && (
                  <Button size="sm" variant="destructive" onClick={() => handleRemove(m.userId)}>
                    <Trash2 className="h-4 w-4 mr-1" /> Hapus
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
