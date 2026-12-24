'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAdmin } from '@/context/AdminContext';
import { ModuleKey } from '@/types';
import {
  LayoutDashboard,
  Bell,
  Users,
  Award,
  FileCheck2,
  Image as ImageIcon,
  Building2,
  MessageSquareWarning,
  SlidersHorizontal,
  Globe2,
  UserCog,
  Code2,
  Landmark,
  Home,
  ReceiptIndianRupee,
  FileBadge,
  CalendarClock,
  Menu,
  ChevronLeft,
  ArrowLeft,
  ShieldCheck,
  X,
} from 'lucide-react';

interface SidebarItem {
  key: ModuleKey;
  title: string;
  mrTitle: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  badgeTone?: 'rose' | 'amber' | 'blue' | 'emerald';
}

export function Sidebar({
  mobileOpen = false,
  onCloseMobile,
}: {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    websites,
    activeWebsite,
    selectedSiteCode,
    isEditingWebsite,
    exitWebsiteEditor,
    hasModule,
    languagePreview,
    tr,
  } = useAdmin();
  const [collapsed, setCollapsed] = useState(false);
  const [pendingGrievances, setPendingGrievances] = useState<number>(0);

  const isSuperAdmin = user?.role === 'superadmin';

  const canReadGrievances = hasModule('grievances');

  useEffect(() => {
    let active = true;
    async function loadBadge() {
      if (!selectedSiteCode || !canReadGrievances) {
        if (active) setPendingGrievances(0);
        return;
      }
      try {
        const res = await fetch(`/api/grievances?siteCode=${selectedSiteCode}`);
        if (res.ok) {
          const data = await res.json();
          const pending = (data.grievances || []).filter(
            (g: { status: string }) => g.status === 'pending' || g.status === 'in_progress'
          ).length;
          if (active) setPendingGrievances(pending);
        }
      } catch {
        // ignore badge fetch failure
      }
    }
    loadBadge();
    return () => {
      active = false;
    };
  }, [selectedSiteCode, user?.id, canReadGrievances]);

  const centralNav: SidebarItem[] = [
    {
      key: 'overview',
      title: isSuperAdmin && !isEditingWebsite ? 'Platform Overview' : 'Workspace Overview',
      mrTitle: isSuperAdmin && !isEditingWebsite ? 'प्लॅटफॉर्म डॅशबोर्ड' : 'मुख्य डॅशबोर्ड',
      href: '/admin',
      icon: isSuperAdmin && !isEditingWebsite ? ShieldCheck : LayoutDashboard,
    },
  ];

  const websiteAdminNav: SidebarItem[] = [
    {
      key: 'notices',
      title: 'Notices & Circulars',
      mrTitle: 'सूचना व निविदा',
      href: '/admin/notices',
      icon: Bell,
    },
    {
      key: 'officials',
      title: 'Officials & Committee',
      mrTitle: 'पदाधिकारी व सदस्य',
      href: '/admin/officials',
      icon: Users,
    },
    {
      key: 'schemes',
      title: 'Welfare Schemes',
      mrTitle: 'शासकीय योजना',
      href: '/admin/schemes',
      icon: Award,
    },
    {
      key: 'services',
      title: 'Citizen Services',
      mrTitle: 'नागरिक सेवा',
      href: '/admin/services',
      icon: FileCheck2,
    },
    {
      key: 'gallery',
      title: 'Photo Gallery',
      mrTitle: 'छायाचित्र दालन',
      href: '/admin/gallery',
      icon: ImageIcon,
    },
    {
      key: 'facilities',
      title: 'Facilities & Assets',
      mrTitle: 'सार्वजनिक सुविधा',
      href: '/admin/facilities',
      icon: Building2,
    },
    {
      key: 'grievances',
      title: 'Complaints Kanban',
      mrTitle: 'तक्रार निवारण',
      href: '/admin/grievances',
      icon: MessageSquareWarning,
      badge: pendingGrievances > 0 ? pendingGrievances : undefined,
      badgeTone: 'rose',
    },
    {
      key: 'settings',
      title: 'Contact & Portal Info',
      mrTitle: 'संपर्क व माहिती',
      href: '/admin/settings',
      icon: SlidersHorizontal,
    },
  ];

  const erpModulesNav: SidebarItem[] = [
    {
      key: 'housing',
      title: 'Namuna 8 / 9 / 10 / A',
      mrTitle: 'नमुना ८ / ९(क) / १० / अ',
      href: '/admin/housing',
      icon: Home,
      badge: 'LIVE',
      badgeTone: 'emerald',
    },
    {
      key: 'tax_collector',
      title: 'Property Tax & DCB',
      mrTitle: 'मालमत्ता कर व वसुली',
      href: '/admin/tax',
      icon: ReceiptIndianRupee,
      badge: 'LIVE',
      badgeTone: 'emerald',
    },
    {
      key: 'certificates',
      title: 'Digital Certificates',
      mrTitle: 'डिजिटल दाखले',
      href: '/admin/certificates',
      icon: FileBadge,
      badge: 'LIVE',
      badgeTone: 'emerald',
    },
    {
      key: 'smart_governance',
      title: 'Gram Sabha & Governance',
      mrTitle: 'ग्रामसभा व प्रशासन',
      href: '/admin/governance',
      icon: CalendarClock,
      badge: 'LIVE',
      badgeTone: 'emerald',
    },
  ];

  const superAdminNav: SidebarItem[] = [
    {
      key: 'websites',
      title: 'All GP Websites',
      mrTitle: 'सर्व पोर्टल्स',
      href: '/admin/websites',
      icon: Globe2,
      badge: websites.length,
      badgeTone: 'blue',
    },
    {
      key: 'users',
      title: 'Users & Passwords',
      mrTitle: 'वापरकर्ते व पासवर्ड',
      href: '/admin/users',
      icon: UserCog,
    },
    {
      key: 'api_docs',
      title: 'Headless API Docs',
      mrTitle: 'API दस्तऐवज',
      href: '/admin/api-docs',
      icon: Code2,
    },
  ];

  const visibleWebsiteNav = websiteAdminNav.filter((item) => hasModule(item.key));
  const visibleErpNav = erpModulesNav.filter((item) => hasModule(item.key));
  const onTenantPage = [...visibleWebsiteNav, ...visibleErpNav].some((i) => pathname === i.href);
  const inWebsiteEditor = isSuperAdmin && (isEditingWebsite || onTenantPage);

  const renderGroup = (
    heading: string,
    items: SidebarItem[],
    headingColor = 'text-slate-400'
  ) => {
    if (items.length === 0) return null;
    return (
      <div>
        {!collapsed && (
          <p
            className={`px-3 text-[10px] font-bold uppercase tracking-widest mb-2 ${headingColor}`}
          >
            {heading}
          </p>
        )}
        <nav className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => onCloseMobile?.()}
                title={collapsed ? tr(item.title, item.mrTitle) : undefined}
                className={`flex items-center ${
                  collapsed ? 'justify-center px-2' : 'justify-between px-3'
                } py-2.5 rounded-lg text-[13px] font-medium transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-950/40 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-400'
                    }`}
                  />
                  {!collapsed && (
                    <span className="truncate">
                      {languagePreview === 'mr' ? item.mrTitle : item.title}
                    </span>
                  )}
                </div>
                {!collapsed && item.badge !== undefined && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      item.badgeTone === 'rose'
                        ? 'bg-rose-500 text-white'
                        : item.badgeTone === 'emerald'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : isActive
                        ? 'bg-blue-500 text-white'
                        : 'bg-slate-800 text-blue-300 border border-slate-700'
                    }`}
                  >
                    {item.badge === 'ERP'
                      ? tr('ERP', 'ERP')
                      : item.badge === 'LIVE'
                      ? tr('LIVE', 'सक्रिय')
                      : item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    );
  };

  return (
    <>
      {mobileOpen && (
        <div
          onClick={() => onCloseMobile?.()}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}
      <aside
        className={`${
          collapsed ? 'w-[82vw] max-w-72 sm:w-64 lg:w-[72px]' : 'w-[82vw] max-w-72 sm:w-64'
        } ${
          mobileOpen ? 'fixed inset-y-0 left-0 z-50 flex h-dvh' : 'hidden lg:flex'
        } lg:sticky lg:top-0 lg:h-dvh bg-[#0f172a] text-slate-200 flex-col shrink-0 border-r border-slate-800 transition-all duration-200`}
      >
        {/* Brand Header */}
        <div className="h-16 px-3.5 border-b border-slate-800/90 flex items-center justify-between">
          {!collapsed || mobileOpen ? (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
                <Landmark className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-white tracking-tight leading-none">
                  {tr('SGP-ERP', 'स्मार्ट ग्रा.पं. ERP')}
                </p>
                <p className="text-[10px] font-semibold text-blue-300 uppercase tracking-widest mt-1 truncate">
                  {tr('Administrative Grid', 'प्रशासकीय प्रणाली')}
                </p>
              </div>
            </div>
          ) : (
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white mx-auto">
              <Landmark className="w-5 h-5" />
            </div>
          )}

          <div className="flex items-center gap-1">
            {onCloseMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label={tr('Close navigation menu', 'नेव्हिगेशन मेनू बंद करा')}
                className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              title={collapsed ? tr('Expand sidebar', 'साइडबार उघडा') : tr('Collapse sidebar', 'साइडबार लहान करा')}
              className={`hidden lg:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ${
                collapsed ? 'lg:hidden' : ''
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>

        {collapsed && (
          <div className="hidden lg:flex px-2 pt-2 justify-center">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              title={tr('Expand sidebar', 'साइडबार उघडा')}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        )}

      {/* Navigation */}
      <div className="flex-1 px-2.5 py-4 space-y-5 overflow-y-auto">
        {isSuperAdmin && !inWebsiteEditor ? (
          renderGroup(
            tr('Platform Control Tower', 'प्लॅटफॉर्म नियंत्रण'),
            [...centralNav, ...superAdminNav],
            'text-purple-400'
          )
        ) : (
          <>
            {isSuperAdmin && inWebsiteEditor && (
              <div className="space-y-2 pb-3 border-b border-slate-800/90">
                <button
                  type="button"
                  onClick={() => {
                    exitWebsiteEditor();
                    onCloseMobile?.();
                    router.push('/admin');
                  }}
                  title={tr('Back to Super Admin', 'सुपर ॲडमिनकडे परत जा')}
                  className={`w-full flex items-center ${
                    collapsed ? 'justify-center px-2' : 'gap-2 px-3'
                  } py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer`}
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  {(!collapsed || mobileOpen) && (
                    <span className="truncate">{tr('Back to Super Admin', 'सुपर ॲडमिनकडे परत जा')}</span>
                  )}
                </button>
                {(!collapsed || mobileOpen) && (
                  <div className="px-3 py-2 rounded-lg bg-slate-900/90 border border-slate-800">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                      {tr('Editing Website', 'संपादित पोर्टल')}
                    </p>
                    <p className="text-xs font-bold text-white truncate mt-0.5">
                      {languagePreview === 'mr'
                        ? activeWebsite?.marathiName || activeWebsite?.name || selectedSiteCode
                        : activeWebsite?.name || selectedSiteCode}
                    </p>
                  </div>
                )}
              </div>
            )}

            {renderGroup(tr('Central Control', 'मुख्य नियंत्रण'), centralNav)}
            {renderGroup(tr('Website Content Modules', 'वेबसाइट प्रशासन विभाग'), visibleWebsiteNav)}
            {renderGroup(tr('ERP Modules', 'ईआरपी विभाग'), visibleErpNav, 'text-blue-400')}
          </>
        )}
      </div>

      {/* Bottom Security / Portal Card */}
      {(!collapsed || mobileOpen) && (
        <div className="p-3 border-t border-slate-800/90 bg-slate-950/40">
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3 space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30">
                <ShieldCheck className="w-3.5 h-3.5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-white truncate">
                  {isSuperAdmin && !inWebsiteEditor
                    ? `${websites.length} ${tr('GP Websites Managed', 'ग्रामपंचायत पोर्टल्स')}`
                    : activeWebsite
                    ? activeWebsite.domain
                    : tr('Multi-Tenant Node', 'बहु-ग्रामपंचायत नोड')}
                </p>
                <p className="text-[10px] text-slate-400 truncate">
                  {isSuperAdmin && !inWebsiteEditor
                    ? tr('Super Admin Control Mode', 'सुपर ॲडमिन नियंत्रण प्रणाली')
                    : tr('Maharashtra e-Panchayat Grid', 'महाराष्ट्र ई-पंचायत प्रणाली')}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
    </>
  );
}
