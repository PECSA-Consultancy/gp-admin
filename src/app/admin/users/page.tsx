'use client';

import React, { Suspense, useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAdmin } from '@/context/AdminContext';
import { ModuleKey, UserData, UserRole } from '@/types';
import {
  ALL_MODULES,
  DEFAULT_WEBSITE_ADMIN_MODULES,
  ROLE_MODULE_PRESETS,
  resolveUserModules,
} from '@/lib/modules';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { ModalDialog, ModalFooter } from '@/components/ui/ModalDialog';
import {
  UserCog,
  Plus,
  Trash2,
  Edit,
  RefreshCw,
  Check,
  ShieldCheck,
  Search,
  Power,
  Eye,
  EyeOff,
  KeyRound,
  Copy,
} from 'lucide-react';

function UsersAdminContent() {
  const searchParams = useSearchParams();
  const { user: currentUser, websites, tr, isMr } = useAdmin();
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [copiedCreds, setCopiedCreds] = useState(false);
  const [search, setSearch] = useState('');
  const [siteFilter, setSiteFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'disabled'>('all');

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

  useEffect(() => {
    const paramSite = searchParams.get('site');
    const paramAdd = searchParams.get('add');
    if (paramSite || paramAdd === '1') {
      const t = setTimeout(() => {
        if (paramSite) {
          setSiteFilter(paramSite);
        }
        if (paramAdd === '1') {
          setEditingUser(null);
          setFormData({
            name: '',
            username: '',
            email: '',
            password: '',
            role: 'admin',
            designationLabel: 'Website Admin',
            allowedModules: [...DEFAULT_WEBSITE_ADMIN_MODULES],
            siteCode: paramSite || websites[0]?.siteCode || 'gpgankhaira',
            phone: '',
            isActive: true,
          });
          setModalOpen(true);
        }
      }, 0);
      return () => clearTimeout(t);
    }
  }, [searchParams, websites]);

  const handleToggleUserStatus = async (u: UserData) => {
    if (!u._id || currentUser?.id === u._id || togglingId) return;
    setTogglingId(u._id);
    try {
      const res = await fetch(`/api/users/${u._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !u.isActive }),
      });
      if (res.ok) {
        await fetchUsers();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to update status');
      }
    } finally {
      setTogglingId(null);
    }
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (siteFilter !== 'all') {
        if (siteFilter === 'superadmin') {
          if (u.role !== 'superadmin') return false;
        } else if ((u.siteCode || '').toLowerCase() !== siteFilter.toLowerCase()) {
          return false;
        }
      }
      if (statusFilter === 'active' && !u.isActive) return false;
      if (statusFilter === 'disabled' && u.isActive) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.designationLabel || '').toLowerCase().includes(q)
      );
    });
  }, [users, siteFilter, statusFilter, search]);

  const generateStrongPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#%&*';
    const arr = new Uint32Array(12);
    if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) {
        arr[i] = Math.floor(Math.random() * chars.length);
      }
    }
    const generated = Array.from(arr, (n) => chars[n % chars.length]).join('');
    setFormData((prev) => ({ ...prev, password: generated }));
    setShowPassword(true);
  };

  const copyCredentials = async () => {
    const text = `Username / Login ID: ${formData.username || ''}\nPassword: ${
      formData.password || '(unchanged)'
    }`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCreds(true);
      setTimeout(() => setCopiedCreds(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleOpenAdd = () => {
    setEditingUser(null);
    setShowPassword(true);
    setCopiedCreds(false);
    setFormData({
      name: '',
      username: '',
      email: '',
      password: '',
      role: 'admin',
      designationLabel: 'Website Admin',
      allowedModules: [...DEFAULT_WEBSITE_ADMIN_MODULES],
      siteCode:
        siteFilter !== 'all' && siteFilter !== 'superadmin'
          ? siteFilter
          : websites[0]?.siteCode || 'gpgankhaira',
      phone: '',
      isActive: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (u: UserData) => {
    setEditingUser(u);
    setShowPassword(false);
    setCopiedCreds(false);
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

      {/* Search & Filters */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tr('Search by name, username, email, or role...', 'नाव, वापरकर्तानाव, ईमेल किंवा पदाने शोधा...')}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={siteFilter}
            onChange={(e) => setSiteFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 font-semibold focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
          >
            <option value="all">{tr('All Portals', 'सर्व पोर्टल्स')}</option>
            <option value="superadmin">{tr('Super Admins Only', 'फक्त सुपर ॲडमिन')}</option>
            {websites.map((w) => (
              <option key={w.siteCode} value={w.siteCode}>
                {isMr ? w.marathiName || w.name : w.name} ({w.siteCode})
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'disabled')}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 font-semibold focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
          >
            <option value="all">{tr('All Statuses', 'सर्व स्थिती')}</option>
            <option value="active">{tr('Active Only', 'फक्त सक्रिय')}</option>
            <option value="disabled">{tr('Disabled Only', 'फक्त बंद')}</option>
          </select>

          <span className="text-[11px] font-bold text-slate-500 px-2">
            {filteredUsers.length} {tr('users', 'वापरकर्ते')}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <RefreshCw className="w-6 h-6 text-blue-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">
            {tr('Loading user accounts...', 'वापरकर्ता खाती लोड होत आहेत...')}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile & Tablet Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 lg:hidden">
            {filteredUsers.map((u) => {
              const assignedGp = websites.find((w) => w.siteCode === u.siteCode);
              const resolvedMods = resolveUserModules(u.role, u.allowedModules);
              return (
                <div
                  key={u._id}
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center font-extrabold text-xs uppercase shrink-0">
                        {u.name?.[0] || 'U'}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 text-sm truncate">{u.name}</p>
                        <p className="font-mono text-[11px] text-slate-500 truncate">
                          {u.username} &middot; {u.email}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                        u.isActive
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {u.isActive ? tr('Active', 'सक्रिय') : tr('Disabled', 'बंद')}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    {u.role === 'superadmin' ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                        <ShieldCheck className="w-3 h-3" />
                        {tr('Super Admin', 'सुपर ॲडमिन')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                        {u.designationLabel || tr('Website Admin', 'वेबसाइट ॲडमिन')}
                      </span>
                    )}
                    <span className="text-slate-600 font-semibold truncate">
                      {u.role === 'superadmin'
                        ? tr('All Websites', 'सर्व संकेतस्थळे')
                        : assignedGp
                        ? isMr
                          ? assignedGp.marathiName || assignedGp.name
                          : assignedGp.name
                        : u.siteCode}
                    </span>
                  </div>

                  {u.role !== 'superadmin' && (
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
                          +{resolvedMods.filter((k) => k !== 'overview').length - 4}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    {currentUser?.id !== u._id ? (
                      <button
                        type="button"
                        disabled={togglingId === u._id}
                        onClick={() => void handleToggleUserStatus(u)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                          u.isActive
                            ? 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100'
                            : 'text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>{u.isActive ? tr('Disable', 'बंद') : tr('Enable', 'सुरू')}</span>
                      </button>
                    ) : (
                      <span />
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(u)}
                        className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] inline-flex items-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>{tr('Edit / Password', 'संपादित करा')}</span>
                      </button>
                      {currentUser?.id !== u._id && (
                        <button
                          type="button"
                          onClick={() => handleDelete(u._id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden lg:block bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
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
                {filteredUsers.map((u) => {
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
                        {currentUser?.id !== u._id && (
                          <button
                            type="button"
                            disabled={togglingId === u._id}
                            onClick={() => void handleToggleUserStatus(u)}
                            title={u.isActive ? tr('Disable Account', 'खाते बंद करा') : tr('Enable Account', 'खाते सुरू करा')}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50 ${
                              u.isActive
                                ? 'text-amber-600 hover:bg-amber-50'
                                : 'text-emerald-600 hover:bg-emerald-50'
                            }`}
                          >
                            <Power className="w-4 h-4 inline" />
                          </button>
                        )}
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
        </>
      )}

      {/* Create / Edit Modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        busy={saving}
        maxWidthClass="max-w-2xl"
        icon={<UserCog className="w-5 h-5 text-blue-600 shrink-0" />}
        title={
          editingUser
            ? tr('Edit User & Module Access', 'वापरकर्ता व विभाग अधिकार संपादित करा')
            : tr('Add GP User & Assign Modules', 'नवीन वापरकर्ता जोडा व विभाग द्या')
        }
      >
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

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-purple-600" />
                    {tr('Login Credentials & Security', 'लॉगिन आयडी व पासवर्ड सुरक्षा')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={generateStrongPassword}
                      className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <KeyRound className="w-3 h-3" />
                      <span>{tr('Generate Password', 'मजबूत पासवर्ड तयार करा')}</span>
                    </button>
                    {formData.username && formData.password && (
                      <button
                        type="button"
                        onClick={() => void copyCredentials()}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedCreds ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedCreds ? tr('Copied', 'कॉपी झाले') : tr('Copy', 'कॉपी')}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                      {tr('Username / Login ID', 'वापरकर्तानाव (Login ID)')}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      maxLength={32}
                      pattern="[a-z0-9_.\-]{3,32}"
                      value={formData.username || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          username: e.target.value.toLowerCase().replace(/[^a-z0-9_.-]/g, ''),
                        })
                      }
                      placeholder="e.g. gankhaira_gp"
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-lg font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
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
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                      {editingUser ? tr('New Password (Optional)', 'नवीन पासवर्ड (ऐच्छिक)') : tr('Password', 'पासवर्ड')}
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required={!editingUser}
                        minLength={8}
                        value={formData.password || ''}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder={editingUser ? tr('Leave blank to keep', 'न बदलता तसेच ठेवा') : 'Min 8 chars'}
                        className="w-full p-2.5 pr-9 bg-white border border-slate-300 rounded-lg font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute inset-y-0 right-0 px-2.5 flex items-center text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500">
                  {tr(
                    'Min 8 characters (bcrypt-hashed). Changing Login ID or Password immediately revokes previous sessions.',
                    'किमान ८ अक्षरांचा पासवर्ड आवश्यक (bcrypt सुरक्षित). लॉगिन आयडी किंवा पासवर्ड बदलल्यास जुने सत्र आपोआप बंद होते.'
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {tr('System Role', 'प्रणाली भूमिका')}
                  </label>
                  <select
                    disabled={editingUser?._id === currentUser?.id}
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600 disabled:opacity-60"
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
                    disabled={editingUser?._id === currentUser?.id}
                    value={formData.isActive ? 'active' : 'disabled'}
                    onChange={(e) =>
                      setFormData({ ...formData, isActive: e.target.value === 'active' })
                    }
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600 disabled:opacity-60"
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

              <ModalFooter
                onCancel={() => setModalOpen(false)}
                saving={saving}
                submitLabel={tr('Save User Account', 'वापरकर्ता जतन करा')}
              />
            </form>
      </ModalDialog>
    </div>
  );
}

export default function UsersAdminPage() {
  return (
    <ModuleGuard moduleKey="users">
      <Suspense fallback={null}>
        <UsersAdminContent />
      </Suspense>
    </ModuleGuard>
  );
}
