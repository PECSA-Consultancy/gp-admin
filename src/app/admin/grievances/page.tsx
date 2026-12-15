'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { GrievanceData } from '@/types';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { COMMON_CATEGORY_LABELS, labelOf } from '@/lib/i18n';
import {
  CheckCircle2,
  Phone,
  Mail,
  User,
  RefreshCw,
  Search,
  LayoutGrid,
  List,
  ArrowRight,
  Clock,
  X,
} from 'lucide-react';

type GrievanceStatus = 'pending' | 'in_progress' | 'resolved' | 'rejected';

const KANBAN_COLUMNS: {
  key: GrievanceStatus;
  headerBg: string;
  badgeBg: string;
}[] = [
  {
    key: 'pending',
    headerBg: 'bg-rose-50 border-rose-200 text-rose-800',
    badgeBg: 'bg-rose-600 text-white',
  },
  {
    key: 'in_progress',
    headerBg: 'bg-amber-50 border-amber-200 text-amber-800',
    badgeBg: 'bg-amber-600 text-white',
  },
  {
    key: 'resolved',
    headerBg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    badgeBg: 'bg-emerald-600 text-white',
  },
  {
    key: 'rejected',
    headerBg: 'bg-slate-100 border-slate-200 text-slate-700',
    badgeBg: 'bg-slate-600 text-white',
  },
];

