import { NextRequest, NextResponse, connection } from 'next/server';
import { PublicLang } from '@/lib/bilingualPayload';
import { PUBLIC_CORS_HEADERS, buildPublicSitePayload } from '@/lib/publicContent';

export async function OPTIONS() {
  return NextResponse.json({}, { headers: PUBLIC_CORS_HEADERS });
}

export async function GET(req: NextRequest) {
  try {
    await connection();
    const url = new URL(req.url);
    const siteParam =
      url.searchParams.get('site') ||
      url.searchParams.get('siteCode') ||
      url.searchParams.get('domain');

    if (!siteParam) {
      return NextResponse.json(
        {
          error:
            'Missing site parameter. Example: ?site=rengepar_d or ?site=gpgankhaira or ?site=gpkatangi',
        },
        { status: 400, headers: PUBLIC_CORS_HEADERS }
      );
    }

    const langParam = url.searchParams.get('lang')?.toLowerCase();
    const lang: PublicLang = langParam === 'en' ? 'en' : 'mr';
    const pageFilter = url.searchParams.get('page') || undefined;

    const payload = await buildPublicSitePayload({
      siteParam,
      pageFilter,
      lang,
      mediaBaseUrl: req.nextUrl.origin,
    });
    if (!payload) {
      return NextResponse.json(
        { error: `Gram Panchayat website '${siteParam}' not found` },
        { status: 404, headers: PUBLIC_CORS_HEADERS }
      );
    }

    return NextResponse.json(payload, { headers: PUBLIC_CORS_HEADERS });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Internal error';
    return NextResponse.json({ error: msg }, { status: 500, headers: PUBLIC_CORS_HEADERS });
  }
}
