import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getWebsites, saveWebsite } from '@/lib/db';
import { completeWebsiteBilingualFields } from '@/lib/translate';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const websites = await getWebsites();

    if (user.role === 'admin') {
      const filtered = websites.filter(
        (w) => w.siteCode.toLowerCase() === (user.siteCode || '').toLowerCase()
      );
      return NextResponse.json({ websites: filtered });
    }

    // Superadmin gets all websites
    return NextResponse.json({ websites });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user || user.role !== 'superadmin') {
      return NextResponse.json(
        { error: 'Only Super Administrators can create new Gram Panchayat websites' },
        { status: 403 }
      );
    }

    const rawBody = await req.json();
    if ((!rawBody.name && !rawBody.marathiName) || !rawBody.siteCode || !rawBody.domain) {
      return NextResponse.json(
        { error: 'name (or marathiName), siteCode, and domain are required' },
        { status: 400 }
      );
    }

    const body = await completeWebsiteBilingualFields(rawBody);
    const cleanCode = body.siteCode.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const cleanDomain = body.domain.toLowerCase().trim();

    const created = await saveWebsite({
      ...body,
      siteCode: cleanCode,
      domain: cleanDomain,
      isActive: body.isActive !== undefined ? body.isActive : true,
    });

    return NextResponse.json({ success: true, website: created });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

