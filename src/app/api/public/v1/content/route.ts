import { NextRequest, NextResponse } from 'next/server';
import {
  getWebsites,
  getWebsiteByCode,
  getPageSections,
  getNotices,
  getOfficials,
  getSchemes,
  getServices,
  getGalleryItems,
  getFacilities,
} from '@/lib/db';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-site-code',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: CORS_HEADERS });
}

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const siteParam =
      url.searchParams.get('site') ||
      url.searchParams.get('siteCode') ||
      url.searchParams.get('domain');

    if (!siteParam) {
      return NextResponse.json(
        { error: 'Missing site parameter. Example: ?site=gpgankhaira or ?site=gpkatangi' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const allWebsites = await getWebsites();
    // Match by siteCode or domain
    const website = allWebsites.find(
      (w) =>
        w.siteCode.toLowerCase() === siteParam.toLowerCase() ||
        w.domain.toLowerCase() === siteParam.toLowerCase()
    );

    if (!website) {
      return NextResponse.json(
        { error: `Gram Panchayat website '${siteParam}' not found` },
        { status: 404, headers: CORS_HEADERS }
      );
    }

    const siteCode = website.siteCode;
    const pageFilter = url.searchParams.get('page') || undefined;

    // Fetch all active, published content
    const [allSections, allNotices, allOfficials, allSchemes, allServices, allGallery, allFacilities] =
      await Promise.all([
        getPageSections(siteCode, pageFilter),
        getNotices(siteCode),
        getOfficials(siteCode),
        getSchemes(siteCode),
        getServices(siteCode),
        getGalleryItems(siteCode),
        getFacilities(siteCode),
      ]);

    // Filter to only visible/active items for public consumption
    const publishedSections = allSections.filter((s) => s.isVisible);
    const publishedNotices = allNotices.filter((n) => n.status === 'published');
    const activeOfficials = allOfficials.filter((o) => o.isActive);
    const activeSchemes = allSchemes.filter((s) => s.isActive);
    const activeServices = allServices.filter((s) => s.isActive);

    // Group sections by page for convenience
    const sectionsByPage: Record<string, Record<string, any>> = {};
    for (const sec of publishedSections) {
      if (!sectionsByPage[sec.page]) {
        sectionsByPage[sec.page] = {};
      }
      sectionsByPage[sec.page][sec.sectionKey] = sec;
    }

    return NextResponse.json(
      {
        success: true,
        siteCode,
        website,
        sections: publishedSections,
        sectionsByPage,
        notices: publishedNotices,
        officials: activeOfficials,
        schemes: activeSchemes,
        services: activeServices,
        gallery: allGallery,
        facilities: allFacilities,
      },
      { headers: CORS_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal error' },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}

