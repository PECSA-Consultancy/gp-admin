'use client';

import React, { useState, useEffect } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { GalleryItemData } from '@/types';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { BilingualField } from '@/components/ui/BilingualField';
import { MediaUploadField } from '@/components/ui/MediaUploadField';
import { COMMON_CATEGORY_LABELS, labelOf } from '@/lib/i18n';
import { ensureBilingual } from '@/lib/translateClient';
import {
  Image as ImageIcon,
  Plus,
  Trash2,
  Edit,
  X,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';

function GalleryAdminContent() {
  const { selectedSiteCode, activeWebsite, languagePreview, tr, isMr } = useAdmin();
  const gpDisplayName = isMr
    ? activeWebsite?.marathiName || activeWebsite?.name || selectedSiteCode
    : activeWebsite?.name || selectedSiteCode;
  const [gallery, setGallery] = useState<GalleryItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItemData | null>(null);

  const [formData, setFormData] = useState<Partial<GalleryItemData>>({
    title: { en: '', mr: '' },
    category: 'development',
    imageUrl: '',
    date: '',
    order: 1,
  });

  const fetchGallery = async () => {
    if (!selectedSiteCode) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/gallery?siteCode=${selectedSiteCode}`);
      if (res.ok) {
        const data = await res.json();
        setGallery(data.gallery || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, [selectedSiteCode]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      title: { en: '', mr: '' },
      category: 'development',
      imageUrl: '',
      date: new Date().toISOString().split('T')[0],
      order: gallery.length + 1,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item: GalleryItemData) => {
    setEditingItem(item);
    setFormData(JSON.parse(JSON.stringify(item)));
    setModalOpen(true);
  };

  const handleDelete = async (id?: string) => {
    if (
      !id ||
      !confirm(tr('Are you sure you want to remove this photo?', 'हे छायाचित्र नक्की हटवायचे आहे का?'))
    )
      return;
    try {
      const res = await fetch(`/api/gallery/${id}?siteCode=${selectedSiteCode}`, {
        method: 'DELETE',
      });
      if (res.ok) fetchGallery();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const title = await ensureBilingual(formData.title, languagePreview);

      const url = editingItem?._id
        ? `/api/gallery/${editingItem._id}?siteCode=${selectedSiteCode}`
        : `/api/gallery?siteCode=${selectedSiteCode}`;
      const method = editingItem?._id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, title, siteCode: selectedSiteCode }),
      });

      if (res.ok) {
        setModalOpen(false);
        fetchGallery();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save photo');
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge={tr('MODULE 1: WEBSITE ADMINISTRATION', 'विभाग १: वेबसाइट प्रशासन')}
        badgeTone="blue"
        title={tr('Visual Development Project Album', 'गावातील विकासकामे व छायाचित्र दालन')}
        subtitle={tr(
          `Showcase village development works, schools, and community events for ${gpDisplayName}.`,
          `${gpDisplayName} मधील विकासकामे, शाळा आणि सामाजिक उपक्रमांची छायाचित्रे प्रदर्शित करा.`
        )}
        actions={
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{tr('Upload / Add Photo', 'नवीन छायाचित्र जोडा')}</span>
          </button>
        }
      />

      {/* Grid of Photos */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">
            {tr('Loading gallery photos...', 'छायाचित्रे लोड होत आहेत...')}
          </p>
        </div>
      ) : gallery.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300">
          <ImageIcon className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">
            {tr('No photos added yet', 'अद्याप कोणतीही छायाचित्रे जोडलेली नाहीत')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {gallery.map((g) => (
            <div
              key={g._id}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-44 bg-slate-100 overflow-hidden">
                  <img
                    src={g.imageUrl}
                    alt={g.title?.en || 'Gallery photo'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-black/60 text-white backdrop-blur-xs">
                    {labelOf(COMMON_CATEGORY_LABELS.galleryCategory, g.category, languagePreview)}
                  </span>
                </div>

                <div className="p-3">
                  <h3 className="font-bold text-slate-900 text-xs truncate">
                    {g.title?.[languagePreview] || g.title?.mr || g.title?.en}
                  </h3>
                  {g.date && <p className="text-[11px] text-slate-400 mt-1">{g.date}</p>}
                </div>
              </div>

              <div className="p-3 pt-0 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[10px] text-slate-400 font-mono">#{g.order}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(g)}
                    className="p-1.5 text-slate-600 hover:text-emerald-700 rounded-lg hover:bg-slate-100"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(g._id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Dialog */}
      {modalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) setModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                {editingItem
                  ? tr('Edit Photo Details', 'छायाचित्र तपशील संपादित करा')
                  : tr('Add Photo to Gallery', 'दालनात नवीन छायाचित्र जोडा')}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 mt-4 text-xs">
              <MediaUploadField
                label={tr('Gallery Photo', 'दालनातील छायाचित्र')}
                value={formData.imageUrl || ''}
                onChange={(nextUrl) => setFormData({ ...formData, imageUrl: nextUrl })}
                siteCode={selectedSiteCode}
                previewMode="banner"
                required
                placeholder="https://images.unsplash.com/... or upload photo"
                uploadLabelEn="Upload Photo"
                uploadLabelMr="फोटो अपलोड"
              />

              <BilingualField
                value={formData.title}
                onChange={(next) => setFormData((prev) => ({ ...prev, title: next }))}
                enLabel="Caption (English)"
                mrLabel="मथळा / शीर्षक (मराठी)"
                enPlaceholder="Photo caption in English"
                mrPlaceholder="छायाचित्राचे नाव मराठीत"
                requiredEn
                requiredMr
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Album Category', 'अल्बम वर्ग')}
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="development">विकासकामे (Development)</option>
                    <option value="festivals">सण व उत्सव (Festivals)</option>
                    <option value="swachhata">स्वच्छता अभियान (Swachhata)</option>
                    <option value="events">कार्यक्रम (Events)</option>
                    <option value="heritage">वारसा (Heritage)</option>
                    <option value="general">इतर (General)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Date of Event', 'कार्यक्रम दिनांक')}
                  </label>
                  <input
                    type="date"
                    value={formData.date || ''}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Order', 'क्रम')}
                  </label>
                  <input
                    type="number"
                    value={formData.order || 1}
                    onChange={(e) =>
                      setFormData({ ...formData, order: parseInt(e.target.value) || 1 })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50"
                >
                  {tr('Cancel', 'रद्द करा')}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-xs disabled:opacity-60 inline-flex items-center gap-1.5"
                >
                  {saving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{saving ? tr('Saving...', 'जतन होत आहे...') : tr('Save Photo', 'छायाचित्र जतन करा')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function GalleryAdminPage() {
  return (
    <ModuleGuard moduleKey="gallery">
      <GalleryAdminContent />
    </ModuleGuard>
  );
}

