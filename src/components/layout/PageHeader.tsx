'use client';

import React from 'react';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useAdmin } from '@/context/AdminContext';
import { ModuleKey } from '@/types';

type PillTone = 'blue' | 'emerald' | 'purple' | 'amber' | 'rose' | 'indigo';

const PILL_STYLES: Record<PillTone, string> = {
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  purple: 'bg-purple-50 text-purple-700 border-purple-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

interface PageHeaderProps {
  badge: string;
  badgeTone?: PillTone;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}

export function PageHeader({
  badge,
  badgeTone = 'blue',
  title,
  subtitle,
  actions,
}: PageHeaderProps) {
  return (
    <div className="pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div className="space-y-2">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${PILL_STYLES[badgeTone]}`}
        >
          {badge}
        </span>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">{subtitle}</p>
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export function ModuleGuard({
  moduleKey,
  children,
}: {
  moduleKey: ModuleKey;
  children: React.ReactNode;
}) {
  const { hasModule, user, tr, isMr } = useAdmin();

  if (hasModule(moduleKey)) {
    return <>{children}</>;
  }

  return (
    <div className="bg-white rounded-2xl border border-rose-200 p-10 text-center max-w-xl mx-auto mt-8 shadow-xs">
      <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mx-auto mb-4">
        <ShieldAlert className="w-6 h-6" />
      </div>
      <h2 className="text-lg font-extrabold text-slate-900">
        {tr('Module Access Restricted', 'विभाग प्रवेश मर्यादित आहे')}
      </h2>
      <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
        {isMr ? (
          <>
            तुमच्या खात्याला (<span className="font-mono font-semibold text-slate-700">{user?.username}</span>) या विभागाचा प्रवेश नाही. कृपया सुपर ॲडमिनशी संपर्क साधा.
          </>
        ) : (
          <>
            Your account (<span className="font-mono font-semibold text-slate-700">{user?.username}</span>)
            does not have permission to access this module. Contact your Super Administrator to enable it.
          </>
        )}
      </p>
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 mt-5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{tr('Back to Control Dashboard', 'मुख्य डॅशबोर्डवर परत जा')}</span>
      </Link>
    </div>
  );
}
