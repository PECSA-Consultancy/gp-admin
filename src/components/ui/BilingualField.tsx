'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Languages, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { BilingualText } from '@/types';
import { useOptionalAdmin } from '@/context/AdminContext';

type Lang = 'en' | 'mr';
type TranslateStatus = 'idle' | 'to-mr' | 'to-en' | 'synced' | 'error';

export interface BilingualFieldProps {
    value: BilingualText | undefined;
    onChange: (next: BilingualText) => void;
    type?: 'input' | 'textarea';
    rows?: number;
    enLabel: string;
    mrLabel: string;
    enPlaceholder?: string;
    mrPlaceholder?: string;
    requiredEn?: boolean;
    requiredMr?: boolean;
    disabled?: boolean;
    className?: string;
    autoTranslate?: boolean;
    layout?: 'single' | 'dual';
}

const INPUT_BASE_CLASS =
    'w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 outline-none transition-all disabled:opacity-60';

export function BilingualField({
    value,
    onChange,
    type = 'input',
    rows = 3,
    enLabel,
    mrLabel,
    enPlaceholder = '',
    mrPlaceholder = '',
    requiredEn = false,
    requiredMr = false,
    disabled = false,
    className,
    autoTranslate = true,
    layout = 'single',
}: BilingualFieldProps) {
    const admin = useOptionalAdmin();
    const isMr = admin?.isMr ?? false;
    const activeLang: Lang = isMr ? 'mr' : 'en';
    const targetLang: Lang = activeLang === 'mr' ? 'en' : 'mr';

    const enVal = value?.en ?? '';
    const mrVal = value?.mr ?? '';

    const [status, setStatus] = useState<TranslateStatus>('idle');

    const latestValueRef = useRef<BilingualText>({ en: enVal, mr: mrVal });
    const onChangeRef = useRef(onChange);
    const lastAutoRef = useRef<{ en: string | null; mr: string | null }>({
        en: null,
        mr: null,
    });
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const abortRef = useRef<AbortController | null>(null);
    const pendingSourceRef = useRef<{ from: Lang; text: string } | null>(null);
    const requestSeqRef = useRef(0);

    useEffect(() => {
        latestValueRef.current = { en: enVal, mr: mrVal };
    }, [enVal, mrVal]);

    useEffect(() => {
        onChangeRef.current = onChange;
    }, [onChange]);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
            abortRef.current?.abort();
        };
    }, []);

    const executeTranslate = async (from: Lang, sourceText: string, force: boolean) => {
        const trimmed = sourceText.trim();
        if (!trimmed) return;

        const to: Lang = from === 'en' ? 'mr' : 'en';
        const currentTarget = latestValueRef.current[to];
        const canAutoFill =
            force ||
            layout === 'single' ||
            currentTarget.trim() === '' ||
            (lastAutoRef.current[to] !== null && currentTarget === lastAutoRef.current[to]);

        if (!canAutoFill) return;

        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        const seq = ++requestSeqRef.current;
        setStatus(to === 'mr' ? 'to-mr' : 'to-en');

        try {
            const res = await fetch('/api/translate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: sourceText, from, to }),
                signal: controller.signal,
            });

            if (!res.ok) {
                if (seq === requestSeqRef.current) setStatus('error');
                return;
            }

            const data = (await res.json()) as { translatedText?: string };
            const translated = typeof data.translatedText === 'string' ? data.translatedText : '';
            if (!translated || seq !== requestSeqRef.current) return;

            const latest = latestValueRef.current;
            if (!force && latest[from] !== sourceText) {
                return;
            }

            const latestTarget = latest[to];
            const stillEligible =
                force ||
                layout === 'single' ||
                latestTarget.trim() === '' ||
                (lastAutoRef.current[to] !== null && latestTarget === lastAutoRef.current[to]);

            if (!stillEligible) return;

            lastAutoRef.current[to] = translated;
            const nextValue: BilingualText = { ...latest, [to]: translated };
            latestValueRef.current = nextValue;
            onChangeRef.current(nextValue);
            setStatus('synced');
        } catch (err) {
            if ((err as Error).name !== 'AbortError' && seq === requestSeqRef.current) {
                setStatus('error');
            }
        }
    };

    const scheduleAutoTranslate = (from: Lang, nextText: string) => {
        if (!autoTranslate || disabled) return;

        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }

        if (!nextText.trim()) {
            pendingSourceRef.current = null;
            abortRef.current?.abort();
            setStatus('idle');
            return;
        }

        pendingSourceRef.current = { from, text: nextText };
        timerRef.current = setTimeout(() => {
            timerRef.current = null;
            pendingSourceRef.current = null;
            void executeTranslate(from, nextText, layout === 'single');
        }, 450);
    };

    const handleFieldChange = (lang: Lang, nextText: string) => {
        const other: Lang = lang === 'en' ? 'mr' : 'en';
        const current = latestValueRef.current;

        lastAutoRef.current[lang] = null;

        let nextOther = current[other];
        if (layout === 'single') {
            nextOther = '';
            lastAutoRef.current[other] = null;
        } else if (
            !nextText.trim() &&
            lastAutoRef.current[other] !== null &&
            nextOther === lastAutoRef.current[other]
        ) {
            nextOther = '';
            lastAutoRef.current[other] = null;
        }

        const updated: BilingualText =
            lang === 'en'
                ? { en: nextText, mr: nextOther }
                : { en: nextOther, mr: nextText };

        latestValueRef.current = updated;
        onChange(updated);
        scheduleAutoTranslate(lang, nextText);
    };

    const handleFieldBlur = (lang: Lang) => {
        if (!autoTranslate || disabled) return;
        const pending = pendingSourceRef.current;
        if (pending && pending.from === lang && timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
            pendingSourceRef.current = null;
            void executeTranslate(pending.from, pending.text, layout === 'single');
        }
    };

    const handleManualSync = (from: Lang) => {
        if (disabled) return;
        const sourceText = latestValueRef.current[from];
        if (!sourceText.trim()) return;
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
        pendingSourceRef.current = null;
        void executeTranslate(from, sourceText, true);
    };

    if (layout === 'single') {
        const currentVal = activeLang === 'mr' ? mrVal : enVal;
        const translatedPreview = activeLang === 'mr' ? enVal : mrVal;
        const fieldLabel = activeLang === 'mr' ? mrLabel : enLabel;
        const fieldPlaceholder = activeLang === 'mr' ? mrPlaceholder : enPlaceholder;
        const isRequired = activeLang === 'mr' ? requiredMr : requiredEn;
        const isTranslating = status === 'to-en' || status === 'to-mr';

        return (
            <div className={className || 'space-y-1.5'}>
                <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                        {fieldLabel} {isRequired && <span className="text-red-500">*</span>}
                    </label>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200/70">
                        <Languages className="w-3 h-3" />
                        <span>
                            {isMr ? 'मराठी → इंग्रजी स्वयं' : 'EN → MR Auto'}
                        </span>
                    </span>
                </div>

                {type === 'textarea' ? (
                    <textarea
                        rows={rows}
                        required={isRequired}
                        disabled={disabled}
                        value={currentVal}
                        onChange={(e) => handleFieldChange(activeLang, e.target.value)}
                        onBlur={() => handleFieldBlur(activeLang)}
                        placeholder={fieldPlaceholder}
                        className={INPUT_BASE_CLASS}
                    />
                ) : (
                    <input
                        type="text"
                        required={isRequired}
                        disabled={disabled}
                        value={currentVal}
                        onChange={(e) => handleFieldChange(activeLang, e.target.value)}
                        onBlur={() => handleFieldBlur(activeLang)}
                        placeholder={fieldPlaceholder}
                        className={INPUT_BASE_CLASS}
                    />
                )}

                {/* Compact Auto-Translated Counterpart Preview */}
                {currentVal.trim().length > 0 && (
                    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600">
                        <div className="flex items-center gap-1.5 min-w-0">
                            {isTranslating ? (
                                <>
                                    <Loader2 className="w-3 h-3 text-blue-600 animate-spin shrink-0" />
                                    <span className="text-blue-700 font-medium truncate">
                                        {activeLang === 'mr'
                                            ? 'इंग्रजी भाषांतर तयार होत आहे...'
                                            : 'Translating to Marathi...'}
                                    </span>
                                </>
                            ) : status === 'error' && !translatedPreview.trim() ? (
                                <span className="text-amber-700 font-medium truncate">
                                    {activeLang === 'mr'
                                        ? 'स्वयं भाषांतर उपलब्ध नाही — जतन करताना पुन्हा प्रयत्न होईल.'
                                        : 'Auto-translation unavailable — will retry on save.'}
                                </span>
                            ) : translatedPreview.trim() ? (
                                <>
                                    <Sparkles className="w-3 h-3 text-emerald-600 shrink-0" />
                                    <span className="font-semibold text-slate-500 shrink-0">
                                        {targetLang === 'en' ? 'English:' : 'मराठी:'}
                                    </span>
                                    <span className="text-slate-800 truncate">{translatedPreview}</span>
                                </>
                            ) : (
                                <span className="text-slate-400 truncate">
                                    {activeLang === 'mr'
                                        ? 'थांबल्यानंतर आपोआप इंग्रजी भाषांतर होईल...'
                                        : 'Will auto-translate to Marathi...'}
                                </span>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => handleManualSync(activeLang)}
                            disabled={disabled || isTranslating}
                            title={
                                activeLang === 'mr'
                                    ? 'इंग्रजी भाषांतर अद्ययावत करा'
                                    : 'Refresh Marathi translation'
                            }
                            className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700 hover:text-blue-800 shrink-0 disabled:opacity-40"
                        >
                            <RefreshCw className={`w-3 h-3 ${isTranslating ? 'animate-spin' : ''}`} />
                            <span>{activeLang === 'mr' ? 'भा. अद्ययावत' : 'Sync'}</span>
                        </button>
                    </div>
                )}
            </div>
        );
    }

    const renderSyncButton = (from: Lang, targetLabel: string, hasSourceText: boolean) => {
        const to: Lang = from === 'en' ? 'mr' : 'en';
        const isTranslatingThis =
            (to === 'mr' && status === 'to-mr') || (to === 'en' && status === 'to-en');

        return (
            <button
                type="button"
                onClick={() => handleManualSync(from)}
                disabled={disabled || !hasSourceText || isTranslatingThis}
                title={`Translate to ${to === 'mr' ? 'Marathi' : 'English'}`}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200/80 transition-colors disabled:opacity-40 disabled:pointer-events-none"
            >
                {isTranslatingThis ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                    <Languages className="w-3 h-3" />
                )}
                <span>{targetLabel}</span>
            </button>
        );
    };

    return (
        <div className={className || 'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
            <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label className="block text-sm font-medium text-slate-700">
                        {enLabel} {requiredEn && <span className="text-red-500">*</span>}
                    </label>
                    <div className="flex items-center gap-1.5">
                        {status === 'synced' && mrVal.trim() !== '' && enVal.trim() !== '' && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                                <Sparkles className="w-3 h-3" />
                                {isMr ? 'स्वयं' : 'Auto'}
                            </span>
                        )}
                        {status === 'to-en' && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-blue-600 font-medium">
                                <Loader2 className="w-3 h-3 animate-spin" />
                                {isMr ? 'भाषांतर...' : 'Translating'}
                            </span>
                        )}
                        {renderSyncButton('en', '→ MR', enVal.trim().length > 0)}
                    </div>
                </div>
                {type === 'textarea' ? (
                    <textarea
                        rows={rows}
                        required={requiredEn}
                        disabled={disabled}
                        value={enVal}
                        onChange={(e) => handleFieldChange('en', e.target.value)}
                        onBlur={() => handleFieldBlur('en')}
                        placeholder={enPlaceholder}
                        className={INPUT_BASE_CLASS}
                    />
                ) : (
                    <input
                        type="text"
                        required={requiredEn}
                        disabled={disabled}
                        value={enVal}
                        onChange={(e) => handleFieldChange('en', e.target.value)}
                        onBlur={() => handleFieldBlur('en')}
                        placeholder={enPlaceholder}
                        className={INPUT_BASE_CLASS}
                    />
                )}
            </div>

            <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label className="block text-sm font-medium text-slate-700">
                        {mrLabel} {requiredMr && <span className="text-red-500">*</span>}
                    </label>
                    <div className="flex items-center gap-1.5">
                        {status === 'to-mr' && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-blue-600 font-medium">
                                <Loader2 className="w-3 h-3 animate-spin" />
                                {isMr ? 'भाषांतर...' : 'Translating'}
                            </span>
                        )}
                        {renderSyncButton('mr', '→ EN', mrVal.trim().length > 0)}
                    </div>
                </div>
                {type === 'textarea' ? (
                    <textarea
                        rows={rows}
                        required={requiredMr}
                        disabled={disabled}
                        value={mrVal}
                        onChange={(e) => handleFieldChange('mr', e.target.value)}
                        onBlur={() => handleFieldBlur('mr')}
                        placeholder={mrPlaceholder}
                        className={INPUT_BASE_CLASS}
                    />
                ) : (
                    <input
                        type="text"
                        required={requiredMr}
                        disabled={disabled}
                        value={mrVal}
                        onChange={(e) => handleFieldChange('mr', e.target.value)}
                        onBlur={() => handleFieldBlur('mr')}
                        placeholder={mrPlaceholder}
                        className={INPUT_BASE_CLASS}
                    />
                )}
            </div>
        </div>
    );
}
