'use client';

import { useEffect, useState } from 'react';
import { apiClient as api } from '@/services/api.client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Bot, Plus, Trash2 } from 'lucide-react';

interface AiKnowledgeItem {
  id: number;
  category: string;
  title: string;
  content: string;
  keywords?: string;
  isActive: boolean;
}

const STORAGE_KEY = 'zelvira_ai_knowledge_fallback';

export default function AiTrainingPage() {
  const [items, setItems] = useState<AiKnowledgeItem[]>([]);
  const [category, setCategory] = useState('JOIN_MERCHANT');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [keywords, setKeywords] = useState('');
  const [saving, setSaving] = useState(false);

  const loadItems = async () => {
    try {
      const res = await api.get('/admin/ai-knowledge');
      setItems(res.data?.data ?? res.data ?? []);
    } catch {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) setItems(JSON.parse(cached));
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    const payload = { category, title: title.trim(), content: content.trim(), keywords: keywords.trim(), isActive: true };
    try {
      await api.post('/admin/ai-knowledge', payload);
      await loadItems();
    } catch {
      const next = [{ id: Date.now(), ...payload }, ...items];
      setItems(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } finally {
      setTitle('');
      setContent('');
      setKeywords('');
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/admin/ai-knowledge/${id}`);
      await loadItems();
    } catch {
      const next = items.filter((i) => i.id !== id);
      setItems(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-pink-600/10 text-pink-600 flex items-center justify-center">
          <Bot className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Training Zelvira AI Assistant</h1>
          <p className="text-sm text-slate-500">Tambah knowledge base (register, login, join merchant, promo, dll)</p>
        </div>
      </div>

      <form onSubmit={handleAdd} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            <option value="JOIN_MERCHANT">Join Jadi Merchant</option>
            <option value="REGISTER_LOGIN">Register & Login</option>
            <option value="PROMO">Promo & Voucher</option>
            <option value="ORDER_SHIPPING">Order & Pengiriman</option>
            <option value="GENERAL">Umum</option>
          </select>
          <Input
            placeholder="Keywords (pisah koma, misal: merchant, daftar, toko)"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
          />
        </div>

        <Input
          placeholder="Judul / Pertanyaan (misal: Bagaimana cara daftar jadi merchant Zelvira?)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <textarea
          rows={4}
          placeholder="Isi knowledge / jawaban yang harus dipahami AI..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
        />

        <Button type="submit" disabled={saving}>
          <Plus className="h-4 w-4 mr-2" />
          {saving ? 'Menyimpan...' : 'Tambah Knowledge AI'}
        </Button>
      </form>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Kategori</TableHead>
            <TableHead>Judul / Topik</TableHead>
            <TableHead>Konten Knowledge</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell data-label="Kategori">
                <Badge variant="secondary">{item.category}</Badge>
              </TableCell>
              <TableCell data-label="Judul" className="font-medium">{item.title}</TableCell>
              <TableCell data-label="Konten" className="max-w-md truncate text-slate-500">{item.content}</TableCell>
              <TableCell data-label="Aksi" className="text-right">
                <Button size="sm" variant="destructive" onClick={() => handleDelete(item.id)}>
                  <Trash2 className="h-4 w-4 mr-1" /> Hapus
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
