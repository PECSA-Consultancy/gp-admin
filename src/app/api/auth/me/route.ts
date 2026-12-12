import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getUserById, getWebsites } from '@/lib/db';
import { resolveUserModules } from '@/lib/modules';

export async function GET(req: NextRequest) {
  try {
    const tokenUser = await getAuthUser(req);
    if (!tokenUser) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const dbUser = tokenUser.id ? await getUserById(tokenUser.id) : null;
    if (dbUser && !dbUser.isActive) {
      return NextResponse.json({ error: 'Account is deactivated' }, { status: 403 });
    }

    const effectiveUser = {
      id: dbUser?._id || tokenUser.id,
      name: dbUser?.name || tokenUser.name,
      username: dbUser?.username || tokenUser.username,
      email: dbUser?.email || tokenUser.email,
      role: dbUser?.role || tokenUser.role,
      designationLabel:
        dbUser?.designationLabel ||
        tokenUser.designationLabel ||
        ((dbUser?.role || tokenUser.role) === 'superadmin' ? 'Super Admin' : 'Website Admin'),
      allowedModules: resolveUserModules(
        dbUser?.role || tokenUser.role,
        dbUser?.allowedModules ?? tokenUser.allowedModules
      ),
      siteCode: dbUser ? dbUser.siteCode : tokenUser.siteCode,
    };

    const allWebsites = await getWebsites();
    const accessibleWebsites =
      effectiveUser.role === 'superadmin'
        ? allWebsites
        : allWebsites.filter(
            (w) => w.siteCode.toLowerCase() === (effectiveUser.siteCode || '').toLowerCase()
          );

    return NextResponse.json({
      success: true,
      user: effectiveUser,
      accessibleWebsites,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
