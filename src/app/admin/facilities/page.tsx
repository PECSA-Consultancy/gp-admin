'use client';

import React, { useState, useEffect } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { FacilityData } from '@/types';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { BilingualField } from '@/components/ui/BilingualField';
import { MediaUploadField } from '@/components/ui/MediaUploadField';
import { COMMON_CATEGORY_LABELS, labelOf } from '@/lib/i18n';
import { ensureBilingual } from '@/lib/translateClient';
import {
  Building2,
  Plus,
  Trash2,
  Edit,
  X,
  RefreshCw,
  MapPin,
} from 'lucide-react';

function FacilitiesAdminContent() {
  const { selectedSiteCode, activeWebsite, languagePreview, tr, isMr } = useAdmin();
  const gpDisplayName = isMr
    ? activeWebsite?.marathiName || activeWebsite?.name || selectedSiteCode
    : activeWebsite?.name || selectedSiteCode;
  const [facilities, setFacilities] = useState<FacilityData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingItem, setEditingItem] = useState<FacilityData | null>(null);

  const [formData, setFormData] = useState<Partial<FacilityData>>({
    name: { en: '', mr: '' },
    category: 'education',
    description: { en: '', mr: '' },
    count: 1,
    location: '',
    photoUrl: '',
    order: 1,
  });

  const fetchFacilities = async () => {
    if (!selectedSiteCode) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/facilities?siteCode=${selectedSiteCode}`);
      if (res.ok) {
        const data = await res.json();
        setFacilities(data.facilities || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFacilities();
  }, [selectedSiteCode]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      name: { en: '', mr: '' },
      category: 'education',
      description: { en: '', mr: '' },
      count: 1,
      location: 'Ward No. 1',
      photoUrl: '',
      order: facilities.length + 1,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item: FacilityData) => {
    setEditingItem(item);
    setFormData(JSON.parse(JSON.stringify(item)));
    setModalOpen(true);
  };

  const handleDelete = async (id?: string) => {
    if (
      !id ||
      !confirm(tr('Are you sure you want to remove this facility?', 'ही सुविधा नक्की हटवायची आहे का?'))
    )
      return;
    try {
      const res = await fetch(`/api/facilities/${id}?siteCode=${selectedSiteCode}`, {
        method: 'DELETE',
      });
      if (res.ok) fetchFacilities();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const [name, description] = await Promise.all([
        ensureBilingual(formData.name, languagePreview),
        ensureBilingual(formData.description, languagePreview),
      ]);

      const url = editingItem?._id
        ? `/api/facilities/${editingItem._id}?siteCode=${selectedSiteCode}`
        : `/api/facilities?siteCode=${selectedSiteCode}`;
      const method = editingItem?._id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, name, description, siteCode: selectedSiteCode }),
      });

      if (res.ok) {
        setModalOpen(false);
        fetchFacilities();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save facility');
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
        title={tr('Village Facilities & Public Assets', 'सार्वजनिक सुविधा व ग्रामपंचायत मालमत्ता')}
        subtitle={tr(
          `Schools, Anganwadi, Health Centers, water sources, and civic amenities for ${gpDisplayName}.`,
          `${gpDisplayName} साठी शाळा, अंगणवाडी, आरोग्य केंद्रे, पाणी स्रोत आणि नागरी सुविधा व्यवस्थापित करा.`
        )}
        actions={
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{tr('Add Village Facility', 'नवीन सुविधा जोडा')}</span>
          </button>
        }
      />

      {/* Grid of Facilities */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">
            {tr('Loading facilities...', 'सुविधा लोड होत आहेत...')}
          </p>
        </div>
      ) : facilities.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300">
          <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">
            {tr('No facilities recorded', 'कोणत्याही सुविधा नोंदवलेल्या नाहीत')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {facilities.map((f) => (
            <div
              key={f._id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                    {labelOf(COMMON_CATEGORY_LABELS.facilityCategory, f.category, languagePreview)}
                  </span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    {tr('Total:', 'एकूण:')} {f.count || 1} {tr('Units', 'एकके')}
                  </span>
                </div>

                {f.photoUrl && (
                  <div className="h-32 w-full rounded-lg overflow-hidden border border-slate-100 bg-slate-100">
                    <img
                      src={f.photoUrl}
                      alt={f.name?.[languagePreview] || f.name?.en || 'Facility'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {f.name?.[languagePreview] || f.name?.mr || f.name?.en}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {languagePreview === 'mr' ? f.name?.en : f.name?.mr}
                  </p>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {f.description?.[languagePreview] || f.description?.mr || f.description?.en}
                  </p>
                </div>

                {f.location && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 pt-2 border-t border-slate-100">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{f.location}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">#{f.order}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(f)}
                    className="p-1.5 text-slate-600 hover:text-emerald-700 rounded-lg hover:bg-slate-100"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(f._id)}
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
                  ? tr('Edit Facility', 'सुविधा संपादित करा')
                  : tr('Add Village Facility', 'नवीन सुविधा जोडा')}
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
              <BilingualField
                value={formData.name}
                onChange={(next) => setFormData((prev) => ({ ...prev, name: next }))}
                enLabel="Facility Name (English)"
                mrLabel="सुविधेचे नाव (मराठी)"
                requiredEn
                requiredMr
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Category', 'वर्ग')}
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="education">शिक्षण (Education)</option>
                    <option value="health">आरोग्य (Healthcare)</option>
                    <option value="water">पिण्याचे पाणी (Drinking Water)</option>
                    <option value="sanitation">स्वच्छता (Sanitation)</option>
                    <option value="roads">रस्ते (Roads)</option>
                    <option value="community">सामाजिक (Community)</option>
                    <option value="energy">सौर / ऊर्जा (Solar / Energy)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Total Units Count', 'एकूण संख्या')}
                  </label>
                  <input
                    type="number"
                    value={formData.count || 1}
                    onChange={(e) =>
                      setFormData({ ...formData, count: parseInt(e.target.value) || 1 })
                    }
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
                      setFormData({ ...formData, order: parseInt(e.target.value, 10) || 1 })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {tr('Location / Address within Village', 'गावातील ठिकाण / पत्ता')}
                </label>
                <input
                  type="text"
                  value={formData.location || ''}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder={tr(
                    'e.g. Near Main Bus Stand / Ward No. 2',
                    'उदा. मुख्य बस स्थानकाजवळ / वॉर्ड क्र. २'
                  )}
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <MediaUploadField
                label={tr('Facility Photo (Optional)', 'सुविधेचे छायाचित्र (ऐच्छिक)')}
                value={formData.photoUrl || ''}
                onChange={(nextUrl) => setFormData({ ...formData, photoUrl: nextUrl })}
                siteCode={selectedSiteCode}
                previewMode="banner"
                placeholder="https://... or upload photo"
                uploadLabelEn="Upload Photo"
                uploadLabelMr="फोटो अपलोड"
              />

              <BilingualField
                type="textarea"
                rows={2}
                value={formData.description}
                onChange={(next) => setFormData((prev) => ({ ...prev, description: next }))}
                enLabel="Description (English)"
                mrLabel="वर्णन (मराठी)"
              />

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
                  <span>{saving ? tr('Saving...', 'जतन होत आहे...') : tr('Save Facility', 'सुविधा जतन करा')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function FacilitiesAdminPage() {
  return (
    <ModuleGuard moduleKey="facilities">
      <FacilitiesAdminContent />
    </ModuleGuard>
  );
}

