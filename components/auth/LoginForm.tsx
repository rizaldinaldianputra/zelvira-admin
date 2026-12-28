'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Lock, Mail, Loader2, Eye, EyeOff, ShieldCheck, ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { authService } from '@/services/auth.service';

const loginSchema = z.object({
  email: z.string().email({ message: 'Alamat email tidak valid' }),
  password: z.string().min(6, { message: 'Password minimal 6 karakter' }),
});

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    setIsLoading(true);
    try {
      await authService.login(values);
      toast({
        title: 'Akses Diberikan',
        description: 'Selamat datang di Konsol Administrator Zelvira.',
      });
      const searchParams = new URLSearchParams(window.location.search);
      const next = searchParams.get('next');
      router.push(next || '/admin');
      router.refresh();
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message ||
        err.message ||
        'Otentikasi gagal. Periksa kembali email dan kata sandi admin Anda.';
      toast({
        title: 'Autentikasi Gagal',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full bg-slate-900/95 text-white backdrop-blur-2xl p-8 md:p-10 rounded-[2.5rem] border border-white/10 shadow-2xl shadow-black/40">
      <div className="flex justify-center mb-6">
        <img
          src="/logo.png"
          alt="Zelvira Logo"
          className="h-12 w-auto max-w-[220px] object-contain drop-shadow-md"
        />
      </div>

      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/10 text-pink-400 text-xs font-bold mb-3 border border-pink-500/20">
          <ShieldCheck size={13} className="text-pink-400" /> Portal Akses Administrator
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white uppercase">
          Masuk Konsol Admin
        </h2>
        <p className="text-xs md:text-sm text-slate-400 mt-1.5">
          Gunakan kredensial akun staf atau administrator resmi Zelvira.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Email Administrator
                </FormLabel>
                <FormControl>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-pink-500 transition-colors" />
                    <Input
                      type="email"
                      placeholder="admin@zelvira.com"
                      className="pl-11 h-12 rounded-2xl bg-slate-800/90 border border-slate-700/60 text-white font-medium focus:bg-slate-900 focus:border-pink-500 focus-visible:ring-pink-500 placeholder:text-slate-500 shadow-inner"
                      {...field}
                      disabled={isLoading}
                    />
                  </div>
                </FormControl>
                <FormMessage className="text-xs font-semibold text-rose-400" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Password
                </FormLabel>
                <FormControl>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-pink-500 transition-colors" />
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      className="pl-11 pr-11 h-12 rounded-2xl bg-slate-800/90 border border-slate-700/60 text-white font-medium focus:bg-slate-900 focus:border-pink-500 focus-visible:ring-pink-500 placeholder:text-slate-500 shadow-inner"
                      {...field}
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </FormControl>
                <FormMessage className="text-xs font-semibold text-rose-400" />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 mt-2 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white font-bold uppercase tracking-wider shadow-lg shadow-pink-600/25 transition-all"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Memverifikasi...
              </>
            ) : (
              <>
                Masuk Konsol Admin <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}
