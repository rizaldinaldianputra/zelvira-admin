'use client';

import { useEffect, useState } from 'react';
import { MerchantPortalService, Merchant, MerchantWallet, MerchantWithdrawRequest } from '@/services/merchant.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Wallet, ArrowUpRight } from 'lucide-react';

export default function MerchantFinancePage() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [wallet, setWallet] = useState<MerchantWallet | null>(null);
  const [withdraws, setWithdraws] = useState<MerchantWithdrawRequest[]>([]);
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    MerchantPortalService.getMyMerchants().then((list) => {
      setMerchants(list);
      if (list.length > 0) setSelectedId(list[0].id);
    });
  }, []);

  const loadFinance = async (id: number) => {
    const [w, wd] = await Promise.all([
      MerchantPortalService.getWallet(id),
      MerchantPortalService.getWithdraws(id),
    ]);
    setWallet(w);
    setWithdraws(wd?.content || []);
  };

  useEffect(() => {
    if (selectedId) loadFinance(selectedId);
  }, [selectedId]);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !amount) return;
    setSubmitting(true);
    try {
      await MerchantPortalService.requestWithdraw(
        selectedId,
        Number(amount),
        `wd-${selectedId}-${Date.now()}`
      );
      setAmount('');
      await loadFinance(selectedId);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Keuangan & Withdraw Merchant</h1>
          <p className="text-sm text-slate-500">Pantau saldo penjualan dan ajukan pencairan dana</p>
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

      {wallet && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p className="text-xs text-slate-500">Saldo Tersedia</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">
              Rp {Number(wallet.availableBalance).toLocaleString('id-ID')}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p className="text-xs text-slate-500">Total Pendapatan</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              Rp {Number(wallet.totalEarned).toLocaleString('id-ID')}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p className="text-xs text-slate-500">Total Ditarik</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              Rp {Number(wallet.totalWithdrawn).toLocaleString('id-ID')}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleWithdraw} className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <Input
          type="number"
          min="10000"
          placeholder="Nominal withdraw (Rp)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <Button type="submit" disabled={submitting || !selectedId} className="shrink-0">
          <ArrowUpRight className="h-4 w-4 mr-2" />
          {submitting ? 'Memproses...' : 'Ajukan Withdraw'}
        </Button>
      </form>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Nominal</TableHead>
            <TableHead>Rekening</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {withdraws.map((w) => (
            <TableRow key={w.id}>
              <TableCell data-label="ID">#{w.id}</TableCell>
              <TableCell data-label="Nominal">Rp {Number(w.amount).toLocaleString('id-ID')}</TableCell>
              <TableCell data-label="Rekening">{w.bankName} - {w.accountNumber}</TableCell>
              <TableCell data-label="Status">
                <Badge variant={w.status === 'COMPLETED' ? 'default' : 'secondary'}>{w.status}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
