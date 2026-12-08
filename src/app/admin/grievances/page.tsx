'use client';

import React, { useState, useEffect } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { GrievanceData } from '@/types';
import {
  MessageSquareWarning,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  User,
  RefreshCw,
  Search,
  Filter,
} from 'lucide-react';

export default function GrievancesAdminPage() {
  const { selectedSiteCode, activeWebsite } = useAdmin();
  const [grievances, setGrievances] = useState<GrievanceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchGrievances = async () => {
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
  };

  useEffect(() => {
    fetchGrievances();
  }, [selectedSiteCode]);

  const handleUpdateStatus = async (
    id: string,
    newStatus: 'pending' | 'in_progress' | 'resolved' | 'rejected',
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
        fetchGrievances();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = grievances.filter((g) => {
    if (statusFilter !== 'all' && g.status !== statusFilter) return false;
    const q = search.toLowerCase();
    return (
      g.citizenName.toLowerCase().includes(q) ||
      g.subject.toLowerCase().includes(q) ||
      g.mobile.includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <MessageSquareWarning className="w-6 h-6 text-rose-600" />
            Citizen Grievances & Inquiries Inbox (तक्रार निवारण)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time citizen submissions, problem reports, and feedback submitted on{' '}
            <strong className="text-slate-800">{activeWebsite?.domain}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchGrievances}
          disabled={loading}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl flex items-center gap-2 transition-colors self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Inbox</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by citizen name, mobile, or subject..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-1 text-xs">
          <span className="text-slate-500 font-semibold mr-1">Filter:</span>
          {['all', 'pending', 'in_progress', 'resolved'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-semibold uppercase text-[11px] transition-colors ${
                statusFilter === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Grievance Items */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">Loading citizen grievances...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">No grievances found</p>
          <p className="text-xs text-slate-400 mt-1">
            All citizen inquiries have been processed or none match your filters.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((g) => (
            <div
              key={g._id}
              className={`bg-white rounded-xl border p-5 transition-all shadow-xs ${
                g.status === 'pending'
                  ? 'border-amber-300 ring-1 ring-amber-300/30'
                  : g.status === 'resolved'
                  ? 'border-emerald-200 bg-emerald-50/10'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {g.category}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        g.status === 'pending'
                          ? 'bg-red-100 text-red-800'
                          : g.status === 'in_progress'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {g.status.replace('_', ' ')}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      Ref #{g._id?.slice(-6)}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-base">{g.subject}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed pt-1">{g.description}</p>
                </div>

                {/* Citizen Details */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs space-y-1 sm:w-64 shrink-0">
                  <p className="font-bold text-slate-900 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-500" />
                    <span>{g.citizenName}</span>
                    {g.wardNumber && (
                      <span className="text-[10px] text-slate-400 font-normal">
                        (Ward {g.wardNumber})
                      </span>
                    )}
                  </p>
                  <p className="text-slate-600 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{g.mobile}</span>
                  </p>
                  {g.email && (
                    <p className="text-slate-600 flex items-center gap-1.5 truncate">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{g.email}</span>
                    </p>
                  )}
                  {g.createdAt && (
                    <p className="text-[10px] text-slate-400 pt-1 border-t border-slate-200">
                      Received: {new Date(g.createdAt).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>

              {/* Status Update Actions */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 font-semibold">Change Status:</span>
                  <button
                    type="button"
                    disabled={updatingId === g._id}
                    onClick={() => handleUpdateStatus(g._id!, 'in_progress')}
                    className="px-2.5 py-1 rounded bg-amber-50 text-amber-800 hover:bg-amber-100 font-medium border border-amber-200"
                  >
                    Mark In Progress
                  </button>
                  <button
                    type="button"
                    disabled={updatingId === g._id}
                    onClick={() => {
                      const remark = prompt('Enter resolution remarks / notes for the citizen:', g.adminRemark || 'Issue resolved by Gram Panchayat staff.');
                      if (remark !== null) {
                        handleUpdateStatus(g._id!, 'resolved', remark);
                      }
                    }}
                    className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-medium border border-emerald-200"
                  >
                    Resolve Issue &rarr;
                  </button>
                </div>

                {g.adminRemark && (
                  <p className="text-xs text-slate-600 italic">
                    <strong className="text-slate-800 not-italic">Admin Remark:</strong>{' '}
                    &quot;{g.adminRemark}&quot;
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

