import { NextRequest, NextResponse } from 'next/server';
import { apiErrorResponse } from '@/lib/apiFactory';
import { resolveAuthorizedContext } from '@/lib/auth';
import { getGrievances, saveGrievance } from '@/lib/db';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'grievances');
    if (errorResponse) return errorResponse;

    const list = await getGrievances(siteCode);
    const existing = list.find((g) => g._id === id);
    if (!existing) return NextResponse.json({ error: 'Grievance not found' }, { status: 404 });

    const body = await req.json();
    const updated = await saveGrievance({
      ...existing,
      ...body,
      _id: id,
      siteCode,
    });

    return NextResponse.json({ success: true, grievance: updated });
  } catch (error: unknown) {
    return apiErrorResponse(error);
  }
}

