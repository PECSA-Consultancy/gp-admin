'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ModuleKey, UserRole, WebsiteData } from '@/types';
import { hasModuleAccess } from '@/lib/modules';

export interface AdminUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  designationLabel?: string;
  allowedModules?: ModuleKey[];
  siteCode?: string | null;
}

interface AdminContextType {
  user: AdminUser | null;
  websites: WebsiteData[];
  selectedSiteCode: string;
  editingWebsiteCode: string | null;
  isEditingWebsite: boolean;
  activeWebsite: WebsiteData | null;
  languagePreview: 'en' | 'mr';
  isMr: boolean;
  tr: (en: string, mr: string) => string;
  isLoading: boolean;
  hasModule: (moduleKey: ModuleKey) => boolean;
  setUser: (user: AdminUser | null) => void;
  setSelectedSiteCode: (siteCode: string) => void;
  enterWebsiteEditor: (siteCode: string) => void;
  exitWebsiteEditor: () => void;
  setLanguagePreview: (lang: 'en' | 'mr') => void;
  refreshWebsites: () => Promise<void>;
  logout: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [websites, setWebsites] = useState<WebsiteData[]>([]);
  const [selectedSiteCode, setSelectedSiteCodeState] = useState<string>('gpgankhaira');
  const [editingWebsiteCode, setEditingWebsiteCode] = useState<string | null>(null);
  const [languagePreview, setLanguagePreviewState] = useState<'en' | 'mr'>('mr'); // default to Marathi for GP
  const [isLoading, setIsLoading] = useState(true);

  const setLanguagePreview = (lang: 'en' | 'mr') => {
    setLanguagePreviewState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('gp_admin_lang', lang);
      document.documentElement.lang = lang === 'mr' ? 'mr' : 'en';
    }
  };

  const fetchSession = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/auth/me');
      if (typeof window !== 'undefined') {
        const savedLang = localStorage.getItem('gp_admin_lang');
        if (savedLang === 'en' || savedLang === 'mr') {
          setLanguagePreviewState(savedLang);
          document.documentElement.lang = savedLang;
        } else {
          document.documentElement.lang = 'mr';
        }
      }
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setWebsites(data.accessibleWebsites || []);

        // Resolve initial selected website
        if (data.user.role === 'admin' && data.user.siteCode) {
          setSelectedSiteCodeState(data.user.siteCode);
          setEditingWebsiteCode(null);
        } else {
          const editing =
            typeof window !== 'undefined' ? localStorage.getItem('gp_editing_site') : null;
          if (
            editing &&
            (data.accessibleWebsites || []).some((w: WebsiteData) => w.siteCode === editing)
          ) {
            setEditingWebsiteCode(editing);
            setSelectedSiteCodeState(editing);
          } else {
            setEditingWebsiteCode(null);
            const saved =
              typeof window !== 'undefined' ? localStorage.getItem('gp_selected_site') : null;
            if (saved && (data.accessibleWebsites || []).some((w: WebsiteData) => w.siteCode === saved)) {
              setSelectedSiteCodeState(saved);
            } else if (data.accessibleWebsites?.length > 0) {
              setSelectedSiteCodeState(data.accessibleWebsites[0].siteCode);
            }
          }
        }
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error('Session check failed:', err);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchSession();
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const setSelectedSiteCode = (siteCode: string) => {
    if (user?.role === 'admin') {
      // Locked for normal admin
      return;
    }
    setSelectedSiteCodeState(siteCode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('gp_selected_site', siteCode);
      document.cookie = `gp_active_site=${siteCode}; path=/; max-age=2592000; SameSite=Lax`;
    }
  };

  const enterWebsiteEditor = (siteCode: string) => {
    if (user?.role !== 'superadmin') return;
    setEditingWebsiteCode(siteCode);
    setSelectedSiteCode(siteCode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('gp_editing_site', siteCode);
    }
  };

  const exitWebsiteEditor = () => {
    setEditingWebsiteCode(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('gp_editing_site');
    }
  };

  const refreshWebsites = async () => {
    try {
      const res = await fetch('/api/websites');
      if (res.ok) {
        const data = await res.json();
        setWebsites(data.websites || []);
      }
    } catch (e) {
      console.error('Error refreshing websites:', e);
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      // ignore
    }
    setUser(null);
    setEditingWebsiteCode(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('gp_editing_site');
      window.location.href = '/login';
    }
  };

  const isEditingWebsite = Boolean(user?.role === 'superadmin' && editingWebsiteCode);
  const activeWebsite =
    websites.find((w) => w.siteCode === (editingWebsiteCode || selectedSiteCode)) ||
    websites[0] ||
    null;
  const hasModule = (moduleKey: ModuleKey) => hasModuleAccess(user, moduleKey);
  const isMr = languagePreview === 'mr';
  const tr = (en: string, mr: string) => (isMr ? mr : en);

  return (
    <AdminContext.Provider
      value={{
        user,
        websites,
        selectedSiteCode,
        editingWebsiteCode,
        isEditingWebsite,
        activeWebsite,
        languagePreview,
        isMr,
        tr,
        isLoading,
        hasModule,
        setUser,
        setSelectedSiteCode,
        enterWebsiteEditor,
        exitWebsiteEditor,
        setLanguagePreview,
        refreshWebsites,
        logout,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}

export function useOptionalAdmin() {
  return useContext(AdminContext);
}

