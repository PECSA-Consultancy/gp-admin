import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, resolveTargetSite } from '@/lib/auth';
import { getGalleryItems, saveGalleryItem, deleteGalleryItem } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { siteCode, errorResponse } = await resolveTargetSite(req, user);
    if (errorResponse) return errorResponse;

    const items = await getGalleryItems(siteCode);
    return NextResponse.json({ gallery: items });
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
    if (!body.imageUrl) {
      return NextResponse.json({ error: 'Image URL is required' }, { status: 400 });
    }

    const created = await saveGalleryItem({
      ...body,
      siteCode,
      order: body.order !== undefined ? body.order : 10,
    });

    return NextResponse.json({ success: true, item: created });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

