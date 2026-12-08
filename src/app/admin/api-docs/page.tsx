'use client';

import React, { useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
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

export default function ApiDocsPage() {
  const { activeWebsite, selectedSiteCode } = useAdmin();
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
      title: '1. Fetch Full Website Profile & All Published Sections',
      method: 'GET',
      path: `/api/public/v1/content?site=${siteCode}`,
      desc: 'Retrieves website identity, logos, contact info, all page sections (Home, About, etc.), notices, officials, schemes, services, and facilities in one payload.',
      snippet: `// Next.js / React Example:
async function getGramPanchayatData() {
  const res = await fetch('${baseUrl}/api/public/v1/content?site=${siteCode}', {
    next: { revalidate: 60 } // Cache for 60 seconds
  });
  const data = await res.json();
  return data;
}

// Access sections by page and key:
// const hero = data.sectionsByPage.home.hero;
// const stats = data.sectionsByPage.home.stats.data.stats;
// const notices = data.notices;
// const officials = data.officials;`,
    },
    {
      title: '2. Fetch Specific Page Sections (e.g. Home, About)',
      method: 'GET',
      path: `/api/public/v1/content?site=${siteCode}&page=home`,
      desc: 'Filters sections to only the specified page slug (home, about, notices, schemes, services, gallery, facilities, contact).',
      snippet: `// Fetch only About page sections:
const res = await fetch('${baseUrl}/api/public/v1/content?site=${siteCode}&page=about');
const { sections } = await res.json();
// Returns: history, geography, vision_mission, administrative_structure`,
    },
    {
      title: '3. Submit Citizen Inquiries / Grievance Redressal',
      method: 'POST',
      path: `/api/public/v1/contact`,
      desc: 'Submit citizen complaint, suggestion, or request directly into the Gram Panchayat admin dashboard inbox.',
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
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <Code2 className="w-6 h-6 text-emerald-600" />
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">
            Headless Content API Documentation
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          How frontend developers of <strong className="text-slate-800">{domain}</strong> and other
          Gram Panchayat websites can fetch dynamic real-time data from this admin panel.
        </p>

        <div className="mt-4 p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between">
          <div className="text-xs text-emerald-900">
            <span className="font-bold">Active Website API Context:</span>{' '}
            <code className="bg-white px-2 py-0.5 rounded border border-emerald-300 font-mono font-bold">
              site={siteCode}
            </code>{' '}
            ({domain})
          </div>
          <span className="text-[11px] bg-emerald-600 text-white font-semibold px-2 py-0.5 rounded-full">
            CORS Enabled (*)
          </span>
        </div>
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

              <div className="flex items-center gap-2 self-start sm:self-center">
                <span className="text-xs font-black uppercase px-2.5 py-1 rounded-md bg-emerald-600 text-white font-mono">
                  {ep.method}
                </span>
                <span className="text-xs font-mono text-slate-700 bg-slate-100 px-3 py-1 rounded-md border border-slate-200 truncate max-w-xs">
                  {ep.path}
                </span>
              </div>
            </div>

            <div className="p-5 bg-slate-950 text-slate-100 font-mono text-xs relative overflow-x-auto">
              <button
                type="button"
                onClick={() => copyToClipboard(ep.snippet, idx)}
                className="absolute top-4 right-4 p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-sans"
              >
                {copiedIndex === idx ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>

              <pre className="pr-20 leading-relaxed text-slate-300">{ep.snippet}</pre>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

