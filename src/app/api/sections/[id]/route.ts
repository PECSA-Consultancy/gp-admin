import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, requireModuleAccess, resolveTargetSite } from '@/lib/auth';
import { savePageSection, deletePageSection, getPageSections } from '@/lib/db';
import { completeBilingualFields } from '@/lib/translate';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const moduleError = requireModuleAccess(user, 'page_studio');
    if (moduleError) return moduleError;

    const { siteCode, errorResponse } = await resolveTargetSite(req, user);
    if (errorResponse) return errorResponse;

    const rawBody = await req.json();

    // Verify the section belongs to this siteCode
    const existingList = await getPageSections(siteCode);
    const existing = existingList.find((s) => s._id === id);

    if (!existing) {
      return NextResponse.json(
        { error: 'Section not found for current Gram Panchayat website' },
        { status: 404 }
      );
    }

    const body = await completeBilingualFields(rawBody, [
      'title',
      'subtitle',
      'description',
      'content',
    ]);

    const updated = await savePageSection({
      ...existing,
      ...body,
      _id: id,
      siteCode, // enforce siteCode
      updatedBy: user.username,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, section: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const moduleError = requireModuleAccess(user, 'page_studio');
    if (moduleError) return moduleError;

    const { siteCode, errorResponse } = await resolveTargetSite(req, user);
    if (errorResponse) return errorResponse;

    const success = await deletePageSection(id, siteCode);
    if (!success) return NextResponse.json({ error: 'Section not found' }, { status: 404 });

    return NextResponse.json({ success: true, message: 'Section removed successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

