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
    await MerchantPortalService.addMember(selectedId, Number(userIdInput), role);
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

      <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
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
        </select>
        <Button type="submit" disabled={!selectedId} className="shrink-0">
          <UserPlus className="h-4 w-4 mr-2" /> Tambah Anggota
        </Button>
      </form>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User ID</TableHead>
            <TableHead>Role</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((m) => (
            <TableRow key={m.id}>
              <TableCell data-label="User ID">#{m.userId}</TableCell>
              <TableCell data-label="Role"><Badge variant="secondary">{m.role}</Badge></TableCell>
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
