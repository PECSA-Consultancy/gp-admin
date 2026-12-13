import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, resolveAuthorizedContext } from '@/lib/auth';
import { getWebsiteByCode, saveWebsite, deleteWebsite } from '@/lib/db';
import { completeWebsiteBilingualFields } from '@/lib/translate';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (user.role === 'admin' && user.siteCode?.toLowerCase() !== code.toLowerCase()) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const website = await getWebsiteByCode(code);
    if (!website) return NextResponse.json({ error: 'Website not found' }, { status: 404 });

    return NextResponse.json({ website });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const { user, errorResponse } = await resolveAuthorizedContext(req, 'settings');
    if (errorResponse || !user) return errorResponse || NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (user.role === 'admin' && user.siteCode?.toLowerCase() !== code.toLowerCase()) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const existing = await getWebsiteByCode(code);
    if (!existing) return NextResponse.json({ error: 'Website not found' }, { status: 404 });

    const rawBody = await req.json();
    const body = await completeWebsiteBilingualFields(rawBody);
    const updated = await saveWebsite({
      ...existing,
      ...body,
      siteCode: code, // preserve code
    });

    return NextResponse.json({ success: true, website: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const user = await getAuthUser(req);
    if (!user || user.role !== 'superadmin') {
      return NextResponse.json({ error: 'Only Superadmin can delete websites' }, { status: 403 });
    }

    const success = await deleteWebsite(code);
    if (!success) return NextResponse.json({ error: 'Website not found' }, { status: 404 });

    return NextResponse.json({ success: true, message: `Website ${code} deleted` });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

