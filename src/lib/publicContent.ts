import {
  getFacilities,
  getGalleryItems,
  getNotices,
  getOfficials,
  getPageSections,
  getSchemes,
  getServices,
  getWebsites,
} from '@/lib/db';
import {
  PublicLang,
  flattenBilingualForLang,
  normalizeBilingualFallbacks,
} from '@/lib/bilingualPayload';
import { RENGEPAR_SITE_CODE, isRengeparSiteAlias } from '@/lib/seedRengepar';

export const PUBLIC_CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-site-code',
};

function resolveMediaUrlsDeep<T>(value: T, mediaBaseUrl?: string): T {
  if (!mediaBaseUrl) return value;
  const normalizedBase = mediaBaseUrl.replace(/\/$/, '');

  if (typeof value === 'string') {
    if (value.startsWith('/api/media/')) {
      return `${normalizedBase}${value}` as T;
    }
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => resolveMediaUrlsDeep(item, normalizedBase)) as T;
  }

  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      out[key] = resolveMediaUrlsDeep(entry, normalizedBase);
    }
    return out as T;
  }

  return value;
}

export async function buildPublicSitePayload(options: {
  siteParam: string;
  pageFilter?: string;
  lang?: PublicLang;
  mediaBaseUrl?: string;
}) {
  const { siteParam, pageFilter, lang = 'mr', mediaBaseUrl } = options;
  const allWebsites = await getWebsites();

  let rawWebsite = allWebsites.find(
    (w) =>
      w.siteCode.toLowerCase() === siteParam.toLowerCase() ||
      w.domain.toLowerCase() === siteParam.toLowerCase()
  );

  let matchedViaAlias = false;
  if (!rawWebsite && isRengeparSiteAlias(siteParam)) {
    rawWebsite = allWebsites.find(
      (w) => w.siteCode.toLowerCase() === RENGEPAR_SITE_CODE || isRengeparSiteAlias(w.siteCode)
    );
    matchedViaAlias = Boolean(rawWebsite);
  }

  if (!rawWebsite) {
    return null;
  }

  const canonicalSiteCode = rawWebsite.siteCode;
  const responseSiteCode = matchedViaAlias ? siteParam : canonicalSiteCode;

  const [allSections, allNotices, allOfficials, allSchemes, allServices, allGallery, allFacilities] =
    await Promise.all([
      getPageSections(canonicalSiteCode, pageFilter),
      getNotices(canonicalSiteCode),
      getOfficials(canonicalSiteCode),
      getSchemes(canonicalSiteCode),
      getServices(canonicalSiteCode),
      getGalleryItems(canonicalSiteCode),
      getFacilities(canonicalSiteCode),
    ]);

  const website = normalizeBilingualFallbacks({
    ...rawWebsite,
    name: rawWebsite.name || rawWebsite.marathiName || '',
    marathiName: rawWebsite.marathiName || rawWebsite.name || '',
  });
  const publishedSections = normalizeBilingualFallbacks(allSections.filter((s) => s.isVisible));
  const publishedNotices = normalizeBilingualFallbacks(
    allNotices.filter((n) => n.status === 'published')
  );
  const activeOfficials = normalizeBilingualFallbacks(allOfficials.filter((o) => o.isActive));
  const activeSchemes = normalizeBilingualFallbacks(allSchemes.filter((s) => s.isActive));
  const activeServices = normalizeBilingualFallbacks(allServices.filter((s) => s.isActive));
  const gallery = normalizeBilingualFallbacks(allGallery);
  const facilities = normalizeBilingualFallbacks(allFacilities);

  const sectionsByPage: Record<string, Record<string, unknown>> = {};
  for (const sec of publishedSections) {
    if (!sectionsByPage[sec.page]) {
      sectionsByPage[sec.page] = {};
    }
    sectionsByPage[sec.page][sec.sectionKey] = sec;
  }

  const localizedSections = flattenBilingualForLang(publishedSections, lang) as Array<
    Record<string, unknown> & { page: string; sectionKey: string }
  >;
  const localizedSectionsByPage: Record<string, Record<string, unknown>> = {};
  for (const sec of localizedSections) {
    if (!localizedSectionsByPage[sec.page]) {
      localizedSectionsByPage[sec.page] = {};
    }
    localizedSectionsByPage[sec.page][sec.sectionKey] = sec;
  }

  const localizedWebsite = {
    ...(flattenBilingualForLang(website, lang) as Record<string, unknown>),
    displayName: lang === 'mr' ? website.marathiName || website.name : website.name || website.marathiName,
  };

  return resolveMediaUrlsDeep(
    {
      success: true,
      siteCode: responseSiteCode,
      canonicalSiteCode,
      lang,
      website,
      sections: publishedSections,
      sectionsByPage,
      notices: publishedNotices,
      officials: activeOfficials,
      schemes: activeSchemes,
      services: activeServices,
      gallery,
      facilities,
      localized: {
        lang,
        website: localizedWebsite,
        sections: localizedSections,
        sectionsByPage: localizedSectionsByPage,
        notices: flattenBilingualForLang(publishedNotices, lang),
        officials: flattenBilingualForLang(activeOfficials, lang),
        schemes: flattenBilingualForLang(activeSchemes, lang),
        services: flattenBilingualForLang(activeServices, lang),
        gallery: flattenBilingualForLang(gallery, lang),
        facilities: flattenBilingualForLang(facilities, lang),
      },
    },
    mediaBaseUrl
  );
}
