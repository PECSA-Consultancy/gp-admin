'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAdmin } from '@/context/AdminContext';
import {
  Building2,
  ChevronDown,
  Clock,
  ExternalLink,
  LogOut,
  Check,
  PlusCircle,
  ShieldCheck,
  Menu,
} from 'lucide-react';

export function TopHeader({ onOpenMobileMenu }: { onOpenMobileMenu?: () => void }) {
  const {
    user,
    websites,
    selectedSiteCode,
    activeWebsite,
    setSelectedSiteCode,
    languagePreview,
    setLanguagePreview,
    tr,
    logout,
  } = useAdmin();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [nowText, setNowText] = useState('');

  const isSuperAdmin = user?.role === 'superadmin';

  useEffect(() => {
    const updateClock = () => {
      const locale = languagePreview === 'mr' ? 'mr-IN' : 'en-IN';
      try {
        const formatted = new Date().toLocaleString(locale, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
        setNowText(formatted);
      } catch {
        setNowText(new Date().toLocaleString());
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, [languagePreview]);

  const roleBadgeLabel =
    user?.designationLabel ||
    (isSuperAdmin ? tr('Super Admin', 'सुपर ॲडमिन') : tr('Website Admin', 'वेबसाइट ॲडमिन'));

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 min-h-16 py-2">
        {/* Left: Mobile Drawer Toggle & Active Gram Panchayat Identity */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          {onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label={tr('Open navigation menu', 'नेव्हिगेशन मेनू उघडा')}
              className="lg:hidden p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                {languagePreview === 'mr'
                  ? activeWebsite?.marathiName || activeWebsite?.name || 'ग्रामपंचायत पोर्टल'
                  : activeWebsite?.name || 'Gram Panchayat Portal'}
              </h2>
              {activeWebsite && (
                <a
                  href={`https://${activeWebsite.domain}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Open ${activeWebsite.domain}`}
                  className="hidden xl:inline-flex items-center gap-1 text-[11px] font-mono text-blue-600 bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded-full border border-blue-200 transition-colors"
                >
                  <span>{activeWebsite.domain}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            <p className="text-[11px] text-slate-500 truncate">
              {tr('District', 'जिल्हा')}: {activeWebsite?.district || tr('Gondia', 'गोंदिया')} &middot;{' '}
              {tr('Taluka', 'तालुका')}: {activeWebsite?.taluka || tr('Goregaon', 'गोरेगाव')} &middot;{' '}
              {tr('LGD', 'एलजीडी कोड')}: {activeWebsite?.lgdCode || tr('N/A', 'उपलब्ध नाही')} &middot;{' '}
              {tr('ID', 'आयडी')}:{' '}
              <span className="font-mono">{activeWebsite?.siteCode || selectedSiteCode}</span>
            </p>
          </div>
        </div>

        {/* Right: Controls */}
        <div className="flex items-center gap-2 sm:gap-3 ml-auto">
          {/* Live Date/Time Pill */}
          {nowText && (
            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-600">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span>{nowText}</span>
            </div>
          )}

          {/* Marathi / English Pill Toggle */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-full border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setLanguagePreview('mr')}
              className={`px-3 py-1 rounded-full font-semibold transition-all ${
                languagePreview === 'mr'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              मराठी
            </button>
            <button
              type="button"
              onClick={() => setLanguagePreview('en')}
              className={`px-3 py-1 rounded-full font-semibold transition-all ${
                languagePreview === 'en'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
          </div>

          {/* Super Admin Website Switcher OR Assigned GP Pill */}
          {isSuperAdmin ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-full text-xs font-semibold text-slate-800 transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="hidden md:inline text-slate-500">{tr('Portal:', 'पोर्टल:')}</span>
                <span className="max-w-[130px] truncate">
                  {activeWebsite
                    ? languagePreview === 'mr'
                      ? activeWebsite.marathiName || activeWebsite.siteCode
                      : activeWebsite.siteCode
                    : tr('Select GP', 'ग्रा.पं. निवडा')}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {dropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-72 sm:w-80 max-w-[calc(100vw-2rem)] bg-white rounded-xl shadow-xl border border-slate-200 z-50 py-2">
                    <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        {tr('Switch GP Website', 'ग्रामपंचायत निवडा')} ({websites.length})
                      </span>
                      <span className="text-[10px] font-bold bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full border border-purple-200">
                        {tr('Super Admin', 'सुपर ॲडमिन')}
                      </span>
                    </div>
                    <div className="max-h-64 overflow-y-auto py-1">
                      {websites.map((w) => {
                        const isSelected = w.siteCode === selectedSiteCode;
                        return (
                          <button
                            key={w.siteCode}
                            type="button"
                            onClick={() => {
                              setSelectedSiteCode(w.siteCode);
                              setDropdownOpen(false);
                            }}
                            className={`w-full text-left px-4 py-2.5 flex items-center justify-between hover:bg-slate-50 transition-colors ${
                              isSelected ? 'bg-blue-50/70' : ''
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900 truncate">
                                {languagePreview === 'mr' ? w.marathiName || w.name : w.name}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {languagePreview === 'mr' ? w.name : w.marathiName} &middot;{' '}
                                <span className="font-mono text-blue-600">{w.domain}</span>
                              </p>
                            </div>
                            {isSelected && <Check className="w-4 h-4 text-blue-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                    <div className="p-2 border-t border-slate-100 bg-slate-50">
                      <Link
                        href="/admin/websites"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center justify-center gap-1.5 w-full py-2 px-3 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>{tr('Manage GP Websites', 'सर्व ग्रामपंचायती पहा')}</span>
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-full text-[11px] font-bold text-blue-800">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>{roleBadgeLabel}</span>
            </div>
          )}

          {/* User Profile & Sign Out */}
          <div className="relative flex items-center gap-2 pl-2 border-l border-slate-200">
            <button
              type="button"
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 p-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <div className="text-right hidden md:block">
                <p className="text-xs font-bold text-slate-900 leading-none">
                  {user?.name || tr('Administrator', 'प्रशासक')}
                </p>
                <p className="text-[10px] font-semibold text-slate-500 mt-1">
                  {roleBadgeLabel}
                </p>
              </div>
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-extrabold text-xs uppercase shadow-xs">
                {user?.name?.[0] || 'U'}
              </div>
            </button>

            <button
              type="button"
              onClick={logout}
              title={tr('Sign Out', 'बाहेर पडा')}
              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>

            {userMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setUserMenuOpen(false)}
                />
                <div className="absolute right-0 top-11 w-64 bg-white rounded-xl shadow-xl border border-slate-200 z-50 p-3 space-y-2.5">
                  <div className="pb-2 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-900">{user?.name}</p>
                    <p className="text-[11px] text-slate-500 font-mono truncate">{user?.email}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                        {roleBadgeLabel}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {isSuperAdmin
                          ? tr('All Modules', 'सर्व विभाग')
                          : `${user?.allowedModules?.length || 0} ${tr('Modules', 'विभाग')}`}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-lg flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{tr('Sign Out', 'बाहेर पडा')}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
