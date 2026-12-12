'use client';

import React from 'react';
import Link from 'next/link';
import { useAdmin } from '@/context/AdminContext';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { ReceiptIndianRupee, Calculator, FileSpreadsheet, QrCode, ArrowLeft } from 'lucide-react';

export default function TaxCollectorModulePage() {
  const { activeWebsite, selectedSiteCode, tr, isMr } = useAdmin();
  const gpDisplayName = isMr
    ? activeWebsite?.marathiName || activeWebsite?.name || selectedSiteCode
    : activeWebsite?.name || selectedSiteCode;

  const capabilities = [
    {
      title: tr('Property Register & Assessment', 'मालमत्ता नोंदवही व कर आकारणी'),
      desc: tr(
        'Ward-wise residential, commercial, and industrial property records with FY demand rules.',
        'प्रभागनिहाय निवासी, व्यावसायिक आणि औद्योगिक मालमत्तांच्या नोंदी व आर्थिक वर्ष कर नियम.'
      ),
      icon: QrCode,
    },
    {
      title: tr('Tax Auto-Calculator', 'स्वयंचलित कर गणना'),
      desc: tr(
        'Live estimation for House Tax, Street Lighting (12%), Arogya Cleanliness (8%), and Water utility.',
        'घरपट्टी, दिवाबत्ती कर (१२%), आरोग्य व स्वच्छता कर (८%) आणि पाणीपट्टीची अचूक गणना.'
      ),
      icon: Calculator,
    },
    {
      title: tr('Receipt Ledger & DCB Register', 'पावती नोंदवही व DCB रजिस्टर'),
      desc: tr(
        'Digital stamp receipts, UPI simulation, and statutory Demand-Collection-Balance (DCB) exports.',
        'डिजिटल शिक्का असलेल्या पावत्या, UPI पेमेंट व शासकीय मागणी-वसुली-थकबाकी (DCB) अहवाल.'
      ),
      icon: FileSpreadsheet,
    },
  ];

  return (
    <ModuleGuard moduleKey="tax_collector">
      <div className="space-y-6">
        <PageHeader
          badge={tr('MODULE 2: PROPERTY TAX & DCB', 'विभाग २: मालमत्ता कर व वसुली')}
          badgeTone="emerald"
          title={tr('Property Tax Collector Workspace', 'मालमत्ता कर वसुली कार्यक्षेत्र')}
          subtitle={tr(
            `Tax Collector module access is active for ${gpDisplayName}.`,
            `${gpDisplayName} साठी कर वसुली विभाग सक्रिय आहे.`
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

        <div className="bg-linear-to-r from-emerald-700 to-teal-900 rounded-2xl p-6 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold uppercase tracking-wider">
              <ReceiptIndianRupee className="w-3.5 h-3.5" />
              {tr('Module Permission Active', 'विभागीय अधिकार सक्रिय')}
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold">
              {tr(
                'Property Tax & Collection Module (Phase 2 ERP)',
                'मालमत्ता कर व वसुली प्रणाली (टप्पा २ ERP)'
              )}
            </h2>
            <p className="text-xs text-emerald-100 max-w-2xl">
              {tr(
                'Your account has been granted Tax Collector module access by Super Admin. Website Admin features are live now; Property Tax & DCB ledger schemas can be activated here next.',
                'सुपर ॲडमिनकडून तुमच्या खात्याला कर वसुली विभागाचा प्रवेश दिला आहे. पुढील टप्प्यात मालमत्ता कर व DCB खातेवही येथे कार्यान्वित केली जाईल.'
              )}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {capabilities.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-2.5"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">{cap.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{cap.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </ModuleGuard>
  );
}
