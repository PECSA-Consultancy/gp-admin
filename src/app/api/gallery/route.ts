import { NextRequest, NextResponse } from 'next/server';
import { resolveAuthorizedContext } from '@/lib/auth';
import { getGalleryItems, saveGalleryItem } from '@/lib/db';
import { completeBilingualFields } from '@/lib/translate';

export async function GET(req: NextRequest) {
  try {
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'gallery');
    if (errorResponse) return errorResponse;

    const items = await getGalleryItems(siteCode);
    return NextResponse.json({ gallery: items });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'gallery');
    if (errorResponse) return errorResponse;

    const rawBody = await req.json();
    if (!rawBody.imageUrl) {
      return NextResponse.json({ error: 'Image URL is required' }, { status: 400 });
    }

    const body = await completeBilingualFields(rawBody, ['title']);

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

