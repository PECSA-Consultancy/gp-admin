'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import type { WebsiteData } from '@/types';

export function getGpDisplayName(
  website: WebsiteData | null,
  siteCode: string,
  isMr: boolean
): string {
  return isMr
    ? website?.marathiName || website?.name || siteCode
    : website?.name || siteCode;
}

interface UseTenantCollectionOptions {
  endpoint: string;
  dataKey: string;
}

export function useTenantCollection<T extends { _id?: string }>({
  endpoint,
  dataKey,
}: UseTenantCollectionOptions) {
  const { selectedSiteCode } = useAdmin();
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCollection = useCallback(async (): Promise<T[]> => {
    if (!selectedSiteCode) return [];
    const res = await fetch(`/api/${endpoint}?siteCode=${encodeURIComponent(selectedSiteCode)}`);
    if (!res.ok) return [];
    const data = (await res.json()) as Record<string, unknown>;
    return Array.isArray(data[dataKey]) ? (data[dataKey] as T[]) : [];
  }, [endpoint, dataKey, selectedSiteCode]);

  const reload = useCallback(async () => {
    if (!selectedSiteCode) return;
    setLoading(true);
    try {
      const next = await fetchCollection();
      setItems(next);
    } catch (err) {
      console.error(`Failed to load ${endpoint}:`, err);
    } finally {
      setLoading(false);
    }
  }, [endpoint, fetchCollection, selectedSiteCode]);

  useEffect(() => {
    let active = true;
    if (!selectedSiteCode) return;

    const timer = setTimeout(() => {
      if (!active) return;
      setLoading(true);
      void fetchCollection()
        .then((next) => {
          if (active) setItems(next);
        })
        .catch((err) => {
          console.error(`Failed to load ${endpoint}:`, err);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [endpoint, fetchCollection, selectedSiteCode]);

  const removeItem = useCallback(
    async (id: string | undefined, confirmText: string): Promise<boolean> => {
      if (!id || !confirm(confirmText)) return false;
      try {
        const res = await fetch(
          `/api/${endpoint}/${id}?siteCode=${encodeURIComponent(selectedSiteCode)}`,
          { method: 'DELETE' }
        );
        if (res.ok) {
          await reload();
          return true;
        }
      } catch (err) {
        console.error(`Failed to delete ${endpoint}/${id}:`, err);
      }
      return false;
    },
    [endpoint, reload, selectedSiteCode]
  );

  return {
    items,
    setItems,
    loading,
    reload,
    removeItem,
  };
}
