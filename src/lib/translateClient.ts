import { BilingualText } from '@/types';

export type ClientLang = 'en' | 'mr';

export async function requestTranslation(
  text: string,
  from: ClientLang,
  to: ClientLang,
  signal?: AbortSignal
): Promise<string | null> {
  const trimmed = text.trim();
  if (!trimmed || from === to) return text;

  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, from, to }),
      signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { translatedText?: string };
    return typeof data.translatedText === 'string' && data.translatedText.trim()
      ? data.translatedText
      : null;
  } catch {
    return null;
  }
}

export async function ensureBilingual(
  value: BilingualText | undefined,
  activeLang: ClientLang
): Promise<BilingualText> {
  const en = value?.en ?? '';
  const mr = value?.mr ?? '';
  const targetLang: ClientLang = activeLang === 'mr' ? 'en' : 'mr';
  const sourceText = activeLang === 'mr' ? mr : en;
  const targetText = activeLang === 'mr' ? en : mr;

  if (!sourceText.trim()) {
    return { en: '', mr: '' };
  }

  if (targetText.trim()) {
    return { en, mr };
  }

  const translated = await requestTranslation(sourceText, activeLang, targetLang);
  if (!translated) {
    return { en, mr };
  }

  return activeLang === 'mr'
    ? { en: translated, mr }
    : { en, mr: translated };
}
