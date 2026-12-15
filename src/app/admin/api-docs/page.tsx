'use client';

import React, { useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import {
  Code2,
  Copy,
  Check,
  ExternalLink,
  Terminal,
  Globe,
  Send,
  Sparkles,
} from 'lucide-react';

function ApiDocsContent() {
  const { activeWebsite, selectedSiteCode, tr } = useAdmin();
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const domain = activeWebsite?.domain || 'gpgankhaira.in';
  const siteCode = selectedSiteCode || 'gpgankhaira';

  const baseUrl =
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  const endpoints = [
    {
      title: tr(
        '1. Fetch Full Website Profile & All Published Sections',
        '१. संपूर्ण वेबसाइट माहिती व सर्व प्रकाशित विभाग मिळवा'
      ),
      method: 'GET',
      path: `/api/public/v1/content?site=${siteCode}&lang=mr`,
      desc: tr(
        'Retrieves website identity, logos, contact info, all page sections, notices, officials, schemes, services, and facilities. Returns both { en, mr } fields and a ready-to-use localized view for ?lang=mr or ?lang=en.',
        'वेबसाइटची ओळख, लोगो, संपर्क माहिती, सर्व पेज विभाग, सूचना, पदाधिकारी, योजना, सेवा आणि सुविधा मिळतात. यात { en, mr } सोबत ?lang=mr किंवा ?lang=en नुसार थेट भाषा-निवड डेटा (localized) देखील मिळतो.'
      ),
      snippet: `// Next.js / React Example (pass ?lang=mr or ?lang=en):
async function getGramPanchayatData(lang: 'mr' | 'en' = 'mr') {
  const res = await fetch(\`${baseUrl}/api/public/v1/content?site=${siteCode}&lang=\${lang}\`, {
    next: { revalidate: 60 } // Cache for 60 seconds
  });
  const data = await res.json();
  return data;
}

// Both bilingual objects AND single-language localized bundle are returned:
// const heroTitle = data.localized.sectionsByPage.home.hero.title; // string in selected lang
// const notices = data.localized.notices; // notices resolved to ?lang=mr|en
// const rawTitle = data.notices[0].title[lang]; // { en, mr } also available`,
    },
    {
      title: tr(
        '2. Fetch Specific Page Sections (e.g. Home, About)',
        '२. विशिष्ट पेजचे विभाग मिळवा (उदा. मुख्यपृष्ठ, आमच्याबद्दल)'
      ),
      method: 'GET',
      path: `/api/public/v1/content?site=${siteCode}&page=home`,
      desc: tr(
        'Filters sections to only the specified page slug (home, about, notices, schemes, services, gallery, facilities, contact).',
        'फक्त दिलेल्या पेज स्लगचे विभाग (home, about, notices, schemes, services, gallery, facilities, contact) फिल्टर करून देतो.'
      ),
      snippet: `// Fetch only About page sections:
const res = await fetch('${baseUrl}/api/public/v1/content?site=${siteCode}&page=about');
const { sections } = await res.json();
// Returns: history, geography, vision_mission, administrative_structure`,
    },
    {
      title: tr(
        '3. Submit Citizen Inquiries / Grievance Redressal',
        '३. नागरिक तक्रार किंवा चौकशी सबमिट करा'
      ),
      method: 'POST',
      path: `/api/public/v1/contact`,
      desc: tr(
        'Submit citizen complaint, suggestion, or request directly into the Gram Panchayat admin dashboard inbox.',
        'नागरिकाची तक्रार, सूचना किंवा विनंती थेट ग्रामपंचायत ॲडमिन डॅशबोर्डवर नोंदवते.'
      ),
      snippet: `// Contact / Grievance Form Submission:
await fetch('${baseUrl}/api/public/v1/contact', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    siteCode: '${siteCode}',
    citizenName: 'Kishore Sharma',
    mobile: '9876543210',
    email: 'citizen@gmail.com',
    wardNumber: '3',
    subject: 'Drinking water pipeline leakage',
    description: 'Near primary school water tap leaking continuously.',
    category: 'water'
  })
});`,
    },
    {
      title: tr(
        '4. Rengepar/D. Dedicated Public API (GET & POST)',
        '४. रेंगेपार/द. साठी स्वतंत्र पब्लिक API (GET व POST)'
      ),
      method: 'GET / POST',
      path: '/api/public/v1/rengepar',
      desc: tr(
        'Dedicated endpoints for Gram Panchayat Rengepar/D. Supports ?lang=mr|en, ?page=..., and ?resource=officials|notices|schemes|services|gallery|facilities|website|sections. Also available at /api/public/v1/rengepar-d and /api/rengepar.',
        'ग्रामपंचायत रेंगेपार/द. साठी थेट API. यात ?lang=mr|en, ?page=... आणि ?resource=... पर्याय उपलब्ध आहेत. /api/public/v1/rengepar-d व /api/rengepar वरही उपलब्ध.'
      ),
      snippet: `// Dedicated Rengepar/D. API (no ?site parameter required):
const res = await fetch('${baseUrl}/api/public/v1/rengepar?lang=mr');
const data = await res.json();

// Fetch single resource (e.g. officials or schemes):
const officialsRes = await fetch('${baseUrl}/api/public/v1/rengepar?resource=officials');

// Or configure NEXT_PUBLIC_GP_SITE_CODE=rengepar_d (or gprengepar) in gprengepar frontend:
// GET ${baseUrl}/api/public/v1/content?site=rengepar_d`,
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        badge={tr('SUPER ADMIN CONTROL', 'सुपर ॲडमिन नियंत्रण')}
        badgeTone="purple"
        title={tr('Headless Content API Documentation', 'हेडलेस कंटेंट API दस्तऐवज')}
        subtitle={tr(
          `How frontend developers of ${domain} and other Gram Panchayat websites fetch dynamic real-time data from this portal.`,
          `${domain} व इतर ग्रामपंचायत संकेतस्थळांसाठी या पोर्टलवरून थेट डेटा कसा मिळवावा याची तांत्रिक माहिती.`
        )}
      />

      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-700">
          <span className="font-bold text-slate-900">
            {tr('Active Website API Context:', 'सक्रिय वेबसाइट API संदर्भ:')}
          </span>{' '}
          <code className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200 font-mono font-bold">
            site={siteCode}
          </code>{' '}
          ({domain})
        </div>
        <span className="text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold px-2.5 py-0.5 rounded-full">
          {tr('CORS Enabled (*)', 'CORS सक्रिय (*)')}
        </span>
      </div>

      {/* Endpoints List */}
      <div className="space-y-6">
        {endpoints.map((ep, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
          >
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-900 text-sm">{ep.title}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{ep.desc}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-start sm:self-center max-w-full">
                <span className="text-xs font-black uppercase px-2.5 py-1 rounded-md bg-emerald-600 text-white font-mono shrink-0">
                  {ep.method}
                </span>
                <span className="text-xs font-mono text-slate-700 bg-slate-100 px-3 py-1 rounded-md border border-slate-200 break-all sm:truncate sm:max-w-xs">
                  {ep.path}
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-5 bg-slate-950 text-slate-100 font-mono text-xs relative overflow-x-auto">
              <button
                type="button"
                onClick={() => copyToClipboard(ep.snippet, idx)}
                className="sm:absolute sm:top-4 sm:right-4 mb-3 sm:mb-0 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors inline-flex items-center gap-1.5 text-xs font-sans"
              >
                {copiedIndex === idx ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">{tr('Copied!', 'कॉपी झाले!')}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{tr('Copy Code', 'कोड कॉपी करा')}</span>
                  </>
                )}
              </button>

              <pre className="sm:pr-24 leading-relaxed text-slate-300">{ep.snippet}</pre>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ApiDocsPage() {
  return (
    <ModuleGuard moduleKey="api_docs">
      <ApiDocsContent />
    </ModuleGuard>
  );
}

