import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { isSupportedLang, translateText } from '@/lib/translate';

const MAX_TRANSLATE_CHARS = 5000;

export async function POST(req: NextRequest) {
    try {
        const user = await getAuthUser(req);
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = (await req.json()) as {
            text?: unknown;
            from?: unknown;
            to?: unknown;
        };

        if (typeof body.text !== 'string') {
            return NextResponse.json({ error: 'Invalid text payload' }, { status: 400 });
        }

        if (!isSupportedLang(body.from) || !isSupportedLang(body.to)) {
            return NextResponse.json(
                { error: 'Supported languages are "en" and "mr"' },
                { status: 400 }
            );
        }

        if (body.text.length > MAX_TRANSLATE_CHARS) {
            return NextResponse.json(
                { error: `Text exceeds maximum length of ${MAX_TRANSLATE_CHARS} characters` },
                { status: 400 }
            );
        }

        if (!body.text.trim() || body.from === body.to) {
            return NextResponse.json({ translatedText: body.text });
        }

        const result = await translateText(body.text, body.from, body.to);
        return NextResponse.json(result);
    } catch (error) {
        console.error('Translation API error:', error);
        return NextResponse.json(
            { error: 'Translation service temporarily unavailable' },
            { status: 502 }
        );
    }
}
