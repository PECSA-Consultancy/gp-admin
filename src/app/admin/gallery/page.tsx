'use client';

import React, { useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { GalleryItemData } from '@/types';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { BilingualField } from '@/components/ui/BilingualField';
import { MediaUploadField } from '@/components/ui/MediaUploadField';
import { ModalDialog, ModalFooter } from '@/components/ui/ModalDialog';
import {
  COMPACT_CONTROL_CLASS,
  EmptyStateCard,
  LoadingCard,
} from '@/components/ui/AdminPrimitives';
import { getGpDisplayName, useTenantCollection } from '@/hooks/useTenantCollection';
import { COMMON_CATEGORY_LABELS, labelOf } from '@/lib/i18n';
import { ensureBilingual } from '@/lib/translateClient';
import { Image as ImageIcon, Plus, Trash2, Edit } from 'lucide-react';

function GalleryAdminContent() {
  const { selectedSiteCode, activeWebsite, languagePreview, tr, isMr } = useAdmin();
  const gpDisplayName = getGpDisplayName(activeWebsite, selectedSiteCode, isMr);
  const {
    items: gallery,
    loading,
    reload: fetchGallery,
    removeItem,
  } = useTenantCollection<GalleryItemData>({
    endpoint: 'gallery',
    dataKey: 'gallery',
  });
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

  const handleDelete = (id?: string) =>
    void removeItem(
      id,
      tr('Are you sure you want to remove this photo?', 'हे छायाचित्र नक्की हटवायचे आहे का?')
    );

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
        await fetchGallery();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save photo');
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to save photo');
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
        <LoadingCard
          spinnerClass="text-emerald-600"
          message={tr('Loading gallery photos...', 'छायाचित्रे लोड होत आहेत...')}
        />
      ) : gallery.length === 0 ? (
        <EmptyStateCard
          icon={<ImageIcon className="w-10 h-10" />}
          title={tr('No photos added yet', 'अद्याप कोणतीही छायाचित्रे जोडलेली नाहीत')}
        />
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
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        busy={saving}
        maxWidthClass="max-w-lg"
        title={
          editingItem
            ? tr('Edit Photo Details', 'छायाचित्र तपशील संपादित करा')
            : tr('Add Photo to Gallery', 'दालनात नवीन छायाचित्र जोडा')
        }
      >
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
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    category: e.target.value as GalleryItemData['category'],
                  })
                }
                className={COMPACT_CONTROL_CLASS}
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
                className={COMPACT_CONTROL_CLASS}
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
                  setFormData({ ...formData, order: parseInt(e.target.value, 10) || 1 })
                }
                className={COMPACT_CONTROL_CLASS}
              />
            </div>
          </div>

          <ModalFooter
            onCancel={() => setModalOpen(false)}
            saving={saving}
            submitLabel={tr('Save Photo', 'छायाचित्र जतन करा')}
          />
        </form>
      </ModalDialog>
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

