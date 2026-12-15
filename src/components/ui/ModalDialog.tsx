'use client';

import React, { useEffect } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  icon?: React.ReactNode;
  maxWidthClass?: string;
  busy?: boolean;
  children: React.ReactNode;
}

export function ModalDialog({
  open,
  onClose,
  title,
  icon,
  maxWidthClass = 'max-w-xl',
  busy = false,
  children,
}: ModalDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, busy, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/55 backdrop-blur-xs"
    >
      <div
        className={`bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl ${maxWidthClass} w-full p-4 sm:p-6 max-h-[92dvh] overflow-y-auto border border-slate-200`}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2 min-w-0">
            {icon}
            <h3 className="font-extrabold text-slate-900 text-base truncate">{title}</h3>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close modal"
            className="text-slate-400 hover:text-slate-600 disabled:opacity-40 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

interface ModalFooterProps {
  onCancel: () => void;
  saving?: boolean;
  submitLabel: string;
  savingLabel?: string;
}

export function ModalFooter({
  onCancel,
  saving = false,
  submitLabel,
  savingLabel,
}: ModalFooterProps) {
  const { tr } = useAdmin();

  return (
    <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
      <button
        type="button"
        disabled={saving}
        onClick={onCancel}
        className="w-full sm:w-auto px-4 py-2.5 sm:py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
      >
        {tr('Cancel', 'रद्द करा')}
      </button>
      <button
        type="submit"
        disabled={saving}
        className="w-full sm:w-auto px-5 py-2.5 sm:py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-xs disabled:opacity-60 inline-flex items-center justify-center gap-1.5 cursor-pointer"
      >
        {saving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
        <span>{saving ? savingLabel || tr('Saving...', 'जतन होत आहे...') : submitLabel}</span>
      </button>
    </div>
  );
}
