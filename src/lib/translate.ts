export type TranslationLang = 'en' | 'mr';

export interface TranslateResult {
    translatedText: string;
    provider: 'google-cloud' | 'google-public' | 'mymemory';
}

export function isSupportedLang(value: unknown): value is TranslationLang {
    return value === 'en' || value === 'mr';
}

export function parseGooglePublicResponse(payload: unknown): string | null {
    if (!Array.isArray(payload) || !Array.isArray(payload[0])) {
        return null;
    }

    const segments = payload[0] as unknown[];
    const parts: string[] = [];

    for (const seg of segments) {
        if (Array.isArray(seg) && typeof seg[0] === 'string') {
            parts.push(seg[0]);
        }
    }

    const combined = parts.join('').trim();
    return combined.length > 0 ? combined : null;
}

async function translateWithGoogleCloud(
    text: string,
    from: TranslationLang,
    to: TranslationLang,
    apiKey: string
): Promise<string | null> {
    const res = await fetch(
        `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(apiKey)}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ q: text, source: from, target: to, format: 'text' }),
            signal: AbortSignal.timeout(6000),
        }
    );

    if (!res.ok) return null;

    const data = (await res.json()) as {
        data?: { translations?: Array<{ translatedText?: string }> };
    };
    const translated = data?.data?.translations?.[0]?.translatedText?.trim();
    return translated || null;
}

async function translateWithGooglePublic(
    text: string,
    from: TranslationLang,
    to: TranslationLang
): Promise<string | null> {
    const params = new URLSearchParams({
        client: 'gtx',
        sl: from,
        tl: to,
        dt: 't',
        q: text,
    });

    const res = await fetch(
        `https://translate.googleapis.com/translate_a/single?${params.toString()}`,
        {
            method: 'GET',
            signal: AbortSignal.timeout(6000),
        }
    );

    if (!res.ok) return null;
    const data: unknown = await res.json();
    return parseGooglePublicResponse(data);
}

async function translateWithMyMemory(
    text: string,
    from: TranslationLang,
    to: TranslationLang
): Promise<string | null> {
    const params = new URLSearchParams({
        q: text,
        langpair: `${from}|${to}`,
    });

    const res = await fetch(
        `https://api.mymemory.translated.net/get?${params.toString()}`,
        {
            method: 'GET',
            signal: AbortSignal.timeout(6000),
        }
    );

    if (!res.ok) return null;

    const data = (await res.json()) as {
        responseStatus?: number;
        responseData?: { translatedText?: string };
    };
    if (data?.responseStatus && data.responseStatus !== 200) return null;

    const translated = data?.responseData?.translatedText?.trim();
    return translated || null;
}

export async function translateText(
    text: string,
    from: TranslationLang,
    to: TranslationLang
): Promise<TranslateResult> {
    const trimmed = text.trim();
    if (!trimmed || from === to) {
        return { translatedText: text, provider: 'google-public' };
    }

    const cloudApiKey = process.env.GOOGLE_TRANSLATE_API_KEY?.trim();
    if (cloudApiKey) {
        try {
            const cloudResult = await translateWithGoogleCloud(trimmed, from, to, cloudApiKey);
            if (cloudResult) {
                return { translatedText: cloudResult, provider: 'google-cloud' };
            }
        } catch {
            // Fall through to secondary translation provider
        }
    }

    try {
        const publicResult = await translateWithGooglePublic(trimmed, from, to);
        if (publicResult) {
            return { translatedText: publicResult, provider: 'google-public' };
        }
    } catch {
        // Fall through to MyMemory fallback
    }

    const memoryResult = await translateWithMyMemory(trimmed, from, to);
    if (memoryResult) {
        return { translatedText: memoryResult, provider: 'mymemory' };
    }

    throw new Error('Translation providers are currently unreachable');
}

export interface BilingualInput {
    en?: string;
    mr?: string;
}

export async function completeBilingualText(
    value: BilingualInput | undefined | null
): Promise<{ en: string; mr: string }> {
    const en = typeof value?.en === 'string' ? value.en : '';
    const mr = typeof value?.mr === 'string' ? value.mr : '';

    if (en.trim() && mr.trim()) {
        return { en, mr };
    }

    if (!en.trim() && !mr.trim()) {
        return { en: '', mr: '' };
    }

    if (mr.trim() && !en.trim()) {
        try {
            const res = await translateText(mr, 'mr', 'en');
            return { en: res.translatedText || '', mr };
        } catch {
            return { en: '', mr };
        }
    }

    try {
        const res = await translateText(en, 'en', 'mr');
        return { en, mr: res.translatedText || '' };
    } catch {
        return { en, mr: '' };
    }
}

export async function completeBilingualFields<T extends Record<string, unknown>>(
    payload: T,
    fields: (keyof T)[]
): Promise<T> {
    const next = { ...payload };
    await Promise.all(
        fields.map(async (field) => {
            const raw = next[field];
            if (raw && typeof raw === 'object') {
                (next as Record<string, unknown>)[field as string] = await completeBilingualText(
                    raw as BilingualInput
                );
            }
        })
    );
    return next;
}

export async function completeWebsiteBilingualFields<
    T extends { name?: string; marathiName?: string; officeAddress?: BilingualInput }
>(payload: T): Promise<T> {
    const [names, officeAddress] = await Promise.all([
        completeBilingualText({ en: payload.name || '', mr: payload.marathiName || '' }),
        payload.officeAddress
            ? completeBilingualText(payload.officeAddress)
            : Promise.resolve(undefined),
    ]);

    return {
        ...payload,
        name: names.en || payload.name || payload.marathiName || '',
        marathiName: names.mr || payload.marathiName || payload.name || '',
        ...(officeAddress !== undefined ? { officeAddress } : {}),
    };
}
