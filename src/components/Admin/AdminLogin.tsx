'use client';

import { useState } from 'react';
import { Lock, Mail, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { AdminUser } from '@/lib/portfolioStore';

interface AdminLoginProps {
  onLoginSuccess: (user: AdminUser) => void;
  onBackToSite: () => void;
}

export default function AdminLogin({ onLoginSuccess, onBackToSite }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw error;
      }

      if (data?.session?.user) {
        onLoginSuccess({
          id: data.session.user.id,
          email: data.session.user.email || email.trim(),
        });
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to authenticate. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{
        background:
          'radial-gradient(circle at 50% 20%, rgba(88, 166, 255, 0.09) 0%, transparent 60%), #0d1117',
      }}
    >
      <div className="w-full max-w-[440px] p-8 rounded-2xl bg-[#161b22] border border-[#30363d] shadow-[0_20px_50px_rgba(0,0,0,0.6)] relative">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-[#8b949e] hover:text-[#c9d1d9] text-sm mb-6 transition-colors cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Back to Portfolio</span>
        </button>

        <div className="text-center mb-8">
          <div className="w-[52px] h-[52px] rounded-xl bg-[rgba(88,166,255,0.12)] text-[#58a6ff] flex items-center justify-center mx-auto mb-4 border border-[rgba(88,166,255,0.28)]">
            <Lock size={24} />
          </div>
          <h2 className="text-2xl font-semibold text-white mb-2">Admin Portal</h2>
          <p className="text-sm text-[#8b949e]">
            Sign in with your Supabase admin account to manage portfolio content
          </p>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 p-3 mb-5 rounded-lg bg-[rgba(248,81,73,0.12)] border border-[rgba(248,81,73,0.28)] text-[#f87171] text-xs">
            <AlertCircle size={16} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2 text-left">
            <label
              htmlFor="admin-email"
              className="text-xs font-medium text-[#8b949e] uppercase tracking-wider"
            >
              Email Address
            </label>
            <div className="relative flex items-center">
              <Mail size={16} className="absolute left-3 text-[#6e7681] pointer-events-none" />
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your-email@domain.com"
                required
                autoComplete="email"
                className="w-full py-3 pr-4 pl-10 bg-[#0d1117] border border-[#30363d] rounded-lg text-[#c9d1d9] text-sm placeholder:text-[#6e7681] focus:outline-none focus:border-[#58a6ff] focus:ring-2 focus:ring-[rgba(88,166,255,0.2)] transition-all"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2 text-left">
            <label
              htmlFor="admin-password"
              className="text-xs font-medium text-[#8b949e] uppercase tracking-wider"
            >
              Password
            </label>
            <div className="relative flex items-center">
              <Lock size={16} className="absolute left-3 text-[#6e7681] pointer-events-none" />
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                autoComplete="current-password"
                className="w-full py-3 pr-4 pl-10 bg-[#0d1117] border border-[#30363d] rounded-lg text-[#c9d1d9] text-sm placeholder:text-[#6e7681] focus:outline-none focus:border-[#58a6ff] focus:ring-2 focus:ring-[rgba(88,166,255,0.2)] transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 w-full py-3.5 mt-1 bg-[#58a6ff] hover:bg-[#79b8ff] text-[#0d1117] font-semibold text-sm rounded-lg transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In to Dashboard</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
