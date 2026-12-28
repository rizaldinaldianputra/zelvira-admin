'use client';

import { useEffect, useState } from 'react';
import { MerchantService, Merchant, MerchantWithdrawRequest } from '@/services/merchant.service';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Check, X, Store, Wallet } from 'lucide-react';

export default function MerchantsAdminPage() {
  const [tab, setTab] = useState<'merchants' | 'withdraws'>('merchants');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [withdraws, setWithdraws] = useState<MerchantWithdrawRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const st = params.get('status') || '';
    setStatusFilter(st);
  }, []);

  const loadData = async (filter = statusFilter) => {
    setLoading(true);
    try {
      if (tab === 'merchants') {
        const res = await MerchantService.adminListMerchants(filter || undefined);
        setMerchants(res?.content || []);
      } else {
        const res = await MerchantService.adminListWithdraws(filter || undefined);
        setWithdraws(res?.content || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(statusFilter);
  }, [tab, statusFilter]);

  const handleApproveMerchant = async (id: number) => {
    await MerchantService.adminApproveMerchant(id);
    loadData();
  };

  const handleRejectMerchant = async (id: number) => {
    const reason = prompt('Alasan penolakan merchant:');
    if (!reason) return;
    await MerchantService.adminRejectMerchant(id, reason);
    loadData();
  };

  const handleApproveWithdraw = async (id: number) => {
    const proof = prompt('URL bukti transfer:');
    if (!proof) return;
    await MerchantService.adminApproveWithdraw(id, proof);
    loadData();
  };

  const handleRejectWithdraw = async (id: number) => {
    const reason = prompt('Alasan penolakan withdraw:');
    if (!reason) return;
    await MerchantService.adminRejectWithdraw(id, reason);
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {statusFilter === 'PENDING_REVIEW' && tab === 'merchants'
              ? 'Approve Merchant'
              : 'Merchants & Withdraws'}
          </h1>
          <p className="text-sm text-slate-500">
            Kelola daftar merchant terdaftar, persetujuan toko baru, dan pencairan saldo
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant={tab === 'merchants' ? 'default' : 'outline'} onClick={() => setTab('merchants')}>
            <Store className="h-4 w-4 mr-2" /> Merchants
          </Button>
          <Button variant={tab === 'withdraws' ? 'default' : 'outline'} onClick={() => setTab('withdraws')}>
            <Wallet className="h-4 w-4 mr-2" /> Withdraws
          </Button>
        </div>
      </div>

      {tab === 'merchants' && (
        <div className="flex flex-wrap gap-2">
          {[
            { value: '', label: 'Semua' },
            { value: 'PENDING_REVIEW', label: 'Menunggu Approval' },
            { value: 'ACTIVE', label: 'Aktif' },
            { value: 'REJECTED', label: 'Ditolak' },
          ].map((f) => (
            <Button
              key={f.value}
              size="sm"
              variant={statusFilter === f.value ? 'default' : 'outline'}
              onClick={() => setStatusFilter(f.value)}
            >
              {f.label}
            </Button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Memuat data...</div>
      ) : tab === 'merchants' ? (
        merchants.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            Belum ada merchant pada filter ini.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kode</TableHead>
                <TableHead>Nama Toko</TableHead>
                <TableHead>PIC</TableHead>
                <TableHead>Kota</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {merchants.map((m) => (
                <TableRow key={m.id}>
                  <TableCell data-label="Kode" className="font-mono text-xs">{m.code}</TableCell>
                  <TableCell data-label="Nama Toko" className="font-medium">{m.name}</TableCell>
                  <TableCell data-label="PIC">{m.picName || '-'}</TableCell>
                  <TableCell data-label="Kota">{m.cityName || '-'}</TableCell>
                  <TableCell data-label="Status">
                    <Badge variant={m.status === 'ACTIVE' ? 'default' : 'secondary'}>{m.status}</Badge>
                  </TableCell>
                  <TableCell data-label="Aksi" className="text-right space-x-2">
                    {m.status === 'PENDING_REVIEW' && (
                      <>
                        <Button size="sm" onClick={() => handleApproveMerchant(m.id)}>
                          <Check className="h-4 w-4 mr-1" /> Approve
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleRejectMerchant(m.id)}>
                          <X className="h-4 w-4 mr-1" /> Reject
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )
      ) : withdraws.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          Belum ada pengajuan withdraw.
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Merchant ID</TableHead>
              <TableHead>Nominal</TableHead>
              <TableHead>Rekening</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {withdraws.map((w) => (
              <TableRow key={w.id}>
                <TableCell data-label="ID">#{w.id}</TableCell>
                <TableCell data-label="Merchant ID">{w.merchantId}</TableCell>
                <TableCell data-label="Nominal">Rp {Number(w.amount).toLocaleString('id-ID')}</TableCell>
                <TableCell data-label="Rekening">{w.bankName} - {w.accountNumber}</TableCell>
                <TableCell data-label="Status">
                  <Badge variant={w.status === 'COMPLETED' ? 'default' : 'secondary'}>{w.status}</Badge>
                </TableCell>
                <TableCell data-label="Aksi" className="text-right space-x-2">
                  {w.status === 'PENDING' && (
                    <>
                      <Button size="sm" onClick={() => handleApproveWithdraw(w.id)}>
                        <Check className="h-4 w-4 mr-1" /> Approve
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleRejectWithdraw(w.id)}>
                        <X className="h-4 w-4 mr-1" /> Reject
                      </Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
