'use client';

import { useEffect, useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { MerchantService, Merchant, MerchantWithdrawRequest } from '@/services/merchant.service';
import { CrudTable } from '@/components/admin/crud-table';
import { Button } from '@/components/ui/button';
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
    setStatusFilter(params.get('status') || '');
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

  const merchantColumns = useMemo<ColumnDef<Merchant>[]>(
    () => [
      {
        accessorKey: 'code',
        header: 'Kode',
        cell: ({ row }) => <span className="font-mono text-xs">{row.original.code}</span>,
      },
      {
        accessorKey: 'name',
        header: 'Nama Toko',
        cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
      },
      {
        accessorKey: 'picName',
        header: 'PIC',
        cell: ({ row }) => row.original.picName || '-',
      },
      {
        accessorKey: 'cityName',
        header: 'Kota',
        cell: ({ row }) => row.original.cityName || '-',
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <Badge variant={row.original.status === 'ACTIVE' ? 'default' : 'secondary'}>
            {row.original.status}
          </Badge>
        ),
      },
      {
        id: 'aksi',
        header: 'Aksi',
        cell: ({ row }) =>
          row.original.status === 'PENDING_REVIEW' ? (
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={() => handleApproveMerchant(row.original.id)}>
                <Check className="h-4 w-4 mr-1" /> Approve
              </Button>
              <Button size="sm" variant="destructive" onClick={() => handleRejectMerchant(row.original.id)}>
                <X className="h-4 w-4 mr-1" /> Reject
              </Button>
            </div>
          ) : (
            <span className="text-xs text-slate-400">-</span>
          ),
      },
    ],
    [statusFilter]
  );

  const withdrawColumns = useMemo<ColumnDef<MerchantWithdrawRequest>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'ID',
        cell: ({ row }) => `#${row.original.id}`,
      },
      {
        accessorKey: 'merchantId',
        header: 'Merchant ID',
      },
      {
        accessorKey: 'amount',
        header: 'Nominal',
        cell: ({ row }) => `Rp ${Number(row.original.amount).toLocaleString('id-ID')}`,
      },
      {
        id: 'rekening',
        header: 'Rekening',
        cell: ({ row }) => `${row.original.bankName} - ${row.original.accountNumber}`,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <Badge variant={row.original.status === 'COMPLETED' ? 'default' : 'secondary'}>
            {row.original.status}
          </Badge>
        ),
      },
      {
        id: 'aksi',
        header: 'Aksi',
        cell: ({ row }) =>
          row.original.status === 'PENDING' ? (
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={() => handleApproveWithdraw(row.original.id)}>
                <Check className="h-4 w-4 mr-1" /> Approve
              </Button>
              <Button size="sm" variant="destructive" onClick={() => handleRejectWithdraw(row.original.id)}>
                <X className="h-4 w-4 mr-1" /> Reject
              </Button>
            </div>
          ) : (
            <span className="text-xs text-slate-400">-</span>
          ),
      },
    ],
    [statusFilter]
  );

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

      {tab === 'merchants' ? (
        <CrudTable
          columns={merchantColumns}
          data={merchants}
          searchKey="name"
          hasActions={false}
          isLoading={loading}
        />
      ) : (
        <CrudTable
          columns={withdrawColumns}
          data={withdraws}
          searchKey="bankName"
          hasActions={false}
          isLoading={loading}
        />
      )}
    </div>
  );
}
