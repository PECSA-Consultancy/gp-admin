'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/context/AdminContext';
import { WebsiteData } from '@/types';
import {
  Globe2,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  CheckCircle2,
  X,
  Layers,
  Building,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';

export default function WebsitesAdminPage() {
  const { user, websites, refreshWebsites, setSelectedSiteCode } = useAdmin();
  const router = useRouter();

  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<WebsiteData>>({
    name: '',
    marathiName: '',
    siteCode: '',
    domain: '',
    district: 'Gondia',
    taluka: 'Tirora',
    state: 'Maharashtra',
    pincode: '441911',
    contactEmail: '',
    contactPhone: '',
    officeAddress: { en: '', mr: '' },
    isActive: true,
  });

  const isSuperAdmin = user?.role === 'superadmin';

  if (!isSuperAdmin) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-red-200">
        <h2 className="text-lg font-bold text-red-600">Access Denied</h2>
        <p className="text-xs text-slate-500 mt-1">
          Only Super Administrators can manage multi-tenant Gram Panchayat websites.
        </p>
      </div>
    );
  }

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      marathiName: '',
      siteCode: '',
      domain: '',
      district: 'Gondia',
      taluka: 'Tirora',
      state: 'Maharashtra',
      pincode: '441911',
      contactEmail: '',
      contactPhone: '',
      officeAddress: { en: '', mr: '' },
      isActive: true,
    });
    setModalOpen(true);
  };

  const handleSwitchAndEdit = (siteCode: string) => {
    setSelectedSiteCode(siteCode);
    router.push('/admin/pages');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/websites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create website');
      }

      await refreshWebsites();
      setModalOpen(false);
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
              <Globe2 className="w-6 h-6 text-purple-600" />
              All Gram Panchayat Websites ({websites.length})
            </h1>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
              Super Admin Control
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Register, configure, and switch between Gram Panchayat portals across districts.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Register New GP Website</span>
        </button>
      </div>

      {/* Grid of All GP Websites */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {websites.map((w) => (
          <div
            key={w.siteCode}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-purple-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {w.district} &bull; {w.taluka}
                </span>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-50 px-2 py-0.5 rounded">
                  code: {w.siteCode}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-slate-900 text-base">{w.name}</h3>
                <p className="text-xs text-purple-700 font-medium mt-0.5">{w.marathiName}</p>
                <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-600 font-mono bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
                  <span>https://{w.domain}</span>
                  <a
                    href={`https://${w.domain}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100">
                <p>
                  <strong className="text-slate-700">Phone:</strong> {w.contactPhone || 'N/A'}
                </p>
                <p>
                  <strong className="text-slate-700">Email:</strong> {w.contactEmail || 'N/A'}
                </p>
                <p className="truncate">
                  <strong className="text-slate-700">Address:</strong>{' '}
                  {w.officeAddress?.mr || w.officeAddress?.en || 'N/A'}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleSwitchAndEdit(w.siteCode)}
                className="w-full py-2 px-3 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors border border-purple-200"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Switch & Edit All Sections &rarr;</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Dialog */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                Register New Gram Panchayat Website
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
                    GP Name (English)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Gram Panchayat Bopabodi"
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
                    value={formData.marathiName || ''}
                    onChange={(e) => setFormData({ ...formData, marathiName: e.target.value })}
                    placeholder="उदा. ग्रामपंचायत बोपाबोडी"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Site Code Slug (No spaces)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.siteCode || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        siteCode: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''),
                      })
                    }
                    placeholder="e.g. gpbopabodi"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Domain Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.domain || ''}
                    onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                    placeholder="e.g. gpbopabodi.in"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    District
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.district || ''}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Taluka
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.taluka || ''}
                    onChange={(e) => setFormData({ ...formData, taluka: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    PIN Code
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.pincode || ''}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={formData.contactEmail || ''}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    placeholder="office@gp.in"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    value={formData.contactPhone || ''}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    placeholder="+91 ..."
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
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
                  className="px-5 py-2 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-lg shadow-xs"
                >
                  Register GP Website
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

