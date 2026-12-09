'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to sign in');
      }

      // Successful login
      router.push('/admin');
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (uname: string, pwd: string) => {
    setUsername(uname);
    setPassword(pwd);
  };

  const showDemoCredentials =
    process.env.NODE_ENV !== 'production' ||
    process.env.NEXT_PUBLIC_SHOW_DEMO_CREDENTIALS === 'true';

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-emerald-950 to-slate-900 flex flex-col items-center justify-center p-4 sm:p-6">
      {/* Background patterns */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
        {/* Header Header Banner */}
        <div className="bg-linear-to-r from-emerald-800 to-teal-800 p-6 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 rounded-full bg-white/10 blur-xl"></div>
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 mb-3 shadow-inner">
            <Building2 className="w-8 h-8 text-amber-300" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Gram Panchayat CMS</h1>
          <p className="text-xs text-emerald-100 mt-1 font-medium">
            Centralized Administrative Management Portal
          </p>
          <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-900/60 text-[11px] text-amber-200 border border-amber-400/30">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
            <span>Government of Maharashtra / Panchayati Raj</span>
          </div>
        </div>

        {/* Form Container */}
        <div className="p-6 sm:p-8 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-start gap-2">
              <span className="font-bold shrink-0">Error:</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Username or Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. superadmin or admin_gankhaira"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <span>Signing in...</span>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Credentials for Reviewers */}
          {showDemoCredentials && (
            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  1-Click Demo Credentials
                </span>
                <span className="text-[10px] text-emerald-600 font-medium">Click to Fill</span>
              </div>

              <div className="space-y-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('superadmin', 'admin123')}
                  className="w-full text-left p-2.5 rounded-lg border border-purple-200 bg-purple-50/70 hover:bg-purple-100/70 transition-colors flex items-center justify-between group"
                >
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-purple-900">
                      <span className="w-2 h-2 rounded-full bg-purple-600"></span>
                      Super Admin (Edits All Websites)
                    </div>
                    <p className="text-[11px] text-purple-700 font-mono mt-0.5">
                      user: <strong>superadmin</strong> | pass: <strong>admin123</strong>
                    </p>
                  </div>
                  <span className="text-[10px] text-purple-700 font-semibold group-hover:underline">
                    Use &rarr;
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin_gankhaira', 'admin123')}
                  className="w-full text-left p-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 transition-colors flex items-center justify-between group"
                >
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-emerald-900">
                      <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                      Admin Gankhaira (gpgankhaira.in)
                    </div>
                    <p className="text-[11px] text-emerald-700 font-mono mt-0.5">
                      user: <strong>admin_gankhaira</strong> | pass: <strong>admin123</strong>
                    </p>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-semibold group-hover:underline">
                    Use &rarr;
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin_katangi', 'admin123')}
                  className="w-full text-left p-2.5 rounded-lg border border-teal-200 bg-teal-50/70 hover:bg-teal-100/70 transition-colors flex items-center justify-between group"
                >
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-teal-900">
                      <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                      Admin Katangi (gpkatangi.in)
                    </div>
                    <p className="text-[11px] text-teal-700 font-mono mt-0.5">
                      user: <strong>admin_katangi</strong> | pass: <strong>admin123</strong>
                    </p>
                  </div>
                  <span className="text-[10px] text-teal-700 font-semibold group-hover:underline">
                    Use &rarr;
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 text-center text-xs text-slate-400">
        <p>Maharashtra Gram Panchayat Digital Gateway &bull; Powered by Pecsa IT Solutions</p>
      </div>
    </div>
  );
}

