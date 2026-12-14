'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { ModuleKey, UserData, UserRole } from '@/types';
import {
  ALL_MODULES,
  DEFAULT_WEBSITE_ADMIN_MODULES,
  ROLE_MODULE_PRESETS,
  resolveUserModules,
} from '@/lib/modules';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import {
  UserCog,
  Plus,
  Trash2,
  Edit,
  X,
  RefreshCw,
  Check,
  ShieldCheck,
} from 'lucide-react';

function UsersAdminContent() {
  const { user: currentUser, websites, tr, isMr } = useAdmin();
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);

  const [formData, setFormData] = useState<Partial<UserData>>({
    name: '',
    username: '',
    email: '',
    password: '',
    role: 'admin',
    designationLabel: 'Website Admin',
    allowedModules: [...DEFAULT_WEBSITE_ADMIN_MODULES],
    siteCode: websites[0]?.siteCode || 'gpgankhaira',
    phone: '',
    isActive: true,
  });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchUsers();
    }, 0);
    return () => clearTimeout(t);
  }, [fetchUsers]);

  const handleOpenAdd = () => {
    setEditingUser(null);
    setFormData({
      name: '',
      username: '',
      email: '',
      password: '',
      role: 'admin',
      designationLabel: 'Website Admin',
      allowedModules: [...DEFAULT_WEBSITE_ADMIN_MODULES],
      siteCode: websites[0]?.siteCode || 'gpgankhaira',
      phone: '',
      isActive: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (u: UserData) => {
    setEditingUser(u);
    setFormData({
      ...u,
      designationLabel:
        u.designationLabel || (u.role === 'superadmin' ? 'Super Admin' : 'Website Admin'),
      allowedModules: resolveUserModules(u.role, u.allowedModules),
      password: '',
    });
    setModalOpen(true);
  };

  const handleDelete = async (id?: string) => {
    if (
      !id ||
      !confirm(tr('Are you sure you want to delete this user account?', 'हे वापरकर्ता खाते नक्की हटवायचे आहे का?'))
    )
      return;
    try {
      const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
      if (res.ok) fetchUsers();
    } catch (e) {
      console.error(e);
    }
  };

  const toggleModule = (key: ModuleKey) => {
    const current = new Set(formData.allowedModules || []);
    if (current.has(key)) {
      if (key === 'overview') return; // always keep overview
      current.delete(key);
    } else {
      current.add(key);
    }
    setFormData({ ...formData, allowedModules: Array.from(current) });
  };

  const applyPreset = (presetId: string) => {
    const preset = ROLE_MODULE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setFormData({
      ...formData,
      designationLabel: preset.designation,
      allowedModules: [...preset.modules],
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const url = editingUser?._id ? `/api/users/${editingUser._id}` : '/api/users';
      const method = editingUser?._id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setModalOpen(false);
        fetchUsers();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save user');
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to save user');
    } finally {
      setSaving(false);
    }
  };

  const assignableModules = ALL_MODULES.filter((m) => !m.superAdminOnly);

  return (
    <div className="space-y-6">
      <PageHeader
        badge={tr('SUPER ADMIN CONTROL', 'सुपर ॲडमिन नियंत्रण')}
        badgeTone="purple"
        title={tr('Administrative Users & Multi-Module RBAC', 'प्रशासकीय वापरकर्ते व विभाग अधिकार (RBAC)')}
        subtitle={tr(
          'Create Gram Panchayat users and assign one or multiple module permissions (Website Admin, Sarpanch, Tax Collector, Certificates).',
          'ग्रामपंचायत वापरकर्ते तयार करा आणि त्यांना वेबसाइट प्रशासन, सरपंच, कर वसुली किंवा दाखले विभागांचे अधिकार द्या.'
        )}
        actions={
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{tr('Add GP User', 'नवीन वापरकर्ता जोडा')}</span>
          </button>
        }
      />

      {loading ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <RefreshCw className="w-6 h-6 text-blue-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">
            {tr('Loading user accounts...', 'वापरकर्ता खाती लोड होत आहेत...')}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-4">{tr('User & Contact', 'वापरकर्ता व संपर्क')}</th>
                  <th className="p-4">{tr('Role / Designation', 'पद / भूमिका')}</th>
                  <th className="p-4">{tr('Assigned Portal', 'नियुक्त ग्रामपंचायत')}</th>
                  <th className="p-4">{tr('Enabled Modules', 'सक्रिय विभाग')}</th>
                  <th className="p-4">{tr('Status', 'स्थिती')}</th>
                  <th className="p-4 text-right">{tr('Actions', 'कृती')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const assignedGp = websites.find((w) => w.siteCode === u.siteCode);
                  const resolvedMods = resolveUserModules(u.role, u.allowedModules);
                  return (
                    <tr key={u._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center font-extrabold text-xs uppercase shrink-0">
                            {u.name?.[0] || 'U'}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{u.name}</p>
                            <p className="font-mono text-[11px] text-slate-500">
                              {u.username} &middot; {u.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        {u.role === 'superadmin' ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                            <ShieldCheck className="w-3 h-3" />
                            {tr('Super Admin', 'सुपर ॲडमिन')}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                            {u.designationLabel || tr('Website Admin', 'वेबसाइट ॲडमिन')}
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        {u.role === 'superadmin' ? (
                          <span className="text-slate-500 italic">
                            {tr('All Websites (Global)', 'सर्व संकेतस्थळे (जागतिक)')}
                          </span>
                        ) : (
                          <div>
                            <span className="font-semibold text-slate-800 block">
                              {assignedGp
                                ? isMr
                                  ? assignedGp.marathiName || assignedGp.name
                                  : assignedGp.name
                                : u.siteCode}
                            </span>
                            <span className="text-[11px] font-mono text-blue-600">
                              {assignedGp?.domain}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="p-4 max-w-xs">
                        {u.role === 'superadmin' ? (
                          <span className="text-[11px] font-semibold text-purple-700">
                            {tr('All System & Superadmin Modules', 'सर्व प्रणाली व सुपर ॲडमिन विभाग')}
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {resolvedMods
                              .filter((k) => k !== 'overview')
                              .slice(0, 4)
                              .map((key) => {
                                const def = ALL_MODULES.find((m) => m.key === key);
                                return (
                                  <span
                                    key={key}
                                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
                                  >
                                    {(isMr ? def?.marathiLabel : def?.label) || key}
                                  </span>
                                );
                              })}
                            {resolvedMods.filter((k) => k !== 'overview').length > 4 && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                                +{resolvedMods.filter((k) => k !== 'overview').length - 4}{' '}
                                {tr('more', 'अधिक')}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <span
                          className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                            u.isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {u.isActive ? tr('Active', 'सक्रिय') : tr('Disabled', 'बंद')}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(u)}
                          className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4 inline" />
                        </button>
                        {currentUser?.id !== u._id && (
                          <button
                            type="button"
                            onClick={() => handleDelete(u._id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4 inline" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) setModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 max-h-[92vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <UserCog className="w-5 h-5 text-blue-600" />
                <h3 className="font-extrabold text-slate-900 text-base">
                  {editingUser
                    ? tr('Edit User & Module Access', 'वापरकर्ता व विभाग अधिकार संपादित करा')
                    : tr('Add GP User & Assign Modules', 'नवीन वापरकर्ता जोडा व विभाग द्या')}
                </h3>
              </div>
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
                    {tr('Full Name', 'पूर्ण नाव')}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={tr('e.g. Mohanlal Daani', 'उदा. मोहनलाल दाणी')}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Designation / Display Label', 'पद / दर्शनी नाव')}
                  </label>
                  <input
                    type="text"
                    value={formData.designationLabel || ''}
                    onChange={(e) => setFormData({ ...formData, designationLabel: e.target.value })}
                    placeholder={tr(
                      'e.g. Website Admin / Tax Collector / Sarpanch',
                      'उदा. वेबसाइट ॲडमिन / कर संकलक / सरपंच'
                    )}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Username', 'वापरकर्तानाव (Username)')}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.username || ''}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder="e.g. gankhaira_gp"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Email', 'ईमेल')}
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="user@gp.in"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Password', 'पासवर्ड')} {editingUser && tr('(Optional)', '(ऐच्छिक)')}
                  </label>
                  <input
                    type="password"
                    required={!editingUser}
                    value={formData.password || ''}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('System Role', 'प्रणाली भूमिका')}
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="admin">
                      {tr('GP User (Multi-Module Scoped)', 'ग्रामपंचायत वापरकर्ता (विभागनिहाय)')}
                    </option>
                    <option value="superadmin">
                      {tr('Super Admin (Global)', 'सुपर ॲडमिन (सर्व अधिकार)')}
                    </option>
                  </select>
                </div>

                {formData.role === 'admin' && (
                  <div>
                    <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                      {tr('Assigned Gram Panchayat', 'नियुक्त ग्रामपंचायत')}
                    </label>
                    <select
                      value={formData.siteCode || ''}
                      onChange={(e) => setFormData({ ...formData, siteCode: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                    >
                      {websites.map((w) => (
                        <option key={w.siteCode} value={w.siteCode}>
                          {isMr ? w.marathiName || w.name : w.name} ({w.siteCode})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('Account Status', 'खाते स्थिती')}
                  </label>
                  <select
                    value={formData.isActive ? 'active' : 'disabled'}
                    onChange={(e) =>
                      setFormData({ ...formData, isActive: e.target.value === 'active' })
                    }
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="active">{tr('Active', 'सक्रिय')}</option>
                    <option value="disabled">{tr('Disabled', 'बंद')}</option>
                  </select>
                </div>
              </div>

              {/* Multi-Module Permission Matrix */}
              {formData.role === 'admin' && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">
                        {tr(
                          'Module Permissions (Select One or Multiple)',
                          'विभागनिहाय अधिकार (एक किंवा अधिक निवडा)'
                        )}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {tr(
                          'Combine Website Admin, Sarpanch, Tax Collector, or Certificate modules for this user.',
                          'वेबसाइट प्रशासन, सरपंच, कर संकलन किंवा दाखले यांपैकी हवे ते विभाग एकत्रित निवडा.'
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Quick Presets */}
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[10px] font-bold uppercase text-slate-400 self-center mr-1">
                      {tr('Quick Presets:', 'झटपट भूमिका:')}
                    </span>
                    {ROLE_MODULE_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset.id)}
                        className="px-2.5 py-1 rounded-full bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-300 text-[11px] font-semibold transition-colors"
                      >
                        {isMr ? preset.marathiLabel : preset.label}
                      </button>
                    ))}
                  </div>

                  {/* Module Checkboxes */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {assignableModules.map((mod) => {
                      const checked = (formData.allowedModules || []).includes(mod.key);
                      const isLocked = mod.key === 'overview';
                      return (
                        <button
                          key={mod.key}
                          type="button"
                          disabled={isLocked}
                          onClick={() => toggleModule(mod.key)}
                          className={`text-left p-2.5 rounded-lg border transition-all flex items-start gap-2.5 ${
                            checked
                              ? 'bg-blue-50/70 border-blue-300 text-slate-900'
                              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                          } ${isLocked ? 'opacity-75 cursor-default' : ''}`}
                        >
                          <div
                            className={`w-4 h-4 rounded flex items-center justify-center mt-0.5 shrink-0 border ${
                              checked
                                ? 'bg-blue-600 border-blue-600 text-white'
                                : 'bg-white border-slate-300'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3" />}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-xs truncate">
                                {isMr ? mod.marathiLabel : mod.label}
                              </span>
                              {mod.comingSoon && (
                                <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                                  {tr('ERP Role', 'ERP भूमिका')}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-500 truncate">
                              {(isMr ? mod.marathiDescription : mod.description) || mod.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50"
                >
                  {tr('Cancel', 'रद्द करा')}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-xs disabled:opacity-60 inline-flex items-center gap-1.5"
                >
                  {saving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {saving ? tr('Saving...', 'जतन होत आहे...') : tr('Save User Account', 'वापरकर्ता जतन करा')}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function UsersAdminPage() {
  return (
    <ModuleGuard moduleKey="users">
      <UsersAdminContent />
    </ModuleGuard>
  );
}
