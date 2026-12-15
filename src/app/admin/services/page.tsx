'use client';

import React, { useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { ServiceData } from '@/types';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { BilingualField } from '@/components/ui/BilingualField';
import { ModalDialog, ModalFooter } from '@/components/ui/ModalDialog';
import {
  COMPACT_CONTROL_CLASS,
  DocumentChecklistField,
  EmptyStateCard,
  LoadingCard,
} from '@/components/ui/AdminPrimitives';
import { getGpDisplayName, useTenantCollection } from '@/hooks/useTenantCollection';
import { COMMON_CATEGORY_LABELS, labelOf } from '@/lib/i18n';
import { ensureBilingual } from '@/lib/translateClient';
import { FileCheck2, Plus, Trash2, Edit, Clock, IndianRupee } from 'lucide-react';

function ServicesAdminContent() {
  const { selectedSiteCode, activeWebsite, languagePreview, tr, isMr } = useAdmin();
  const gpDisplayName = getGpDisplayName(activeWebsite, selectedSiteCode, isMr);
  const {
    items: services,
    loading,
    reload: fetchServices,
    removeItem,
  } = useTenantCollection<ServiceData>({
    endpoint: 'services',
    dataKey: 'services',
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingService, setEditingService] = useState<ServiceData | null>(null);

  const [formData, setFormData] = useState<Partial<ServiceData>>({
    title: { en: '', mr: '' },
    description: { en: '', mr: '' },
    category: 'certificates',
    processingTime: '3 Days',
    fees: '₹20',
    requiredDocuments: ['Aadhaar Card'],
    onlineApplyLink: '',
    downloadFormUrl: '',
    order: 1,
    isActive: true,
  });

  const handleOpenAdd = () => {
    setEditingService(null);
    setFormData({
      title: { en: '', mr: '' },
      description: { en: '', mr: '' },
      category: 'certificates',
      processingTime: '3 Days',
      fees: '₹20',
      requiredDocuments: ['Aadhaar Card', 'Ration Card'],
      onlineApplyLink: '',
      downloadFormUrl: '',
      order: services.length + 1,
      isActive: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (s: ServiceData) => {
    setEditingService(s);
    setFormData(JSON.parse(JSON.stringify(s)));
    setModalOpen(true);
  };

  const handleDelete = (id?: string) =>
    void removeItem(
      id,
      tr('Are you sure you want to delete this service?', 'ही सेवा नक्की हटवायची आहे का?')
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

      const url = editingService?._id
        ? `/api/services/${editingService._id}?siteCode=${selectedSiteCode}`
        : `/api/services?siteCode=${selectedSiteCode}`;
      const method = editingService?._id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, title, description, siteCode: selectedSiteCode }),
      });

      if (res.ok) {
        setModalOpen(false);
        await fetchServices();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save service');
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to save service');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge={tr('MODULE 1: WEBSITE ADMINISTRATION', 'विभाग १: वेबसाइट प्रशासन')}
        badgeTone="blue"
        title={tr('Citizen Services & RTS Charter', 'नागरिक सेवा व लोकसेवा हक्क')}
        subtitle={tr(
          `Manage certificates, permits, delivery timelines, and fees for ${gpDisplayName}.`,
          `${gpDisplayName} साठी दाखले, परवाने, सेवा कालावधी आणि शुल्क व्यवस्थापित करा.`
        )}
        actions={
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{tr('Add Citizen Service', 'नवीन सेवा जोडा')}</span>
          </button>
        }
      />

      {/* Grid of Services */}
      {loading ? (
        <LoadingCard
          spinnerClass="text-emerald-600"
          message={tr('Loading citizen services...', 'नागरिक सेवा लोड होत आहेत...')}
        />
      ) : services.length === 0 ? (
        <EmptyStateCard
          icon={<FileCheck2 className="w-10 h-10" />}
          title={tr('No services configured yet', 'अद्याप कोणत्याही सेवा नोंदवलेल्या नाहीत')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((s) => (
            <div
              key={s._id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
                    {labelOf(COMMON_CATEGORY_LABELS.serviceCategory, s.category, languagePreview)}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">#{s.order}</span>
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {s.title?.[languagePreview] || s.title?.mr || s.title?.en}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {languagePreview === 'mr' ? s.title?.en : s.title?.mr}
                  </p>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {s.description?.[languagePreview] || s.description?.mr || s.description?.en}
                  </p>
                </div>

                {/* Delivery Time and Fees */}
                <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 rounded-lg text-xs">
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold uppercase">
                        {tr('Timeline', 'कालावधी')}
                      </p>
                      <p className="font-bold">{s.processingTime}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <IndianRupee className="w-3.5 h-3.5 text-amber-600" />
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold uppercase">
                        {tr('Statutory Fee', 'शासकीय शुल्क')}
                      </p>
                      <p className="font-bold">{s.fees}</p>
                    </div>
                  </div>
                </div>

                {/* Required Documents */}
                {s.requiredDocuments?.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold text-slate-500">
                      {tr('Required Documents:', 'आवश्यक कागदपत्रे:')}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {s.requiredDocuments.map((doc, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200"
                        >
                          {doc}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-emerald-600 font-medium">
                  {s.onlineApplyLink
                    ? tr('Online Portal Available', 'ऑनलाईन सुविधा उपलब्ध')
                    : tr('Office Counter', 'ग्रामपंचायत कार्यालय')}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(s)}
                    className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(s._id)}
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
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        busy={saving}
        maxWidthClass="max-w-xl"
        title={
          editingService
            ? tr('Edit Citizen Service', 'नागरिक सेवा संपादित करा')
            : tr('Add Citizen Service', 'नवीन नागरिक सेवा जोडा')
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4 mt-4 text-xs">
          <BilingualField
            value={formData.title}
            onChange={(next) => setFormData((prev) => ({ ...prev, title: next }))}
            enLabel="Service Title (English)"
            mrLabel="सेवेचे नाव (मराठी)"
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
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    category: e.target.value as ServiceData['category'],
                  })
                }
                className={COMPACT_CONTROL_CLASS}
              >
                <option value="certificates">दाखले (Certificates)</option>
                <option value="revenue">कर आकारणी (Revenue & Tax)</option>
                <option value="water_sanitation">पाणीपुरवठा (Water & Sanitation)</option>
                <option value="noc">ना-हरकत प्रमाणपत्र (NOC)</option>
                <option value="social">सामाजिक (Social Welfare)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                {tr('Delivery Timeline (RTS)', 'सेवा कालावधी (RTS)')}
              </label>
              <input
                type="text"
                value={formData.processingTime || '3 Days'}
                onChange={(e) => setFormData({ ...formData, processingTime: e.target.value })}
                placeholder="3 Days / ७ दिवस"
                className={COMPACT_CONTROL_CLASS}
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                {tr('Statutory Fee', 'शासकीय शुल्क')}
              </label>
              <input
                type="text"
                value={formData.fees || 'Free'}
                onChange={(e) => setFormData({ ...formData, fees: e.target.value })}
                placeholder="₹20 or Free"
                className={COMPACT_CONTROL_CLASS}
              />
            </div>
          </div>

          <BilingualField
            type="textarea"
            rows={2}
            value={formData.description}
            onChange={(next) => setFormData((prev) => ({ ...prev, description: next }))}
            enLabel="Description (English)"
            mrLabel="वर्णन (मराठी)"
          />

          <DocumentChecklistField
            label={tr('Required Documents Checklist', 'आवश्यक कागदपत्रांची यादी')}
            documents={formData.requiredDocuments || []}
            onChange={(nextDocs) => setFormData({ ...formData, requiredDocuments: nextDocs })}
            placeholder={tr(
              'e.g. Hospital certificate, Tax clear receipt...',
              'उदा. दवाखान्याचा दाखला, घरपट्टी पावती...'
            )}
          />

          <ModalFooter
            onCancel={() => setModalOpen(false)}
            saving={saving}
            submitLabel={tr('Save Service', 'सेवा जतन करा')}
          />
        </form>
      </ModalDialog>
    </div>
  );
}

export default function ServicesAdminPage() {
  return (
    <ModuleGuard moduleKey="services">
      <ServicesAdminContent />
    </ModuleGuard>
  );
}

