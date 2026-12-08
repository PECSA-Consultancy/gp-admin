'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole, WebsiteData } from '@/types';

export interface AdminUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  siteCode?: string | null;
}

interface AdminContextType {
  user: AdminUser | null;
  websites: WebsiteData[];
  selectedSiteCode: string;
  activeWebsite: WebsiteData | null;
  languagePreview: 'en' | 'mr';
  isLoading: boolean;
  setUser: (user: AdminUser | null) => void;
  setSelectedSiteCode: (siteCode: string) => void;
  setLanguagePreview: (lang: 'en' | 'mr') => void;
  refreshWebsites: () => Promise<void>;
  logout: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [websites, setWebsites] = useState<WebsiteData[]>([]);
  const [selectedSiteCode, setSelectedSiteCodeState] = useState<string>('gpgankhaira');
  const [languagePreview, setLanguagePreview] = useState<'en' | 'mr'>('mr'); // default to Marathi for GP
  const [isLoading, setIsLoading] = useState(true);

  const fetchSession = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setWebsites(data.accessibleWebsites || []);

        // Resolve initial selected website
        if (data.user.role === 'admin' && data.user.siteCode) {
          setSelectedSiteCodeState(data.user.siteCode);
        } else {
          // Check cookie or localStorage
          const saved = typeof window !== 'undefined' ? localStorage.getItem('gp_selected_site') : null;
          if (saved && (data.accessibleWebsites || []).some((w: WebsiteData) => w.siteCode === saved)) {
            setSelectedSiteCodeState(saved);
          } else if (data.accessibleWebsites?.length > 0) {
            setSelectedSiteCodeState(data.accessibleWebsites[0].siteCode);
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
    fetchSession();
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
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  };

  const activeWebsite = websites.find((w) => w.siteCode === selectedSiteCode) || websites[0] || null;

  return (
    <AdminContext.Provider
      value={{
        user,
        websites,
        selectedSiteCode,
        activeWebsite,
        languagePreview,
        isLoading,
        setUser,
        setSelectedSiteCode,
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

