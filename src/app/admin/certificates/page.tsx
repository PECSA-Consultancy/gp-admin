'use client';

import React, { useMemo, useState } from 'react';
import {
  Edit3,
  FileBadge,
  Plus,
  Printer,
  QrCode,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { useTenantCollection, getGpDisplayName } from '@/hooks/useTenantCollection';
import {
  EmptyStateCard,
  FIELD_CONTROL_CLASS,
  LoadingCard,
} from '@/components/ui/AdminPrimitives';
import { BilingualField } from '@/components/ui/BilingualField';
import { MediaUploadField } from '@/components/ui/MediaUploadField';
import { ModalDialog, ModalFooter } from '@/components/ui/ModalDialog';
import type { CertificateType, CitizenCertificateData } from '@/types';
import { formatIndianDate, pickText } from '@/components/housing/housingConstants';
import {
  CERT_TYPE_LABELS,
  CertificatePrintModal,
} from '@/components/erp/CertificatePrintModal';

function createEmptyCertificate(): CitizenCertificateData {
  return {
    siteCode: '',
    certificateNumber: '',
    certificateType: 'residence',
    issueDate: new Date().toISOString().split('T')[0],
    validUntil: '',
    propertyId: '',
    propertyNumber: '',
    wardNumber: 'Ward 1',
    applicantName: { en: '', mr: '' },
    fatherOrSpouseName: { en: '', mr: '' },
    purpose: { en: 'Educational / Government Work', mr: 'शैक्षणिक व शासकीय कामासाठी' },
    annualIncome: 0,
    aadhaarLast4: '',
    rationCardNo: '',
    noDuesVerified: false,
    photoUrl: '',
    officerName: '',
    verificationHash: '',
    status: 'issued',
    remarks: { en: '', mr: '' },
  };
}

function CertificatesWorkspace() {
  const { activeWebsite, selectedSiteCode, tr, isMr } = useAdmin();
  const gpDisplayName = getGpDisplayName(activeWebsite, selectedSiteCode, isMr);

  const {
    items: certificates,
    loading,
    reload,
    removeItem,
  } = useTenantCollection<CitizenCertificateData>({
    endpoint: 'certificates',
    dataKey: 'certificates',
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CitizenCertificateData | null>(null);
  const [formData, setFormData] = useState<CitizenCertificateData>(createEmptyCertificate);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [printCert, setPrintCert] = useState<CitizenCertificateData | null>(null);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return certificates.filter((c) => {
      if (typeFilter !== 'ALL' && c.certificateType !== typeFilter) return false;
      if (!q) return true;
      return [
        c.certificateNumber,
        c.verificationHash,
        c.applicantName?.en,
        c.applicantName?.mr,
        c.propertyNumber,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [certificates, searchTerm, typeFilter]);

  const openNew = () => {
    setErrorMsg(null);
    setEditing(null);
    setFormData({ ...createEmptyCertificate(), siteCode: selectedSiteCode });
    setModalOpen(true);
  };

  const openEdit = (item: CitizenCertificateData) => {
    setErrorMsg(null);
    setEditing(item);
    setFormData({ ...createEmptyCertificate(), ...item });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const url = editing?._id
        ? `/api/certificates/${editing._id}?siteCode=${encodeURIComponent(selectedSiteCode)}`
        : `/api/certificates?siteCode=${encodeURIComponent(selectedSiteCode)}`;
      const res = await fetch(url, {
        method: editing?._id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, siteCode: selectedSiteCode }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(json.error || tr('Failed to issue certificate', 'दाखला जतन करण्यात अडचण'));
        return;
      }
      setModalOpen(false);
      await reload();
    } catch (err) {
      console.error('Certificate save failed:', err);
      setErrorMsg(tr('Network or server error.', 'नेटवर्क त्रुटी.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className={printCert ? 'no-print space-y-6' : 'space-y-6'}>
        <PageHeader
          badge={tr('DIGITAL DAKHLA BUREAU', 'डिजिटल दाखले व प्रमाणपत्र कक्ष')}
          badgeTone="purple"
          title={tr('Digital Certificates Bureau', 'डिजिटल दाखले व ना-हरकत प्रमाणपत्रे')}
          subtitle={tr(
            `Issue Residence, Income, No-Dues, Water NOC & Construction NOC certificates for ${gpDisplayName}.`,
            `${gpDisplayName} साठी रहिवासी, उत्पन्न, थकबाकी नसल्याचे, नळ व बांधकाम ना-हरकत दाखले निर्गमित करा.`
          )}
          actions={
            <button
              type="button"
              onClick={openNew}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{tr('Issue New Certificate', 'नवीन दाखला तयार करा')}</span>
            </button>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <span className="text-xs font-semibold text-slate-500">
              {tr('Total Issued', 'एकूण दाखले')}
            </span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{certificates.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <span className="text-xs font-semibold text-slate-500">
              {tr('Residence / Income', 'रहिवासी / उत्पन्न')}
            </span>
            <p className="text-2xl font-extrabold text-purple-700 mt-1">
              {
                certificates.filter(
                  (c) => c.certificateType === 'residence' || c.certificateType === 'income'
                ).length
              }
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <span className="text-xs font-semibold text-slate-500">
              {tr('No Dues & Water NOC', 'ना-हरकत प्रमाणपत्रे')}
            </span>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1">
              {
                certificates.filter(
                  (c) =>
                    c.certificateType === 'no_dues' ||
                    c.certificateType === 'water_noc' ||
                    c.certificateType === 'construction_noc'
                ).length
              }
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <span className="text-xs font-semibold text-slate-500">
              {tr('Active Status', 'वैध दाखले')}
            </span>
            <p className="text-2xl font-extrabold text-blue-700 mt-1">
              {certificates.filter((c) => c.status === 'issued').length}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={tr(
                'Search by certificate no., applicant name, or verification hash...',
                'दाखला क्र., अर्जदाराचे नाव किंवा पडताळणी कोड ने शोधा...'
              )}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700"
          >
            <option value="ALL">{tr('All Certificate Types', 'सर्व दाखले प्रकार')}</option>
            {(Object.keys(CERT_TYPE_LABELS) as CertificateType[]).map((k) => (
              <option key={k} value={k}>
                {pickText(CERT_TYPE_LABELS[k], isMr)}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <LoadingCard message={tr('Loading certificates...', 'दाखले लोड होत आहेत...')} />
        ) : filtered.length === 0 ? (
          <EmptyStateCard
            icon={<FileBadge className="w-10 h-10" />}
            title={tr('No certificates issued yet', 'अद्याप कोणताही दाखला तयार केलेला नाही')}
            subtitle={tr(
              'Click "Issue New Certificate" to generate an A4 bilingual Gram Panchayat certificate with QR verification.',
              'अधिकृत A4 द्विभाषिक ग्रामपंचायत दाखला तयार करण्यासाठी "नवीन दाखला तयार करा" वर क्लिक करा.'
            )}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filtered.map((cert) => (
              <div
                key={cert._id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-extrabold text-purple-700">
                      {cert.certificateNumber} &bull; {formatIndianDate(cert.issueDate)}
                    </span>
                    <h3 className="font-bold text-sm text-slate-900 mt-0.5">
                      {pickText(cert.applicantName, isMr)}
                    </h3>
                    <p className="text-xs font-semibold text-slate-600">
                      {pickText(CERT_TYPE_LABELS[cert.certificateType], isMr)}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${
                      cert.status === 'issued'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {cert.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                    <QrCode className="w-3.5 h-3.5 text-purple-600" /> {cert.verificationHash}
                  </span>
                  {cert.propertyNumber && (
                    <span>
                      House #{cert.propertyNumber} ({cert.wardNumber})
                    </span>
                  )}
                  {cert.noDuesVerified && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" /> No Dues
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setPrintCert(cert)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" /> {tr('Print A4', 'प्रिंट A4')}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(cert)}
                    className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void removeItem(
                        cert._id,
                        tr(
                          `Delete certificate ${cert.certificateNumber}?`,
                          `दाखला ${cert.certificateNumber} हटवायचा का?`
                        )
                      )
                    }
                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ModalDialog
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        busy={saving}
        maxWidthClass="max-w-2xl"
        icon={<FileBadge className="w-5 h-5 text-purple-600 shrink-0" />}
        title={
          editing
            ? tr('Edit Certificate Record', 'दाखला संपादित करा')
            : tr('Issue Digital Certificate', 'नवीन डिजिटल दाखला तयार करा')
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {tr('Certificate Type', 'दाखल्याचा प्रकार')}
              </label>
              <select
                value={formData.certificateType}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    certificateType: e.target.value as CertificateType,
                  })
                }
                className={FIELD_CONTROL_CLASS}
              >
                {(Object.keys(CERT_TYPE_LABELS) as CertificateType[]).map((k) => (
                  <option key={k} value={k}>
                    {pickText(CERT_TYPE_LABELS[k], isMr)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {tr('Issue Date', 'निर्गमन दिनांक')}
              </label>
              <input
                type="date"
                required
                value={formData.issueDate}
                onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {tr('Certificate No.', 'दाखला क्र.')}
              </label>
              <input
                type="text"
                value={formData.certificateNumber}
                onChange={(e) => setFormData({ ...formData, certificateNumber: e.target.value })}
                placeholder="Auto CERT-2026-..."
                className={FIELD_CONTROL_CLASS}
              />
            </div>
          </div>

          <BilingualField
            requiredEn={!isMr}
            requiredMr={isMr}
            value={formData.applicantName}
            onChange={(next) => setFormData((prev) => ({ ...prev, applicantName: next }))}
            enLabel="Applicant Full Name (EN)"
            mrLabel="अर्जदाराचे पूर्ण नाव (मराठी)"
            enPlaceholder="e.g. Rajesh Deshmukh"
            mrPlaceholder="उदा. राजेश देशमुख"
          />

          <BilingualField
            value={formData.fatherOrSpouseName}
            onChange={(next) => setFormData((prev) => ({ ...prev, fatherOrSpouseName: next }))}
            enLabel="Father / Spouse Name (EN)"
            mrLabel="वडिलांचे / पतीचे नाव (MR)"
            enPlaceholder="Optional"
            mrPlaceholder="ऐच्छिक"
          />

          <BilingualField
            value={formData.purpose}
            onChange={(next) => setFormData((prev) => ({ ...prev, purpose: next }))}
            enLabel="Purpose (EN)"
            mrLabel="दाखल्याचे कारण / प्रयोजन (MR)"
            enPlaceholder="e.g. Bank / College / Electricity"
            mrPlaceholder="उदा. शैक्षणिक / बँक / वीज जोडणी"
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {tr('House No.', 'घर क्र.')}
              </label>
              <input
                type="text"
                value={formData.propertyNumber || ''}
                onChange={(e) => setFormData({ ...formData, propertyNumber: e.target.value })}
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {tr('Ward', 'प्रभाग')}
              </label>
              <input
                type="text"
                value={formData.wardNumber || ''}
                onChange={(e) => setFormData({ ...formData, wardNumber: e.target.value })}
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {tr('Aadhaar Last 4', 'आधार शेवटचे ४ अंक')}
              </label>
              <input
                type="text"
                maxLength={4}
                value={formData.aadhaarLast4 || ''}
                onChange={(e) => setFormData({ ...formData, aadhaarLast4: e.target.value })}
                placeholder="1234"
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {tr('Annual Income ₹', 'वार्षिक उत्पन्न ₹')}
              </label>
              <input
                type="number"
                min={0}
                value={formData.annualIncome || ''}
                onChange={(e) =>
                  setFormData({ ...formData, annualIncome: Number(e.target.value) || 0 })
                }
                className={FIELD_CONTROL_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {tr('Issuing Officer', 'जारी करणारा अधिकारी')}
                </label>
                <input
                  type="text"
                  value={formData.officerName || ''}
                  onChange={(e) => setFormData({ ...formData, officerName: e.target.value })}
                  placeholder="Gramsevak / VDO"
                  className={FIELD_CONTROL_CLASS}
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.noDuesVerified || false}
                  onChange={(e) =>
                    setFormData({ ...formData, noDuesVerified: e.target.checked })
                  }
                />
                <span>{tr('Mark Tax No-Dues Verified', 'थकबाकी नसल्याचे प्रमाणित करा')}</span>
              </label>
            </div>

            <MediaUploadField
              label={tr('Applicant Photo (Optional)', 'अर्जदार फोटो (ऐच्छिक)')}
              value={formData.photoUrl || ''}
              onChange={(nextUrl) => setFormData({ ...formData, photoUrl: nextUrl })}
              siteCode={selectedSiteCode}
              previewMode="avatar"
              uploadOnly
              uploadLabelEn="Upload Photo"
              uploadLabelMr="फोटो अपलोड"
            />
          </div>

          <ModalFooter
            onCancel={() => setModalOpen(false)}
            saving={saving}
            submitLabel={tr('Save & Issue Certificate', 'दाखला जतन व निर्गमित करा')}
          />
        </form>
      </ModalDialog>

      <CertificatePrintModal
        certificate={printCert}
        website={activeWebsite}
        onClose={() => setPrintCert(null)}
      />
    </div>
  );
}

export default function CertificatesModulePage() {
  return (
    <ModuleGuard moduleKey="certificates">
      <CertificatesWorkspace />
    </ModuleGuard>
  );
}
