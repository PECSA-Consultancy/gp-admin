'use client';

import React from 'react';
import Link from 'next/link';
import { useAdmin } from '@/context/AdminContext';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { CalendarClock, CheckCircle2, Users, Sparkles, ArrowLeft } from 'lucide-react';

export default function SmartGovernanceModulePage() {
  const { activeWebsite, selectedSiteCode, tr, isMr } = useAdmin();
  const gpDisplayName = isMr
    ? activeWebsite?.marathiName || activeWebsite?.name || selectedSiteCode
    : activeWebsite?.name || selectedSiteCode;

  const features = [
    {
      title: tr('Gram Sabha Digital Scheduler & Minutes', 'ग्रामसभा डिजिटल वेळापत्रक व इतिवृत्त'),
      desc: tr(
        'Schedule assemblies, build agenda boards, record citizen attendance, and archive resolutions.',
        'ग्रामसभा वेळापत्रक निश्चित करा, विषयपत्रिका तयार करा, उपस्थिती नोंदवा आणि ठराव जतन करा.'
      ),
      icon: Users,
    },
    {
      title: tr('Scheme Eligibility Engine', 'योजना पात्रता तपासणी प्रणाली'),
      desc: tr(
        'Match residents by age, income, and category against active Central & State schemes.',
        'वयानुसार, उत्पन्नानुसार आणि प्रवर्गानुसार गावातील पात्र लाभार्थ्यांची केंद्र व राज्य योजनांशी जोडणी.'
      ),
      icon: Sparkles,
    },
    {
      title: tr('QR Household Mapping & Broadcasts', 'कुटुंब QR मॅपिंग व प्रसारण संदेश'),
      desc: tr(
        'Household UID QR verification and Gram Sabha notification alerts.',
        'कुटुंब ओळख QR पडताळणी आणि ग्रामसभा सूचना संदेश प्रणाली.'
      ),
      icon: CheckCircle2,
    },
  ];

  return (
    <ModuleGuard moduleKey="smart_governance">
      <div className="space-y-6">
        <PageHeader
          badge={tr('MODULE 4: SMART GOVERNANCE', 'विभाग ४: स्मार्ट प्रशासन')}
          badgeTone="indigo"
          title={tr('Gram Sabha & Smart Governance', 'ग्रामसभा व स्मार्ट प्रशासन')}
          subtitle={tr(
            `Smart Governance module access is active for ${gpDisplayName}.`,
            `${gpDisplayName} साठी स्मार्ट प्रशासन विभाग सक्रिय आहे.`
          )}
          actions={
            <Link
              href="/admin"
              className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{tr('Control Dashboard', 'मुख्य डॅशबोर्ड')}</span>
            </Link>
          }
        />

        <div className="bg-linear-to-r from-blue-700 to-indigo-900 rounded-2xl p-6 text-white shadow-md space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold uppercase tracking-wider">
            <CalendarClock className="w-3.5 h-3.5" />
            {tr('Module Permission Active', 'विभागीय अधिकार सक्रिय')}
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold">
            {tr(
              'Sarpanch & Gram Sabha Governance Suite (Phase 2 ERP)',
              'सरपंच व ग्रामसभा प्रशासन प्रणाली (टप्पा २ ERP)'
            )}
          </h2>
          <p className="text-xs text-blue-100 max-w-2xl">
            {tr(
              'Super Admin has enabled Smart Governance for your account. Manage Gram Sabha schedules, resolutions, and scheme eligibility tools here as Phase 2 rolls out.',
              'सुपर ॲडमिनने तुमच्या खात्यासाठी स्मार्ट प्रशासन विभाग सक्रिय केला आहे. ग्रामसभा वेळापत्रक, ठराव आणि योजना पात्रता साधने येथे उपलब्ध होतील.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-2.5"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">{f.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </ModuleGuard>
  );
}
