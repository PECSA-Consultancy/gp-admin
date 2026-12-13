import { NextRequest, NextResponse } from 'next/server';
import { resolveAuthorizedContext } from '@/lib/auth';
import { saveScheme, deleteScheme } from '@/lib/db';
import { completeBilingualFields } from '@/lib/translate';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'schemes');
    if (errorResponse) return errorResponse;

    const rawBody = await req.json();
    const body = await completeBilingualFields(rawBody, [
      'title',
      'shortDescription',
      'eligibility',
      'benefits',
      'applicationProcess',
    ]);
    const updated = await saveScheme({
      ...body,
      _id: id,
      siteCode,
    });

    return NextResponse.json({ success: true, scheme: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'schemes');
    if (errorResponse) return errorResponse;

    const success = await deleteScheme(id, siteCode);
    if (!success) return NextResponse.json({ error: 'Scheme not found' }, { status: 404 });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

