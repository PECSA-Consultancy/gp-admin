'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/context/AdminContext';
import { WebsiteData } from '@/types';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { BilingualField } from '@/components/ui/BilingualField';
import { MediaUploadField } from '@/components/ui/MediaUploadField';
import { ensureBilingual } from '@/lib/translateClient';
import {
  Globe2,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  CheckCircle2,
  X,
  Layers,
  Building,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';

function WebsitesAdminContent() {
  const { user, websites, refreshWebsites, setSelectedSiteCode, languagePreview, tr, isMr } =
    useAdmin();
  const router = useRouter();

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<Partial<WebsiteData>>({
    name: '',
    marathiName: '',
    siteCode: '',
    domain: '',
    district: 'Gondia',
    taluka: 'Tirora',
    state: 'Maharashtra',
    pincode: '441911',
    contactEmail: '',
    contactPhone: '',
    logoUrl: '',
    emblemUrl: '',
    officeAddress: { en: '', mr: '' },
    isActive: true,
  });

  const isSuperAdmin = user?.role === 'superadmin';

  if (!isSuperAdmin) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-red-200">
        <h2 className="text-lg font-bold text-red-600">Access Denied</h2>
        <p className="text-xs text-slate-500 mt-1">
          Only Super Administrators can manage multi-tenant Gram Panchayat websites.
        </p>
      </div>
    );
  }

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      marathiName: '',
      siteCode: '',
      domain: '',
      district: 'Gondia',
      taluka: 'Tirora',
      state: 'Maharashtra',
      pincode: '441911',
      contactEmail: '',
      contactPhone: '',
      logoUrl: '',
      emblemUrl: '',
      officeAddress: { en: '', mr: '' },
      isActive: true,
    });
    setModalOpen(true);
  };

  const handleSwitchAndEdit = (siteCode: string) => {
    setSelectedSiteCode(siteCode);
    router.push('/admin');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const gpNames = await ensureBilingual(
        { en: formData.name || '', mr: formData.marathiName || '' },
        languagePreview
      );

      const res = await fetch('/api/websites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          name: gpNames.en || gpNames.mr,
          marathiName: gpNames.mr || gpNames.en,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create website');
      }

      await refreshWebsites();
      setModalOpen(false);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge={tr('SUPER ADMIN CONTROL', 'सुपर ॲडमिन नियंत्रण')}
        badgeTone="purple"
        title={tr(
          `All Gram Panchayat Websites (${websites.length})`,
          `सर्व ग्रामपंचायत संकेतस्थळे (${websites.length})`
        )}
        subtitle={tr(
          'Register, configure, and switch between multi-tenant Gram Panchayat portals across districts.',
          'जिल्ह्यातील सर्व ग्रामपंचायत पोर्टल्सची नोंदणी, संरचना व व्यवस्थापन करा.'
        )}
        actions={
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{tr('Register New GP Website', 'नवीन ग्रामपंचायत पोर्टल जोडा')}</span>
          </button>
        }
      />

      {/* Grid of All GP Websites */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {websites.map((w) => (
          <div
            key={w.siteCode}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-purple-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {w.district} &bull; {w.taluka}
                </span>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-50 px-2 py-0.5 rounded">
                  {tr('code:', 'कोड:')} {w.siteCode}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {isMr ? w.marathiName || w.name : w.name}
                </h3>
                <p className="text-xs text-purple-700 font-medium mt-0.5">
                  {isMr ? w.name : w.marathiName}
                </p>
                <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-600 font-mono bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
                  <span>https://{w.domain}</span>
                  <a
                    href={`https://${w.domain}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100">
                <p>
                  <strong className="text-slate-700">{tr('Phone:', 'संपर्क:')}</strong>{' '}
                  {w.contactPhone || tr('N/A', 'उपलब्ध नाही')}
                </p>
                <p>
                  <strong className="text-slate-700">{tr('Email:', 'ईमेल:')}</strong>{' '}
                  {w.contactEmail || tr('N/A', 'उपलब्ध नाही')}
                </p>
                <p className="truncate">
                  <strong className="text-slate-700">{tr('Address:', 'पत्ता:')}</strong>{' '}
                  {(isMr ? w.officeAddress?.mr : w.officeAddress?.en) ||
                    w.officeAddress?.mr ||
                    w.officeAddress?.en ||
                    tr('N/A', 'उपलब्ध नाही')}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleSwitchAndEdit(w.siteCode)}
                className="w-full py-2 px-3 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors border border-purple-200"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{tr('Switch & Edit All Sections →', 'पोर्टल निवडा व संपादित करा →')}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Dialog */}
      {modalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) setModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                {tr('Register New Gram Panchayat Website', 'नवीन ग्रामपंचायत पोर्टल नोंदणी')}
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
                value={{ en: formData.name || '', mr: formData.marathiName || '' }}
                onChange={(next) =>
                  setFormData((prev) => ({ ...prev, name: next.en, marathiName: next.mr }))
                }
                enLabel="GP Name (English)"
                mrLabel="नाव (मराठी)"
                enPlaceholder="e.g. Gram Panchayat Bopabodi"
                mrPlaceholder="उदा. ग्रामपंचायत बोपाबोडी"
                requiredEn
                requiredMr
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Site Code Slug (No spaces)', 'संकेतस्थळ कोड (जागा न देता)')}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.siteCode || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        siteCode: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''),
                      })
                    }
                    placeholder="e.g. gpbopabodi"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Domain Name', 'डोमेन नाव')}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.domain || ''}
                    onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                    placeholder="e.g. gpbopabodi.in"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('District', 'जिल्हा')}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.district || ''}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Taluka', 'तालुका')}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.taluka || ''}
                    onChange={(e) => setFormData({ ...formData, taluka: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('PIN Code', 'पिन कोड')}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.pincode || ''}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Contact Email', 'संपर्क ईमेल')}
                  </label>
                  <input
                    type="email"
                    value={formData.contactEmail || ''}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    placeholder="office@gp.in"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Contact Phone', 'संपर्क दूरध्वनी')}
                  </label>
                  <input
                    type="text"
                    value={formData.contactPhone || ''}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    placeholder="+91 ..."
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <MediaUploadField
                  label={tr('GP Logo (Optional)', 'ग्रामपंचायत लोगो (ऐच्छिक)')}
                  value={formData.logoUrl || ''}
                  onChange={(nextUrl) => setFormData({ ...formData, logoUrl: nextUrl })}
                  siteCode={formData.siteCode || 'global'}
                  previewMode="logo"
                  placeholder="https://... or upload logo"
                  uploadLabelEn="Upload Logo"
                  uploadLabelMr="लोगो अपलोड"
                />
                <MediaUploadField
                  label={tr('State Emblem (Optional)', 'राज्य बोधचिन्ह (ऐच्छिक)')}
                  value={formData.emblemUrl || ''}
                  onChange={(nextUrl) => setFormData({ ...formData, emblemUrl: nextUrl })}
                  siteCode={formData.siteCode || 'global'}
                  previewMode="logo"
                  placeholder="https://... or upload emblem"
                  uploadLabelEn="Upload Emblem"
                  uploadLabelMr="चिन्ह अपलोड"
                />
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
                  <span>
                    {saving ? tr('Registering...', 'नोंदणी होत आहे...') : tr('Register GP Website', 'पोर्टल नोंदणी करा')}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function WebsitesAdminPage() {
  return (
    <ModuleGuard moduleKey="websites">
      <WebsitesAdminContent />
    </ModuleGuard>
  );
}

