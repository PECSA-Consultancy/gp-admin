'use client';

import React, { useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { OfficialData } from '@/types';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { BilingualField } from '@/components/ui/BilingualField';
import { MediaUploadField } from '@/components/ui/MediaUploadField';
import { ModalDialog, ModalFooter } from '@/components/ui/ModalDialog';
import { EmptyStateCard, LoadingCard } from '@/components/ui/AdminPrimitives';
import { getGpDisplayName, useTenantCollection } from '@/hooks/useTenantCollection';
import { COMMON_CATEGORY_LABELS, labelOf } from '@/lib/i18n';
import { ensureBilingual } from '@/lib/translateClient';
import { Users, Plus, Trash2, Edit, Phone, Mail, User, Search } from 'lucide-react';

const ROLE_FILTER_KEYS = [
  'all',
  'sarpanch',
  'upsarpanch',
  'gramsevak',
  'ward_member',
  'staff',
] as const;

function OfficialsAdminContent() {
  const { selectedSiteCode, activeWebsite, languagePreview, tr, isMr } = useAdmin();
  const {
    items: officials,
    loading,
    reload: fetchOfficials,
    removeItem,
  } = useTenantCollection<OfficialData>({
    endpoint: 'officials',
    dataKey: 'officials',
  });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingOfficial, setEditingOfficial] = useState<OfficialData | null>(null);

  const [formData, setFormData] = useState<Partial<OfficialData>>({
    name: { en: '', mr: '' },
    designation: { en: '', mr: '' },
    roleCategory: 'sarpanch',
    wardNumber: null,
    phone: '',
    email: '',
    photoUrl: '',
    termStart: '2023',
    termEnd: '2028',
    order: 1,
    isActive: true,
  });

  const handleOpenAdd = () => {
    setEditingOfficial(null);
    setFormData({
      name: { en: '', mr: '' },
      designation: { en: 'Sarpanch', mr: 'सरपंच' },
      roleCategory: 'sarpanch',
      wardNumber: null,
      phone: '',
      email: '',
      photoUrl: '',
      termStart: '2023',
      termEnd: '2028',
      order: officials.length + 1,
      isActive: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (o: OfficialData) => {
    setEditingOfficial(o);
    setFormData(JSON.parse(JSON.stringify(o)));
    setModalOpen(true);
  };

  const handleDelete = (id?: string) =>
    void removeItem(
      id,
      tr('Are you sure you want to remove this official?', 'हा पदाधिकारी नक्की हटवायचा आहे का?')
    );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const [name, designation] = await Promise.all([
        ensureBilingual(formData.name, languagePreview),
        ensureBilingual(formData.designation, languagePreview),
      ]);

      const url = editingOfficial?._id
        ? `/api/officials/${editingOfficial._id}?siteCode=${selectedSiteCode}`
        : `/api/officials?siteCode=${selectedSiteCode}`;
      const method = editingOfficial?._id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, name, designation, siteCode: selectedSiteCode }),
      });

      if (res.ok) {
        setModalOpen(false);
        fetchOfficials();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save official');
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to save official');
    } finally {
      setSaving(false);
    }
  };

  const filtered = officials.filter((o) => {
    if (roleFilter !== 'all' && o.roleCategory !== roleFilter) return false;
    const q = search.toLowerCase();
    return (
      (o.name?.en || '').toLowerCase().includes(q) ||
      (o.name?.mr || '').toLowerCase().includes(q) ||
      (o.designation?.en || '').toLowerCase().includes(q) ||
      (o.phone || '').includes(q)
    );
  });

  const gpDisplayName = getGpDisplayName(activeWebsite, selectedSiteCode, isMr);

  return (
    <div className="space-y-6">
      <PageHeader
        badge={tr('MODULE 1: WEBSITE ADMINISTRATION', 'विभाग १: वेबसाइट प्रशासन')}
        badgeTone="blue"
        title={tr('Board Officers & Peoples Representatives', 'पदाधिकारी व लोकप्रतिनिधी')}
        subtitle={tr(
          `Manage Sarpanch, Up-Sarpanch, Gramsevak, Ward Members, and Staff for ${gpDisplayName}.`,
          `${gpDisplayName} साठी सरपंच, उपसरपंच, ग्रामसेवक, वॉर्ड सदस्य व कर्मचारी व्यवस्थापित करा.`
        )}
        actions={
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{tr('Add Board Officer', 'नवीन पदाधिकारी जोडा')}</span>
          </button>
        }
      />

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tr('Search members by name, designation, or phone...', 'नाव, पद किंवा मोबाईल क्रमांकाने शोधा...')}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {ROLE_FILTER_KEYS.map((roleKey) => (
            <button
              key={roleKey}
              type="button"
              onClick={() => setRoleFilter(roleKey)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-colors ${
                roleFilter === roleKey
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {labelOf(COMMON_CATEGORY_LABELS.officialRole, roleKey, languagePreview)}
            </button>
          ))}
        </div>
      </div>

      {/* 5-Column ERP Officials Table */}
      {loading ? (
        <LoadingCard
          message={tr('Loading committee directory...', 'पदाधिकारी यादी लोड होत आहे...')}
        />
      ) : filtered.length === 0 ? (
        <EmptyStateCard
          icon={<Users className="w-10 h-10" />}
          title={tr('No officials match your filter', 'शोध निकषांनुसार पदाधिकारी आढळले नाहीत')}
        />
      ) : (
        <>
          {/* Mobile & Tablet Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 lg:hidden">
            {filtered.map((o) => (
              <div
                key={o._id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                      {o.photoUrl ? (
                        <img src={o.photoUrl} alt="Photo" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <User className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 text-sm truncate">
                        {o.name?.[languagePreview] || o.name?.mr || o.name?.en}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {languagePreview === 'mr' ? o.name?.en : o.name?.mr}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                    {o.designation?.[languagePreview] || o.designation?.mr || o.designation?.en}
                  </span>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  {o.wardNumber && (
                    <p className="text-[11px] text-slate-500">
                      {tr('Ward #', 'वॉर्ड क्र. ')}
                      {o.wardNumber}
                    </p>
                  )}
                  {o.phone && (
                    <p className="flex items-center gap-1.5 font-mono text-slate-800">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{o.phone}</span>
                    </p>
                  )}
                  {o.email && (
                    <p className="flex items-center gap-1.5 text-slate-700 truncate">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{o.email}</span>
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-400">
                    {o.termStart
                      ? `${tr('Term:', 'कार्यकाळ:')} ${o.termStart} – ${o.termEnd || tr('Present', 'सध्या')}`
                      : `#${o.order}`}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(o)}
                      className="px-2.5 py-1.5 text-blue-700 bg-blue-50 hover:bg-blue-100 font-bold rounded-lg inline-flex items-center gap-1"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>{tr('Edit', 'संपादित')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(o._id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop 5-Column ERP Officials Table */}
          <div className="hidden lg:block bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-4">{tr('Officer Name', 'पदाधिकाऱ्याचे नाव')}</th>
                  <th className="p-4">{tr('Designation', 'पद / हुद्दा')}</th>
                  <th className="p-4">{tr('Mobile', 'मोबाईल')}</th>
                  <th className="p-4">{tr('Email / Term', 'ईमेल / कार्यकाळ')}</th>
                  <th className="p-4 text-right">{tr('Actions', 'कृती')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((o) => (
                  <tr key={o._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          {o.photoUrl ? (
                            <img src={o.photoUrl} alt="Photo" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                              <User className="w-5 h-5" />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">
                            {o.name?.[languagePreview] || o.name?.mr || o.name?.en}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {languagePreview === 'mr' ? o.name?.en : o.name?.mr}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
                        {o.designation?.[languagePreview] || o.designation?.mr || o.designation?.en}
                      </span>
                      {o.wardNumber && (
                        <span className="block text-[11px] text-slate-500 mt-1">
                          {tr('Ward #', 'वॉर्ड क्र. ')}{o.wardNumber}
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      {o.phone ? (
                        <span className="inline-flex items-center gap-1.5 font-mono text-slate-800">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {o.phone}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="p-4">
                      {o.email ? (
                        <span className="inline-flex items-center gap-1.5 text-slate-700">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          {o.email}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                      {o.termStart && (
                        <span className="block text-[11px] text-slate-400 mt-0.5">
                          {tr('Term:', 'कार्यकाळ:')} {o.termStart} – {o.termEnd || tr('Present', 'सध्या')}
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right space-x-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(o)}
                        className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4 inline" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(o._id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </div>
        </>
      )}

      {/* Modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        busy={saving}
        maxWidthClass="max-w-xl"
        title={
          editingOfficial
            ? tr('Edit Official', 'पदाधिकारी संपादित करा')
            : tr('Add New Official', 'नवीन पदाधिकारी जोडा')
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4 mt-4 text-xs">
              <BilingualField
                value={formData.name}
                onChange={(next) => setFormData((prev) => ({ ...prev, name: next }))}
                enLabel="Name (English)"
                mrLabel="नाव (मराठी)"
                enPlaceholder="Full name in English"
                mrPlaceholder="नाव मराठीत"
                requiredEn
                requiredMr
              />

              <BilingualField
                value={formData.designation}
                onChange={(next) => setFormData((prev) => ({ ...prev, designation: next }))}
                enLabel="Designation (English)"
                mrLabel="पद / हुद्दा (मराठी)"
                enPlaceholder="e.g. Sarpanch / Ward 1 Member"
                mrPlaceholder="उदा. सरपंच / वॉर्ड सदस्य"
                requiredEn
                requiredMr
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Role Category', 'पद प्रकार')}
                  </label>
                  <select
                    value={formData.roleCategory}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        roleCategory: e.target.value as OfficialData['roleCategory'],
                      })
                    }
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="sarpanch">सरपंच (Sarpanch)</option>
                    <option value="upsarpanch">उपसरपंच (Up-Sarpanch)</option>
                    <option value="gramsevak">ग्रामसेवक (Gram Sevak)</option>
                    <option value="ward_member">वॉर्ड सदस्य (Ward Member)</option>
                    <option value="staff">कर्मचारी (Panchayat Staff)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Ward Number', 'वॉर्ड क्रमांक')}
                  </label>
                  <input
                    type="number"
                    value={formData.wardNumber || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, wardNumber: parseInt(e.target.value, 10) || null })
                    }
                    placeholder="1, 2, 3..."
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Display Order', 'प्रदर्शन क्रम')}
                  </label>
                  <input
                    type="number"
                    value={formData.order || 1}
                    onChange={(e) =>
                      setFormData({ ...formData, order: parseInt(e.target.value, 10) || 1 })
                    }
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Mobile Phone', 'मोबाईल क्रमांक')}
                  </label>
                  <input
                    type="text"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 ..."
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Email Address', 'ईमेल पत्ता')}
                  </label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="official@gmail.com"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <MediaUploadField
                label={tr('Official Photo', 'पदाधिकारी छायाचित्र')}
                value={formData.photoUrl || ''}
                onChange={(nextUrl) => setFormData({ ...formData, photoUrl: nextUrl })}
                siteCode={selectedSiteCode}
                previewMode="avatar"
                placeholder="https://... or upload portrait"
                uploadLabelEn="Upload Photo"
                uploadLabelMr="फोटो अपलोड"
              />

              <ModalFooter
                onCancel={() => setModalOpen(false)}
                saving={saving}
                submitLabel={tr('Save Official', 'पदाधिकारी जतन करा')}
              />
            </form>
      </ModalDialog>
    </div>
  );
}

export default function OfficialsAdminPage() {
  return (
    <ModuleGuard moduleKey="officials">
      <OfficialsAdminContent />
    </ModuleGuard>
  );
}
