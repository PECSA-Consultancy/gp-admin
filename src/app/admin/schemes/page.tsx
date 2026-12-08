'use client';

import React, { useState, useEffect } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { SchemeData } from '@/types';
import {
  Award,
  Plus,
  Trash2,
  Edit,
  ExternalLink,
  CheckCircle,
  X,
  RefreshCw,
  FileText,
} from 'lucide-react';

export default function SchemesAdminPage() {
  const { selectedSiteCode, activeWebsite, languagePreview } = useAdmin();
  const [schemes, setSchemes] = useState<SchemeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingScheme, setEditingScheme] = useState<SchemeData | null>(null);

  const [formData, setFormData] = useState<Partial<SchemeData>>({
    title: { en: '', mr: '' },
    shortDescription: { en: '', mr: '' },
    category: 'social_welfare',
    sponsor: 'state',
    eligibility: { en: '', mr: '' },
    benefits: { en: '', mr: '' },
    requiredDocuments: ['Aadhaar Card', 'Ration Card'],
    applyUrl: '',
    isActive: true,
    order: 1,
  });

  const [docInput, setDocInput] = useState('');

  const fetchSchemes = async () => {
    if (!selectedSiteCode) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/schemes?siteCode=${selectedSiteCode}`);
      if (res.ok) {
        const data = await res.json();
        setSchemes(data.schemes || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemes();
  }, [selectedSiteCode]);

  const handleOpenAdd = () => {
    setEditingScheme(null);
    setFormData({
      title: { en: '', mr: '' },
      shortDescription: { en: '', mr: '' },
      category: 'agriculture',
      sponsor: 'central',
      eligibility: { en: '', mr: '' },
      benefits: { en: '', mr: '' },
      requiredDocuments: ['Aadhaar Card', 'Bank Passbook', 'Land Record (7/12)'],
      applyUrl: '',
      isActive: true,
      order: schemes.length + 1,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (s: SchemeData) => {
    setEditingScheme(s);
    setFormData(JSON.parse(JSON.stringify(s)));
    setModalOpen(true);
  };

  const handleDelete = async (id?: string) => {
    if (!id || !confirm('Are you sure you want to delete this scheme?')) return;
    try {
      const res = await fetch(`/api/schemes/${id}?siteCode=${selectedSiteCode}`, {
        method: 'DELETE',
      });
      if (res.ok) fetchSchemes();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingScheme?._id
        ? `/api/schemes/${editingScheme._id}?siteCode=${selectedSiteCode}`
        : `/api/schemes?siteCode=${selectedSiteCode}`;
      const method = editingScheme?._id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, siteCode: selectedSiteCode }),
      });

      if (res.ok) {
        setModalOpen(false);
        fetchSchemes();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save scheme');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const addDoc = () => {
    if (!docInput.trim()) return;
    const current = formData.requiredDocuments || [];
    setFormData({ ...formData, requiredDocuments: [...current, docInput.trim()] });
    setDocInput('');
  };

  const removeDoc = (idx: number) => {
    const current = [...(formData.requiredDocuments || [])];
    current.splice(idx, 1);
    setFormData({ ...formData, requiredDocuments: current });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <Award className="w-6 h-6 text-purple-600" />
            Welfare Schemes Manager
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Configure Central and State government welfare schemes for{' '}
            <strong className="text-slate-800">{activeWebsite?.name}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Welfare Scheme</span>
        </button>
      </div>

      {/* Grid of Schemes */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">Loading welfare schemes...</p>
        </div>
      ) : schemes.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300">
          <Award className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">No schemes listed yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {schemes.map((s) => (
            <div
              key={s._id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                      {s.category.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                      {s.sponsor} Govt
                    </span>
                  </div>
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
                    {s.shortDescription?.[languagePreview] ||
                      s.shortDescription?.mr ||
                      s.shortDescription?.en}
                  </p>
                </div>

                {/* Benefits Pill */}
                <div className="p-2.5 bg-slate-50 rounded-lg text-xs space-y-1">
                  <p className="text-[11px] font-bold text-slate-700">Benefits & Assistance:</p>
                  <p className="text-slate-600">
                    {s.benefits?.[languagePreview] || s.benefits?.mr || s.benefits?.en}
                  </p>
                </div>

                {/* Required Documents */}
                {s.requiredDocuments?.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold text-slate-500">Required Documents:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {s.requiredDocuments.map((doc, dIdx) => (
                        <span
                          key={dIdx}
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
                {s.applyUrl ? (
                  <a
                    href={s.applyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                  >
                    <span>Apply Link</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="text-xs text-slate-400">Offline Application at Office</span>
                )}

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
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                {editingScheme ? 'Edit Welfare Scheme' : 'Add Welfare Scheme'}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Scheme Title (English)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title?.en || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        title: { ...formData.title, en: e.target.value } as any,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    योजनेचे नाव (मराठी)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title?.mr || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        title: { ...formData.title, mr: e.target.value } as any,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="agriculture">Agriculture (कृषी)</option>
                    <option value="housing">Housing (घरकुल)</option>
                    <option value="women_child">Women & Child (महिला व बाल)</option>
                    <option value="health">Healthcare (आरोग्य)</option>
                    <option value="education">Education (शिक्षण)</option>
                    <option value="social_welfare">Social Welfare (समाजकल्याण)</option>
                    <option value="employment">Employment (रोजगार)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Sponsor Government
                  </label>
                  <select
                    value={formData.sponsor}
                    onChange={(e) => setFormData({ ...formData, sponsor: e.target.value as any })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="central">Central Govt (केंद्र शासन)</option>
                    <option value="state">State Govt (महाराष्ट्र शासन)</option>
                    <option value="panchayat">Gram Panchayat (ग्रामपंचायत)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formData.order || 1}
                    onChange={(e) =>
                      setFormData({ ...formData, order: parseInt(e.target.value) || 1 })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Short Description (English)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.shortDescription?.en || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        shortDescription: { ...formData.shortDescription, en: e.target.value } as any,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    थोडक्यात वर्णन (मराठी)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.shortDescription?.mr || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        shortDescription: { ...formData.shortDescription, mr: e.target.value } as any,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Benefits & Subsidy (English)
                  </label>
                  <input
                    type="text"
                    value={formData.benefits?.en || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        benefits: { ...formData.benefits, en: e.target.value } as any,
                      })
                    }
                    placeholder="e.g. ₹1,20,000 in 3 installments"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    मिळणारे लाभ (मराठी)
                  </label>
                  <input
                    type="text"
                    value={formData.benefits?.mr || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        benefits: { ...formData.benefits, mr: e.target.value } as any,
                      })
                    }
                    placeholder="उदा. ३ हप्त्यांत थेट ₹१,२०,०००"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Required Docs builder */}
              <div className="space-y-2">
                <label className="block font-bold text-slate-700 uppercase tracking-wider">
                  Required Documents Checklist
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={docInput}
                    onChange={(e) => setDocInput(e.target.value)}
                    placeholder="e.g. Aadhaar Card, 7/12 Extract..."
                    className="flex-1 p-2 bg-slate-50 border border-slate-300 rounded-lg"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addDoc();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={addDoc}
                    className="px-3 py-2 bg-slate-800 text-white font-bold rounded-lg hover:bg-slate-700"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(formData.requiredDocuments || []).map((doc, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200"
                    >
                      <span>{doc}</span>
                      <button
                        type="button"
                        onClick={() => removeDoc(idx)}
                        className="text-slate-400 hover:text-red-600"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Online Application URL (Optional)
                </label>
                <input
                  type="text"
                  value={formData.applyUrl || ''}
                  onChange={(e) => setFormData({ ...formData, applyUrl: e.target.value })}
                  placeholder="https://pmayg.nic.in/..."
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-xs"
                >
                  Save Scheme
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

