'use client';

import React, { useState, useEffect } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { ServiceData } from '@/types';
import {
  FileCheck2,
  Plus,
  Trash2,
  Edit,
  Clock,
  IndianRupee,
  FileText,
  X,
  RefreshCw,
} from 'lucide-react';

export default function ServicesAdminPage() {
  const { selectedSiteCode, activeWebsite, languagePreview } = useAdmin();
  const [services, setServices] = useState<ServiceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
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

  const [docInput, setDocInput] = useState('');

  const fetchServices = async () => {
    if (!selectedSiteCode) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/services?siteCode=${selectedSiteCode}`);
      if (res.ok) {
        const data = await res.json();
        setServices(data.services || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, [selectedSiteCode]);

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

  const handleDelete = async (id?: string) => {
    if (!id || !confirm('Are you sure you want to delete this service?')) return;
    try {
      const res = await fetch(`/api/services/${id}?siteCode=${selectedSiteCode}`, {
        method: 'DELETE',
      });
      if (res.ok) fetchServices();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingService?._id
        ? `/api/services/${editingService._id}?siteCode=${selectedSiteCode}`
        : `/api/services?siteCode=${selectedSiteCode}`;
      const method = editingService?._id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, siteCode: selectedSiteCode }),
      });

      if (res.ok) {
        setModalOpen(false);
        fetchServices();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save service');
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
            <FileCheck2 className="w-6 h-6 text-teal-600" />
            Citizen Services (नागरिक सेवा)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage certificates, permits, delivery timelines, and RTS citizen charter for{' '}
            <strong className="text-slate-800">{activeWebsite?.name}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Citizen Service</span>
        </button>
      </div>

      {/* Grid of Services */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">Loading citizen services...</p>
        </div>
      ) : services.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300">
          <FileCheck2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">No services configured yet</p>
        </div>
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
                    {s.category}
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
                      <p className="text-[10px] text-slate-400 font-semibold uppercase">Timeline</p>
                      <p className="font-bold">{s.processingTime}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <IndianRupee className="w-3.5 h-3.5 text-amber-600" />
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold uppercase">Statutory Fee</p>
                      <p className="font-bold">{s.fees}</p>
                    </div>
                  </div>
                </div>

                {/* Required Documents */}
                {s.requiredDocuments?.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold text-slate-500">Required Documents:</p>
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
                  {s.onlineApplyLink ? 'Online Portal Available' : 'Office Counter'}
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
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                {editingService ? 'Edit Citizen Service' : 'Add Citizen Service'}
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
                    Service Title (English)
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
                    सेवेचे नाव (मराठी)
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
                    <option value="certificates">Certificates (दाखले)</option>
                    <option value="revenue">Revenue & Tax (कर आकारणी)</option>
                    <option value="water_sanitation">Water & Sanitation (पाणीपुरवठा)</option>
                    <option value="noc">NOC (ना-हरकत प्रमाणपत्र)</option>
                    <option value="social">Social Welfare (सामाजिक)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Delivery Timeline (RTS)
                  </label>
                  <input
                    type="text"
                    value={formData.processingTime || '3 Days'}
                    onChange={(e) => setFormData({ ...formData, processingTime: e.target.value })}
                    placeholder="3 Days / ७ दिवस"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Statutory Fee
                  </label>
                  <input
                    type="text"
                    value={formData.fees || 'Free'}
                    onChange={(e) => setFormData({ ...formData, fees: e.target.value })}
                    placeholder="₹20 or Free"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Description (English)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.description?.en || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        description: { ...formData.description, en: e.target.value } as any,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    वर्णन (मराठी)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.description?.mr || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        description: { ...formData.description, mr: e.target.value } as any,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Required Documents */}
              <div className="space-y-2">
                <label className="block font-bold text-slate-700 uppercase tracking-wider">
                  Required Documents Checklist
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={docInput}
                    onChange={(e) => setDocInput(e.target.value)}
                    placeholder="e.g. Hospital certificate, Tax clear receipt..."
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
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

