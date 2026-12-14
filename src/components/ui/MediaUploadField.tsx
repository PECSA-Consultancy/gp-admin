'use client';

import React, { useRef, useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import {
  Upload,
  RefreshCw,
  X,
  Image as ImageIcon,
  FileText,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export type MediaPreviewMode = 'banner' | 'avatar' | 'logo' | 'file' | 'none';

interface MediaUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  siteCode?: string;
  accept?: string;
  placeholder?: string;
  helperText?: string;
  previewMode?: MediaPreviewMode;
  uploadOnly?: boolean;
  required?: boolean;
  uploadLabelEn?: string;
  uploadLabelMr?: string;
}

const MAX_CLIENT_BYTES = 4 * 1024 * 1024;

function isLikelyPdf(url: string, lastMime: string): boolean {
  if (lastMime === 'application/pdf') return true;
  return /\.pdf(\?|#|$)/i.test(url);
}

export function MediaUploadField({
  label,
  value,
  onChange,
  siteCode,
  accept = 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/avif,image/x-icon',
  placeholder = 'https://... or upload a file',
  helperText,
  previewMode = 'banner',
  uploadOnly,
  required = false,
  uploadLabelEn,
  uploadLabelMr,
}: MediaUploadFieldProps) {
  const { tr, selectedSiteCode } = useAdmin();
  const isUploadOnly = uploadOnly ?? previewMode === 'logo';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [lastMime, setLastMime] = useState('');
  const [lastFilename, setLastFilename] = useState('');
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const effectiveSite = siteCode || selectedSiteCode || 'global';
  const trimmedValue = (value || '').trim();
  const imgFailed = Boolean(trimmedValue) && failedUrl === trimmedValue;

  const defaultButtonLabel =
    previewMode === 'file'
      ? tr(uploadLabelEn || 'Upload File', uploadLabelMr || 'फाइल अपलोड')
      : tr(uploadLabelEn || 'Upload Image', uploadLabelMr || 'फोटो अपलोड');

  const handleFileSelected = async (file: File) => {
    setError('');
    if (file.size > MAX_CLIENT_BYTES) {
      setError(
        tr(
          'File is larger than 4 MB. Please pick a smaller file.',
          'फाइल ४ MB पेक्षा मोठी आहे. कृपया लहान फाइल निवडा.'
        )
      );
      return;
    }

    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('siteCode', effectiveSite);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: form,
      });

      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Upload failed');
      }

      setFailedUrl(null);
      setLastMime(data.mimeType || file.type || '');
      setLastFilename(data.filename || file.name || '');
      onChange(data.url);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : tr('Failed to upload file', 'फाइल अपलोड करण्यात अडचण आली')
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const showPdfCard =
    previewMode === 'file' && trimmedValue && isLikelyPdf(trimmedValue, lastMime);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
        <span className="text-[10px] text-slate-400 font-medium">
          {tr('Max 4 MB · Saved to DB', 'कमाल ४ MB · थेट अपलोड')}
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
        }}
        onDrop={(e) => {
          e.preventDefault();
          const dropped = e.dataTransfer.files?.[0];
          if (dropped && !uploading) {
            void handleFileSelected(dropped);
          }
        }}
        className={isUploadOnly ? '' : 'flex flex-col sm:flex-row gap-2'}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              void handleFileSelected(file);
            }
          }}
        />

        {isUploadOnly ? (
          <div className="flex items-center gap-3 p-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:border-blue-400 transition-colors">
            <div className="w-16 h-16 rounded-xl border border-slate-200 bg-white flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
              {trimmedValue && !imgFailed ? (
                <img
                  src={trimmedValue}
                  alt={label}
                  onError={() => setFailedUrl(trimmedValue)}
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <ImageIcon className="w-6 h-6 text-slate-300" />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              {trimmedValue ? (
                <p className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {lastFilename || tr('Ready on portal', 'पोर्टलवर सक्रिय')}
                  </span>
                </p>
              ) : (
                <p className="text-[11px] text-slate-500">
                  {tr(
                    'Choose PNG, JPG, SVG or WEBP from your device',
                    'तुमच्या डिव्हाइसवरून PNG, JPG, SVG किंवा WEBP निवडा'
                  )}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-xs disabled:opacity-60 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {uploading ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {uploading
                      ? tr('Uploading...', 'अपलोड होत आहे...')
                      : trimmedValue
                      ? tr('Change Logo', 'नवीन बदला')
                      : defaultButtonLabel}
                  </span>
                </button>

                {trimmedValue && (
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => {
                      setError('');
                      setLastMime('');
                      setLastFilename('');
                      onChange('');
                    }}
                    className="px-2.5 py-2 border border-slate-300 bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-600 font-semibold text-xs rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>{tr('Remove', 'काढा')}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="relative flex-1 min-w-0">
              <input
                type="text"
                required={required}
                value={value || ''}
                onChange={(e) => {
                  setError('');
                  setLastMime('');
                  onChange(e.target.value);
                }}
                placeholder={placeholder}
                className="w-full p-2.5 pr-8 bg-slate-50 border border-slate-300 rounded-lg font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              />
              {trimmedValue && (
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setLastMime('');
                    setLastFilename('');
                    onChange('');
                  }}
                  aria-label={tr('Clear URL', 'लिंक काढा')}
                  className="absolute inset-y-0 right-0 px-2 flex items-center text-slate-400 hover:text-rose-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-xs disabled:opacity-60 inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
            >
              {uploading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>
                {uploading ? tr('Uploading...', 'अपलोड होत आहे...') : defaultButtonLabel}
              </span>
            </button>
          </>
        )}
      </div>

      {helperText && <p className="text-[11px] text-slate-400">{helperText}</p>}

      {error && (
        <div className="flex items-center gap-1.5 text-[11px] text-rose-600 bg-rose-50 border border-rose-200 px-2.5 py-1.5 rounded-lg">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!isUploadOnly && trimmedValue && previewMode !== 'none' && (
        <div className="pt-1">
          {showPdfCard ? (
            <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {lastFilename || tr('Attached Document / PDF', 'जोडलेले कागदपत्र / PDF')}
                  </p>
                  <p className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{tr('Ready for Portal', 'पोर्टलसाठी तयार')}</span>
                  </p>
                </div>
              </div>
              <a
                href={trimmedValue}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 shrink-0"
              >
                <span>{tr('Open', 'उघडा')}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ) : (
            <div
              className={`flex items-center gap-3 p-2 rounded-xl border border-slate-200 bg-slate-50 ${
                previewMode === 'banner' ? 'flex-col items-stretch' : ''
              }`}
            >
              {imgFailed ? (
                <div className="flex items-center gap-2 text-xs text-slate-500 py-2 px-1">
                  <ImageIcon className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate">
                    {tr(
                      'File linked (preview unavailable for this URL)',
                      'लिंक जोडली आहे (पूर्वावलोकन उपलब्ध नाही)'
                    )}
                  </span>
                </div>
              ) : previewMode === 'avatar' ? (
                <>
                  <img
                    src={trimmedValue}
                    alt="Preview"
                    onError={() => setFailedUrl(trimmedValue)}
                    className="w-14 h-14 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{tr('Photo Preview', 'छायाचित्र पूर्वावलोकन')}</span>
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono truncate">{trimmedValue}</p>
                  </div>
                </>
              ) : previewMode === 'logo' ? (
                <>
                  <div className="w-16 h-14 rounded-lg border border-slate-200 bg-white flex items-center justify-center p-1 shrink-0">
                    <img
                      src={trimmedValue}
                      alt="Logo preview"
                      onError={() => setFailedUrl(trimmedValue)}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{tr('Logo Preview', 'लोगो पूर्वावलोकन')}</span>
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono truncate">{trimmedValue}</p>
                  </div>
                </>
              ) : (
                <div className="relative h-32 w-full rounded-lg overflow-hidden border border-slate-200 bg-white">
                  <img
                    src={trimmedValue}
                    alt="Preview"
                    onError={() => setFailedUrl(trimmedValue)}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
