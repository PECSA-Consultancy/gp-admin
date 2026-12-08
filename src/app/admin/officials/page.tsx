'use client';

import React, { useState, useEffect } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { OfficialData } from '@/types';
import {
  Users,
  Plus,
  Trash2,
  Edit,
  Phone,
  Mail,
  User,
  X,
  RefreshCw,
  Award,
} from 'lucide-react';

export default function OfficialsAdminPage() {
  const { selectedSiteCode, activeWebsite, languagePreview } = useAdmin();
  const [officials, setOfficials] = useState<OfficialData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOfficial, setEditingOfficial] = useState<OfficialData | null>(null);

  const [formData, setFormData] = useState<Partial<OfficialData>>({
    name: { en: '', mr: '' },
    designation: { en: '', mr: '' },
    roleCategory: 'sarpanch',
    wardNumber: null,
    phone: '',
    email: '',
    photoUrl: '',
    termStart: '2023',
    termEnd: '2028',
    order: 1,
    isActive: true,
  });

  const fetchOfficials = async () => {
    if (!selectedSiteCode) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/officials?siteCode=${selectedSiteCode}`);
      if (res.ok) {
        const data = await res.json();
        setOfficials(data.officials || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOfficials();
  }, [selectedSiteCode]);

  const handleOpenAdd = () => {
    setEditingOfficial(null);
    setFormData({
      name: { en: '', mr: '' },
      designation: { en: 'Sarpanch', mr: 'सरपंच' },
      roleCategory: 'sarpanch',
      wardNumber: null,
      phone: '',
      email: '',
      photoUrl: '',
      termStart: '2023',
      termEnd: '2028',
      order: officials.length + 1,
      isActive: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (o: OfficialData) => {
    setEditingOfficial(o);
    setFormData(JSON.parse(JSON.stringify(o)));
    setModalOpen(true);
  };

  const handleDelete = async (id?: string) => {
    if (!id || !confirm('Are you sure you want to remove this official?')) return;
    try {
      const res = await fetch(`/api/officials/${id}?siteCode=${selectedSiteCode}`, {
        method: 'DELETE',
      });
      if (res.ok) fetchOfficials();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingOfficial?._id
        ? `/api/officials/${editingOfficial._id}?siteCode=${selectedSiteCode}`
        : `/api/officials?siteCode=${selectedSiteCode}`;
      const method = editingOfficial?._id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, siteCode: selectedSiteCode }),
      });

      if (res.ok) {
        setModalOpen(false);
        fetchOfficials();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save official');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-600" />
            Officials & Ward Committee
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage Sarpanch, Up-Sarpanch, Gram Sevak, and Ward Members for{' '}
            <strong className="text-slate-800">{activeWebsite?.name}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Official / Ward Member</span>
        </button>
      </div>

      {/* Grid of Officials */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">Loading leadership committee...</p>
        </div>
      ) : officials.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300">
          <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">No officials added yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {officials.map((o) => (
            <div
              key={o._id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                    {o.photoUrl ? (
                      <img src={o.photoUrl} alt="Photo" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <User className="w-7 h-7" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {o.roleCategory.replace('_', ' ')}
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm mt-1 truncate">
                      {o.name?.[languagePreview] || o.name?.mr || o.name?.en}
                    </h3>
                    <p className="text-xs text-emerald-700 font-medium truncate">
                      {o.designation?.[languagePreview] || o.designation?.mr || o.designation?.en}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                  {o.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{o.phone}</span>
                    </div>
                  )}
                  {o.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{o.email}</span>
                    </div>
                  )}
                  {o.termStart && (
                    <p className="text-[11px] text-slate-400">
                      Term: {o.termStart} &mdash; {o.termEnd || 'Present'}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-400">Order: #{o.order}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(o)}
                    className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(o._id)}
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

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                {editingOfficial ? 'Edit Official' : 'Add New Official'}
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
                    Name (English)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name?.en || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        name: { ...formData.name, en: e.target.value } as any,
                      })
                    }
                    placeholder="Full name in English"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    नाव (मराठी)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name?.mr || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        name: { ...formData.name, mr: e.target.value } as any,
                      })
                    }
                    placeholder="नाव मराठीत"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Designation (English)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.designation?.en || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        designation: { ...formData.designation, en: e.target.value } as any,
                      })
                    }
                    placeholder="e.g. Sarpanch / Ward 1 Member"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    पद / हुद्दा (मराठी)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.designation?.mr || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        designation: { ...formData.designation, mr: e.target.value } as any,
                      })
                    }
                    placeholder="उदा. सरपंच / वॉर्ड सदस्य"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Role Category
                  </label>
                  <select
                    value={formData.roleCategory}
                    onChange={(e) => setFormData({ ...formData, roleCategory: e.target.value as any })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="sarpanch">Sarpanch (सरपंच)</option>
                    <option value="upsarpanch">Up-Sarpanch (उपसरपंच)</option>
                    <option value="gramsevak">Gram Sevak (ग्रामसेवक)</option>
                    <option value="ward_member">Ward Member (वॉर्ड सदस्य)</option>
                    <option value="staff">Panchayat Staff (कर्मचारी)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Ward Number (If applicable)
                  </label>
                  <input
                    type="number"
                    value={formData.wardNumber || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, wardNumber: parseInt(e.target.value) || null })
                    }
                    placeholder="1, 2, 3..."
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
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
                    Mobile Phone
                  </label>
                  <input
                    type="text"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 ..."
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="official@gmail.com"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Photo URL
                </label>
                <input
                  type="text"
                  value={formData.photoUrl || ''}
                  onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-xs"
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
                  Save Official
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

