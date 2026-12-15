import { NextRequest, NextResponse, connection } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getSuperAdminOverview } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    await connection();
    const user = await getAuthUser(req);
    if (!user || user.role !== 'superadmin') {
      return NextResponse.json(
        { error: 'Forbidden: Super Administrator access required' },
        { status: 403 }
      );
    }

    const overview = await getSuperAdminOverview();
    return NextResponse.json({
      success: true,
      ...overview,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load platform overview';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
