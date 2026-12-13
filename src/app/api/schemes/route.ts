import { NextRequest, NextResponse } from 'next/server';
import { resolveAuthorizedContext } from '@/lib/auth';
import { getSchemes, saveScheme } from '@/lib/db';
import { completeBilingualFields } from '@/lib/translate';

export async function GET(req: NextRequest) {
  try {
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'schemes');
    if (errorResponse) return errorResponse;

    const schemes = await getSchemes(siteCode);
    return NextResponse.json({ schemes });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'schemes');
    if (errorResponse) return errorResponse;

    const rawBody = await req.json();
    if (!rawBody.title?.en && !rawBody.title?.mr) {
      return NextResponse.json({ error: 'Scheme title is required' }, { status: 400 });
    }

    const body = await completeBilingualFields(rawBody, [
      'title',
      'shortDescription',
      'eligibility',
      'benefits',
      'applicationProcess',
    ]);

    const created = await saveScheme({
      ...body,
      siteCode,
      order: body.order !== undefined ? body.order : 10,
      isActive: body.isActive !== undefined ? body.isActive : true,
    });

    return NextResponse.json({ success: true, scheme: created });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

