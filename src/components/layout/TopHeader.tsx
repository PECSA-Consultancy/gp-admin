'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAdmin } from '@/context/AdminContext';
import {
  Globe,
  ChevronDown,
  ExternalLink,
  ShieldCheck,
  User,
  LogOut,
  Building,
  Check,
  PlusCircle,
  Languages,
  Sparkles,
} from 'lucide-react';

export function TopHeader() {
  const {
    user,
    websites,
    selectedSiteCode,
    activeWebsite,
    setSelectedSiteCode,
    languagePreview,
    setLanguagePreview,
    logout,
  } = useAdmin();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const isSuperAdmin = user?.role === 'superadmin';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      <div className="flex items-center justify-between px-4 sm:px-6 h-16">
        {/* Left: Branding & Portal Title */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-700 text-white shadow-xs">
            <Building className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 tracking-tight text-base sm:text-lg">
                GP CMS Portal
              </span>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
                Maharashtra Panchayati Raj
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden md:block">
              Multi-Tenant Gram Panchayat Content Management System
            </p>
          </div>
        </div>

        {/* Center: Dynamic Website Selector Dropdown (The requested core feature) */}
        <div className="relative">
          {isSuperAdmin ? (
            <div>
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 px-3.5 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg text-sm font-medium text-slate-800 transition-all shadow-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              >
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-slate-500 text-xs hidden lg:inline">Active Website:</span>
                  <span className="font-semibold text-slate-900">
                    {activeWebsite ? activeWebsite.name : 'Select Website'}
                  </span>
                  {activeWebsite && (
                    <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {activeWebsite.domain}
                    </span>
                  )}
                </div>
                <ChevronDown className="w-4 h-4 text-slate-500 ml-1" />
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setDropdownOpen(false)}
                  />
                  <div className="absolute right-0 sm:left-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 z-50 py-2 animate-in fade-in-50 duration-150">
                    <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Switch Gram Panchayat ({websites.length})
                      </span>
                      <span className="text-[11px] bg-purple-50 text-purple-700 font-medium px-2 py-0.5 rounded-full border border-purple-200">
                        Super Admin Access
                      </span>
                    </div>

                    <div className="max-h-72 overflow-y-auto py-1">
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
                            className={`w-full text-left px-4 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors ${
                              isSelected ? 'bg-emerald-50/60 font-semibold' : ''
                            }`}
                          >
                            <div className="flex flex-col">
                              <span className="text-sm text-slate-900 font-medium">
                                {w.name}
                              </span>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs text-slate-500">
                                  {w.marathiName}
                                </span>
                                <span className="text-[11px] text-emerald-600 font-mono bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                                  {w.domain}
                                </span>
                              </div>
                            </div>
                            {isSelected && (
                              <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="p-2 border-t border-slate-100 bg-slate-50/70">
                      <Link
                        href="/admin/websites"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center justify-center gap-2 w-full py-2 px-3 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors border border-emerald-200"
                      >
                        <PlusCircle className="w-4 h-4" />
                        Manage / Add New GP Website
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            // Admin role: Locked to their assigned Gram Panchayat
            <div className="flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50/80 border border-emerald-200 rounded-lg text-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs text-emerald-800 font-medium hidden sm:inline">Panchayat:</span>
              <span className="font-semibold text-emerald-950">
                {activeWebsite ? activeWebsite.name : selectedSiteCode}
              </span>
              <span className="text-xs text-emerald-700 font-mono bg-white px-2 py-0.5 rounded border border-emerald-200 hidden md:inline">
                {activeWebsite?.domain}
              </span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-medium px-2 py-0.5 rounded-full border border-emerald-300">
                Assigned
              </span>
            </div>
          )}
        </div>

        {/* Right: Language toggle, Live site link & Profile */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Live Website Link */}
          {activeWebsite && (
            <a
              href={`https://${activeWebsite.domain}`}
              target="_blank"
              rel="noopener noreferrer"
              title={`Visit live website: ${activeWebsite.domain}`}
              className="hidden lg:flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-md transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-600" />
              <span>Visit Website</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
          )}

          {/* Bilingual Preview Toggle */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setLanguagePreview('mr')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                languagePreview === 'mr'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              मराठी
            </button>
            <button
              type="button"
              onClick={() => setLanguagePreview('en')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                languagePreview === 'en'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
          </div>

          {/* User Profile & Logout */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-lg hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200"
            >
              <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-xs uppercase">
                {user?.name?.[0] || 'U'}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-semibold text-slate-800 leading-none">
                  {user?.name || 'Administrator'}
                </p>
                <div className="mt-1 flex items-center gap-1">
                  {isSuperAdmin ? (
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-700 bg-purple-50 px-1.5 py-0.2 rounded border border-purple-200">
                      Super Admin
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                      GP Admin
                    </span>
                  )}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>

            {userMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setUserMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 z-50 py-2">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-800">{user?.name}</p>
                    <p className="text-xs text-slate-500 font-mono">{user?.email}</p>
                    <div className="mt-2">
                      <span className="text-xs inline-flex items-center gap-1 font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        Role: {user?.role}
                      </span>
                    </div>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

