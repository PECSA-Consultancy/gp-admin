import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, resolveTargetSite } from '@/lib/auth';
import { getSchemes, saveScheme, deleteScheme } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { siteCode, errorResponse } = await resolveTargetSite(req, user);
    if (errorResponse) return errorResponse;

    const schemes = await getSchemes(siteCode);
    return NextResponse.json({ schemes });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { siteCode, errorResponse } = await resolveTargetSite(req, user);
    if (errorResponse) return errorResponse;

    const body = await req.json();
    if (!body.title?.en && !body.title?.mr) {
      return NextResponse.json({ error: 'Scheme title is required' }, { status: 400 });
    }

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

