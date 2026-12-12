export type UiLang = 'en' | 'mr';

export function pickText(lang: UiLang, en: string, mr: string): string {
  return lang === 'mr' ? mr : en;
}

export const COMMON_CATEGORY_LABELS = {
  notice: {
    all: { en: 'All', mr: 'सर्व' },
    important: { en: 'Important', mr: 'महत्त्वाचे' },
    gram_sabha: { en: 'Gram Sabha', mr: 'ग्रामसभा' },
    general: { en: 'General', mr: 'सर्वसाधारण' },
    tender: { en: 'Tender', mr: 'निविदा' },
    health: { en: 'Health Camp', mr: 'आरोग्य शिबिर' },
    recruitment: { en: 'Recruitment', mr: 'भरती' },
  },
  noticeStatus: {
    published: { en: 'Published', mr: 'प्रकाशित' },
    draft: { en: 'Draft', mr: 'मसुदा' },
    archived: { en: 'Archived', mr: 'संग्रहित' },
  },
  officialRole: {
    all: { en: 'All', mr: 'सर्व' },
    sarpanch: { en: 'Sarpanch', mr: 'सरपंच' },
    upsarpanch: { en: 'Up-Sarpanch', mr: 'उपसरपंच' },
    gramsevak: { en: 'Officer / Gramsevak', mr: 'अधिकारी / ग्रामसेवक' },
    ward_member: { en: 'Ward Members', mr: 'वॉर्ड सदस्य' },
    staff: { en: 'Staff', mr: 'कर्मचारी' },
  },
  schemeSponsor: {
    central: { en: 'Central Govt', mr: 'केंद्र शासन' },
    state: { en: 'State Govt', mr: 'महाराष्ट्र शासन' },
    panchayat: { en: 'Gram Panchayat', mr: 'ग्रामपंचायत' },
  },
  schemeCategory: {
    agriculture: { en: 'Agriculture', mr: 'कृषी' },
    housing: { en: 'Housing', mr: 'घरकुल' },
    women_child: { en: 'Women & Child', mr: 'महिला व बालकल्याण' },
    health: { en: 'Healthcare', mr: 'आरोग्य' },
    education: { en: 'Education', mr: 'शिक्षण' },
    social_welfare: { en: 'Social Welfare', mr: 'समाजकल्याण' },
    employment: { en: 'Employment', mr: 'रोजगार' },
  },
  serviceCategory: {
    certificates: { en: 'Certificates', mr: 'दाखले' },
    revenue: { en: 'Revenue & Tax', mr: 'कर आकारणी' },
    water_sanitation: { en: 'Water & Sanitation', mr: 'पाणीपुरवठा व स्वच्छता' },
    noc: { en: 'NOC', mr: 'ना-हरकत प्रमाणपत्र' },
    social: { en: 'Social Welfare', mr: 'सामाजिक कल्याण' },
  },
  galleryCategory: {
    development: { en: 'Development', mr: 'विकासकामे' },
    festivals: { en: 'Festivals', mr: 'सण व उत्सव' },
    swachhata: { en: 'Swachhata', mr: 'स्वच्छता अभियान' },
    events: { en: 'Events', mr: 'कार्यक्रम' },
    heritage: { en: 'Heritage', mr: 'वारसा' },
    general: { en: 'General', mr: 'इतर' },
  },
  facilityCategory: {
    education: { en: 'Education', mr: 'शिक्षण' },
    health: { en: 'Healthcare', mr: 'आरोग्य' },
    water: { en: 'Drinking Water', mr: 'पिण्याचे पाणी' },
    sanitation: { en: 'Sanitation', mr: 'स्वच्छता' },
    roads: { en: 'Roads', mr: 'रस्ते' },
    community: { en: 'Community', mr: 'सामाजिक' },
    energy: { en: 'Solar / Energy', mr: 'सौर / ऊर्जा' },
  },
  grievanceStatus: {
    pending: { en: 'Pending', mr: 'प्रलंबित' },
    in_progress: { en: 'In Progress', mr: 'प्रगतीपथावर' },
    resolved: { en: 'Resolved', mr: 'निकाली काढलेले' },
    rejected: { en: 'Rejected', mr: 'नामंजूर' },
  },
  grievancePriority: {
    low: { en: 'Low', mr: 'कमी' },
    medium: { en: 'Medium', mr: 'मध्यम' },
    high: { en: 'High', mr: 'उच्च' },
    urgent: { en: 'Urgent', mr: 'तातडीचे' },
  },
  grievanceCategory: {
    water: { en: 'Water Supply', mr: 'पाणीपुरवठा' },
    road: { en: 'Roads & Drains', mr: 'रस्ते व गटारे' },
    electricity: { en: 'Street Lights', mr: 'पथदिवे / वीज' },
    sanitation: { en: 'Sanitation', mr: 'स्वच्छता' },
    tax: { en: 'Property Tax', mr: 'मालमत्ता कर' },
    certificate: { en: 'Certificates', mr: 'दाखले' },
    other: { en: 'Other', mr: 'इतर' },
  },
} as const;

export function labelOf(
  group: Record<string, { en: string; mr: string }>,
  key: string | undefined,
  lang: UiLang,
  fallback = ''
): string {
  if (!key) return fallback;
  const entry = group[key];
  if (!entry) return fallback || key;
  return lang === 'mr' ? entry.mr : entry.en;
}
