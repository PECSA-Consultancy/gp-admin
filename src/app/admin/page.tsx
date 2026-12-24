'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAdmin } from '@/context/AdminContext';
import { GrievanceData, ModuleKey, NoticeData, SchemeData } from '@/types';
import { ALL_MODULES } from '@/lib/modules';
import { DashboardCharts } from '@/components/dashboard/DashboardCharts';
import { SuperAdminDashboard } from '@/components/dashboard/SuperAdminDashboard';
import {
  Bell,
  Users,
  Award,
  FileCheck2,
  Image as ImageIcon,
  Building2,
  MessageSquareWarning,
  Globe2,
  RefreshCw,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Clock,
  SlidersHorizontal,
  UserCog,
  Home,
  ReceiptIndianRupee,
  FileBadge,
  CalendarClock,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { user, isEditingWebsite } = useAdmin();
  const isSuperAdmin = user?.role === 'superadmin';

  if (isSuperAdmin && !isEditingWebsite) {
    return <SuperAdminDashboard />;
  }

  return <TenantWorkspaceDashboard />;
}

function TenantWorkspaceDashboard() {
  const {
    user,
    activeWebsite,
    websites,
    selectedSiteCode,
    languagePreview,
    hasModule,
    isEditingWebsite,
    tr,
  } = useAdmin();
  const isSuperAdmin = false;
  const [loading, setLoading] = useState(true);
  const [notices, setNotices] = useState<NoticeData[]>([]);
  const [grievances, setGrievances] = useState<GrievanceData[]>([]);
  const [schemes, setSchemes] = useState<SchemeData[]>([]);
  const [counts, setCounts] = useState({
    notices: 0,
    officials: 0,
    schemes: 0,
    services: 0,
    gallery: 0,
    facilities: 0,
    grievances: 0,
    pendingGrievances: 0,
    resolvedGrievances: 0,
    housingProperties: 0,
    taxCollected: 0,
    taxDemand: 0,
    certificatesCount: 0,
    meetingsCount: 0,
  });

  const fetchDashboardData = useCallback(async () => {
    if (!selectedSiteCode) return;
    setLoading(true);
    try {
      const safeFetch = async (allowed: boolean, url: string) => {
        if (!allowed) return null;
        const res = await fetch(url);
        return res.ok ? res.json() : null;
      };

      const [not, off, sch, srv, gal, fac, grv, hsg, tax, cert, gov] = await Promise.all([
        safeFetch(hasModule('notices'), `/api/notices?siteCode=${selectedSiteCode}`),
        safeFetch(hasModule('officials'), `/api/officials?siteCode=${selectedSiteCode}`),
        safeFetch(hasModule('schemes'), `/api/schemes?siteCode=${selectedSiteCode}`),
        safeFetch(hasModule('services'), `/api/services?siteCode=${selectedSiteCode}`),
        safeFetch(hasModule('gallery'), `/api/gallery?siteCode=${selectedSiteCode}`),
        safeFetch(hasModule('facilities'), `/api/facilities?siteCode=${selectedSiteCode}`),
        safeFetch(hasModule('grievances'), `/api/grievances?siteCode=${selectedSiteCode}`),
        safeFetch(hasModule('housing'), `/api/housing/properties?siteCode=${selectedSiteCode}`),
        safeFetch(hasModule('tax_collector'), `/api/tax/dcb?siteCode=${selectedSiteCode}`),
        safeFetch(hasModule('certificates'), `/api/certificates?siteCode=${selectedSiteCode}`),
        safeFetch(hasModule('smart_governance'), `/api/governance/meetings?siteCode=${selectedSiteCode}`),
      ]);

      const noticesList: NoticeData[] = not?.notices || [];
      const schemesList: SchemeData[] = sch?.schemes || [];
      const grievancesList: GrievanceData[] = grv?.grievances || [];

      setNotices(noticesList);
      setSchemes(schemesList);
      setGrievances(grievancesList);

      setCounts({
        notices: noticesList.length,
        officials: off?.officials?.length || 0,
        schemes: schemesList.length,
        services: srv?.services?.length || 0,
        gallery: gal?.gallery?.length || 0,
        facilities: fac?.facilities?.length || 0,
        grievances: grievancesList.length,
        pendingGrievances: grievancesList.filter((g) => g.status === 'pending').length,
        resolvedGrievances: grievancesList.filter((g) => g.status === 'resolved').length,
        housingProperties: hsg?.properties?.length || 0,
        taxCollected: tax?.totals?.totalCollected || 0,
        taxDemand: tax?.totals?.totalDemand || 0,
        certificatesCount: cert?.certificates?.length || 0,
        meetingsCount: gov?.meetings?.length || 0,
      });
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedSiteCode, hasModule]);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchDashboardData();
    }, 0);
    return () => clearTimeout(t);
  }, [fetchDashboardData]);

  const kpiCards: {
    moduleKey?: ModuleKey;
    label: string;
    value: string | number;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
    borderClass: string;
    href: string;
  }[] = [
    {
      moduleKey: 'notices',
      label: tr('PUBLISHED NOTICES', 'प्रसिद्ध सूचना'),
      value: counts.notices,
      subtitle: `${notices.filter((n) => n.isPinned).length} ${tr('Pinned Circulars', 'पिन केलेल्या सूचना')}`,
      icon: Bell,
      iconBg: 'bg-blue-50 text-blue-600',
      borderClass: 'border-slate-200',
      href: '/admin/notices',
    },
    {
      moduleKey: 'officials',
      label: tr('PANCHAYAT OFFICIALS', 'ग्रामपंचायत पदाधिकारी'),
      value: counts.officials,
      subtitle: tr('Sarpanch, Ward Members & Staff', 'सरपंच, वॉर्ड सदस्य व कर्मचारी'),
      icon: Users,
      iconBg: 'bg-indigo-50 text-indigo-600',
      borderClass: 'border-slate-200',
      href: '/admin/officials',
    },
    {
      moduleKey: 'schemes',
      label: tr('WELFARE SCHEMES', 'शासकीय योजना'),
      value: counts.schemes,
      subtitle: tr('Central, State & GP Programs', 'केंद्र, राज्य व ग्रामपंचायत योजना'),
      icon: Award,
      iconBg: 'bg-emerald-50 text-emerald-600',
      borderClass: 'border-emerald-200',
      href: '/admin/schemes',
    },
    {
      moduleKey: 'services',
      label: tr('CITIZEN SERVICES', 'नागरिक सेवा'),
      value: counts.services,
      subtitle: tr('RTS Charter & Certificates', 'लोकसेवा हक्क व दाखले'),
      icon: FileCheck2,
      iconBg: 'bg-violet-50 text-violet-600',
      borderClass: 'border-slate-200',
      href: '/admin/services',
    },
    {
      moduleKey: 'gallery',
      label: tr('GALLERY ALBUM PHOTOS', 'छायाचित्र दालन'),
      value: counts.gallery,
      subtitle: tr('Village Works & Events', 'विकासकामे व गावातील कार्यक्रम'),
      icon: ImageIcon,
      iconBg: 'bg-amber-50 text-amber-600',
      borderClass: 'border-slate-200',
      href: '/admin/gallery',
    },
    {
      moduleKey: 'facilities',
      label: tr('FACILITIES & ASSETS', 'सार्वजनिक सुविधा'),
      value: counts.facilities,
      subtitle: tr('Schools, Health & Water Groups', 'शाळा, आरोग्य व पाणी व्यवस्था'),
      icon: Building2,
      iconBg: 'bg-teal-50 text-teal-600',
      borderClass: 'border-slate-200',
      href: '/admin/facilities',
    },
    {
      moduleKey: 'grievances',
      label: tr('PENDING GRIEVANCES', 'प्रलंबित तक्रारी'),
      value: counts.pendingGrievances,
      subtitle: tr('Requires Panchayat Action', 'ग्रामपंचायत कार्यवाही आवश्यक'),
      icon: MessageSquareWarning,
      iconBg: 'bg-rose-50 text-rose-600',
      borderClass: counts.pendingGrievances > 0 ? 'border-rose-300' : 'border-slate-200',
      href: '/admin/grievances',
    },
    {
      moduleKey: 'grievances',
      label: tr('RESOLVED COMPLAINTS', 'निकाली तक्रारी'),
      value: counts.resolvedGrievances,
      subtitle: `${counts.grievances} ${tr('Total Citizen Inquiries', 'एकूण नागरिक तक्रारी')}`,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600',
      borderClass: 'border-emerald-200',
      href: '/admin/grievances',
    },
    {
      moduleKey: 'housing',
      label: tr('HOUSING (NAMUNA 8/9/10/A)', 'घरकुल व नमुना ८/९/१०/अ'),
      value: counts.housingProperties,
      subtitle: tr('Namuna 8, 9(Ka), 10 & A Registers', 'नमुना ८, ९(क), १० व अ नोंदवह्या'),
      icon: Home,
      iconBg: 'bg-sky-50 text-sky-600',
      borderClass: 'border-sky-200',
      href: '/admin/housing',
    },
    {
      moduleKey: 'tax_collector',
      label: tr('TAX COLLECTION (DCB)', 'मालमत्ता कर वसुली (DCB)'),
      value: `₹${counts.taxCollected}`,
      subtitle: `${tr('Total Demand', 'एकूण मागणी')}: ₹${counts.taxDemand}`,
      icon: ReceiptIndianRupee,
      iconBg: 'bg-emerald-50 text-emerald-600',
      borderClass: 'border-emerald-200',
      href: '/admin/tax',
    },
    {
      moduleKey: 'certificates',
      label: tr('DIGITAL CERTIFICATES', 'डिजिटल दाखले'),
      value: counts.certificatesCount,
      subtitle: tr('Residence, Income & NOCs', 'रहिवासी, उत्पन्न व ना-हरकत'),
      icon: FileBadge,
      iconBg: 'bg-purple-50 text-purple-600',
      borderClass: 'border-purple-200',
      href: '/admin/certificates',
    },
    {
      moduleKey: 'smart_governance',
      label: tr('GRAM SABHA MEETINGS', 'ग्रामसभा व ठराव'),
      value: counts.meetingsCount,
      subtitle: tr('Sabha & Eligibility Engine', 'ग्रामसभा व पात्रता प्रणाली'),
      icon: CalendarClock,
      iconBg: 'bg-indigo-50 text-indigo-600',
      borderClass: 'border-indigo-200',
      href: '/admin/governance',
    },
    {
      label: isSuperAdmin
        ? tr('MANAGED GP PORTALS', 'व्यवस्थापित ग्रामपंचायती')
        : tr('ASSIGNED MODULES', 'नियुक्त विभाग'),
      value: isSuperAdmin ? websites.length : user?.allowedModules?.length || 0,
      subtitle: isSuperAdmin
        ? tr('Multi-Tenant Active Portals', 'सक्रिय ग्रामपंचायत पोर्टल्स')
        : user?.designationLabel || tr('Role Access Enabled', 'विभागीय अधिकार सक्रिय'),
      icon: isSuperAdmin ? Globe2 : Clock,
      iconBg: 'bg-purple-50 text-purple-600',
      borderClass: 'border-purple-200',
      href: isSuperAdmin ? '/admin/websites' : '/admin/settings',
    },
  ];

  const visibleKpis = kpiCards.filter((k) => !k.moduleKey || hasModule(k.moduleKey));

  const quickLinks: {
    moduleKey: ModuleKey;
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    tone: string;
  }[] = [
    {
      moduleKey: 'notices',
      label: tr('Publish Notice', 'सूचना प्रसिद्ध करा'),
      href: '/admin/notices',
      icon: Bell,
      tone: 'text-blue-600 bg-blue-50',
    },
    {
      moduleKey: 'officials',
      label: tr('Add Official', 'पदाधिकारी जोडा'),
      href: '/admin/officials',
      icon: Users,
      tone: 'text-indigo-600 bg-indigo-50',
    },
    {
      moduleKey: 'schemes',
      label: tr('Manage Schemes', 'योजना व्यवस्थापन'),
      href: '/admin/schemes',
      icon: Award,
      tone: 'text-emerald-600 bg-emerald-50',
    },
    {
      moduleKey: 'housing',
      label: tr('Namuna 8/9/10/A', 'नमुना ८/९(क)/१०/अ'),
      href: '/admin/housing',
      icon: Home,
      tone: 'text-sky-600 bg-sky-50',
    },
    {
      moduleKey: 'tax_collector',
      label: tr('Tax & DCB Counter', 'कर वसुली (DCB)'),
      href: '/admin/tax',
      icon: ReceiptIndianRupee,
      tone: 'text-emerald-600 bg-emerald-50',
    },
    {
      moduleKey: 'certificates',
      label: tr('Digital Certificates', 'डिजिटल दाखले'),
      href: '/admin/certificates',
      icon: FileBadge,
      tone: 'text-purple-600 bg-purple-50',
    },
    {
      moduleKey: 'smart_governance',
      label: tr('Gram Sabha & Schemes', 'ग्रामसभा व पात्रता'),
      href: '/admin/governance',
      icon: CalendarClock,
      tone: 'text-indigo-600 bg-indigo-50',
    },
    {
      moduleKey: 'grievances',
      label: tr('Complaints Kanban', 'तक्रार निवारण'),
      href: '/admin/grievances',
      icon: MessageSquareWarning,
      tone: 'text-rose-600 bg-rose-50',
    },
    {
      moduleKey: 'settings',
      label: tr('Contact & Portal Info', 'संपर्क व माहिती'),
      href: '/admin/settings',
      icon: SlidersHorizontal,
      tone: 'text-amber-600 bg-amber-50',
    },
    {
      moduleKey: 'users',
      label: tr('Users & Module RBAC', 'वापरकर्ते व अधिकार'),
      href: '/admin/users',
      icon: UserCog,
      tone: 'text-purple-600 bg-purple-50',
    },
  ];

  const visibleQuickLinks = quickLinks.filter(
    (q) => hasModule(q.moduleKey) && (!isEditingWebsite || q.moduleKey !== 'users')
  );

  const assignedModuleDefs = ALL_MODULES.filter((m) => hasModule(m.key) && m.key !== 'overview');

  return (
    <div className="space-y-6">
      {/* Hero Welcome Banner */}
      <div className="bg-linear-to-r from-blue-700 via-blue-800 to-indigo-950 rounded-2xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-bold uppercase tracking-widest text-blue-100">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                {tr('Live Administrative Overview', 'थेट प्रशासकीय आढावा')}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-[11px] font-bold text-emerald-200">
                {user?.designationLabel ||
                  (isSuperAdmin ? tr('Super Admin', 'सुपर ॲडमिन') : tr('Website Admin', 'वेबसाइट ॲडमिन'))}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {tr(
                'Welcome to the Smart Gram Panchayat Control Centre',
                'स्मार्ट ग्रामपंचायत नियंत्रण केंद्रात आपले स्वागत आहे'
              )}
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 max-w-2xl">
              {languagePreview === 'mr'
                ? activeWebsite?.marathiName || activeWebsite?.name
                : activeWebsite?.name || activeWebsite?.marathiName}{' '}
              &bull;{' '}
              {activeWebsite?.officeAddress?.[languagePreview] ||
                activeWebsite?.officeAddress?.mr ||
                activeWebsite?.officeAddress?.en}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {hasModule('notices') && (
              <Link
                href="/admin/notices"
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-blue-50 text-blue-900 font-extrabold text-xs shadow-md transition-all flex items-center gap-1.5"
              >
                <Bell className="w-4 h-4 text-blue-600" />
                <span>{tr('Manage Notices', 'सूचना व्यवस्थापन')}</span>
              </Link>
            )}
            {hasModule('grievances') && (
              <Link
                href="/admin/grievances"
                className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs border border-white/25 backdrop-blur-xs transition-all flex items-center gap-1.5"
              >
                <MessageSquareWarning className="w-4 h-4 text-amber-300" />
                <span>{tr('Manage Complaints', 'तक्रारी पहा')}</span>
              </Link>
            )}
            <button
              type="button"
              onClick={fetchDashboardData}
              disabled={loading}
              className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{tr('Refresh', 'रिफ्रेश')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid (3x3 ERP Layout) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleKpis.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className={`bg-white rounded-xl border ${card.borderClass} p-5 shadow-xs hover:shadow-md transition-all flex items-start justify-between gap-4 group`}
            >
              <div className="space-y-1.5 min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 tabular-nums">
                  {loading ? '—' : card.value}
                </p>
                <p className="text-xs text-slate-500 truncate">{card.subtitle}</p>
              </div>
              <div
                className={`w-10 h-10 rounded-xl ${card.iconBg} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* 2x2 Analytics Charts Grid */}
      <DashboardCharts
        notices={notices}
        grievances={grievances}
        schemes={schemes}
        counts={{
          notices: counts.notices,
          officials: counts.officials,
          schemes: counts.schemes,
          services: counts.services,
          gallery: counts.gallery,
          facilities: counts.facilities,
        }}
      />

      {/* Panchayat Administration Quick Links */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {tr('Panchayat Administration Quick Links', 'ग्रामपंचायत प्रशासन झटपट दुवे')}
            </p>
            <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">
              {tr('Enabled Modules for Your Account', 'तुमच्या खात्यासाठी सक्रिय विभाग')} (
              {assignedModuleDefs.length})
            </h3>
          </div>
          {isSuperAdmin && (
            <Link
              href="/admin/users"
              className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
            >
              <span>{tr('Manage User Access', 'वापरकर्ता अधिकार व्यवस्थापित करा')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {visibleQuickLinks.map((q) => {
            const Icon = q.icon;
            return (
              <Link
                key={q.href}
                href={q.href}
                className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-all flex flex-col items-start gap-2.5 group"
              >
                <div className={`w-9 h-9 rounded-lg ${q.tone} flex items-center justify-center`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-800 group-hover:text-blue-700 leading-snug">
                  {q.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
