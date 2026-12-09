'use client';

import React, { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAdmin } from '@/context/AdminContext';
import { PageSectionData, PageSlug } from '@/types';
import {
  Layers,
  Save,
  Eye,
  EyeOff,
  PlusCircle,
  Trash2,
  Check,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Sparkles,
  RefreshCw,
  ExternalLink,
  Sliders,
  AlertCircle,
  Languages,
} from 'lucide-react';

interface PageTab {
  slug: PageSlug;
  label: string;
  marathiLabel: string;
  description: string;
}

const PAGE_TABS: PageTab[] = [
  { slug: 'home', label: 'Home Page', marathiLabel: 'मुख्यपृष्ठ', description: 'Hero banner, stats counter, leadership message, quick services, ticker' },
  { slug: 'about', label: 'About Us', marathiLabel: 'आमच्याबद्दल', description: 'Historical heritage, geography, vision & mission 2030, committee structure' },
  { slug: 'notices', label: 'Notices & Circulars', marathiLabel: 'सूचना व निविदा', description: 'Official announcements page header, gazette archives and guidelines' },
  { slug: 'schemes', label: 'Welfare Schemes', marathiLabel: 'शासकीय योजना', description: 'Government schemes overview, application criteria and helpdesk banner' },
  { slug: 'services', label: 'Citizen Services', marathiLabel: 'नागरिक सेवा', description: 'Citizen portal header, RTS Citizen Charter delivery timelines' },
  { slug: 'gallery', label: 'Photo Gallery', marathiLabel: 'चित्र दालन', description: 'Photo albums header, event tags and festival descriptions' },
  { slug: 'facilities', label: 'Facilities & Assets', marathiLabel: 'सार्वजनिक सुविधा', description: 'Village infrastructure header and amenities overview' },
  { slug: 'contact', label: 'Contact & Grievances', marathiLabel: 'संपर्क व तक्रार', description: 'Office location details, timings, helpline numbers, map embed' },
  { slug: 'header_footer', label: 'Header & Footer', marathiLabel: 'हेडर व फूटर', description: 'Emblem, logo, toll-free helpline, official titles, copyright' },
];

