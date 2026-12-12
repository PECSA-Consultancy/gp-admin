import { NextRequest, NextResponse } from 'next/server';
import { resolveAuthorizedContext } from '@/lib/auth';
import { getNotices, saveNotice } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'notices');
    if (errorResponse) return errorResponse;

    const notices = await getNotices(siteCode);
    return NextResponse.json({ notices });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'notices');
    if (errorResponse) return errorResponse;

    const body = await req.json();
    if (!body.title?.en && !body.title?.mr) {
      return NextResponse.json({ error: 'Notice title is required' }, { status: 400 });
    }

    const created = await saveNotice({
      ...body,
      siteCode,
      publishDate: body.publishDate || new Date().toISOString().split('T')[0],
      isPinned: Boolean(body.isPinned),
      status: body.status || 'published',
    });

    return NextResponse.json({ success: true, notice: created });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

