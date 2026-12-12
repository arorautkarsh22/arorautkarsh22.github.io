'use client';

import { useState, useEffect } from 'react';
import { Lock, Mail, ArrowLeft, Loader2, AlertCircle, ShieldCheck } from 'lucide-react';
import {
  hasLocalAdminAccount,
  loginLocalAdmin,
  setupLocalAdmin,
  type AdminUser,
} from '@/lib/portfolioStore';

interface AdminLoginProps {
  onLoginSuccess: (user: AdminUser) => void;
  onBackToSite: () => void;
}

export default function AdminLogin({ onLoginSuccess, onBackToSite }: AdminLoginProps) {
  const [isSetupMode, setIsSetupMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setIsSetupMode(!hasLocalAdminAccount());
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      if (isSetupMode) {
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        const user = await setupLocalAdmin(email, password);
        onLoginSuccess(user);
      } else {
        const user = await loginLocalAdmin(email, password);
        onLoginSuccess(user);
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
            {isSetupMode ? <ShieldCheck size={24} /> : <Lock size={24} />}
          </div>
          <h2 className="text-2xl font-semibold text-white mb-2">
            {isSetupMode ? 'Setup Admin Portal' : 'Admin Portal'}
          </h2>
          <p className="text-sm text-[#8b949e]">
            {isSetupMode
              ? 'Create your local admin credentials to manage portfolio content'
              : 'Sign in to manage your portfolio sections and content'}
          </p>
        </div>

        {isSetupMode && (
          <div className="flex items-start gap-2 p-3 mb-5 rounded-lg bg-[rgba(88,166,255,0.08)] border border-[rgba(88,166,255,0.22)] text-[#58a6ff] text-xs leading-relaxed">
            <ShieldCheck size={15} className="shrink-0 mt-0.5" />
            <span>
              Runs locally in your browser (password stored as a SHA-256 hash). Changes are saved
              to this browser and can be exported as JSON anytime.
            </span>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center gap-2 p-3 mb-5 rounded-lg bg-[rgba(248,81,73,0.12)] border border-[rgba(248,81,73,0.28)] text-[#f87171] text-xs">
            <AlertCircle size={16} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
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
                minLength={isSetupMode ? 6 : 1}
                autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                className="w-full py-3 pr-4 pl-10 bg-[#0d1117] border border-[#30363d] rounded-lg text-[#c9d1d9] text-sm placeholder:text-[#6e7681] focus:outline-none focus:border-[#58a6ff] focus:ring-2 focus:ring-[rgba(88,166,255,0.2)] transition-all"
              />
            </div>
          </div>

          {isSetupMode && (
            <div className="flex flex-col gap-2 text-left">
              <label
                htmlFor="admin-confirm-password"
                className="text-xs font-medium text-[#8b949e] uppercase tracking-wider"
              >
                Confirm Password
              </label>
              <div className="relative flex items-center">
                <Lock size={16} className="absolute left-3 text-[#6e7681] pointer-events-none" />
                <input
                  id="admin-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className="w-full py-3 pr-4 pl-10 bg-[#0d1117] border border-[#30363d] rounded-lg text-[#c9d1d9] text-sm placeholder:text-[#6e7681] focus:outline-none focus:border-[#58a6ff] focus:ring-2 focus:ring-[rgba(88,166,255,0.2)] transition-all"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 w-full py-3.5 mt-1 bg-[#58a6ff] hover:bg-[#79b8ff] text-[#0d1117] font-semibold text-sm rounded-lg transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>{isSetupMode ? 'Creating Account...' : 'Signing In...'}</span>
              </>
            ) : (
              <span>{isSetupMode ? 'Create Admin Account' : 'Sign In to Dashboard'}</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
