import { NextRequest, NextResponse } from 'next/server';
import { resolveAuthorizedContext } from '@/lib/auth';
import { getServices, saveService } from '@/lib/db';
import { completeBilingualFields } from '@/lib/translate';

export async function GET(req: NextRequest) {
  try {
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'services');
    if (errorResponse) return errorResponse;

    const services = await getServices(siteCode);
    return NextResponse.json({ services });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'services');
    if (errorResponse) return errorResponse;

    const rawBody = await req.json();
    if (!rawBody.title?.en && !rawBody.title?.mr) {
      return NextResponse.json({ error: 'Service title is required' }, { status: 400 });
    }

    const body = await completeBilingualFields(rawBody, ['title', 'description']);

    const created = await saveService({
      ...body,
      siteCode,
      order: body.order !== undefined ? body.order : 10,
      isActive: body.isActive !== undefined ? body.isActive : true,
    });

    return NextResponse.json({ success: true, service: created });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

