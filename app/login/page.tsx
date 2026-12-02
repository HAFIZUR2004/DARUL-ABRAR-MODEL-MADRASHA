'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import {
  IdCard,
  Lock,
  LogIn,
  LayoutDashboard,
  Eye,
  EyeOff,
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function LoginPage() {
  const [formData, setFormData] = useState({ id: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const user = await login(formData.id, formData.password);

      toast.success('লগইন সফল হয়েছে!');

      // ✅ Role-based redirect
      if (user.role === 'admin') {
        router.push('/admin/dashboard');
      } else if (user.role === 'teacher') {
        router.push('/teacher');
      } else if (user.role === 'student') {
        router.push('/student');
      } else {
        // pending হলে login API থেকেই block হবে, তবু সেফটি
        toast.error('আপনার অ্যাকাউন্ট এখনো approve হয়নি।');
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'আইডি বা পাসওয়ার্ড ভুল!'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-10 shadow-2xl shadow-slate-200/60"
      >
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 rotate-3 items-center justify-center rounded-2xl bg-primary/10">
            <LayoutDashboard className="h-10 w-10 -rotate-3 text-primary" />
          </div>
          <h2 className="text-3xl font-black tracking-tight text-slate-800">
            Login
          </h2>
          <p className="mt-2 font-medium text-slate-500">
            আপনার আইডি ও পাসওয়ার্ড দিয়ে প্রবেশ করুন
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {/* ID Input */}
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              <IdCard className="h-5 w-5" />
            </div>
            <input
              type="text"
              value={formData.id}
              placeholder="Student / Teacher ID"
              required
              onChange={(e) =>
                setFormData({ ...formData, id: e.target.value })
              }
              className="w-full rounded-2xl border border-slate-100 bg-slate-50 py-4 pl-12 pr-4 font-semibold outline-none transition-all focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
            />
          </div>

          {/* Password Input */}
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              <Lock className="h-5 w-5" />
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              placeholder="Password"
              required
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              className="w-full rounded-2xl border border-slate-100 bg-slate-50 py-4 pl-12 pr-12 font-semibold outline-none transition-all focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-primary"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>

          <div className="flex justify-end px-1">
            <Link
              href="/forgot-password"
              className="text-sm font-bold text-primary transition-colors hover:text-primary/80"
            >
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center space-x-3 rounded-2xl bg-primary py-4 font-bold text-white shadow-xl shadow-primary/20 transition-all hover:bg-primary/90 active:scale-[0.98] disabled:opacity-70"
          >
            {loading ? (
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <>
                <LogIn className="h-5 w-5" />
                <span>Login Now</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-10 text-center">
          <p className="font-medium text-slate-500">
            অ্যাকাউন্ট নেই?{' '}
            <Link
              href="/register"
              className="font-bold text-primary underline-offset-4 hover:underline"
            >
              নতুন তৈরি করুন
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}