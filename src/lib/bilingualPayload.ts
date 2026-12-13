export type PublicLang = 'en' | 'mr';

function isPlainBilingualRecord(value: unknown): value is { en?: unknown; mr?: unknown } {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj);
  if (keys.length === 0 || keys.length > 2) return false;
  return (
    keys.every((k) => k === 'en' || k === 'mr') &&
    (typeof obj.en === 'string' || obj.en === undefined) &&
    (typeof obj.mr === 'string' || obj.mr === undefined)
  );
}

export function normalizeBilingualFallbacks<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((item) => normalizeBilingualFallbacks(item)) as unknown as T;
  }
  if (!input || typeof input !== 'object') {
    return input;
  }
  if (input instanceof Date) {
    return input;
  }

  if (isPlainBilingualRecord(input)) {
    const en = typeof input.en === 'string' ? input.en : '';
    const mr = typeof input.mr === 'string' ? input.mr : '';
    return {
      en: en.trim() ? en : mr,
      mr: mr.trim() ? mr : en,
    } as unknown as T;
  }

  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    out[k] = normalizeBilingualFallbacks(v);
  }
  return out as T;
}

export function flattenBilingualForLang<T>(input: T, lang: PublicLang): unknown {
  if (Array.isArray(input)) {
    return input.map((item) => flattenBilingualForLang(item, lang));
  }
  if (!input || typeof input !== 'object') {
    return input;
  }
  if (input instanceof Date) {
    return input;
  }

  if (isPlainBilingualRecord(input)) {
    const en = typeof input.en === 'string' ? input.en : '';
    const mr = typeof input.mr === 'string' ? input.mr : '';
    if (lang === 'mr') {
      return mr.trim() ? mr : en;
    }
    return en.trim() ? en : mr;
  }

  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    out[k] = flattenBilingualForLang(v, lang);
  }
  return out;
}
