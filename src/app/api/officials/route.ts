import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, resolveTargetSite } from '@/lib/auth';
import { getOfficials, saveOfficial, deleteOfficial } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { siteCode, errorResponse } = await resolveTargetSite(req, user);
    if (errorResponse) return errorResponse;

    const officials = await getOfficials(siteCode);
    return NextResponse.json({ officials });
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
    if (!body.name?.en && !body.name?.mr) {
      return NextResponse.json({ error: 'Official name is required' }, { status: 400 });
    }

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

