'use client';

import { useState } from 'react';
import Link from 'next/link';
import { apiClient as api } from '@/services/api.client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Store, CheckCircle2, ArrowRight } from 'lucide-react';

export default function RegisterMerchantPage() {
  const [form, setForm] = useState({
    name: '',
    description: '',
    picName: '',
    picPhone: '',
    addressLine: '',
    provinceName: '',
    cityName: '',
    districtName: '',
    postalCode: '',
    bankName: '',
    accountNumber: '',
    accountHolderName: '',
    ktpUrl: '',
    npwpUrl: '',
    nibUrl: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const documents = [
        form.ktpUrl ? { docType: 'KTP_OWNER', fileUrl: form.ktpUrl } : null,
        form.npwpUrl ? { docType: 'NPWP', fileUrl: form.npwpUrl } : null,
        form.nibUrl ? { docType: 'SIUP_NIB', fileUrl: form.nibUrl } : null,
      ].filter(Boolean);

      await api.post('/merchants/register', {
        merchant: {
          name: form.name,
          description: form.description,
          picName: form.picName,
          picPhone: form.picPhone,
          addressLine: form.addressLine,
          provinceName: form.provinceName,
          cityName: form.cityName,
          districtName: form.districtName,
          postalCode: form.postalCode,
          bankName: form.bankName,
          accountNumber: form.accountNumber,
          accountHolderName: form.accountHolderName,
        },
        documents,
      });
      setSuccess(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Gagal mendaftar merchant. Pastikan Anda sudah login.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl p-8 text-center shadow-sm border border-slate-200 dark:border-slate-800 space-y-4">
          <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Pendaftaran Terkirim!</h1>
          <p className="text-sm text-slate-500">
            Pengajuan merchant mitra Zelvira Anda sedang ditinjau oleh tim kami. Setelah disetujui, Anda dapat login melalui portal Admin Merchant.
          </p>
          <Link href="/login">
            <Button className="w-full mt-2">
              Ke Halaman Login Merchant <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 px-4">
      <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-pink-600/10 text-pink-600 flex items-center justify-center">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Daftar Mitra Merchant Zelvira</h1>
            <p className="text-sm text-slate-500">Buka toko Anda, kelola stok sendiri, dan pantau penjualan</p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Informasi Toko</h2>
            <Input name="name" placeholder="Nama Toko / Merchant *" required value={form.name} onChange={handleChange} />
            <Input name="description" placeholder="Deskripsi singkat toko" value={form.description} onChange={handleChange} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input name="picName" placeholder="Nama PIC / Pemilik *" required value={form.picName} onChange={handleChange} />
              <Input name="picPhone" placeholder="No. HP / WhatsApp PIC *" required value={form.picPhone} onChange={handleChange} />
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Alamat Pengiriman (Origin)</h2>
            <Input name="addressLine" placeholder="Alamat lengkap gudang / toko *" required value={form.addressLine} onChange={handleChange} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input name="provinceName" placeholder="Provinsi *" required value={form.provinceName} onChange={handleChange} />
              <Input name="cityName" placeholder="Kota / Kabupaten *" required value={form.cityName} onChange={handleChange} />
              <Input name="districtName" placeholder="Kecamatan" value={form.districtName} onChange={handleChange} />
              <Input name="postalCode" placeholder="Kode Pos *" required value={form.postalCode} onChange={handleChange} />
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Rekening Pencairan (Withdraw)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input name="bankName" placeholder="Nama Bank *" required value={form.bankName} onChange={handleChange} />
              <Input name="accountNumber" placeholder="No. Rekening *" required value={form.accountNumber} onChange={handleChange} />
              <Input name="accountHolderName" placeholder="Atas Nama *" required value={form.accountHolderName} onChange={handleChange} />
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Dokumen Verifikasi</h2>
            <Input name="ktpUrl" placeholder="URL Foto KTP Pemilik *" required value={form.ktpUrl} onChange={handleChange} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input name="npwpUrl" placeholder="URL NPWP (opsional)" value={form.npwpUrl} onChange={handleChange} />
              <Input name="nibUrl" placeholder="URL SIUP / NIB (opsional)" value={form.nibUrl} onChange={handleChange} />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <Link href="/login" className="text-sm text-pink-600 hover:underline">
              Sudah terdaftar? Login Merchant di sini
            </Link>
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              {loading ? 'Mengirim...' : 'Daftar Jadi Mitra Merchant'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
