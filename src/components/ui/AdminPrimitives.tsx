'use client';

import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';

export const FIELD_CONTROL_CLASS =
  'w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600';

export const COMPACT_CONTROL_CLASS =
  'w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600';

export function LoadingCard({
  message,
  spinnerClass = 'text-blue-600',
}: {
  message: string;
  spinnerClass?: string;
}) {
  return (
    <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
      <RefreshCw className={`w-6 h-6 ${spinnerClass} animate-spin mx-auto mb-2`} />
      <p className="text-xs text-slate-500">{message}</p>
    </div>
  );
}

export function EmptyStateCard({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-300">
      <div className="mx-auto mb-3 flex justify-center text-slate-300">{icon}</div>
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
    </div>
  );
}

interface DocumentChecklistFieldProps {
  label: string;
  documents: string[];
  onChange: (nextDocs: string[]) => void;
  placeholder: string;
}

export function DocumentChecklistField({
  label,
  documents,
  onChange,
  placeholder,
}: DocumentChecklistFieldProps) {
  const { tr } = useAdmin();
  const [docInput, setDocInput] = useState('');

  const addDoc = () => {
    const trimmed = docInput.trim();
    if (!trimmed) return;
    onChange([...documents, trimmed]);
    setDocInput('');
  };

  const removeDoc = (idx: number) => {
    const next = [...documents];
    next.splice(idx, 1);
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <label className="block font-bold text-slate-700 uppercase tracking-wider">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={docInput}
          onChange={(e) => setDocInput(e.target.value)}
          placeholder={placeholder}
          className={`flex-1 p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600`}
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
          className="px-3 py-2 bg-slate-800 text-white font-bold rounded-lg hover:bg-slate-700 cursor-pointer"
        >
          {tr('Add', 'जोडा')}
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5 pt-1">
        {documents.map((doc, idx) => (
          <span
            key={`${doc}-${idx}`}
            className="inline-flex items-center gap-1 text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200"
          >
            <span>{doc}</span>
            <button
              type="button"
              onClick={() => removeDoc(idx)}
              className="text-slate-400 hover:text-red-600 cursor-pointer"
            >
              &times;
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}
