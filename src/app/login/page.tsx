'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Landmark,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Building2,
  Layers,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [lang, setLang] = useState<'mr' | 'en'>('mr');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentYear, setCurrentYear] = useState<number>(2026);

  useEffect(() => {
    const t = setTimeout(() => {
      setCurrentYear(new Date().getFullYear());
    }, 0);
    return () => clearTimeout(t);
  }, []);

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

      router.push('/admin');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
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

  const isMr = lang === 'mr';

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col">
      {/* Indian Tricolor Top Accent Bar */}
      <div className="h-1.5 w-full bg-linear-to-r from-orange-500 via-white to-emerald-600" />

      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-5xl space-y-5">
          {/* Floating Top Header Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                <Landmark className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-orange-500" />
                    <span className="w-2 h-2 rounded-full bg-slate-300" />
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  </span>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                    {isMr ? 'महाराष्ट्र शासन • पंचायती राज' : 'GOVT. OF MAHARASHTRA • PANCHAYATI RAJ'}
                  </span>
                </div>
                <h1 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                  {isMr ? 'स्मार्ट ग्रामपंचायत ई-प्रणाली (CMS)' : 'Smart Gram Panchayat ERP & CMS'}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center bg-slate-100 p-0.5 rounded-full border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => setLang('mr')}
                  className={`px-3 py-1 rounded-full font-semibold transition-all ${
                    isMr ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  मराठी
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-3 py-1 rounded-full font-semibold transition-all ${
                    !isMr ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  EN
                </button>
              </div>

              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                SERVER ONLINE &middot; SECURE
              </span>
            </div>
          </div>

          {/* Split Hero Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Left Panel: Deep Blue-Indigo Gradient */}
            <div className="lg:col-span-5 bg-linear-to-br from-blue-700 via-blue-800 to-indigo-950 p-7 sm:p-9 text-white flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-white/10 blur-3xl pointer-events-none" />
              <div className="space-y-5 relative z-10">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold uppercase tracking-widest text-blue-100">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                  {isMr ? 'डिजिटल इंडिया अभियान' : 'DIGITAL INDIA PROJECT'}
                </span>

                <div>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                    {isMr ? 'ग्रामीण प्रशासन सक्षमीकरण' : 'Empowering Rural Governance'}
                  </h2>
                  <p className="text-xs sm:text-sm text-blue-100/90 mt-2.5 leading-relaxed">
                    {isMr
                      ? 'ग्रामपंचायतीच्या सर्व वेबसाइट्स, सूचना, पदाधिकारी, योजना, तक्रार निवारण आणि भूमिका-आधारित मॉड्यूल्सचे केंद्रीकृत प्रशासन.'
                      : 'Centralized multi-tenant administrative portal for Gram Panchayat websites, citizen grievances, officials, schemes, and role-based ERP modules.'}
                  </p>
                </div>

                <ul className="space-y-3 pt-2 text-xs sm:text-sm text-blue-50">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                    <span>
                      {isMr
                        ? 'एकाच युजरला अनेक मॉड्यूल अधिकार (Tax, सरपंच, वेबसाइट)'
                        : 'Granular multi-module user permissions per Gram Panchayat'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                    <span>
                      {isMr
                        ? 'द्विभाषिक (मराठी व English) रिअल-टाइम पोर्टल प्रकाशन'
                        : 'Bilingual (Marathi & English) website CMS with headless API'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                    <span>
                      {isMr
                        ? 'सुपर अॅडमिनद्वारे संपूर्ण पोर्टल व युजर नियंत्रण'
                        : 'Full Super Admin governance, RBAC, and tenant isolation'}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="pt-8 mt-8 border-t border-white/15 flex items-center justify-between text-[11px] text-blue-200 relative z-10">
                <span>Multi-Tenant CMS &amp; ERP</span>
                <span className="font-mono font-semibold">v3.4 Production</span>
              </div>
            </div>

            {/* Right Panel: Sign-In Form */}
            <div className="lg:col-span-7 p-6 sm:p-9 space-y-6">
              <div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
                  {isMr ? 'प्रवेश द्वार (लॉग इन)' : 'Select Access Portal'}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-2">
                  {isMr ? 'प्रशासकीय खात्यात साइन इन करा' : 'Sign In to Control Centre'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {isMr
                    ? 'तुमचा युजरनेम आणि पासवर्ड प्रविष्ट करा. तुमच्या भूमिकेनुसार मॉड्यूल्स उपलब्ध होतील.'
                    : 'Enter your credentials. Your sidebar and tools load automatically based on your assigned modules.'}
                </p>
              </div>

              {/* Role Capability Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-xl border border-purple-200 bg-purple-50/50 flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Super Admin</p>
                    <p className="text-[11px] text-slate-500">All GPs, User RBAC &amp; Page Studio</p>
                  </div>
                </div>
                <div className="p-3 rounded-xl border border-blue-200 bg-blue-50/50 flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">GP Website / ERP User</p>
                    <p className="text-[11px] text-slate-500">Scoped to GP + assigned modules</p>
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-start gap-2">
                  <span className="font-bold shrink-0">Error:</span>
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    {isMr ? 'युजरनेम किंवा ईमेल' : 'Username or Email'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. superadmin or admin_gankhaira"
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    {isMr ? 'पासवर्ड' : 'Password'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <span>{isMr ? 'साइन इन होत आहे...' : 'Signing in...'}</span>
                  ) : (
                    <>
                      <span>
                        {isMr ? 'प्रवेश करा · मुख्य डॅशबोर्ड पहा' : 'Sign In · Access Dashboard'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {showDemoCredentials && (
                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-blue-600" />
                      Quick Demo Credentials
                    </span>
                    <span className="text-[10px] text-blue-600 font-semibold">Click to Fill</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => handleQuickLogin('superadmin', 'admin123')}
                      className="text-left p-2.5 rounded-xl border border-purple-200 bg-purple-50/70 hover:bg-purple-100/70 transition-colors"
                    >
                      <div className="font-bold text-purple-900">Super Admin</div>
                      <p className="text-[10px] text-purple-700 font-mono mt-0.5 truncate">
                        superadmin / admin123
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickLogin('admin_gankhaira', 'admin123')}
                      className="text-left p-2.5 rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-100/70 transition-colors"
                    >
                      <div className="font-bold text-blue-900">GP Gankhaira</div>
                      <p className="text-[10px] text-blue-700 font-mono mt-0.5 truncate">
                        admin_gankhaira / admin123
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickLogin('admin_katangi', 'admin123')}
                      className="text-left p-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 transition-colors"
                    >
                      <div className="font-bold text-emerald-900">GP Katangi</div>
                      <p className="text-[10px] text-emerald-700 font-mono mt-0.5 truncate">
                        admin_katangi / admin123
                      </p>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <p className="text-center text-xs text-slate-400">
            &copy; {currentYear} Gram Panchayat Digital Governance &bull; Powered by Pecsa IT Solutions
          </p>
        </div>
      </div>
    </div>
  );
}
