'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/context/AdminContext';
import { ALL_MODULES } from '@/lib/modules';
import type { ModuleKey, UserData } from '@/types';
import {
  Globe2,
  UserCog,
  ShieldCheck,
  RefreshCw,
  Plus,
  ExternalLink,
  Copy,
  Check,
  Search,
  MessageSquareWarning,
  HardDrive,
  SlidersHorizontal,
  Power,
  Edit,
  ArrowRight,
  Users,
  Code2,
} from 'lucide-react';

interface PortalOverview {
  siteCode: string;
  name: string;
  marathiName: string;
  domain: string;
  district: string;
  taluka: string;
  logoUrl: string;
  isActive: boolean;
  counts: {
    sections: number;
    visibleSections: number;
    notices: number;
    officials: number;
    schemes: number;
    services: number;
    gallery: number;
    facilities: number;
    grievances: number;
    pendingGrievances: number;
    mediaAssets: number;
    mediaBytes: number;
  };
  readinessScore: number;
  editors: UserData[];
}

interface OverviewResponse {
  summary: {
    totalWebsites: number;
    activeWebsites: number;
    totalUsers: number;
    activeUsers: number;
    disabledUsers: number;
    gpAdminUsers: number;
    superAdminUsers: number;
    totalPendingGrievances: number;
    totalGrievances: number;
    totalMediaAssets: number;
    totalMediaBytes: number;
    moduleAdoption: Record<string, number>;
  };
  portals: PortalOverview[];
  users: UserData[];
}

