'use client';

import React, { useState, useEffect } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { WebsiteData } from '@/types';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { BilingualField } from '@/components/ui/BilingualField';
import { MediaUploadField } from '@/components/ui/MediaUploadField';
import { LoadingCard } from '@/components/ui/AdminPrimitives';
import { ensureBilingual } from '@/lib/translateClient';
import {
  SlidersHorizontal,
  Save,
  Building,
  Check,
  RefreshCw,
  Globe,
} from 'lucide-react';

function WebsiteSettingsContent() {
  const { selectedSiteCode, activeWebsite, refreshWebsites, languagePreview, tr } = useAdmin();
  const [formData, setFormData] = useState<Partial<WebsiteData>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!activeWebsite) return;
    const t = setTimeout(() => {
      setFormData(JSON.parse(JSON.stringify(activeWebsite)));
      setLoading(false);
    }, 0);
    return () => clearTimeout(t);
  }, [activeWebsite]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const [gpNames, officeAddress] = await Promise.all([
        ensureBilingual(
          { en: formData.name || '', mr: formData.marathiName || '' },
          languagePreview
        ),
        ensureBilingual(formData.officeAddress, languagePreview),
      ]);

      const res = await fetch(`/api/websites/${selectedSiteCode}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          name: gpNames.en || gpNames.mr,
          marathiName: gpNames.mr || gpNames.en,
          officeAddress,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to update website settings');
      }

      await refreshWebsites();
      setToast(
        tr('Website profile updated successfully!', 'ग्रामपंचायत माहिती यशस्वीरित्या अद्ययावत झाली!')
      );
      setTimeout(() => setToast(null), 3000);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to update website settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <LoadingCard
        spinnerClass="text-emerald-600"
        message={tr('Loading settings...', 'माहिती लोड होत आहे...')}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-700 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-sm font-medium animate-in slide-in-from-bottom">
          <Check className="w-4 h-4 text-emerald-200" />
          <span>{toast}</span>
        </div>
      )}

      <PageHeader
        badge={tr('MODULE 1: WEBSITE ADMINISTRATION', 'विभाग १: वेबसाइट प्रशासन')}
        badgeTone="blue"
        title={tr('Panchayat Bhavan Directory & Portal Profile', 'ग्रामपंचायत कार्यालय व पोर्टल माहिती')}
        subtitle={tr(
          `General metadata, official names, office address, and social links for ${activeWebsite?.domain || selectedSiteCode}.`,
          `${activeWebsite?.domain || selectedSiteCode} साठी अधिकृत नाव, कार्यालय पत्ता, संपर्क व सामाजिक दुवे अद्ययावत करा.`
        )}
        actions={
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs transition-colors disabled:opacity-50"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{tr('Apply Updates', 'बदल जतन करा')}</span>
          </button>
        }
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Names */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
            {tr('Gram Panchayat Official Name', 'ग्रामपंचायतीचे अधिकृत नाव')}
          </h2>

          <BilingualField
            key={selectedSiteCode || 'gp-name'}
            value={{ en: formData.name || '', mr: formData.marathiName || '' }}
            onChange={(next) =>
              setFormData((prev) => ({ ...prev, name: next.en, marathiName: next.mr }))
            }
            enLabel="Name (English)"
            mrLabel="नाव (मराठी)"
            requiredEn
            requiredMr
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {tr('Domain Name', 'डोमेन नाव')}
              </label>
              <input
                type="text"
                required
                value={formData.domain || ''}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {tr('Site Code (Slug)', 'संकेतस्थळ कोड')}
              </label>
              <input
                type="text"
                disabled
                value={formData.siteCode || ''}
                className="w-full p-2 bg-slate-100 border border-slate-200 rounded-lg text-xs font-mono text-slate-500 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {tr('LGD Government Code', 'LGD शासन कोड')}
              </label>
              <input
                type="text"
                value={formData.lgdCode || ''}
                onChange={(e) => setFormData({ ...formData, lgdCode: e.target.value })}
                placeholder="182940"
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Geographic Location */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
            {tr('Jurisdiction & Location', 'कार्यक्षेत्र व पत्ता')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {tr('District', 'जिल्हा')}
              </label>
              <input
                type="text"
                required
                value={formData.district || ''}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {tr('Taluka', 'तालुका')}
              </label>
              <input
                type="text"
                required
                value={formData.taluka || ''}
                onChange={(e) => setFormData({ ...formData, taluka: e.target.value })}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {tr('State', 'राज्य')}
              </label>
              <input
                type="text"
                required
                value={formData.state || 'Maharashtra'}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {tr('Postal PIN Code', 'पिन कोड')}
              </label>
              <input
                type="text"
                required
                value={formData.pincode || ''}
                onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 font-mono placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="pt-2">
            <BilingualField
              key={`${selectedSiteCode || 'gp'}-addr`}
              type="textarea"
              rows={2}
              value={formData.officeAddress}
              onChange={(next) => setFormData((prev) => ({ ...prev, officeAddress: next }))}
              enLabel="Office Address (English)"
              mrLabel="कार्यालयाचा पत्ता (मराठी)"
            />
          </div>
        </div>

        {/* Contact Info & Socials */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
            {tr('Contact Details & Social Media Links', 'संपर्क तपशील व सामाजिक माध्यमे')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {tr('Official Email', 'अधिकृत ईमेल')}
              </label>
              <input
                type="email"
                value={formData.contactEmail || ''}
                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {tr('Official Helpline Phone', 'अधिकृत संपर्क क्रमांक')}
              </label>
              <input
                type="text"
                value={formData.contactPhone || ''}
                onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {tr('Facebook Page URL', 'फेसबुक पेज लिंक')}
              </label>
              <input
                type="text"
                value={formData.socialLinks?.facebook || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    socialLinks: { ...formData.socialLinks, facebook: e.target.value },
                  })
                }
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {tr('WhatsApp Helpline Number', 'व्हॉट्सॲप हेल्पलाईन क्रमांक')}
              </label>
              <input
                type="text"
                value={formData.socialLinks?.whatsapp || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    socialLinks: { ...formData.socialLinks, whatsapp: e.target.value },
                  })
                }
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Logos & Assets */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
            {tr('Logos & Official Emblems', 'लोगो व शासकीय बोधचिन्हे')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MediaUploadField
              label={tr('Gram Panchayat Logo', 'ग्रामपंचायत लोगो')}
              value={formData.logoUrl || ''}
              onChange={(nextUrl) => setFormData({ ...formData, logoUrl: nextUrl })}
              siteCode={selectedSiteCode}
              previewMode="logo"
              placeholder="https://... or upload logo"
              uploadLabelEn="Upload Logo"
              uploadLabelMr="लोगो अपलोड"
            />
            <MediaUploadField
              label={tr('State Emblem', 'राज्य बोधचिन्ह')}
              value={formData.emblemUrl || ''}
              onChange={(nextUrl) => setFormData({ ...formData, emblemUrl: nextUrl })}
              siteCode={selectedSiteCode}
              previewMode="logo"
              placeholder="https://... or upload emblem"
              uploadLabelEn="Upload Emblem"
              uploadLabelMr="चिन्ह अपलोड"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{tr('Save Profile Settings', 'माहिती जतन करा')}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default function WebsiteSettingsPage() {
  return (
    <ModuleGuard moduleKey="settings">
      <WebsiteSettingsContent />
    </ModuleGuard>
  );
}

