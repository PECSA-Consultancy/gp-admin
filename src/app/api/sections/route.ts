import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, requireModuleAccess, resolveTargetSite } from '@/lib/auth';
import { getPageSections, savePageSection } from '@/lib/db';
import { completeBilingualFields } from '@/lib/translate';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { siteCode, errorResponse } = await resolveTargetSite(req, user);
    if (errorResponse) return errorResponse;

    const url = new URL(req.url);
    const page = url.searchParams.get('page') || undefined;

    const sections = await getPageSections(siteCode, page);
    return NextResponse.json({ siteCode, page, sections });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const moduleError = requireModuleAccess(user, 'page_studio');
    if (moduleError) return moduleError;

    const { siteCode, errorResponse } = await resolveTargetSite(req, user);
    if (errorResponse) return errorResponse;

    const rawBody = await req.json();
    if (!rawBody.page || !rawBody.sectionKey || !rawBody.name) {
      return NextResponse.json(
        { error: 'page, sectionKey, and name are required' },
        { status: 400 }
      );
    }

    const body = await completeBilingualFields(rawBody, [
      'title',
      'subtitle',
      'description',
      'content',
    ]);

    const newSection = await savePageSection({
      ...body,
      siteCode,
      title: body.title || { en: '', mr: '' },
      subtitle: body.subtitle || { en: '', mr: '' },
      description: body.description || { en: '', mr: '' },
      content: body.content || { en: '', mr: '' },
      order: body.order || 99,
      isVisible: body.isVisible !== undefined ? body.isVisible : true,
      updatedBy: user.username,
    });

    return NextResponse.json({ success: true, section: newSection });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

