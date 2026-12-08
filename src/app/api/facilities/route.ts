import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, resolveTargetSite } from '@/lib/auth';
import { getFacilities, saveFacility, deleteFacility } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { siteCode, errorResponse } = await resolveTargetSite(req, user);
    if (errorResponse) return errorResponse;

    const facilities = await getFacilities(siteCode);
    return NextResponse.json({ facilities });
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
      return NextResponse.json({ error: 'Facility name is required' }, { status: 400 });
    }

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