function formatBytes(bytes: number): string {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function SuperAdminDashboard() {
  const router = useRouter();
  const { user, enterWebsiteEditor, languagePreview, tr, isMr } = useAdmin();
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [copiedSite, setCopiedSite] = useState<string | null>(null);
  const [togglingUserId, setTogglingUserId] = useState<string | null>(null);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/superadmin/overview');
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to load Super Admin overview');
      }
      setData(json);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load overview');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchOverview();
    }, 0);
    return () => clearTimeout(t);
  }, [fetchOverview]);

  const filteredPortals = useMemo(() => {
    const portals = data?.portals || [];
    const q = search.trim().toLowerCase();
    if (!q) return portals;
    return portals.filter((p) => {
      const editorMatch = p.editors.some(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.username.toLowerCase().includes(q) ||
          (e.designationLabel || '').toLowerCase().includes(q)
      );
      return (
        p.name.toLowerCase().includes(q) ||
        p.marathiName.toLowerCase().includes(q) ||
        p.siteCode.toLowerCase().includes(q) ||
        p.domain.toLowerCase().includes(q) ||
        p.district.toLowerCase().includes(q) ||
        editorMatch
      );
    });
  }, [data?.portals, search]);

  const handleCopyApi = async (siteCode: string) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const apiUrl = `${origin}/api/public/v1/content?site=${siteCode}&lang=mr`;
    try {
      await navigator.clipboard.writeText(apiUrl);
      setCopiedSite(siteCode);
      setTimeout(() => setCopiedSite((cur) => (cur === siteCode ? null : cur)), 2000);
    } catch {
      // ignore clipboard denial
    }
  };

  const handleToggleUserActive = async (targetUser: UserData) => {
    if (!targetUser._id || targetUser._id === user?.id || togglingUserId) return;
    setTogglingUserId(targetUser._id);
    try {
      const res = await fetch(`/api/users/${targetUser._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !targetUser.isActive }),
      });
      if (res.ok) {
        await fetchOverview();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to update user status');
      }
    } finally {
      setTogglingUserId(null);
    }
  };

  const summary = data?.summary;
  const managedUsers = (data?.users || []).filter((u) => u.role === 'admin');
  const maxPortalItems = Math.max(
    1,
    ...(data?.portals || []).map(
      (p) =>
        p.counts.notices +
        p.counts.officials +
        p.counts.schemes +
        p.counts.services +
        p.counts.gallery +
        p.counts.facilities
    )
  );

  const trackableModules = ALL_MODULES.filter(
    (m) => !m.superAdminOnly && m.key !== 'overview'
  );
  const maxModuleUsers = Math.max(1, summary?.totalUsers || 1);

  const kpiCards = [
    {
      label: tr('MANAGED GP PORTALS', 'व्यवस्थापित ग्रामपंचायत पोर्टल्स'),
      value: summary ? `${summary.activeWebsites} / ${summary.totalWebsites}` : '—',
      sub: tr('Active live client websites', 'सक्रिय ग्रामपंचायत संकेतस्थळे'),
      icon: Globe2,
      tone: 'bg-purple-50 text-purple-600',
      border: 'border-purple-200',
      href: '/admin/websites',
    },
    {
      label: tr('EDITORS & STAFF USERS', 'वेबसाइट संपादक व कर्मचारी'),
      value: summary ? `${summary.activeUsers} / ${summary.totalUsers}` : '—',
      sub: summary
        ? `${summary.gpAdminUsers} ${tr('GP Users', 'ग्रा.पं. खाते')} · ${summary.disabledUsers} ${tr('Disabled', 'बंद')}`
        : tr('Loading...', 'लोड होत आहे...'),
      icon: Users,
      tone: 'bg-blue-50 text-blue-600',
      border: 'border-slate-200',
      href: '/admin/users',
    },
    {
      label: tr('CROSS-GP PENDING GRIEVANCES', 'सर्व पोर्टल्सवरील प्रलंबित तक्रारी'),
      value: summary ? summary.totalPendingGrievances : '—',
      sub: summary
        ? `${summary.totalGrievances} ${tr('total across all GPs', 'एकूण तक्रारी')}`
        : tr('Loading...', 'लोड होत आहे...'),
      icon: MessageSquareWarning,
      tone:
        (summary?.totalPendingGrievances || 0) > 0
          ? 'bg-rose-50 text-rose-600'
          : 'bg-emerald-50 text-emerald-600',
      border:
        (summary?.totalPendingGrievances || 0) > 0 ? 'border-rose-300' : 'border-slate-200',
      href: '/admin/grievances',
    },
    {
      label: tr('MEDIA & DB ASSETS', 'मीडिया व डेटाबेस फाइल्स'),
      value: summary ? summary.totalMediaAssets : '—',
      sub: summary
        ? `${formatBytes(summary.totalMediaBytes)} ${tr('stored in MongoDB', 'MongoDB मध्ये जतन')}`
        : tr('Loading...', 'लोड होत आहे...'),
      icon: HardDrive,
      tone: 'bg-amber-50 text-amber-600',
      border: 'border-slate-200',
      href: '/admin/settings',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Super Admin Control Tower Hero */}
      <div className="bg-linear-to-r from-slate-900 via-indigo-950 to-purple-950 rounded-2xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-purple-400/15 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/25 border border-purple-300/30 text-[11px] font-bold uppercase tracking-widest text-purple-100">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                {tr('SUPER ADMIN PLATFORM CONTROL TOWER', 'सुपर ॲडमिन प्लॅटफॉर्म नियंत्रण केंद्र')}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-[11px] font-bold text-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {tr('MongoDB Multi-Tenant Live', 'MongoDB मल्टी-टेनंट सक्रिय')}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {tr(
                'Website Fleet, Editors & Access Governance',
                'सर्व ग्रामपंचायत संकेतस्थळे, संपादक व अधिकार नियंत्रण'
              )}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              {tr(
                'Maintain client Gram Panchayat websites, provision editor accounts, toggle module permissions (RBAC), and monitor portal readiness from one central console.',
                'सर्व ग्राहक ग्रामपंचायत वेबसाइट्स, संपादक खाती, विभाग अधिकार (RBAC) आणि पोर्टल स्थिती एकाच ठिकाणाहून व्यवस्थापित करा.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
            <Link
              href="/admin/websites?add=1"
              className="px-3 sm:px-4 py-2.5 rounded-xl bg-white hover:bg-purple-50 text-slate-900 font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4 text-purple-600 shrink-0" />
              <span className="truncate">{tr('Onboard GP Portal', 'नवीन पोर्टल जोडा')}</span>
            </Link>
            <Link
              href="/admin/users?add=1"
              className="px-3 sm:px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <UserCog className="w-4 h-4 shrink-0" />
              <span className="truncate">{tr('Users & Passwords', 'वापरकर्ते व पासवर्ड')}</span>
            </Link>
            <Link
              href="/admin/api-docs"
              className="px-3 sm:px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all flex items-center justify-center gap-1.5"
            >
              <Code2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{tr('API Docs', 'API दस्तऐवज')}</span>
            </Link>
            <button
              type="button"
              onClick={fetchOverview}
              disabled={loading}
              className="px-3 sm:px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${loading ? 'animate-spin' : ''}`} />
              <span>{tr('Refresh', 'रिफ्रेश')}</span>
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Global KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className={`bg-white rounded-xl border ${card.border} p-5 shadow-xs hover:shadow-md transition-all flex items-start justify-between gap-4 group`}
            >
              <div className="space-y-1.5 min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 tabular-nums">
                  {loading && !data ? '—' : card.value}
                </p>
                <p className="text-xs text-slate-500 truncate">{card.sub}</p>
              </div>
              <div
                className={`w-10 h-10 rounded-xl ${card.tone} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Multi-Tenant GP Portals & Editors Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-purple-600">
              {tr('MULTI-TENANT PORTALS & ASSIGNED EDITORS', 'सर्व ग्रामपंचायत पोर्टल्स व नियुक्त संपादक')}
            </p>
            <h2 className="text-base font-extrabold text-slate-900 mt-0.5">
              {tr('Gram Panchayat Fleet Status', 'ग्रामपंचायत संकेतस्थळ स्थिती')} ({filteredPortals.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tr(
                  'Search GP name, siteCode, domain, or editor...',
                  'गाव, कोड, डोमेन किंवा संपादक शोधा...'
                )}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
              />
            </div>
            <Link
              href="/admin/websites"
              className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
            >
              {tr('All Websites →', 'सर्व वेबसाइट्स →')}
            </Link>
          </div>
        </div>

        {loading && !data ? (
          <div className="p-12 text-center text-xs text-slate-500">
            <RefreshCw className="w-6 h-6 text-purple-600 animate-spin mx-auto mb-2" />
            {tr('Aggregating multi-tenant GP metrics...', 'सर्व पोर्टल्सची माहिती गोळा होत आहे...')}
          </div>
        ) : filteredPortals.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            {tr('No matching Gram Panchayat portals found.', 'जुळणारे कोणतेही ग्रामपंचायत पोर्टल सापडले नाही.')}
          </div>
        ) : (
          <>
            {/* Mobile & Tablet Fleet Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 p-3.5 sm:p-5 lg:hidden">
              {filteredPortals.map((p) => {
                const displayName = isMr ? p.marathiName || p.name : p.name;
                return (
                  <div
                    key={p.siteCode}
                    className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0 overflow-hidden font-black text-purple-700">
                          {p.logoUrl ? (
                            <img
                              src={p.logoUrl}
                              alt={displayName}
                              className="w-full h-full object-contain p-1"
                            />
                          ) : (
                            <span>{displayName.slice(0, 2).toUpperCase()}</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-extrabold text-slate-900 text-sm truncate">
                            {displayName}
                          </h3>
                          <p className="text-[11px] text-slate-500 truncate">
                            {p.taluka}, {p.district} &middot;{' '}
                            <span className="font-mono">{p.siteCode}</span>
                          </p>
                          <a
                            href={`https://${p.domain}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-mono text-blue-600 hover:underline mt-0.5 truncate max-w-full"
                          >
                            <span className="truncate">{p.domain}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          p.isActive
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {p.isActive ? tr('Active', 'सक्रिय') : tr('Paused', 'बंद')}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-600">
                          {tr('Portal Readiness', 'पोर्टल सज्जता')}
                        </span>
                        <span className="font-extrabold text-slate-900">{p.readinessScore}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            p.readinessScore >= 85
                              ? 'bg-emerald-500'
                              : p.readinessScore >= 50
                              ? 'bg-blue-500'
                              : 'bg-amber-500'
                          }`}
                          style={{ width: `${p.readinessScore}%` }}
                        />
                      </div>
                      <div className="flex flex-wrap gap-1 text-[10px] text-slate-600">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100">
                          {p.counts.notices} {tr('Notices', 'सूचना')}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-100">
                          {p.counts.officials} {tr('Officials', 'पदाधिकारी')}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-100">
                          {p.counts.schemes} {tr('Schemes', 'योजना')}
                        </span>
                        {p.counts.pendingGrievances > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-bold">
                            {p.counts.pendingGrievances} {tr('Pending', 'प्रलंबित')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {p.editors.map((ed) => (
                          <Link
                            key={ed._id}
                            href={`/admin/users?site=${p.siteCode}`}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-700"
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                ed.isActive ? 'bg-emerald-500' : 'bg-rose-500'
                              }`}
                            />
                            <span>{ed.username}</span>
                          </Link>
                        ))}
                        <Link
                          href={`/admin/users?site=${p.siteCode}&add=1`}
                          className="inline-flex items-center gap-0.5 text-[11px] font-bold text-purple-700 hover:underline"
                        >
                          <Plus className="w-3 h-3" />
                          <span>{tr('Add Editor', 'संपादक')}</span>
                        </Link>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            enterWebsiteEditor(p.siteCode);
                            router.push('/admin/notices');
                          }}
                          className="flex-1 py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>{tr('Edit Website', 'संपादित करा')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            enterWebsiteEditor(p.siteCode);
                            router.push('/admin/settings');
                          }}
                          title={tr('Website Branding & Logos', 'लोगो व माहिती')}
                          className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                        >
                          <SlidersHorizontal className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCopyApi(p.siteCode)}
                          title={tr('Copy Public Content API URL', 'पब्लिक API लिंक कॉपी करा')}
                          className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                        >
                          {copiedSite === p.siteCode ? (
                            <Check className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Fleet Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="p-4">{tr('GP Portal & Domain', 'ग्रामपंचायत व डोमेन')}</th>
                    <th className="p-4">{tr('Assigned Website Editors', 'नियुक्त संपादक / वापरकर्ते')}</th>
                    <th className="p-4">{tr('Content & Readiness', 'मजकूर व पूर्णता')}</th>
                    <th className="p-4 text-right">{tr('Operator Actions', 'प्रशासकीय कृती')}</th>
                  </tr>
                </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPortals.map((p) => {
                  const displayName = isMr ? p.marathiName || p.name : p.name;
                  return (
                    <tr key={p.siteCode} className="hover:bg-slate-50/70 transition-colors align-top">
                      {/* Portal */}
                      <td className="p-4 min-w-[240px]">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0 overflow-hidden font-black text-purple-700">
                            {p.logoUrl ? (
                              <img
                                src={p.logoUrl}
                                alt={displayName}
                                className="w-full h-full object-contain p-1"
                              />
                            ) : (
                              <span>{displayName.slice(0, 2).toUpperCase()}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-extrabold text-slate-900 text-sm truncate">
                                {displayName}
                              </p>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  p.isActive
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}
                              >
                                {p.isActive ? tr('Active', 'सक्रिय') : tr('Paused', 'बंद')}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {p.taluka}, {p.district} &middot;{' '}
                              <span className="font-mono text-slate-700">{p.siteCode}</span>
                            </p>
                            <a
                              href={`https://${p.domain}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-mono text-blue-600 hover:underline mt-1"
                            >
                              <span>{p.domain}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </td>

                      {/* Editors */}
                      <td className="p-4 min-w-[230px]">
                        <div className="space-y-1.5">
                          {p.editors.length === 0 ? (
                            <span className="inline-block text-[11px] text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg font-semibold">
                              {tr('No editor assigned yet', 'अद्याप संपादक नेमलेला नाही')}
                            </span>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {p.editors.map((ed) => (
                                <Link
                                  key={ed._id}
                                  href={`/admin/users?site=${p.siteCode}`}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:border-purple-300 text-[11px] transition-colors"
                                >
                                  <span
                                    className={`w-2 h-2 rounded-full ${
                                      ed.isActive ? 'bg-emerald-500' : 'bg-rose-500'
                                    }`}
                                  />
                                  <span className="font-bold text-slate-800">{ed.username}</span>
                                  <span className="text-[10px] text-slate-400">
                                    ({ed.designationLabel || 'Admin'})
                                  </span>
                                </Link>
                              ))}
                            </div>
                          )}
                          <div>
                            <Link
                              href={`/admin/users?site=${p.siteCode}&add=1`}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-700 hover:underline"
                            >
                              <Plus className="w-3 h-3" />
                              <span>{tr('Assign / Add Editor', 'संपादक नेमा')}</span>
                            </Link>
                          </div>
                        </div>
                      </td>

                      {/* Readiness & Counts */}
                      <td className="p-4 min-w-[220px]">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-slate-600">
                              {tr('Portal Readiness', 'पोर्टल सज्जता')}
                            </span>
                            <span className="font-extrabold text-slate-900 tabular-nums">
                              {p.readinessScore}%
                            </span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                p.readinessScore >= 85
                                  ? 'bg-emerald-500'
                                  : p.readinessScore >= 50
                                  ? 'bg-blue-500'
                                  : 'bg-amber-500'
                              }`}
                              style={{ width: `${p.readinessScore}%` }}
                            />
                          </div>
                          <div className="flex flex-wrap gap-1 text-[10px] text-slate-600">
                            <span className="px-1.5 py-0.5 rounded bg-slate-100">
                              {p.counts.visibleSections}/{p.counts.sections} {tr('Sec', 'विभाग')}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-100">
                              {p.counts.notices} {tr('Notices', 'सूचना')}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-100">
                              {p.counts.officials} {tr('Officials', 'पदाधिकारी')}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-100">
                              {p.counts.schemes} {tr('Schemes', 'योजना')}
                            </span>
                            {p.counts.pendingGrievances > 0 && (
                              <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-bold">
                                {p.counts.pendingGrievances} {tr('Pending', 'प्रलंबित')}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right min-w-[230px]">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              enterWebsiteEditor(p.siteCode);
                              router.push('/admin/notices');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>{tr('Edit Website', 'संपादित करा')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              enterWebsiteEditor(p.siteCode);
                              router.push('/admin/settings');
                            }}
                            title={tr('Website Branding & Logos', 'लोगो व माहिती')}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleCopyApi(p.siteCode)}
                            title={tr('Copy Public Content API URL', 'पब्लिक API लिंक कॉपी करा')}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                          >
                            {copiedSite === p.siteCode ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

      {/* Platform Analytics: Cross-GP Content + Module Adoption */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Portal Content Footprint */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {tr('CROSS-TENANT CONTENT FOOTPRINT', 'सर्व ग्रामपंचायतींमधील मजकूर तुलना')}
              </p>
              <h3 className="text-sm font-extrabold text-slate-900">
                {tr('Total Published Items per GP Portal', 'प्रत्येक पोर्टलवरील एकूण नोंदी')}
              </h3>
            </div>
            <Globe2 className="w-5 h-5 text-purple-600" />
          </div>

          <div className="space-y-3">
            {(data?.portals || []).map((p) => {
              const totalItems =
                p.counts.notices +
                p.counts.officials +
                p.counts.schemes +
                p.counts.services +
                p.counts.gallery +
                p.counts.facilities;
              const pct = Math.max(4, Math.round((totalItems / maxPortalItems) * 100));
              const label =
                languagePreview === 'mr' ? p.marathiName || p.name : p.name;
              return (
                <div key={p.siteCode} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 truncate">{label}</span>
                    <span className="font-mono font-bold text-slate-600 tabular-nums">
                      {totalItems} {tr('items', 'नोंदी')} &middot; {p.readinessScore}%
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-linear-to-r from-purple-600 to-indigo-600 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Module Adoption Across Users */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {tr('ROLE-BASED ACCESS COVERAGE', 'विभागनिहाय अधिकार वापर (RBAC)')}
              </p>
              <h3 className="text-sm font-extrabold text-slate-900">
                {tr('Module Permissions Enabled Across Accounts', 'खात्यांमध्ये सक्रिय असलेले विभाग')}
              </h3>
            </div>
            <UserCog className="w-5 h-5 text-blue-600" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5">
            {trackableModules.map((mod) => {
              const count = summary?.moduleAdoption[mod.key as ModuleKey] || 0;
              const pct = Math.round((count / maxModuleUsers) * 100);
              return (
                <div key={mod.key} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-700 truncate">
                      {isMr ? mod.marathiLabel : mod.label}
                    </span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {count}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        mod.group === 'erp_modules' ? 'bg-amber-500' : 'bg-blue-600'
                      }`}
                      style={{ width: `${Math.max(count > 0 ? 8 : 0, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Website Editors Quick-Control Directory */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {tr('EDITOR ACCESS QUICK-SWITCH', 'संपादक खाते जलद नियंत्रण')}
            </p>
            <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">
              {tr('Gram Panchayat Editors & Staff', 'ग्रामपंचायत संपादक व कर्मचारी')} ({managedUsers.length})
            </h3>
          </div>
          <Link
            href="/admin/users"
            className="text-xs font-bold text-purple-700 hover:underline inline-flex items-center gap-1"
          >
            <span>{tr('Full RBAC Matrix', 'पूर्ण अधिकार तक्ता पहा')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {managedUsers.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            {tr('No Gram Panchayat editor accounts created yet.', 'अद्याप कोणतेही ग्रामपंचायत संपादक खाते तयार केलेले नाही.')}
          </div>
        ) : (
          <>
            {/* Mobile & Tablet Editor Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 sm:p-5 lg:hidden">
              {managedUsers.map((u) => {
                const gp = data?.portals.find((p) => p.siteCode === u.siteCode);
                const modCount = (u.allowedModules || []).filter((k) => k !== 'overview').length;
                const isUpdating = togglingUserId === u._id;
                return (
                  <div
                    key={u._id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 text-sm truncate">{u.name}</p>
                        <p className="text-[11px] font-mono text-slate-500 truncate">
                          {u.username} &middot; {u.email}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                          u.isActive
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {u.isActive ? tr('Active', 'सक्रिय') : tr('Disabled', 'बंद')}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="font-semibold text-slate-800">
                        {gp ? (isMr ? gp.marathiName || gp.name : gp.name) : u.siteCode || '—'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold text-[10px]">
                        {u.designationLabel || 'Website Admin'}
                      </span>
                      <span className="text-slate-500">
                        ({modCount} {tr('modules', 'विभाग')})
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => void handleToggleUserActive(u)}
                        className={`flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-bold border inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 ${
                          u.isActive
                            ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {isUpdating ? (
                          <RefreshCw className="w-3 h-3 animate-spin" />
                        ) : (
                          <Power className="w-3 h-3" />
                        )}
                        <span>{u.isActive ? tr('Disable', 'बंद करा') : tr('Enable', 'सुरू करा')}</span>
                      </button>
                      <Link
                        href={`/admin/users?site=${u.siteCode || ''}`}
                        className="flex-1 text-center py-1.5 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px]"
                      >
                        {tr('Edit Access', 'अधिकार बदला')}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Editors Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="p-3.5">{tr('Editor', 'संपादक')}</th>
                    <th className="p-3.5">{tr('Assigned GP', 'नेमलेली ग्रामपंचायत')}</th>
                    <th className="p-3.5">{tr('Role & Modules', 'भूमिका व विभाग')}</th>
                    <th className="p-3.5">{tr('Access Status', 'प्रवेश स्थिती')}</th>
                    <th className="p-3.5 text-right">{tr('Quick Control', 'जलद कृती')}</th>
                  </tr>
                </thead>
              <tbody className="divide-y divide-slate-100">
                {managedUsers.map((u) => {
                  const gp = data?.portals.find((p) => p.siteCode === u.siteCode);
                  const modCount = (u.allowedModules || []).filter((k) => k !== 'overview').length;
                  const isUpdating = togglingUserId === u._id;
                  return (
                    <tr key={u._id} className="hover:bg-slate-50/70">
                      <td className="p-3.5">
                        <p className="font-bold text-slate-900">{u.name}</p>
                        <p className="text-[11px] font-mono text-slate-500">
                          {u.username} &middot; {u.email}
                        </p>
                      </td>
                      <td className="p-3.5">
                        <span className="font-semibold text-slate-800">
                          {gp ? (isMr ? gp.marathiName || gp.name : gp.name) : u.siteCode || '—'}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold text-[10px]">
                          {u.designationLabel || 'Website Admin'}
                        </span>
                        <span className="ml-2 text-[11px] text-slate-500">
                          {modCount} {tr('modules', 'विभाग')}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            u.isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {u.isActive ? tr('Active', 'सक्रिय') : tr('Disabled', 'बंद')}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => void handleToggleUserActive(u)}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50 ${
                              u.isActive
                                ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            }`}
                          >
                            {isUpdating ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <Power className="w-3 h-3" />
                            )}
                            <span>{u.isActive ? tr('Disable', 'बंद करा') : tr('Enable', 'सुरू करा')}</span>
                          </button>
                          <Link
                            href={`/admin/users?site=${u.siteCode || ''}`}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px]"
                          >
                            {tr('Edit Access', 'अधिकार बदला')}
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>
    </div>
  );
}
