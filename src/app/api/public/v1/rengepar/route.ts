import { NextRequest, NextResponse, connection } from 'next/server';
import { PublicLang } from '@/lib/bilingualPayload';
import { PUBLIC_CORS_HEADERS, buildPublicSitePayload } from '@/lib/publicContent';
import { RENGEPAR_SITE_CODE } from '@/lib/seedRengepar';
import { saveGrievance } from '@/lib/db';
import type { GrievanceData } from '@/types';

const VALID_CATEGORIES = new Set<GrievanceData['category']>([
  'water',
  'electricity',
  'sanitation',
  'roads',
  'tax',
  'other',
]);

function normalizeGrievanceCategory(input: unknown): GrievanceData['category'] {
  if (input === 'road') return 'roads';
  if (typeof input === 'string' && VALID_CATEGORIES.has(input as GrievanceData['category'])) {
    return input as GrievanceData['category'];
  }
  return 'other';
}

export async function OPTIONS() {
  return NextResponse.json({}, { headers: PUBLIC_CORS_HEADERS });
}

export async function GET(req: NextRequest) {
  try {
    await connection();
    const url = new URL(req.url);
    const langParam = url.searchParams.get('lang')?.toLowerCase();
    const lang: PublicLang = langParam === 'en' ? 'en' : 'mr';
    const pageFilter = url.searchParams.get('page') || undefined;
    const resource = url.searchParams.get('resource')?.toLowerCase();

    const payload = await buildPublicSitePayload({
      siteParam: RENGEPAR_SITE_CODE,
      pageFilter,
      lang,
      mediaBaseUrl: req.nextUrl.origin,
    });

    if (!payload) {
      return NextResponse.json(
        { error: 'Gram Panchayat Rengepar/D. data not initialized' },
        { status: 404, headers: PUBLIC_CORS_HEADERS }
      );
    }

    if (resource && resource !== 'all') {
      const resourceMap: Record<string, unknown> = {
        website: payload.website,
        sections: payload.sections,
        sectionsByPage: payload.sectionsByPage,
        notices: payload.notices,
        officials: payload.officials,
        schemes: payload.schemes,
        services: payload.services,
        gallery: payload.gallery,
        facilities: payload.facilities,
        localized: payload.localized,
      };
      if (!(resource in resourceMap)) {
        return NextResponse.json(
          {
            error: `Unknown resource '${resource}'. Valid options: website, sections, notices, officials, schemes, services, gallery, facilities, localized`,
          },
          { status: 400, headers: PUBLIC_CORS_HEADERS }
        );
      }

      return NextResponse.json(
        {
          success: true,
          siteCode: payload.siteCode,
          lang: payload.lang,
          [resource]: resourceMap[resource],
        },
        { headers: PUBLIC_CORS_HEADERS }
      );
    }

    return NextResponse.json(payload, { headers: PUBLIC_CORS_HEADERS });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Internal error';
    return NextResponse.json({ error: msg }, { status: 500, headers: PUBLIC_CORS_HEADERS });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      citizenName?: string;
      mobile?: string;
      email?: string;
      wardNumber?: string;
      subject?: string;
      description?: string;
      category?: string;
    };

    if (!body.citizenName || !body.mobile || !body.subject || !body.description) {
      return NextResponse.json(
        { error: 'citizenName, mobile, subject, and description are required' },
        { status: 400, headers: PUBLIC_CORS_HEADERS }
      );
    }

    const grievance = await saveGrievance({
      siteCode: RENGEPAR_SITE_CODE,
      citizenName: body.citizenName,
      mobile: body.mobile,
      email: body.email || '',
      wardNumber: body.wardNumber || '',
      subject: body.subject,
      description: body.description,
      category: normalizeGrievanceCategory(body.category),
      status: 'pending',
    });

    return NextResponse.json(
      {
        success: true,
        siteCode: RENGEPAR_SITE_CODE,
        message: 'Your inquiry/grievance for Rengepar/D. has been recorded. Reference ID: ' + grievance._id,
        referenceId: grievance._id,
      },
      { headers: PUBLIC_CORS_HEADERS }
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to submit inquiry';
    return NextResponse.json({ error: msg }, { status: 500, headers: PUBLIC_CORS_HEADERS });
  }
}
