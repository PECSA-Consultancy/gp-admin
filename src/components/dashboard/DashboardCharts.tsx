'use client';

import React from 'react';
import { GrievanceData, NoticeData, SchemeData } from '@/types';
import { useAdmin } from '@/context/AdminContext';

interface DashboardChartsProps {
  notices: NoticeData[];
  grievances: GrievanceData[];
  schemes: SchemeData[];
  counts: {
    notices: number;
    officials: number;
    schemes: number;
    services: number;
    gallery: number;
    facilities: number;
  };
}

export function DashboardCharts({
  notices,
  grievances,
  schemes,
  counts,
}: DashboardChartsProps) {
  const { tr } = useAdmin();

  // 1. Grievance Status Breakdown
  const pendingCount = grievances.filter((g) => g.status === 'pending').length;
  const inProgressCount = grievances.filter((g) => g.status === 'in_progress').length;
  const resolvedCount = grievances.filter((g) => g.status === 'resolved').length;
  const rejectedCount = grievances.filter((g) => g.status === 'rejected').length;
  const totalGrievances = grievances.length;

  const grievanceSegments = [
    { label: tr('Pending', 'प्रलंबित'), count: pendingCount, color: '#f59e0b' },
    { label: tr('In Progress', 'प्रगतीपथावर'), count: inProgressCount, color: '#2563eb' },
    { label: tr('Resolved', 'निकाली'), count: resolvedCount, color: '#10b981' },
    { label: tr('Rejected', 'नामंजूर'), count: rejectedCount, color: '#ef4444' },
  ];

  // 2. Schemes by Sponsor
  const centralCount = schemes.filter((s) => s.sponsor === 'central').length;
  const stateCount = schemes.filter((s) => s.sponsor === 'state').length;
  const panchayatCount = schemes.filter((s) => s.sponsor === 'panchayat').length;
  const totalSchemes = schemes.length;

  const sponsorSegments = [
    { label: tr('Central Govt', 'केंद्र शासन'), count: centralCount, color: '#2563eb' },
    { label: tr('State Govt', 'महाराष्ट्र शासन'), count: stateCount, color: '#7c3aed' },
    { label: tr('Gram Panchayat', 'ग्रामपंचायत'), count: panchayatCount, color: '#10b981' },
  ];

  // 3. Content Distribution Bars
  const barItems = [
    { label: tr('Notices', 'सूचना'), value: counts.notices, color: 'bg-blue-600' },
    { label: tr('Officials', 'पदाधिकारी'), value: counts.officials, color: 'bg-indigo-600' },
    { label: tr('Schemes', 'योजना'), value: counts.schemes, color: 'bg-emerald-600' },
    { label: tr('Services', 'सेवा'), value: counts.services, color: 'bg-violet-600' },
    { label: tr('Gallery', 'दालन'), value: counts.gallery, color: 'bg-amber-500' },
    { label: tr('Facilities', 'सुविधा'), value: counts.facilities, color: 'bg-teal-600' },
  ];
  const maxBar = Math.max(1, ...barItems.map((b) => b.value));

  // 4. Notice Categories Breakdown (for Area/Trend visual)
  const noticeTrend = [
    { label: tr('Important', 'महत्त्वाचे'), count: notices.filter((n) => n.category === 'important').length },
    { label: tr('Sabha', 'ग्रामसभा'), count: notices.filter((n) => n.category === 'gram_sabha').length },
    { label: tr('General', 'सामान्य'), count: notices.filter((n) => n.category === 'general').length },
    { label: tr('Health', 'आरोग्य'), count: notices.filter((n) => n.category === 'health').length },
    { label: tr('Tender', 'निविदा'), count: notices.filter((n) => n.category === 'tender').length },
    { label: tr('Jobs', 'भरती'), count: notices.filter((n) => n.category === 'recruitment').length },
  ];
  const maxTrend = Math.max(2, ...noticeTrend.map((t) => t.count));
  const svgW = 360;
  const svgH = 140;
  const padX = 24;
  const padY = 18;
  const plotW = svgW - padX * 2;
  const plotH = svgH - padY * 2;

  const points = noticeTrend.map((t, idx) => {
    const x = padX + (idx * plotW) / Math.max(1, noticeTrend.length - 1);
    const y = padY + plotH - (t.count / maxTrend) * plotH;
    return { x, y, ...t };
  });

  const polylineStr = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaStr = `${padX},${padY + plotH} ${polylineStr} ${padX + plotW},${padY + plotH}`;

  const buildDonutArcs = (
    segments: { label: string; count: number; color: string }[],
    total: number
  ) => {
    if (total === 0) return [];
    const radius = 42;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;
    return segments
      .filter((s) => s.count > 0)
      .map((s) => {
        const len = (s.count / total) * circumference;
        const arc = {
          ...s,
          dasharray: `${len} ${circumference - len}`,
          dashoffset: -offset,
        };
        offset += len;
        return arc;
      });
  };

  const grievanceArcs = buildDonutArcs(grievanceSegments, totalGrievances);
  const sponsorArcs = buildDonutArcs(sponsorSegments, totalSchemes);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Chart 1: Notices Category Trend */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {tr('Public Circulars Distribution', 'सार्वजनिक सूचना विभागणी')}
            </p>
            <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">
              {tr('Notices & Circulars by Category', 'वर्गनिहाय सूचना व परिपत्रके')}
            </h3>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            {notices.filter((n) => n.status === 'published').length} {tr('Published', 'प्रकाशित')}
          </span>
        </div>

        <div className="w-full overflow-hidden">
          <svg viewBox={`0 0 ${svgW} ${svgH + 22}`} className="w-full h-44">
            <defs>
              <linearGradient id="gpBlueArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {[0, 0.5, 1].map((frac, idx) => {
              const y = padY + plotH * frac;
              return (
                <line
                  key={idx}
                  x1={padX}
                  x2={padX + plotW}
                  y1={y}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
              );
            })}
            <polygon points={areaStr} fill="url(#gpBlueArea)" />
            <polyline
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={polylineStr}
            />
            {points.map((p) => (
              <g key={p.label}>
                <circle cx={p.x} cy={p.y} r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2.5" />
                <text
                  x={p.x}
                  y={svgH + 12}
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px] font-semibold"
                >
                  {p.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* Chart 2: Citizen Grievance Status Donut */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {tr('Grievance Redressal', 'तक्रार निवारण')}
            </p>
            <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">
              {tr('Citizen Grievance Status', 'नागरिक तक्रारींची स्थिती')}
            </h3>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
            {totalGrievances} {tr('Logged', 'नोंदवलेले')}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
          <div className="relative w-36 h-36 shrink-0">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
              <circle
                cx="60"
                cy="60"
                r="42"
                fill="transparent"
                stroke="#f1f5f9"
                strokeWidth="16"
              />
              {grievanceArcs.map((arc) => (
                <circle
                  key={arc.label}
                  cx="60"
                  cy="60"
                  r="42"
                  fill="transparent"
                  stroke={arc.color}
                  strokeWidth="16"
                  strokeDasharray={arc.dasharray}
                  strokeDashoffset={arc.dashoffset}
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-slate-900 tabular-nums">
                {totalGrievances}
              </span>
              <span className="text-[10px] font-bold uppercase text-slate-400">
                {tr('Total', 'एकूण')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 w-full">
            {grievanceSegments.map((seg) => (
              <div
                key={seg.label}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="text-xs font-semibold text-slate-700">{seg.label}</span>
                </div>
                <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                  {seg.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chart 3: Portal Content Modules Volume */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {tr('Website Inventory', 'वेबसाइट माहिती संग्रह')}
            </p>
            <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">
              {tr('Published Records Across Modules', 'विभागनिहाय प्रसिद्ध नोंदी')}
            </h3>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
            {tr('Live DB Counts', 'थेट डेटाबेस आकडे')}
          </span>
        </div>

        <div className="space-y-3 pt-1">
          {barItems.map((item) => {
            const pct = Math.round((item.value / maxBar) * 100);
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">{item.label}</span>
                  <span className="font-extrabold text-slate-900 tabular-nums">{item.value}</span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.color} transition-all duration-500`}
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chart 4: Welfare Schemes by Sponsor */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {tr('Welfare Directory', 'कल्याणकारी योजना सूची')}
            </p>
            <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">
              {tr('Schemes by Government Tier', 'शासकीय स्तरानुसार योजना')}
            </h3>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
            {totalSchemes} {tr('Schemes', 'योजना')}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
          <div className="relative w-36 h-36 shrink-0">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
              <circle
                cx="60"
                cy="60"
                r="42"
                fill="transparent"
                stroke="#f1f5f9"
                strokeWidth="18"
              />
              {sponsorArcs.map((arc) => (
                <circle
                  key={arc.label}
                  cx="60"
                  cy="60"
                  r="42"
                  fill="transparent"
                  stroke={arc.color}
                  strokeWidth="18"
                  strokeDasharray={arc.dasharray}
                  strokeDashoffset={arc.dashoffset}
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-slate-900 tabular-nums">
                {totalSchemes}
              </span>
              <span className="text-[10px] font-bold uppercase text-slate-400">
                {tr('Active', 'सक्रिय')}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 flex-1 w-full">
            {sponsorSegments.map((seg) => {
              const pct = totalSchemes > 0 ? Math.round((seg.count / totalSchemes) * 100) : 0;
              return (
                <div
                  key={seg.label}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="text-xs font-semibold text-slate-700">{seg.label}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                      {seg.count}
                    </span>
                    <span className="text-[11px] text-slate-500 ml-1.5">({pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
