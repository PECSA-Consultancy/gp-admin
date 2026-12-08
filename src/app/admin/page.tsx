'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAdmin } from '@/context/AdminContext';
import {
  Layers,
  Bell,
  Users,
  Award,
  FileCheck2,
  Image as ImageIcon,
  Building2,
  MessageSquareWarning,
  ExternalLink,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Clock,
  Landmark,
  ChevronRight,
  Code2,
  RefreshCw,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { user, activeWebsite, selectedSiteCode, languagePreview } = useAdmin();
  const [stats, setStats] = useState({
    sectionsCount: 0,
    noticesCount: 0,
    officialsCount: 0,
    schemesCount: 0,
    servicesCount: 0,
    galleryCount: 0,
    facilitiesCount: 0,
    grievancesCount: 0,
    pendingGrievances: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    if (!selectedSiteCode) return;
    setLoading(true);
    try {
      const [secRes, notRes, offRes, schRes, srvRes, galRes, facRes, grvRes] = await Promise.all([
        fetch(`/api/sections?siteCode=${selectedSiteCode}`),
        fetch(`/api/notices?siteCode=${selectedSiteCode}`),
        fetch(`/api/officials?siteCode=${selectedSiteCode}`),
        fetch(`/api/schemes?siteCode=${selectedSiteCode}`),
        fetch(`/api/services?siteCode=${selectedSiteCode}`),
        fetch(`/api/gallery?siteCode=${selectedSiteCode}`),
        fetch(`/api/facilities?siteCode=${selectedSiteCode}`),
        fetch(`/api/grievances?siteCode=${selectedSiteCode}`),
      ]);

      const [sec, not, off, sch, srv, gal, fac, grv] = await Promise.all([
        secRes.ok ? secRes.json() : { sections: [] },
        notRes.ok ? notRes.json() : { notices: [] },
        offRes.ok ? offRes.json() : { officials: [] },
        schRes.ok ? schRes.json() : { schemes: [] },
        srvRes.ok ? srvRes.json() : { services: [] },
        galRes.ok ? galRes.json() : { gallery: [] },
        facRes.ok ? facRes.json() : { facilities: [] },
        grvRes.ok ? grvRes.json() : { grievances: [] },
      ]);

      const grievancesList = grv.grievances || [];
      const pendingCount = grievancesList.filter((g: any) => g.status === 'pending').length;

      setStats({
        sectionsCount: sec.sections?.length || 0,
        noticesCount: not.notices?.length || 0,
        officialsCount: off.officials?.length || 0,
        schemesCount: sch.schemes?.length || 0,
        servicesCount: srv.services?.length || 0,
        galleryCount: gal.gallery?.length || 0,
        facilitiesCount: fac.facilities?.length || 0,
        grievancesCount: grievancesList.length,
        pendingGrievances: pendingCount,
      });
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [selectedSiteCode]);

  const isSuperAdmin = user?.role === 'superadmin';

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="bg-linear-to-r from-emerald-800 via-teal-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-semibold uppercase tracking-wider flex items-center gap-1">
                <Landmark className="w-3.5 h-3.5" />
                {activeWebsite?.district || 'Gondia'} District &bull; {activeWebsite?.taluka || 'Tirora'}
              </span>
              {isSuperAdmin ? (
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/30 text-xs font-semibold">
                  👑 Super Admin (All Access)
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs font-semibold">
                  🌿 Gram Panchayat Admin
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {languagePreview === 'mr' ? activeWebsite?.marathiName : activeWebsite?.name}
            </h1>
            <p className="text-sm text-emerald-100 max-w-2xl">
              {activeWebsite?.officeAddress?.[languagePreview] ||
                activeWebsite?.officeAddress?.mr ||
                activeWebsite?.officeAddress?.en}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={`https://${activeWebsite?.domain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium backdrop-blur-xs border border-white/20 transition-colors"
              >
                <span>Live Domain: {activeWebsite?.domain}</span>
                <ExternalLink className="w-3.5 h-3.5 text-emerald-300" />
              </a>

              <button
                type="button"
                onClick={fetchDashboardData}
                disabled={loading}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium border border-white/20 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh Data</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
            <Link
              href="/admin/pages"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-sm shadow-md hover:shadow-lg transition-all"
            >
              <Layers className="w-4 h-4" />
              <span>Open Page & Section Studio</span>
            </Link>
            <Link
              href="/admin/notices"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-xs border border-white/20 transition-all text-center"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Publish Notice / Circular</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-4">
        <Link
          href="/admin/pages"
          className="bg-white p-5 rounded-xl border border-slate-200 hover:border-emerald-500 shadow-xs hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Page Sections
            </span>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-slate-900">{stats.sectionsCount}</p>
            <p className="text-xs text-slate-500 mt-1">Configurable sections</p>
          </div>
        </Link>

        <Link
          href="/admin/notices"
          className="bg-white p-5 rounded-xl border border-slate-200 hover:border-emerald-500 shadow-xs hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Notices & Tenders
            </span>
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <Bell className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-slate-900">{stats.noticesCount}</p>
            <p className="text-xs text-slate-500 mt-1">Active announcements</p>
          </div>
        </Link>

        <Link
          href="/admin/officials"
          className="bg-white p-5 rounded-xl border border-slate-200 hover:border-emerald-500 shadow-xs hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Officials & Wards
            </span>
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-slate-900">{stats.officialsCount}</p>
            <p className="text-xs text-slate-500 mt-1">Leadership committee</p>
          </div>
        </Link>

        <Link
          href="/admin/grievances"
          className="bg-white p-5 rounded-xl border border-slate-200 hover:border-emerald-500 shadow-xs hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Grievances / Inbox
            </span>
            <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center group-hover:bg-rose-600 group-hover:text-white transition-colors">
              <MessageSquareWarning className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-black text-slate-900">{stats.grievancesCount}</p>
              {stats.pendingGrievances > 0 && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700 animate-pulse">
                  {stats.pendingGrievances} Pending
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">Citizen messages</p>
          </div>
        </Link>
      </div>

      {/* Pages Quick Studio Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Gram Panchayat Page Studio
            </h2>
            <p className="text-xs text-slate-500">
              Select any page below to edit its titles, slogans, statistics, banners, and sections
            </p>
          </div>
          <Link
            href="/admin/pages"
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            <span>View All in Studio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Home Page */}
          <Link
            href="/admin/pages?page=home"
            className="p-5 bg-white rounded-xl border border-slate-200 hover:border-emerald-500 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                  Main Landing Page
                </span>
                <span className="text-xs text-slate-400 group-hover:text-emerald-600 transition-colors">
                  &rarr;
                </span>
              </div>
              <h3 className="font-bold text-slate-900 mt-3 text-base">
                Home Page (मुख्यपृष्ठ)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Edit Hero Banner, Marquee breaking ticker, Village Stats, Leadership Desk, Quick Services & Schemes highlights.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span>Key Sections: 6</span>
              <span className="font-semibold text-emerald-600">Configure &rarr;</span>
            </div>
          </Link>

          {/* About Us Page */}
          <Link
            href="/admin/pages?page=about"
            className="p-5 bg-white rounded-xl border border-slate-200 hover:border-emerald-500 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
                  Profile & Heritage
                </span>
                <span className="text-xs text-slate-400 group-hover:text-emerald-600 transition-colors">
                  &rarr;
                </span>
              </div>
              <h3 className="font-bold text-slate-900 mt-3 text-base">
                About Village (आमच्याबद्दल)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Edit Historical Heritage, Geography & Crops, Vision & Mission 2030, Census demographics, and Administrative structure.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span>Key Sections: 4</span>
              <span className="font-semibold text-emerald-600">Configure &rarr;</span>
            </div>
          </Link>

          {/* Schemes Page */}
          <Link
            href="/admin/schemes"
            className="p-5 bg-white rounded-xl border border-slate-200 hover:border-emerald-500 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded border border-purple-200">
                  Welfare & Subsidies
                </span>
                <span className="text-xs text-slate-400 group-hover:text-emerald-600 transition-colors">
                  &rarr;
                </span>
              </div>
              <h3 className="font-bold text-slate-900 mt-3 text-base">
                Welfare Schemes (शासकीय योजना)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Manage PM Awas Yojana, Jal Jeevan Mission, Agriculture Subsidies, eligibility criteria, and required documents.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span>Total Schemes: {stats.schemesCount}</span>
              <span className="font-semibold text-emerald-600">Manage &rarr;</span>
            </div>
          </Link>

          {/* Citizen Services */}
          <Link
            href="/admin/services"
            className="p-5 bg-white rounded-xl border border-slate-200 hover:border-emerald-500 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded border border-teal-200">
                  E-Governance
                </span>
                <span className="text-xs text-slate-400 group-hover:text-emerald-600 transition-colors">
                  &rarr;
                </span>
              </div>
              <h3 className="font-bold text-slate-900 mt-3 text-base">
                Citizen Services (नागरिक सेवा)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Birth/Death certificates, Namuna 8 Property tax extract, NOCs, citizen charter statutory timelines and fees.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span>Total Services: {stats.servicesCount}</span>
              <span className="font-semibold text-emerald-600">Manage &rarr;</span>
            </div>
          </Link>

          {/* Notices & Circulars */}
          <Link
            href="/admin/notices"
            className="p-5 bg-white rounded-xl border border-slate-200 hover:border-emerald-500 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded border border-amber-200">
                  Official Gazettes
                </span>
                <span className="text-xs text-slate-400 group-hover:text-emerald-600 transition-colors">
                  &rarr;
                </span>
              </div>
              <h3 className="font-bold text-slate-900 mt-3 text-base">
                Notices & Tenders (सूचना व निविदा)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Publish Gram Sabha meetings, road construction tenders, tax rebate circulars, and download PDFs.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span>Total Notices: {stats.noticesCount}</span>
              <span className="font-semibold text-emerald-600">Manage &rarr;</span>
            </div>
          </Link>

          {/* Global Header & Footer */}
          <Link
            href="/admin/pages?page=header_footer"
            className="p-5 bg-white rounded-xl border border-slate-200 hover:border-emerald-500 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded border border-indigo-200">
                  Global Branding
                </span>
                <span className="text-xs text-slate-400 group-hover:text-emerald-600 transition-colors">
                  &rarr;
                </span>
              </div>
              <h3 className="font-bold text-slate-900 mt-3 text-base">
                Header & Footer Settings
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Gram Panchayat logo, State emblem, emergency toll-free helpline strip, office timings, and copyright text.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span>Global Settings</span>
              <span className="font-semibold text-emerald-600">Configure &rarr;</span>
            </div>
          </Link>
        </div>
      </div>

      {/* Headless API Callout for client website developers */}
      <div className="bg-slate-900 text-slate-200 rounded-2xl p-6 border border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-white text-sm">
              Headless Content API for {activeWebsite?.domain}
            </h3>
          </div>
          <Link
            href="/admin/api-docs"
            className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
          >
            View API Docs &rarr;
          </Link>
        </div>
        <p className="text-xs text-slate-400 mb-3">
          Your frontend website (`{activeWebsite?.domain}`) can fetch all real-time published sections and contents via this REST endpoint:
        </p>
        <div className="bg-black/60 p-3 rounded-lg font-mono text-xs text-emerald-300 overflow-x-auto border border-slate-800">
          GET /api/public/v1/content?site={selectedSiteCode}
        </div>
      </div>
    </div>
  );
}

