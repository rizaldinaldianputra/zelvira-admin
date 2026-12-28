'use client';

import { useEffect, useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { MerchantService, Merchant, MerchantWithdrawRequest } from '@/services/merchant.service';
import { CrudTable } from '@/components/admin/crud-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Check, X, Store, Wallet, Eye, Ban, ShieldCheck, ExternalLink } from 'lucide-react';

export default function MerchantsAdminPage() {
  const [tab, setTab] = useState<'merchants' | 'withdraws'>('merchants');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [withdraws, setWithdraws] = useState<MerchantWithdrawRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detail, setDetail] = useState<{ merchant?: Merchant; documents?: any[]; wallet?: any } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setStatusFilter(params.get('status') || '');
  }, []);

  const loadData = async (filter = statusFilter) => {
    setLoading(true);
    setErrorMsg('');
    try {
      if (tab === 'merchants') {
        const res = await MerchantService.adminListMerchants(filter || undefined);
        setMerchants(Array.isArray(res?.content) ? res.content : Array.isArray(res) ? res : []);
      } else {
        const res = await MerchantService.adminListWithdraws(filter || undefined);
        setWithdraws(Array.isArray(res?.content) ? res.content : Array.isArray(res) ? res : []);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal memuat data. Pastikan Anda login sebagai Super Admin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(statusFilter);
  }, [tab, statusFilter]);

  const handleOpenDetail = async (id: number) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetail(null);
    try {
      const res = await MerchantService.adminGetMerchantDetail(id);
      setDetail(res);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleApproveMerchant = async (id: number) => {
    await MerchantService.adminApproveMerchant(id);
    loadData();
    if (detail?.merchant?.id === id) handleOpenDetail(id);
  };

  const handleRejectMerchant = async (id: number) => {
    const reason = prompt('Alasan penolakan merchant:');
    if (!reason) return;
    await MerchantService.adminRejectMerchant(id, reason);
    loadData();
    if (detail?.merchant?.id === id) handleOpenDetail(id);
  };

  const handleSuspendMerchant = async (id: number) => {
    const reason = prompt('Alasan ban / nonaktifkan merchant:');
    if (!reason) return;
    await MerchantService.adminSuspendMerchant(id, reason);
    loadData();
    if (detail?.merchant?.id === id) handleOpenDetail(id);
  };

  const handleActivateMerchant = async (id: number) => {
    await MerchantService.adminActivateMerchant(id);
    loadData();
    if (detail?.merchant?.id === id) handleOpenDetail(id);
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
        cell: ({ row }) => {
          const s = row.original.status;
          const variant = s === 'ACTIVE' ? 'default' : s === 'SUSPENDED' || s === 'REJECTED' ? 'destructive' : 'secondary';
          return <Badge variant={variant}>{s}</Badge>;
        },
      },
      {
        id: 'aksi',
        header: 'Aksi',
        cell: ({ row }) => {
          const m = row.original;
          return (
            <div className="flex flex-wrap items-center gap-1.5">
              <Button size="sm" variant="outline" onClick={() => handleOpenDetail(m.id)}>
                <Eye className="h-3.5 w-3.5 mr-1" /> Detail
              </Button>
              {m.status === 'PENDING_REVIEW' && (
                <>
                  <Button size="sm" onClick={() => handleApproveMerchant(m.id)}>
                    <Check className="h-3.5 w-3.5 mr-1" /> Approve
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleRejectMerchant(m.id)}>
                    <X className="h-3.5 w-3.5 mr-1" /> Reject
                  </Button>
                </>
              )}
              {m.status === 'ACTIVE' && m.id !== 1 && (
                <Button size="sm" variant="destructive" onClick={() => handleSuspendMerchant(m.id)}>
                  <Ban className="h-3.5 w-3.5 mr-1" /> Ban
                </Button>
              )}
              {(m.status === 'SUSPENDED' || m.status === 'REJECTED') && (
                <Button size="sm" onClick={() => handleActivateMerchant(m.id)}>
                  <ShieldCheck className="h-3.5 w-3.5 mr-1" /> Aktifkan
                </Button>
              )}
            </div>
          );
        },
      },
    ],
    [statusFilter, detail]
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
                <Check className="h-3.5 w-3.5 mr-1" /> Approve
              </Button>
              <Button size="sm" variant="destructive" onClick={() => handleRejectWithdraw(row.original.id)}>
                <X className="h-3.5 w-3.5 mr-1" /> Reject
              </Button>
            </div>
          ) : (
            <span className="text-xs text-slate-400">-</span>
          ),
      },
    ],
    [statusFilter]
  );

  const dm = detail?.merchant;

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
            Kelola daftar merchant terdaftar, persetujuan toko baru, ban/nonaktifkan, dan pencairan saldo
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
            { value: 'SUSPENDED', label: 'Disuspend / Banned' },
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

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-900 p-3.5 text-sm text-red-600 dark:text-red-400">
          {errorMsg}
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

      {/* Detail Merchant Modal */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detail Merchant</DialogTitle>
          </DialogHeader>
          {detailLoading ? (
            <p className="py-8 text-center text-sm text-slate-500">Memuat detail...</p>
          ) : dm ? (
            <div className="space-y-5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{dm.name}</h3>
                  <p className="text-xs font-mono text-slate-500">{dm.code} • slug: {dm.slug}</p>
                </div>
                <Badge variant={dm.status === 'ACTIVE' ? 'default' : dm.status === 'SUSPENDED' || dm.status === 'REJECTED' ? 'destructive' : 'secondary'}>
                  {dm.status}
                </Badge>
              </div>

              {dm.rejectionReason && (
                <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 p-3 text-xs text-red-600 dark:text-red-400">
                  Catatan / Alasan: {dm.rejectionReason}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                  <p className="text-[11px] text-slate-400">PIC Toko</p>
                  <p className="font-medium">{dm.picName || '-'}</p>
                  <p className="text-xs text-slate-500">{dm.picPhone || '-'}</p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                  <p className="text-[11px] text-slate-400">Rekening Pencairan</p>
                  <p className="font-medium">{dm.bankName || '-'} {dm.accountNumber || ''}</p>
                  <p className="text-xs text-slate-500">a/n {dm.accountHolderName || '-'}</p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 sm:col-span-2">
                  <p className="text-[11px] text-slate-400">Alamat Origin Pengiriman</p>
                  <p className="font-medium">{dm.addressLine || '-'}</p>
                  <p className="text-xs text-slate-500">
                    {[dm.cityName, dm.provinceName].filter(Boolean).join(', ')}
                  </p>
                </div>
              </div>

              {detail?.wallet && (
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3">
                    <p className="text-[11px] text-slate-400">Saldo Tersedia</p>
                    <p className="font-bold text-emerald-600">
                      Rp {Number(detail.wallet.availableBalance || 0).toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3">
                    <p className="text-[11px] text-slate-400">Total Pendapatan</p>
                    <p className="font-bold">
                      Rp {Number(detail.wallet.totalEarned || 0).toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3">
                    <p className="text-[11px] text-slate-400">Total Ditarik</p>
                    <p className="font-bold">
                      Rp {Number(detail.wallet.totalWithdrawn || 0).toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Dokumen Verifikasi ({detail?.documents?.length || 0})
                </p>
                {(!detail?.documents || detail.documents.length === 0) ? (
                  <p className="text-xs text-slate-500">Belum ada dokumen terunggah.</p>
                ) : (
                  <div className="space-y-2">
                    {detail.documents.map((doc: any) => (
                      <div key={doc.id} className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs">
                        <span className="font-medium">{doc.docType}</span>
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-pink-600 font-semibold hover:underline"
                        >
                          Lihat File <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                {dm.status === 'PENDING_REVIEW' && (
                  <>
                    <Button size="sm" onClick={() => handleApproveMerchant(dm.id)}>
                      <Check className="h-4 w-4 mr-1" /> Approve
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleRejectMerchant(dm.id)}>
                      <X className="h-4 w-4 mr-1" /> Reject
                    </Button>
                  </>
                )}
                {dm.status === 'ACTIVE' && dm.id !== 1 && (
                  <Button size="sm" variant="destructive" onClick={() => handleSuspendMerchant(dm.id)}>
                    <Ban className="h-4 w-4 mr-1" /> Ban / Nonaktifkan
                  </Button>
                )}
                {(dm.status === 'SUSPENDED' || dm.status === 'REJECTED') && (
                  <Button size="sm" onClick={() => handleActivateMerchant(dm.id)}>
                    <ShieldCheck className="h-4 w-4 mr-1" /> Aktifkan Kembali
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-slate-500">Data merchant tidak ditemukan.</p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