function GrievancesAdminContent() {
  const { selectedSiteCode, activeWebsite, languagePreview, tr, isMr } = useAdmin();
  const gpDisplayName = isMr
    ? activeWebsite?.marathiName || activeWebsite?.domain || selectedSiteCode
    : activeWebsite?.domain || selectedSiteCode;
  const [grievances, setGrievances] = useState<GrievanceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [remarkTarget, setRemarkTarget] = useState<{
    item: GrievanceData;
    nextStatus: GrievanceStatus;
  } | null>(null);
  const [remarkText, setRemarkText] = useState('');

  const fetchGrievances = useCallback(async () => {
    if (!selectedSiteCode) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/grievances?siteCode=${selectedSiteCode}`);
      if (res.ok) {
        const data = await res.json();
        setGrievances(data.grievances || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [selectedSiteCode]);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchGrievances();
    }, 0);
    return () => clearTimeout(t);
  }, [fetchGrievances]);

  const handleUpdateStatus = async (
    id: string,
    newStatus: GrievanceStatus,
    adminRemark?: string
  ) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/grievances/${id}?siteCode=${selectedSiteCode}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, adminRemark }),
      });
      if (res.ok) {
        await fetchGrievances();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingId(null);
    }
  };

  const openRemarkModal = (item: GrievanceData, nextStatus: GrievanceStatus) => {
    setRemarkTarget({ item, nextStatus });
    setRemarkText(
      item.adminRemark ||
        (nextStatus === 'resolved'
          ? tr(
              'Issue inspected and resolved by Gram Panchayat team.',
              'तक्रारीची तपासणी करून ग्रामपंचायत पथकामार्फत निराकरण करण्यात आले.'
            )
          : tr(
              'Reviewed by Gram Panchayat administration.',
              'ग्रामपंचायत प्रशासनामार्फत तपासणी करण्यात आली.'
            ))
    );
  };

  const submitRemark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remarkTarget?.item._id) return;
    await handleUpdateStatus(remarkTarget.item._id, remarkTarget.nextStatus, remarkText);
    setRemarkTarget(null);
  };

  const filtered = grievances.filter((g) => {
    const q = search.toLowerCase();
    return (
      g.citizenName.toLowerCase().includes(q) ||
      g.subject.toLowerCase().includes(q) ||
      g.mobile.includes(q) ||
      g.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        badge={tr('MODULE 1: WEBSITE ADMINISTRATION', 'विभाग १: वेबसाइट प्रशासन')}
        badgeTone="rose"
        title={tr('Unified Citizen Grievance Redressal', 'एकत्रित नागरिक तक्रार निवारण')}
        subtitle={tr(
          `Track, assign, and resolve citizen inquiries submitted on ${gpDisplayName}.`,
          `${gpDisplayName} वर नोंदवलेल्या नागरिकांच्या तक्रारींचा मागोवा घ्या व निवारण करा.`
        )}
        actions={
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-white p-0.5 rounded-xl border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors ${
                  viewMode === 'kanban'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{tr('Kanban', 'कानबान बोर्ड')}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors ${
                  viewMode === 'list'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>{tr('List', 'यादी')}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={fetchGrievances}
              disabled={loading}
              className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 flex items-center gap-1.5 shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{tr('Refresh', 'रिफ्रेश')}</span>
            </button>
          </div>
        }
      />

      {/* Search Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tr(
              'Search by citizen name, mobile, category, or subject...',
              'नागरिकाचे नाव, मोबाईल, प्रकार किंवा विषयाने शोधा...'
            )}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
          <Clock className="w-3.5 h-3.5 text-blue-600" />
          <span>
            {filtered.length} {tr('Citizen Tickets', 'नागरिक तक्रारी')}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <RefreshCw className="w-6 h-6 text-blue-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">
            {tr('Loading citizen grievances...', 'नागरिकांच्या तक्रारी लोड होत आहेत...')}
          </p>
        </div>
      ) : viewMode === 'kanban' ? (
        /* 4-Column ERP Kanban Board */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {KANBAN_COLUMNS.map((col) => {
            const colItems = filtered.filter((g) => g.status === col.key);
            return (
              <div
                key={col.key}
                className="bg-slate-100/80 rounded-xl border border-slate-200 p-3 space-y-3 min-h-[260px]"
              >
                <div
                  className={`px-3 py-2 rounded-lg border flex items-center justify-between ${col.headerBg}`}
                >
                  <span className="text-[11px] font-extrabold uppercase tracking-wider">
                    {labelOf(COMMON_CATEGORY_LABELS.grievanceStatus, col.key, languagePreview)}
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${col.badgeBg}`}
                  >
                    {colItems.length}
                  </span>
                </div>

                {colItems.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-300 rounded-lg bg-white/50">
                    {tr('No tickets', 'तक्रारी नाहीत')}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {colItems.map((g) => (
                      <div
                        key={g._id}
                        className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                            {labelOf(COMMON_CATEGORY_LABELS.grievanceCategory, g.category, languagePreview)}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            #{g._id?.slice(-6)}
                          </span>
                        </div>

                        <h3 className="font-bold text-slate-900 text-xs leading-snug">
                          {g.subject}
                        </h3>
                        <p className="text-[11px] text-slate-600 line-clamp-3 leading-relaxed">
                          {g.description}
                        </p>

                        <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-600 space-y-1">
                          <p className="font-bold text-slate-800 flex items-center gap-1.5">
                            <User className="w-3 h-3 text-slate-400" />
                            <span>{g.citizenName}</span>
                            {g.wardNumber && (
                              <span className="text-slate-400 font-normal">
                                ({tr('Ward', 'वॉर्ड')} {g.wardNumber})
                              </span>
                            )}
                          </p>
                          <p className="flex items-center gap-1.5 font-mono">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{g.mobile}</span>
                          </p>
                        </div>

                        {g.adminRemark && (
                          <p className="text-[11px] bg-slate-50 p-2 rounded-lg border border-slate-200 text-slate-600 italic">
                            &quot;{g.adminRemark}&quot;
                          </p>
                        )}

                        <div className="pt-2 flex flex-wrap gap-1.5">
                          {g.status === 'pending' && (
                            <button
                              type="button"
                              disabled={updatingId === g._id}
                              onClick={() => handleUpdateStatus(g._id!, 'in_progress')}
                              className="flex-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold flex items-center justify-center gap-1"
                            >
                              <span>{tr('Start Review', 'तपासणी सुरू करा')}</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                          {(g.status === 'pending' || g.status === 'in_progress') && (
                            <button
                              type="button"
                              disabled={updatingId === g._id}
                              onClick={() => openRemarkModal(g, 'resolved')}
                              className="flex-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold"
                            >
                              {tr('Resolve', 'निकाली काढा')}
                            </button>
                          )}
                          {g.status === 'in_progress' && (
                            <button
                              type="button"
                              disabled={updatingId === g._id}
                              onClick={() => openRemarkModal(g, 'rejected')}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold"
                            >
                              {tr('Close', 'बंद करा')}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">
            {tr('No grievances found', 'कोणत्याही तक्रारी आढळल्या नाहीत')}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((g) => (
            <div
              key={g._id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {labelOf(COMMON_CATEGORY_LABELS.grievanceCategory, g.category, languagePreview)}
                  </span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {labelOf(COMMON_CATEGORY_LABELS.grievanceStatus, g.status, languagePreview)}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-sm">{g.subject}</h3>
                <p className="text-xs text-slate-600">{g.description}</p>
                {g.adminRemark && (
                  <p className="text-xs text-slate-500 italic">
                    {tr('Remark:', 'शेरा:')} &quot;{g.adminRemark}&quot;
                  </p>
                )}
              </div>

              <div className="flex flex-col items-start sm:items-end gap-2 shrink-0 text-xs w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                <div className="text-left sm:text-right text-slate-600">
                  <p className="font-bold text-slate-900">{g.citizenName}</p>
                  <p className="font-mono">{g.mobile}</p>
                  {g.email && (
                    <p className="flex items-center gap-1 sm:justify-end text-[11px]">
                      <Mail className="w-3 h-3" />
                      {g.email}
                    </p>
                  )}
                </div>
                <div className="flex gap-1.5">
                  {g.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(g._id!, 'in_progress')}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold"
                    >
                      {tr('Start Review', 'तपासणी सुरू करा')}
                    </button>
                  )}
                  {g.status !== 'resolved' && (
                    <button
                      type="button"
                      onClick={() => openRemarkModal(g, 'resolved')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                    >
                      {tr('Resolve', 'निकाली काढा')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Resolution Remark Modal */}
      {remarkTarget && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget && updatingId === null) setRemarkTarget(null);
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-xs"
        >
          <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl max-w-md w-full p-4 sm:p-6 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-sm">
                {tr('Update Ticket Status', 'तक्रार स्थिती अद्ययावत करा')} (
                {labelOf(
                  COMMON_CATEGORY_LABELS.grievanceStatus,
                  remarkTarget.nextStatus,
                  languagePreview
                )}
                )
              </h3>
              <button
                type="button"
                onClick={() => setRemarkTarget(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={submitRemark} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {tr('Admin Resolution Remark', 'प्रशासकीय कार्यवाही शेरा')}
                </label>
                <textarea
                  rows={3}
                  required
                  value={remarkText}
                  onChange={(e) => setRemarkText(e.target.value)}
                  placeholder={tr('Enter resolution note or action taken...', 'तक्रार निवारणाबाबत कार्यवाहीचा तपशील लिहा...')}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRemarkTarget(null)}
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-2 border border-slate-300 rounded-lg font-semibold text-slate-700"
                >
                  {tr('Cancel', 'रद्द करा')}
                </button>
                <button
                  type="submit"
                  disabled={updatingId !== null}
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg disabled:opacity-60 inline-flex items-center justify-center gap-1.5"
                >
                  {updatingId !== null && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{tr('Confirm Update', 'स्थिती जतन करा')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function GrievancesAdminPage() {
  return (
    <ModuleGuard moduleKey="grievances">
      <GrievancesAdminContent />
    </ModuleGuard>
  );
}
