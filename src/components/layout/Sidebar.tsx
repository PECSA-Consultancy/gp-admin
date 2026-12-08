'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAdmin } from '@/context/AdminContext';
import {
  LayoutDashboard,
  Layers,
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
} from 'lucide-react';

export function Sidebar() {
  const pathname = usePathname();
  const { user, activeWebsite } = useAdmin();
  const isSuperAdmin = user?.role === 'superadmin';

  const navItems = [
    {
      title: 'Overview',
      href: '/admin',
      icon: LayoutDashboard,
    },
    {
      title: 'Page & Section Studio',
      href: '/admin/pages',
      icon: Layers,
      highlight: true,
      badge: 'All Pages & Sections',
    },
    {
      title: 'Notices & Circulars',
      href: '/admin/notices',
      icon: Bell,
    },
    {
      title: 'Officials & Committee',
      href: '/admin/officials',
      icon: Users,
    },
    {
      title: 'Welfare Schemes',
      href: '/admin/schemes',
      icon: Award,
    },
    {
      title: 'Citizen Services',
      href: '/admin/services',
      icon: FileCheck2,
    },
    {
      title: 'Photo Gallery',
      href: '/admin/gallery',
      icon: ImageIcon,
    },
    {
      title: 'Facilities & Assets',
      href: '/admin/facilities',
      icon: Building2,
    },
    {
      title: 'Citizen Grievances',
      href: '/admin/grievances',
      icon: MessageSquareWarning,
    },
    {
      title: 'Website Settings',
      href: '/admin/settings',
      icon: SlidersHorizontal,
    },
  ];

  const superAdminNav = [
    {
      title: 'All GP Websites',
      href: '/admin/websites',
      icon: Globe2,
    },
    {
      title: 'Admin User Management',
      href: '/admin/users',
      icon: UserCog,
    },
    {
      title: 'Headless API Docs',
      href: '/admin/api-docs',
      icon: Code2,
    },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col shrink-0 min-h-[calc(100vh-4rem)] border-r border-slate-800">
      {/* Current GP Context Card */}
      <div className="p-4 border-b border-slate-800/80 bg-slate-950/40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Landmark className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Editing GP Portal
            </p>
            <p className="text-sm font-bold text-white truncate">
              {activeWebsite ? activeWebsite.name : 'Gram Panchayat'}
            </p>
            <p className="text-[11px] text-emerald-400 font-mono truncate">
              {activeWebsite?.domain}
            </p>
          </div>
        </div>
      </div>

      {/* Nav List */}
      <div className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
        <div>
          <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Content Management
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-xs font-semibold'
                      : item.highlight
                      ? 'text-emerald-400 hover:text-emerald-300 hover:bg-slate-800/80'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive
                          ? 'text-white'
                          : item.highlight
                          ? 'text-emerald-400'
                          : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.title}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        isActive
                          ? 'bg-emerald-700 text-white'
                          : 'bg-emerald-950/80 text-emerald-300 border border-emerald-700/50'
                      }`}
                    >
                      Studio
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Superadmin Exclusive Controls */}
        {isSuperAdmin && (
          <div>
            <div className="flex items-center gap-2 px-3 mb-2">
              <p className="text-[11px] font-semibold text-purple-400 uppercase tracking-wider">
                Super Admin Controls
              </p>
              <span className="text-[9px] bg-purple-900/60 text-purple-300 border border-purple-700/50 px-1 py-0.2 rounded uppercase">
                All Sites
              </span>
            </div>
            <nav className="space-y-1">
              {superAdminNav.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-purple-700 text-white shadow-xs font-semibold'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-white' : 'text-purple-400'
                      }`}
                    />
                    <span className="truncate">{item.title}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </div>

      {/* Footer System Info */}
      <div className="p-3 border-t border-slate-800 text-[11px] text-slate-500 bg-slate-950/30">
        <p className="font-medium text-slate-400">Pecsa Grampanchayat CMS</p>
        <p>Connected: Local/Atlas Hybrid DB</p>
      </div>
    </aside>
  );
}

