'use client';

import React, { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAdmin } from '@/context/AdminContext';
import { WebsiteData } from '@/types';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { BilingualField } from '@/components/ui/BilingualField';
import { MediaUploadField } from '@/components/ui/MediaUploadField';
import { ROLE_MODULE_PRESETS } from '@/lib/modules';
import { ensureBilingual } from '@/lib/translateClient';
import {
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  X,
  RefreshCw,
  Power,
  UserPlus,
  Users,
} from 'lucide-react';

function WebsitesAdminContent() {
  const { user, websites, refreshWebsites, enterWebsiteEditor, languagePreview, tr, isMr } =
    useAdmin();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingSiteCode, setEditingSiteCode] = useState<string | null>(null);
  const [togglingSite, setTogglingSite] = useState<string | null>(null);

  const [createInitialAdmin, setCreateInitialAdmin] = useState(false);
  const [adminForm, setAdminForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    presetId: 'website_admin',
  });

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

  useEffect(() => {
    if (isSuperAdmin && searchParams.get('add') === '1') {
      const t = setTimeout(() => {
        setEditingSiteCode(null);
        setCreateInitialAdmin(true);
        setModalOpen(true);
      }, 0);
      return () => clearTimeout(t);
    }
  }, [isSuperAdmin, searchParams]);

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
    setEditingSiteCode(null);
    setCreateInitialAdmin(false);
    setAdminForm({
      name: '',
      username: '',
      email: '',
      password: '',
      presetId: 'website_admin',
    });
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

  const handleOpenEdit = (w: WebsiteData) => {
    setEditingSiteCode(w.siteCode);
    setCreateInitialAdmin(false);
    setFormData(JSON.parse(JSON.stringify(w)));
    setModalOpen(true);
  };

  const handleToggleActive = async (w: WebsiteData) => {
    if (togglingSite) return;
    setTogglingSite(w.siteCode);
    try {
      const res = await fetch(`/api/websites/${w.siteCode}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: w.isActive === false }),
      });
      if (res.ok) {
        await refreshWebsites();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to update portal status');
      }
    } finally {
      setTogglingSite(null);
    }
  };

  const handleDeleteWebsite = async (w: WebsiteData) => {
    if (
      !confirm(
        tr(
          `Delete portal "${w.name}" (${w.siteCode}) and all its sections/data? This cannot be undone.`,
          `"${w.marathiName || w.name}" (${w.siteCode}) हे पोर्टल आणि त्याचा सर्व डेटा कायमचा हटवायचा का?`
        )
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/websites/${w.siteCode}`, { method: 'DELETE' });
      if (res.ok) {
        await refreshWebsites();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to delete website');
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to delete website');
    }
  };

  const handleSwitchAndEdit = (siteCode: string) => {
    enterWebsiteEditor(siteCode);
    router.push('/admin/notices');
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

      const url = editingSiteCode ? `/api/websites/${editingSiteCode}` : '/api/websites';
      const method = editingSiteCode ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          name: gpNames.en || gpNames.mr,
          marathiName: gpNames.mr || gpNames.en,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to save website');
      }

      const savedPayload = await res.json();
      const targetSiteCode = savedPayload.website?.siteCode || formData.siteCode;

      // Optional 1-click initial editor creation when onboarding a new portal
      if (!editingSiteCode && createInitialAdmin && targetSiteCode) {
        const preset =
          ROLE_MODULE_PRESETS.find((p) => p.id === adminForm.presetId) ||
          ROLE_MODULE_PRESETS[0];
        const userRes = await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: adminForm.name || `${gpNames.en || targetSiteCode} Admin`,
            username: adminForm.username.trim(),
            email: adminForm.email.trim(),
            password: adminForm.password,
            role: 'admin',
            designationLabel: preset.designation,
            allowedModules: preset.modules,
            siteCode: targetSiteCode,
            isActive: true,
          }),
        });
        if (!userRes.ok) {
          const userErr = await userRes.json();
          throw new Error(
            userErr.error ||
              'Website was created, but failed to create the editor user account.'
          );
        }
      }

      await refreshWebsites();
      setModalOpen(false);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to save website');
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
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {w.district} &bull; {w.taluka}
                </span>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      w.isActive !== false
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {w.isActive !== false ? tr('Active', 'सक्रिय') : tr('Paused', 'बंद')}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-50 px-2 py-0.5 rounded">
                    {w.siteCode}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                {w.logoUrl ? (
                  <img
                    src={w.logoUrl}
                    alt={w.name}
                    className="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 object-contain p-1 shrink-0"
                  />
                ) : null}
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 text-base truncate">
                    {isMr ? w.marathiName || w.name : w.name}
                  </h3>
                  <p className="text-xs text-purple-700 font-medium mt-0.5 truncate">
                    {isMr ? w.name : w.marathiName}
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-600 font-mono bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200 max-w-full">
                    <span className="truncate">https://{w.domain}</span>
                    <a
                      href={`https://${w.domain}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-400 hover:text-slate-700 shrink-0"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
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

            <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSwitchAndEdit(w.siteCode)}
                  className="flex-1 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>{tr('Edit Website', 'संपादित करा')}</span>
                </button>
                <Link
                  href={`/admin/users?site=${w.siteCode}`}
                  className="py-2 px-3 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-xl inline-flex items-center gap-1.5 border border-blue-200 transition-colors"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>{tr('Editors', 'संपादक')}</span>
                </Link>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={togglingSite === w.siteCode}
                  onClick={() => void handleToggleActive(w)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                    w.isActive !== false
                      ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  <Power className="w-3 h-3" />
                  <span>{w.isActive !== false ? tr('Pause', 'थांबवा') : tr('Activate', 'सुरू करा')}</span>
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(w)}
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit className="w-3 h-3" />
                    <span>{tr('Portal Info', 'माहिती')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteWebsite(w)}
                    title={tr('Delete Website', 'पोर्टल हटवा')}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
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
                {editingSiteCode
                  ? tr('Edit Gram Panchayat Website', 'ग्रामपंचायत पोर्टल संपादित करा')
                  : tr('Register New Gram Panchayat Website', 'नवीन ग्रामपंचायत पोर्टल नोंदणी')}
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
                    disabled={Boolean(editingSiteCode)}
                    value={formData.siteCode || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        siteCode: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''),
                      })
                    }
                    placeholder="e.g. gpbopabodi"
                    className={`w-full p-2 border border-slate-300 rounded-lg font-mono text-sm ${
                      editingSiteCode
                        ? 'bg-slate-100 text-slate-500 cursor-not-allowed'
                        : 'bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600'
                    }`}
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

              {!editingSiteCode && (
                <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/50 space-y-3">
                  <label className="flex items-center justify-between gap-2 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <UserPlus className="w-4 h-4 text-purple-700" />
                      <span className="font-bold text-slate-900 text-xs">
                        {tr(
                          'Also create initial Website Editor account',
                          'सोबतीला या पोर्टलचा पहिला संपादक (Admin) तयार करा'
                        )}
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={createInitialAdmin}
                      onChange={(e) => setCreateInitialAdmin(e.target.checked)}
                      className="rounded text-purple-600 focus:ring-purple-600"
                    />
                  </label>

                  {createInitialAdmin && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          {tr('Editor Full Name', 'संपादकाचे पूर्ण नाव')}
                        </label>
                        <input
                          type="text"
                          required
                          value={adminForm.name}
                          onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
                          placeholder="e.g. Rajesh Patel"
                          className="w-full p-2 bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          {tr('Username', 'वापरकर्तानाव')}
                        </label>
                        <input
                          type="text"
                          required
                          minLength={3}
                          maxLength={32}
                          pattern="[a-z0-9_.\-]{3,32}"
                          value={adminForm.username}
                          onChange={(e) =>
                            setAdminForm({
                              ...adminForm,
                              username: e.target.value.toLowerCase().replace(/[^a-z0-9_.-]/g, ''),
                            })
                          }
                          placeholder="e.g. admin_bopabodi"
                          className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          {tr('Email', 'ईमेल')}
                        </label>
                        <input
                          type="email"
                          required
                          value={adminForm.email}
                          onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                          placeholder="editor@gp.in"
                          className="w-full p-2 bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          {tr('Password', 'पासवर्ड')}
                        </label>
                        <input
                          type="password"
                          required
                          minLength={8}
                          value={adminForm.password}
                          onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                          placeholder={tr('Min 8 characters', 'किमान ८ अक्षरे')}
                          className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          {tr('Role & Module Preset', 'भूमिका व विभाग संच')}
                        </label>
                        <select
                          value={adminForm.presetId}
                          onChange={(e) => setAdminForm({ ...adminForm, presetId: e.target.value })}
                          className="w-full p-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                        >
                          {ROLE_MODULE_PRESETS.map((p) => (
                            <option key={p.id} value={p.id}>
                              {isMr ? p.marathiLabel : p.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              )}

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
                    {saving
                      ? tr('Saving...', 'जतन होत आहे...')
                      : editingSiteCode
                      ? tr('Save Portal Changes', 'बदल जतन करा')
                      : tr('Register GP Website', 'पोर्टल नोंदणी करा')}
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
      <Suspense fallback={null}>
        <WebsitesAdminContent />
      </Suspense>
    </ModuleGuard>
  );
}

