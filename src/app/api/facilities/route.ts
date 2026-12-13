import { NextRequest, NextResponse } from 'next/server';
import { resolveAuthorizedContext } from '@/lib/auth';
import { getFacilities, saveFacility } from '@/lib/db';
import { completeBilingualFields } from '@/lib/translate';

export async function GET(req: NextRequest) {
  try {
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'facilities');
    if (errorResponse) return errorResponse;

    const facilities = await getFacilities(siteCode);
    return NextResponse.json({ facilities });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'facilities');
    if (errorResponse) return errorResponse;

    const rawBody = await req.json();
    if (!rawBody.name?.en && !rawBody.name?.mr) {
      return NextResponse.json({ error: 'Facility name is required' }, { status: 400 });
    }

    const body = await completeBilingualFields(rawBody, ['name', 'description']);

    const created = await saveFacility({
      ...body,
      siteCode,
      order: body.order !== undefined ? body.order : 10,
    });

    return NextResponse.json({ success: true, facility: created });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

