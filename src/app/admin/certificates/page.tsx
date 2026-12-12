'use client';

import React from 'react';
import Link from 'next/link';
import { useAdmin } from '@/context/AdminContext';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { FileBadge, Printer, QrCode, ShieldCheck, ArrowLeft } from 'lucide-react';

export default function CertificatesModulePage() {
  const { activeWebsite, selectedSiteCode, tr, isMr } = useAdmin();
  const gpDisplayName = isMr
    ? activeWebsite?.marathiName || activeWebsite?.name || selectedSiteCode
    : activeWebsite?.name || selectedSiteCode;

  const certificateTypes = [
    {
      name: tr('Namuna 8 (Property Extract)', 'नमुना ८ (मालमत्ता उतारा)'),
      desc: tr(
        'Property assessment extract with sq.ft & sq.m table',
        'चौ.फूट व चौ.मी. क्षेत्रफळासह अधिकृत मालमत्ता कर आकारणी उतारा'
      ),
    },
    {
      name: tr('Namuna 9 (Demand Extract)', 'नमुना ९ (मागणी उतारा)'),
      desc: tr(
        'Official annual tax assessment register extract',
        'अधिकृत वार्षिक कर आकारणी व मागणी नोंदवही उतारा'
      ),
    },
    {
      name: tr('Residence & Income Certificates', 'रहिवासी व उत्पन्नाचा दाखला'),
      desc: tr(
        'A4 Government of Maharashtra printable templates',
        'महाराष्ट्र शासन मानकांनुसार A4 प्रिंट करण्यायोग्य नमुने'
      ),
    },
    {
      name: tr('No Dues / Water Connection NOC', 'थकबाकी नसल्याचे व नळ जोडणी ना-हरकत प्रमाणपत्र'),
      desc: tr(
        'Verified QR seal and Gram Panchayat officer sign block',
        'पडताळलेला QR कोड शिक्का व ग्रामपंचायत अधिकाऱ्यांच्या स्वाक्षरीसह'
      ),
    },
  ];

  return (
    <ModuleGuard moduleKey="certificates">
      <div className="space-y-6">
        <PageHeader
          badge={tr('MODULE 3: DIGITAL CERTIFICATES BUREAU', 'विभाग ३: डिजिटल दाखले कक्ष')}
          badgeTone="purple"
          title={tr('Digital Certificates & Dakhla Bureau', 'डिजिटल दाखले व प्रमाणपत्रे')}
          subtitle={tr(
            `Certificate module access is active for ${gpDisplayName}.`,
            `${gpDisplayName} साठी डिजिटल दाखले विभाग सक्रिय आहे.`
          )}
          actions={
            <Link
              href="/admin"
              className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{tr('Control Dashboard', 'मुख्य डॅशबोर्ड')}</span>
            </Link>
          }
        />

        <div className="bg-linear-to-r from-purple-700 to-indigo-900 rounded-2xl p-6 text-white shadow-md space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold uppercase tracking-wider">
            <FileBadge className="w-3.5 h-3.5" />
            {tr('Module Permission Active', 'विभागीय अधिकार सक्रिय')}
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold">
            {tr(
              'Dakhla & Printable Certificates Bureau (Phase 2 ERP)',
              'ऑनलाईन दाखले व प्रिंट कक्ष (टप्पा २ ERP)'
            )}
          </h2>
          <p className="text-xs text-purple-100 max-w-2xl">
            {tr(
              'Super Admin has enabled Digital Certificates access for this user. Official A4 printable certificate generators (Namuna 8/9, Residence, No Dues) will connect here.',
              'सुपर ॲडमिनने तुमच्या खात्यासाठी डिजिटल दाखले विभाग सक्रिय केला आहे. नमुना ८/९, रहिवासी व ना-हरकत दाखले निर्मिती सुविधा येथे उपलब्ध होईल.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {certificateTypes.map((c) => (
            <div
              key={c.name}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex items-start gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 flex items-center justify-center shrink-0">
                <Printer className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">{c.name}</h3>
                <p className="text-xs text-slate-500 mt-1">{c.desc}</p>
                <div className="flex items-center gap-3 mt-2.5 text-[11px] font-semibold text-purple-700">
                  <span className="inline-flex items-center gap-1">
                    <QrCode className="w-3.5 h-3.5" /> {tr('QR Seal Ready', 'QR शिक्का सज्ज')}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> {tr('Official Stamp', 'अधिकृत मोहोर')}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ModuleGuard>
  );
}
