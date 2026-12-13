import { NextRequest, NextResponse } from 'next/server';
import { resolveAuthorizedContext } from '@/lib/auth';
import { getOfficials, saveOfficial } from '@/lib/db';
import { completeBilingualFields } from '@/lib/translate';

export async function GET(req: NextRequest) {
  try {
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'officials');
    if (errorResponse) return errorResponse;

    const officials = await getOfficials(siteCode);
    return NextResponse.json({ officials });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'officials');
    if (errorResponse) return errorResponse;

    const rawBody = await req.json();
    if (!rawBody.name?.en && !rawBody.name?.mr) {
      return NextResponse.json({ error: 'Official name is required' }, { status: 400 });
    }

    const body = await completeBilingualFields(rawBody, ['name', 'designation']);

    const created = await saveOfficial({
      ...body,
      siteCode,
      order: body.order !== undefined ? body.order : 10,
      isActive: body.isActive !== undefined ? body.isActive : true,
    });

    return NextResponse.json({ success: true, official: created });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