function PageStudioContent() {
  const { selectedSiteCode, activeWebsite, languagePreview } = useAdmin();
  const searchParams = useSearchParams();
  const initialPage = (searchParams.get('page') as PageSlug) || 'home';

  const [activeTab, setActiveTab] = useState<PageSlug>(initialPage);
  const [sections, setSections] = useState<PageSectionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'editor' | 'live'>('editor');

  // Load sections for current website & tab
  const fetchSections = async () => {
    if (!selectedSiteCode) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/sections?siteCode=${selectedSiteCode}&page=${activeTab}`);
      if (res.ok) {
        const data = await res.json();
        setSections(data.sections || []);
        if (data.sections?.length > 0 && !expandedSection) {
          setExpandedSection(data.sections[0]._id || null);
        }
      }
    } catch (e) {
      console.error('Failed to fetch sections:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
  }, [selectedSiteCode, activeTab]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Update in-memory section state
  const handleFieldChange = (sectionId: string, path: string[], value: any) => {
    setSections((prev) =>
      prev.map((sec) => {
        if (sec._id !== sectionId) return sec;
        const updated = JSON.parse(JSON.stringify(sec));

        let curr = updated;
        for (let i = 0; i < path.length - 1; i++) {
          if (!curr[path[i]]) curr[path[i]] = {};
          curr = curr[path[i]];
        }
        curr[path[path.length - 1]] = value;
        return updated;
      })
    );
  };

  // Save specific section to DB
  const handleSaveSection = async (section: PageSectionData) => {
    if (!section._id) return;
    setSavingId(section._id);
    try {
      const res = await fetch(`/api/sections/${section._id}?siteCode=${selectedSiteCode}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(section),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to update section');
      }

      showToast(`Saved "${section.name}" successfully!`);
    } catch (err: any) {
      alert(`Error saving section: ${err.message}`);
    } finally {
      setSavingId(null);
    }
  };

  // Toggle visibility
  const handleToggleVisibility = async (section: PageSectionData) => {
    const newVisibility = !section.isVisible;
    handleFieldChange(section._id!, ['isVisible'], newVisibility);
    try {
      await fetch(`/api/sections/${section._id}?siteCode=${selectedSiteCode}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...section, isVisible: newVisibility }),
      });
      showToast(newVisibility ? 'Section made visible' : 'Section hidden from public website');
    } catch (e) {
      console.error(e);
    }
  };

  // Add custom section
  const handleAddCustomSection = async () => {
    const name = prompt('Enter a name for the new custom section (e.g. Village Tourism, Tree Plantation):');
    if (!name) return;

    const sectionKey = name.toLowerCase().replace(/[^a-z0-9]/g, '_');
    try {
      const res = await fetch(`/api/sections?siteCode=${selectedSiteCode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          page: activeTab,
          sectionKey,
          name,
          title: { en: name, mr: name },
          subtitle: { en: '', mr: '' },
          content: { en: '', mr: '' },
          order: sections.length + 1,
          isVisible: true,
        }),
      });

      if (res.ok) {
        showToast('New section added!');
        fetchSections();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const currentTabInfo = PAGE_TABS.find((t) => t.slug === activeTab);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-700 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-sm font-medium animate-in slide-in-from-bottom duration-200">
          <Check className="w-4 h-4 text-emerald-200" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              Page & Section Studio
            </h1>
            <span className="text-xs bg-emerald-100 text-emerald-800 font-semibold px-2.5 py-0.5 rounded-full border border-emerald-300">
              Live CMS
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Editing website:{' '}
            <strong className="text-slate-800">{activeWebsite?.name}</strong>{' '}
            ({activeWebsite?.domain}) &bull; Every section has bilingual English & Marathi fields.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewMode(previewMode === 'editor' ? 'live' : 'editor')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all border ${
              previewMode === 'live'
                ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>{previewMode === 'live' ? 'Hide Live Preview' : 'Split Live Preview'}</span>
          </button>

          <button
            type="button"
            onClick={handleAddCustomSection}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Custom Section</span>
          </button>
        </div>
      </div>

      {/* Page Tabs Navigation */}
      <div className="bg-white rounded-xl border border-slate-200 p-1.5 shadow-xs overflow-x-auto">
        <div className="flex space-x-1 min-w-max">
          {PAGE_TABS.map((tab) => {
            const isActive = activeTab === tab.slug;
            return (
              <button
                key={tab.slug}
                type="button"
                onClick={() => {
                  setActiveTab(tab.slug);
                  setExpandedSection(null);
                }}
                className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex flex-col items-center gap-0.5 ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`text-[10px] font-normal ${isActive ? 'text-emerald-100' : 'text-slate-400'}`}>
                  {tab.marathiLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Page Info Banner */}
      <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-emerald-950">
            {currentTabInfo?.label} ({currentTabInfo?.marathiLabel}) &mdash; {sections.length} Configured Sections
          </h2>
          <p className="text-xs text-emerald-800 mt-0.5">{currentTabInfo?.description}</p>
        </div>
        <span className="text-xs font-semibold text-emerald-700 bg-white px-2.5 py-1 rounded-md border border-emerald-200">
          Page: /{activeTab}
        </span>
      </div>

      {/* Main Studio Workspace (Split or Full) */}
      <div className={`grid gap-6 ${previewMode === 'live' ? 'lg:grid-cols-2' : 'grid-cols-1'}`}>
        {/* Left Column: Sections List & Rich Editors */}
        <div className="space-y-4">
          {loading ? (
            <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
              <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin mx-auto mb-2" />
              <p className="text-xs text-slate-500 font-medium">Loading page sections...</p>
            </div>
          ) : sections.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300">
              <Layers className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-700">No sections found for this page</p>
              <p className="text-xs text-slate-400 mt-1">
                Click &quot;Add Custom Section&quot; above to create the first section on this page.
              </p>
            </div>
          ) : (
            sections.map((section, index) => {
              const isExpanded = expandedSection === section._id;
              const isSaving = savingId === section._id;

              return (
                <div
                  key={section._id || index}
                  className={`bg-white rounded-xl border transition-all ${
                    isExpanded
                      ? 'border-emerald-500 shadow-md ring-1 ring-emerald-500/20'
                      : 'border-slate-200 hover:border-slate-300 shadow-xs'
                  }`}
                >
                  {/* Section Accordion Header */}
                  <div className="p-4 sm:p-5 flex items-center justify-between cursor-pointer select-none"
                    onClick={() => setExpandedSection(isExpanded ? null : section._id || null)}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 font-bold text-xs flex items-center justify-center shrink-0">
                        {section.order || index + 1}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900 text-sm truncate">
                            {section.name}
                          </h3>
                          <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded border border-slate-200">
                            {section.sectionKey}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {section.title?.en || section.title?.mr || 'Untitled Section'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {/* Visibility Pill */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleVisibility(section);
                        }}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 transition-colors ${
                          section.isVisible
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        {section.isVisible ? (
                          <>
                            <Eye className="w-3 h-3 text-emerald-600" />
                            <span>Visible</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3 h-3 text-slate-400" />
                            <span>Hidden</span>
                          </>
                        )}
                      </button>

                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </div>

                  {/* Expanded Section Editor */}
                  {isExpanded && (
                    <div className="border-t border-slate-100 p-5 space-y-5 bg-slate-50/50 rounded-b-xl">
                      {/* Section Display Name & Order */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                            Section Admin Name
                          </label>
                          <input
                            type="text"
                            value={section.name}
                            onChange={(e) =>
                              handleFieldChange(section._id!, ['name'], e.target.value)
                            }
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                            Display Order Position
                          </label>
                          <input
                            type="number"
                            value={section.order}
                            onChange={(e) =>
                              handleFieldChange(section._id!, ['order'], parseInt(e.target.value) || 0)
                            }
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      </div>

                      {/* Bilingual Title */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-white rounded-xl border border-slate-200">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                              Section Title (English)
                            </label>
                            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded">
                              EN
                            </span>
                          </div>
                          <input
                            type="text"
                            value={section.title?.en || ''}
                            onChange={(e) =>
                              handleFieldChange(section._id!, ['title', 'en'], e.target.value)
                            }
                            placeholder="e.g. Welcome to Digital Gram Panchayat"
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                              शीर्षक (मराठी)
                            </label>
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">
                              MR
                            </span>
                          </div>
                          <input
                            type="text"
                            value={section.title?.mr || ''}
                            onChange={(e) =>
                              handleFieldChange(section._id!, ['title', 'mr'], e.target.value)
                            }
                            placeholder="उदा. डिजिटल ग्रामपंचायत मध्ये आपले स्वागत आहे"
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 font-medium"
                          />
                        </div>
                      </div>

                      {/* Bilingual Subtitle */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-white rounded-xl border border-slate-200">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                              Subtitle / Tagline (English)
                            </label>
                            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded">
                              EN
                            </span>
                          </div>
                          <input
                            type="text"
                            value={section.subtitle?.en || ''}
                            onChange={(e) =>
                              handleFieldChange(section._id!, ['subtitle', 'en'], e.target.value)
                            }
                            placeholder="e.g. Transparent rural governance and public welfare"
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                              उपशीर्षक / ब्रीदवाक्य (मराठी)
                            </label>
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">
                              MR
                            </span>
                          </div>
                          <input
                            type="text"
                            value={section.subtitle?.mr || ''}
                            onChange={(e) =>
                              handleFieldChange(section._id!, ['subtitle', 'mr'], e.target.value)
                            }
                            placeholder="उदा. पारदर्शक कारभार आणि गतिमान विकास"
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 font-medium"
                          />
                        </div>
                      </div>

                      {/* Bilingual Content / Paragraphs */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-white rounded-xl border border-slate-200">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                              Full Section Content / Paragraphs (English)
                            </label>
                            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded">
                              EN
                            </span>
                          </div>
                          <textarea
                            rows={4}
                            value={section.content?.en || ''}
                            onChange={(e) =>
                              handleFieldChange(section._id!, ['content', 'en'], e.target.value)
                            }
                            placeholder="Detailed text, paragraph descriptions, history, or policies..."
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                              सविस्तर मजकूर / माहिती (मराठी)
                            </label>
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">
                              MR
                            </span>
                          </div>
                          <textarea
                            rows={4}
                            value={section.content?.mr || ''}
                            onChange={(e) =>
                              handleFieldChange(section._id!, ['content', 'mr'], e.target.value)
                            }
                            placeholder="गावाची सविस्तर माहिती, इतिहास, उद्दिष्टे किंवा सूचना..."
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 font-medium"
                          />
                        </div>
                      </div>

                      {/* Media (Image / Banner) */}
                      <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-3">
                        <div className="flex items-center gap-2">
                          <ImageIcon className="w-4 h-4 text-emerald-600" />
                          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                            Section Media / Image Banner
                          </label>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                          <div className="sm:col-span-2">
                            <input
                              type="text"
                              value={section.media?.[0]?.url || ''}
                              onChange={(e) => {
                                const currentMedia = section.media || [];
                                const first = currentMedia[0] || { type: 'image', url: '' };
                                handleFieldChange(section._id!, ['media'], [{ ...first, url: e.target.value }]);
                              }}
                              placeholder="Image URL (e.g. https://images.unsplash.com/...)"
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500"
                            />
                            <p className="text-[11px] text-slate-400 mt-1">
                              Supports Unsplash images, CDN URLs, or local media uploads.
                            </p>
                          </div>
                          {section.media?.[0]?.url && (
                            <div className="relative h-20 w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                              <img
                                src={section.media[0].url}
                                alt="Preview"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Specialized Data Editors Based on Section Type */}
                      {section.sectionKey === 'hero' && (
                        <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-3">
                          <div className="flex items-center gap-1.5 font-bold text-xs text-amber-900 uppercase tracking-wider">
                            <Sparkles className="w-4 h-4 text-amber-600" />
                            Hero CTA Buttons & Slogan Badge
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div>
                              <label className="font-semibold text-slate-700 block mb-1">
                                Primary Button Text (EN / MR)
                              </label>
                              <div className="grid grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  value={section.data?.primaryBtnText?.en || ''}
                                  onChange={(e) =>
                                    handleFieldChange(section._id!, ['data', 'primaryBtnText', 'en'], e.target.value)
                                  }
                                  placeholder="EN: Citizen Services"
                                  className="p-2 bg-white border border-slate-300 rounded text-xs"
                                />
                                <input
                                  type="text"
                                  value={section.data?.primaryBtnText?.mr || ''}
                                  onChange={(e) =>
                                    handleFieldChange(section._id!, ['data', 'primaryBtnText', 'mr'], e.target.value)
                                  }
                                  placeholder="MR: नागरिक सेवा"
                                  className="p-2 bg-white border border-slate-300 rounded text-xs"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="font-semibold text-slate-700 block mb-1">
                                Primary Button Link URL
                              </label>
                              <input
                                type="text"
                                value={section.data?.primaryBtnLink || '/services'}
                                onChange={(e) =>
                                  handleFieldChange(section._id!, ['data', 'primaryBtnLink'], e.target.value)
                                }
                                placeholder="/services"
                                className="w-full p-2 bg-white border border-slate-300 rounded text-xs"
                              />
                            </div>

                            <div className="sm:col-span-2">
                              <label className="font-semibold text-slate-700 block mb-1">
                                Slogan Pill Badge (e.g. ISO 9001:2015 Certified)
                              </label>
                              <div className="grid grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  value={section.data?.badgeText?.en || ''}
                                  onChange={(e) =>
                                    handleFieldChange(section._id!, ['data', 'badgeText', 'en'], e.target.value)
                                  }
                                  placeholder="EN: ISO Certified"
                                  className="p-2 bg-white border border-slate-300 rounded text-xs"
                                />
                                <input
                                  type="text"
                                  value={section.data?.badgeText?.mr || ''}
                                  onChange={(e) =>
                                    handleFieldChange(section._id!, ['data', 'badgeText', 'mr'], e.target.value)
                                  }
                                  placeholder="MR: आयएसओ मानांकित"
                                  className="p-2 bg-white border border-slate-300 rounded text-xs"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* If Stats section: Display each metric counter editor */}
                      {section.sectionKey === 'stats' && section.data?.stats && (
                        <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-3">
                          <div className="flex items-center gap-1.5 font-bold text-xs text-emerald-950 uppercase tracking-wider">
                            <Sliders className="w-4 h-4 text-emerald-600" />
                            Village Statistics Counters (Area, Population, Families, Literacy)
                          </div>

                          <div className="space-y-2">
                            {(section.data?.stats || []).map((st: any, sIdx: number) => (
                              <div key={st.key || sIdx} className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white p-2.5 rounded-lg border border-emerald-100 text-xs">
                                <div>
                                  <label className="text-[10px] text-slate-400 uppercase font-semibold">Label (MR)</label>
                                  <input
                                    type="text"
                                    value={st.label?.mr || ''}
                                    onChange={(e) => {
                                      const currentStats = section.data?.stats || [];
                                      const updatedStats = [...currentStats];
                                      updatedStats[sIdx] = { ...st, label: { ...st.label, mr: e.target.value } };
                                      handleFieldChange(section._id!, ['data', 'stats'], updatedStats);
                                    }}
                                    className="w-full p-1 border border-slate-200 rounded font-medium"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] text-slate-400 uppercase font-semibold">Label (EN)</label>
                                  <input
                                    type="text"
                                    value={st.label?.en || ''}
                                    onChange={(e) => {
                                      const currentStats = section.data?.stats || [];
                                      const updatedStats = [...currentStats];
                                      updatedStats[sIdx] = { ...st, label: { ...st.label, en: e.target.value } };
                                      handleFieldChange(section._id!, ['data', 'stats'], updatedStats);
                                    }}
                                    className="w-full p-1 border border-slate-200 rounded"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] text-slate-400 uppercase font-semibold">Value</label>
                                  <input
                                    type="text"
                                    value={st.value || ''}
                                    onChange={(e) => {
                                      const currentStats = section.data?.stats || [];
                                      const updatedStats = [...currentStats];
                                      updatedStats[sIdx] = { ...st, value: e.target.value };
                                      handleFieldChange(section._id!, ['data', 'stats'], updatedStats);
                                    }}
                                    className="w-full p-1 border border-slate-200 rounded font-bold text-emerald-700"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] text-slate-400 uppercase font-semibold">Unit (MR / EN)</label>
                                  <input
                                    type="text"
                                    value={st.unit?.mr || st.unit?.en || ''}
                                    onChange={(e) => {
                                      const currentStats = section.data?.stats || [];
                                      const updatedStats = [...currentStats];
                                      updatedStats[sIdx] = { ...st, unit: { mr: e.target.value, en: e.target.value } };
                                      handleFieldChange(section._id!, ['data', 'stats'], updatedStats);
                                    }}
                                    className="w-full p-1 border border-slate-200 rounded"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Leadership Desk section editor */}
                      {section.sectionKey === 'leadership_desk' && section.data?.sarpanch && (
                        <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-xl space-y-3">
                          <div className="flex items-center gap-1.5 font-bold text-xs text-blue-950 uppercase tracking-wider">
                            <Sparkles className="w-4 h-4 text-blue-600" />
                            Sarpanch & Gram Sevak Desk Quotes
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div className="bg-white p-3 rounded-lg border border-blue-100 space-y-2">
                              <p className="font-bold text-blue-900">Sarpanch Desk</p>
                              <div>
                                <label className="text-[10px] text-slate-500 font-semibold">Name (MR / EN)</label>
                                <input
                                  type="text"
                                  value={section.data.sarpanch.name?.mr || ''}
                                  onChange={(e) =>
                                    handleFieldChange(section._id!, ['data', 'sarpanch', 'name', 'mr'], e.target.value)
                                  }
                                  className="w-full p-1.5 border border-slate-200 rounded mb-1"
                                  placeholder="नाव (मराठी)"
                                />
                                <input
                                  type="text"
                                  value={section.data.sarpanch.name?.en || ''}
                                  onChange={(e) =>
                                    handleFieldChange(section._id!, ['data', 'sarpanch', 'name', 'en'], e.target.value)
                                  }
                                  className="w-full p-1.5 border border-slate-200 rounded"
                                  placeholder="Name (English)"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] text-slate-500 font-semibold">Sarpanch Message (MR)</label>
                                <textarea
                                  rows={2}
                                  value={section.data.sarpanch.message?.mr || ''}
                                  onChange={(e) =>
                                    handleFieldChange(section._id!, ['data', 'sarpanch', 'message', 'mr'], e.target.value)
                                  }
                                  className="w-full p-1.5 border border-slate-200 rounded"
                                />
                              </div>
                            </div>

                            <div className="bg-white p-3 rounded-lg border border-blue-100 space-y-2">
                              <p className="font-bold text-blue-900">Gram Sevak Desk</p>
                              <div>
                                <label className="text-[10px] text-slate-500 font-semibold">Name (MR / EN)</label>
                                <input
                                  type="text"
                                  value={section.data.gramsevak.name?.mr || ''}
                                  onChange={(e) =>
                                    handleFieldChange(section._id!, ['data', 'gramsevak', 'name', 'mr'], e.target.value)
                                  }
                                  className="w-full p-1.5 border border-slate-200 rounded mb-1"
                                  placeholder="नाव (मराठी)"
                                />
                                <input
                                  type="text"
                                  value={section.data.gramsevak.name?.en || ''}
                                  onChange={(e) =>
                                    handleFieldChange(section._id!, ['data', 'gramsevak', 'name', 'en'], e.target.value)
                                  }
                                  className="w-full p-1.5 border border-slate-200 rounded"
                                  placeholder="Name (English)"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] text-slate-500 font-semibold">Gram Sevak Message (MR)</label>
                                <textarea
                                  rows={2}
                                  value={section.data.gramsevak.message?.mr || ''}
                                  onChange={(e) =>
                                    handleFieldChange(section._id!, ['data', 'gramsevak', 'message', 'mr'], e.target.value)
                                  }
                                  className="w-full p-1.5 border border-slate-200 rounded"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Action Bar (Save & Delete) */}
                      <div className="pt-3 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete "${section.name}"?`)) {
                              fetch(`/api/sections/${section._id}?siteCode=${selectedSiteCode}`, {
                                method: 'DELETE',
                              }).then(() => {
                                showToast('Section removed');
                                fetchSections();
                              });
                            }
                          }}
                          className="px-3 py-1.5 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg flex items-center gap-1 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete Section</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSaveSection(section)}
                          disabled={isSaving}
                          className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm hover:shadow flex items-center gap-2 transition-all disabled:opacity-50"
                        >
                          {isSaving ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              <span>Saving...</span>
                            </>
                          ) : (
                            <>
                              <Save className="w-3.5 h-3.5" />
                              <span>Save Section Changes</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Live Simulated Preview on Website */}
        {previewMode === 'live' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 sticky top-24 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  Live Preview: {activeWebsite?.domain}
                </span>
                <h3 className="font-bold text-slate-900 text-base mt-1">
                  Previewing: /{activeTab} ({languagePreview.toUpperCase()})
                </h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {activeWebsite?.name}
              </span>
            </div>

            {/* Render Simulated Preview of Sections */}
            <div className="space-y-8">
              {sections
                .filter((s) => s.isVisible)
                .map((sec) => (
                  <div key={sec._id} className="p-5 rounded-xl border border-slate-100 bg-slate-50/50 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        {sec.name}
                      </span>
                      <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
                        Published
                      </span>
                    </div>

                    <h4 className="text-lg font-bold text-slate-900">
                      {sec.title?.[languagePreview] || sec.title?.mr || sec.title?.en}
                    </h4>

                    {(sec.subtitle?.[languagePreview] || sec.subtitle?.mr || sec.subtitle?.en) && (
                      <p className="text-xs text-slate-600 font-medium">
                        {sec.subtitle?.[languagePreview] || sec.subtitle?.mr || sec.subtitle?.en}
                      </p>
                    )}

                    {(sec.content?.[languagePreview] || sec.content?.mr || sec.content?.en) && (
                      <p className="text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                        {sec.content?.[languagePreview] || sec.content?.mr || sec.content?.en}
                      </p>
                    )}

                    {sec.media?.[0]?.url && (
                      <div className="rounded-lg overflow-hidden border border-slate-200 max-h-48">
                        <img
                          src={sec.media[0].url}
                          alt="Section preview"
                          className="w-full h-48 object-cover"
                        />
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PageStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-sm text-slate-500">
          Loading Page &amp; Section Studio...
        </div>
      }
    >
      <PageStudioContent />
    </Suspense>
  );
}
