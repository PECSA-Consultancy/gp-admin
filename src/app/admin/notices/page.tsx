'use client';

import React, { useState, useEffect } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { NoticeData } from '@/types';
import {
  Bell,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit,
  Pin,
  CheckCircle2,
  Calendar,
  FileText,
  X,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';

export default function NoticesAdminPage() {
  const { selectedSiteCode, activeWebsite, languagePreview } = useAdmin();
  const [notices, setNotices] = useState<NoticeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<NoticeData | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<NoticeData>>({
    title: { en: '', mr: '' },
    description: { en: '', mr: '' },
    category: 'general',
    publishDate: new Date().toISOString().split('T')[0],
    isPinned: false,
    status: 'published',
    fileUrl: '',
  });

  const fetchNotices = async () => {
    if (!selectedSiteCode) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/notices?siteCode=${selectedSiteCode}`);
      if (res.ok) {
        const data = await res.json();
        setNotices(data.notices || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, [selectedSiteCode]);

  const handleOpenAdd = () => {
    setEditingNotice(null);
    setFormData({
      title: { en: '', mr: '' },
      description: { en: '', mr: '' },
      category: 'general',
      publishDate: new Date().toISOString().split('T')[0],
      isPinned: false,
      status: 'published',
      fileUrl: '',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (n: NoticeData) => {
    setEditingNotice(n);
    setFormData(JSON.parse(JSON.stringify(n)));
    setModalOpen(true);
  };

  const handleDelete = async (id?: string) => {
    if (!id || !confirm('Are you sure you want to delete this notice?')) return;
    try {
      const res = await fetch(`/api/notices/${id}?siteCode=${selectedSiteCode}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchNotices();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingNotice?._id
        ? `/api/notices/${editingNotice._id}?siteCode=${selectedSiteCode}`
        : `/api/notices?siteCode=${selectedSiteCode}`;
      const method = editingNotice?._id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, siteCode: selectedSiteCode }),
      });

      if (res.ok) {
        setModalOpen(false);
        fetchNotices();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save notice');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const filteredNotices = notices.filter((n) => {
    const q = search.toLowerCase();
    const titleEn = n.title?.en?.toLowerCase() || '';
    const titleMr = n.title?.mr?.toLowerCase() || '';
    return titleEn.includes(q) || titleMr.includes(q) || n.category.includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-emerald-600" />
            Notices & Circulars Manager
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Publish official announcements, Gram Sabha calls, and public tenders for{' '}
            <strong className="text-slate-800">{activeWebsite?.name}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Publish New Notice</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center justify-between gap-4 bg-white p-3 rounded-xl border border-slate-200">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notices by title, keyword, or category..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <span className="text-xs text-slate-500 font-medium">
          Showing {filteredNotices.length} of {notices.length} notices
        </span>
      </div>

      {/* Notices Table / Card Grid */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">Loading notices...</p>
        </div>
      ) : filteredNotices.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300">
          <Bell className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">No notices found</p>
          <p className="text-xs text-slate-400 mt-1">
            Click &quot;Publish New Notice&quot; to publish your first announcement.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNotices.map((n) => (
            <div
              key={n._id}
              className={`p-5 bg-white rounded-xl border transition-all flex flex-col justify-between ${
                n.isPinned
                  ? 'border-amber-300 bg-amber-50/20 shadow-xs ring-1 ring-amber-300/30'
                  : 'border-slate-200 shadow-xs hover:border-slate-300'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {n.category.replace('_', ' ')}
                    </span>
                    {n.isPinned && (
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded flex items-center gap-1">
                        <Pin className="w-2.5 h-2.5" />
                        Pinned Notice
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-500">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    <span>{n.publishDate}</span>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    {n.title?.[languagePreview] || n.title?.mr || n.title?.en}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {languagePreview === 'mr' ? n.title?.en : n.title?.mr}
                  </p>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                    {n.description?.[languagePreview] || n.description?.mr || n.description?.en}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span
                  className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded ${
                    n.status === 'published'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {n.status}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(n)}
                    className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(n._id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Dialog */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                {editingNotice ? 'Edit Notice' : 'Publish New Notice'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Title (English)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title?.en || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        title: { ...formData.title, en: e.target.value } as any,
                      })
                    }
                    placeholder="Notice title in English"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    शीर्षक (मराठी)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title?.mr || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        title: { ...formData.title, mr: e.target.value } as any,
                      })
                    }
                    placeholder="सूचना शीर्षक मराठीत"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900"
                  >
                    <option value="gram_sabha">Gram Sabha (ग्रामसभा)</option>
                    <option value="important">Important (महत्त्वाचे)</option>
                    <option value="general">General (सर्वसाधारण)</option>
                    <option value="tender">Tender (निविदा)</option>
                    <option value="health">Health Camp (आरोग्य)</option>
                    <option value="recruitment">Recruitment (भरती)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Publish Date
                  </label>
                  <input
                    type="date"
                    value={formData.publishDate}
                    onChange={(e) => setFormData({ ...formData, publishDate: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Description (English)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description?.en || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        description: { ...formData.description, en: e.target.value } as any,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    तपशील (मराठी)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description?.mr || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        description: { ...formData.description, mr: e.target.value } as any,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Attachment / PDF Download URL (Optional)
                </label>
                <input
                  type="text"
                  value={formData.fileUrl || ''}
                  onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
                  placeholder="https://.../notice.pdf"
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-900"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="pinnedCheck"
                  checked={formData.isPinned || false}
                  onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <label htmlFor="pinnedCheck" className="text-xs font-semibold text-slate-700 cursor-pointer">
                  Pin this notice to top of the website
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-xs"
                >
                  Save Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

