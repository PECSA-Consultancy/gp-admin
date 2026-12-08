import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getWebsites } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const allWebsites = await getWebsites();
    // Superadmin sees all websites in their dropdown; Admin only sees their assigned one
    const accessibleWebsites =
      user.role === 'superadmin'
        ? allWebsites
        : allWebsites.filter((w) => w.siteCode.toLowerCase() === (user.siteCode || '').toLowerCase());

    return NextResponse.json({
      success: true,
      user,
      accessibleWebsites,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

