'use client';

import { useEffect, useState } from 'react';
import { MerchantService, Merchant, MerchantWithdrawRequest } from '@/services/merchant.service';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Check, X, Store, Wallet } from 'lucide-react';

export default function MerchantsAdminPage() {
  const [tab, setTab] = useState<'merchants' | 'withdraws'>('merchants');
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [withdraws, setWithdraws] = useState<MerchantWithdrawRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      if (tab === 'merchants') {
        const res = await MerchantService.adminListMerchants();
        setMerchants(res?.content || []);
      } else {
        const res = await MerchantService.adminListWithdraws();
        setWithdraws(res?.content || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [tab]);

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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Merchants & Withdraws</h1>
          <p className="text-sm text-slate-500">Kelola pendaftaran merchant dan pencairan saldo</p>
        </div>
        <div className="flex gap-2">
          <Button variant={tab === 'merchants' ? 'default' : 'outline'} onClick={() => setTab('merchants')}>
            <Store className="h-4 w-4 mr-2" /> Merchants
          </Button>
          <Button variant={tab === 'withdraws' ? 'default' : 'outline'} onClick={() => setTab('withdraws')}>
            <Wallet className="h-4 w-4 mr-2" /> Withdraws
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Memuat data...</div>
      ) : tab === 'merchants' ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kode</TableHead>
              <TableHead>Nama Toko</TableHead>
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
