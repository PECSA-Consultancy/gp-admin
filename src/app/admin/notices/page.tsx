'use client';

import React, { useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { NoticeData } from '@/types';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { BilingualField } from '@/components/ui/BilingualField';
import { MediaUploadField } from '@/components/ui/MediaUploadField';
import { ModalDialog, ModalFooter } from '@/components/ui/ModalDialog';
import { EmptyStateCard, LoadingCard } from '@/components/ui/AdminPrimitives';
import { getGpDisplayName, useTenantCollection } from '@/hooks/useTenantCollection';
import { COMMON_CATEGORY_LABELS, labelOf } from '@/lib/i18n';
import { ensureBilingual } from '@/lib/translateClient';
import {
  Bell,
  Plus,
  Search,
  Trash2,
  Edit,
  Pin,
  Calendar,
  FileText,
  ExternalLink,
} from 'lucide-react';

const NOTICE_CATEGORY_KEYS = [
  'all',
  'important',
  'gram_sabha',
  'general',
  'tender',
  'health',
  'recruitment',
] as const;

function NoticesAdminContent() {
  const { selectedSiteCode, activeWebsite, languagePreview, tr, isMr } = useAdmin();
  const {
    items: notices,
    loading,
    reload: fetchNotices,
    removeItem,
  } = useTenantCollection<NoticeData>({
    endpoint: 'notices',
    dataKey: 'notices',
  });
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingNotice, setEditingNotice] = useState<NoticeData | null>(null);

  const [formData, setFormData] = useState<Partial<NoticeData>>({
    title: { en: '', mr: '' },
    description: { en: '', mr: '' },
    category: 'general',
    publishDate: '',
    isPinned: false,
    status: 'published',
    fileUrl: '',
  });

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

  const handleDelete = (id?: string) =>
    void removeItem(
      id,
      tr('Are you sure you want to delete this notice?', 'तुम्हाला ही सूचना नक्की हटवायची आहे का?')
    );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const [title, description] = await Promise.all([
        ensureBilingual(formData.title, languagePreview),
        ensureBilingual(formData.description, languagePreview),
      ]);

      const url = editingNotice?._id
        ? `/api/notices/${editingNotice._id}?siteCode=${selectedSiteCode}`
        : `/api/notices?siteCode=${selectedSiteCode}`;
      const method = editingNotice?._id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, title, description, siteCode: selectedSiteCode }),
      });

      if (res.ok) {
        setModalOpen(false);
        fetchNotices();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save notice');
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to save notice');
    } finally {
      setSaving(false);
    }
  };

  const filteredNotices = notices.filter((n) => {
    if (categoryFilter !== 'all' && n.category !== categoryFilter) return false;
    const q = search.toLowerCase();
    const titleEn = n.title?.en?.toLowerCase() || '';
    const titleMr = n.title?.mr?.toLowerCase() || '';
    return titleEn.includes(q) || titleMr.includes(q) || n.category.includes(q);
  });

  const gpDisplayName = getGpDisplayName(activeWebsite, selectedSiteCode, isMr);

  return (
    <div className="space-y-6">
      <PageHeader
        badge={tr('MODULE 1: WEBSITE ADMINISTRATION', 'विभाग १: वेबसाइट प्रशासन')}
        badgeTone="blue"
        title={tr('Circular Registers & Public Notices', 'सूचना व जाहीर परिपत्रके')}
        subtitle={tr(
          `Publish official announcements, Gram Sabha calls, and public tenders for ${gpDisplayName}.`,
          `${gpDisplayName} साठी अधिकृत सूचना, ग्रामसभा आमंत्रणे आणि निविदा प्रसिद्ध करा.`
        )}
        actions={
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{tr('Publish New Circular', 'नवीन सूचना प्रसिद्ध करा')}</span>
          </button>
        }
      />

      {/* Search & Category Filter Pills */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tr('Search notices by title or keyword...', 'शीर्षक किंवा शब्दाने सूचना शोधा...')}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {NOTICE_CATEGORY_KEYS.map((catKey) => (
            <button
              key={catKey}
              type="button"
              onClick={() => setCategoryFilter(catKey)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-colors ${
                categoryFilter === catKey
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {labelOf(COMMON_CATEGORY_LABELS.notice, catKey, languagePreview)}
            </button>
          ))}
        </div>
      </div>

      {/* Notices Grid */}
      {loading ? (
        <LoadingCard message={tr('Loading notices...', 'सूचना लोड होत आहेत...')} />
      ) : filteredNotices.length === 0 ? (
        <EmptyStateCard
          icon={<Bell className="w-10 h-10" />}
          title={tr('No notices found', 'कोणत्याही सूचना आढळल्या नाहीत')}
          subtitle={tr(
            'Click "Publish New Circular" or adjust your filters.',
            '"नवीन सूचना प्रसिद्ध करा" वर क्लिक करा किंवा फिल्टर बदला.'
          )}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNotices.map((n) => (
            <div
              key={n._id}
              className={`p-5 bg-white rounded-xl border transition-all flex flex-col justify-between shadow-xs ${
                n.isPinned
                  ? 'border-amber-300 ring-1 ring-amber-200'
                  : 'border-slate-200 hover:border-blue-300'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                      {labelOf(COMMON_CATEGORY_LABELS.notice, n.category, languagePreview)}
                    </span>
                    {n.isPinned && (
                      <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-amber-200">
                        <Pin className="w-2.5 h-2.5" />
                        {tr('Pinned', 'पिन केलेले')}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{n.publishDate}</span>
                  </div>
                </div>

                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">
                    {n.title?.[languagePreview] || n.title?.mr || n.title?.en}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {languagePreview === 'mr' ? n.title?.en : n.title?.mr}
                  </p>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                    {n.description?.[languagePreview] || n.description?.mr || n.description?.en}
                  </p>
                </div>

                {n.fileUrl && (
                  <a
                    href={n.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg border border-blue-200 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{tr('Attachment / PDF', 'जोडपत्र / PDF')}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span
                  className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                    n.status === 'published'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {labelOf(COMMON_CATEGORY_LABELS.noticeStatus, n.status, languagePreview)}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(n)}
                    className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(n._id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        busy={saving}
        maxWidthClass="max-w-2xl"
        title={
          editingNotice
            ? tr('Edit Notice', 'सूचना संपादित करा')
            : tr('Publish New Circular', 'नवीन सूचना प्रसिद्ध करा')
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <BilingualField
                value={formData.title}
                onChange={(next) => setFormData((prev) => ({ ...prev, title: next }))}
                enLabel="Title (English)"
                mrLabel="शीर्षक (मराठी)"
                enPlaceholder="Notice title in English"
                mrPlaceholder="सूचना शीर्षक मराठीत"
                requiredEn
                requiredMr
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Category', 'वर्ग')}
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        category: e.target.value as NoticeData['category'],
                      })
                    }
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="gram_sabha">ग्रामसभा (Gram Sabha)</option>
                    <option value="important">महत्त्वाचे (Important)</option>
                    <option value="general">सर्वसाधारण (General)</option>
                    <option value="tender">निविदा (Tender)</option>
                    <option value="health">आरोग्य शिबिर (Health Camp)</option>
                    <option value="recruitment">भरती (Recruitment)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Publish Date', 'प्रकाशन दिनांक')}
                  </label>
                  <input
                    type="date"
                    value={formData.publishDate}
                    onChange={(e) => setFormData({ ...formData, publishDate: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Status', 'स्थिती')}
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        status: e.target.value as NoticeData['status'],
                      })
                    }
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="published">{tr('Published', 'प्रकाशित')}</option>
                    <option value="draft">{tr('Draft', 'मसुदा')}</option>
                    <option value="archived">{tr('Archived', 'संग्रहित')}</option>
                  </select>
                </div>
              </div>

              <BilingualField
                type="textarea"
                rows={3}
                value={formData.description}
                onChange={(next) => setFormData((prev) => ({ ...prev, description: next }))}
                enLabel="Description (English)"
                mrLabel="तपशील (मराठी)"
                enPlaceholder="Notice details in English"
                mrPlaceholder="सूचनेचा तपशील मराठीत"
              />

              <MediaUploadField
                label={tr('Attachment / PDF or Image (Optional)', 'जोडपत्र / PDF किंवा फोटो (ऐच्छिक)')}
                value={formData.fileUrl || ''}
                onChange={(nextUrl) => setFormData({ ...formData, fileUrl: nextUrl })}
                siteCode={selectedSiteCode}
                accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,.pdf"
                previewMode="file"
                placeholder="https://.../notice.pdf or upload PDF/image"
                uploadLabelEn="Upload PDF / Image"
                uploadLabelMr="PDF / फोटो अपलोड"
              />

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="pinnedCheck"
                  checked={formData.isPinned || false}
                  onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
                  className="rounded text-blue-600 focus:ring-blue-600"
                />
                <label htmlFor="pinnedCheck" className="text-xs font-semibold text-slate-700 cursor-pointer">
                  {tr('Pin this notice to top of the website', 'ही सूचना संकेतस्थळावर सर्वात वर पिन करा')}
                </label>
              </div>

              <ModalFooter
                onCancel={() => setModalOpen(false)}
                saving={saving}
                submitLabel={tr('Save Notice', 'सूचना जतन करा')}
              />
            </form>
      </ModalDialog>
    </div>
  );
}

export default function NoticesAdminPage() {
  return (
    <ModuleGuard moduleKey="notices">
      <NoticesAdminContent />
    </ModuleGuard>
  );
}
