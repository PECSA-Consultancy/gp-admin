import { ModuleKey, UserRole } from '@/types';

export interface ModuleDefinition {
  key: ModuleKey;
  label: string;
  marathiLabel: string;
  description: string;
  marathiDescription?: string;
  href: string;
  group: 'central' | 'website_admin' | 'erp_modules' | 'superadmin';
  superAdminOnly?: boolean;
  comingSoon?: boolean;
}

export const ALL_MODULES: ModuleDefinition[] = [
  {
    key: 'overview',
    label: 'Control Dashboard',
    marathiLabel: 'मुख्य डॅशबोर्ड',
    description: 'KPIs, analytics charts, and quick actions',
    marathiDescription: 'मुख्य आकडेवारी, आलेख आणि झटपट कृती',
    href: '/admin',
    group: 'central',
  },
  {
    key: 'notices',
    label: 'Notices & Circulars',
    marathiLabel: 'सूचना व निविदा',
    description: 'Publish announcements, Gram Sabha notices, and tenders',
    marathiDescription: 'जाहिराती, ग्रामसभा सूचना आणि निविदा प्रसिद्ध करा',
    href: '/admin/notices',
    group: 'website_admin',
  },
  {
    key: 'officials',
    label: 'Officials & Committee',
    marathiLabel: 'पदाधिकारी व सदस्य',
    description: 'Manage Sarpanch, Up-Sarpanch, Gramsevak, and ward members',
    marathiDescription: 'सरपंच, उपसरपंच, ग्रामसेवक व वॉर्ड सदस्यांची माहिती व्यवस्थापित करा',
    href: '/admin/officials',
    group: 'website_admin',
  },
  {
    key: 'schemes',
    label: 'Welfare Schemes',
    marathiLabel: 'शासकीय योजना',
    description: 'Manage central, state, and panchayat welfare schemes',
    marathiDescription: 'केंद्र, राज्य व ग्रामपंचायत कल्याणकारी योजना व्यवस्थापित करा',
    href: '/admin/schemes',
    group: 'website_admin',
  },
  {
    key: 'services',
    label: 'Citizen Services',
    marathiLabel: 'नागरिक सेवा',
    description: 'Manage certificates, tax services, and citizen charters',
    marathiDescription: 'दाखले, कर सेवा आणि नागरिक सनद व्यवस्थापित करा',
    href: '/admin/services',
    group: 'website_admin',
  },
  {
    key: 'gallery',
    label: 'Photo Gallery',
    marathiLabel: 'छायाचित्र दालन',
    description: 'Upload and categorize village & development photos',
    marathiDescription: 'गावातील आणि विकासकामांचे छायाचित्र अपलोड व वर्गीकृत करा',
    href: '/admin/gallery',
    group: 'website_admin',
  },
  {
    key: 'facilities',
    label: 'Facilities & Assets',
    marathiLabel: 'सार्वजनिक सुविधा',
    description: 'Manage schools, health centers, water sources, and assets',
    marathiDescription: 'शाळा, आरोग्य केंद्रे, पाणी स्रोत आणि मालमत्ता व्यवस्थापित करा',
    href: '/admin/facilities',
    group: 'website_admin',
  },
  {
    key: 'grievances',
    label: 'Complaints Kanban',
    marathiLabel: 'तक्रार निवारण',
    description: 'Track and resolve citizen complaints across workflow stages',
    marathiDescription: 'नागरिकांच्या तक्रारींचा मागोवा घ्या व निवारण करा',
    href: '/admin/grievances',
    group: 'website_admin',
  },
  {
    key: 'settings',
    label: 'Contact & Portal Info',
    marathiLabel: 'संपर्क व कार्यालय माहिती',
    description: 'Edit Panchayat address, phone, email, and social links',
    marathiDescription: 'ग्रामपंचायतीचा पत्ता, फोन, ईमेल व सामाजिक दुवे अद्ययावत करा',
    href: '/admin/settings',
    group: 'website_admin',
  },
  {
    key: 'housing',
    label: 'Housing & Namuna 8/9/10/A',
    marathiLabel: 'घरकुल व नमुना ८ / ९(क) / १० / अ',
    description: 'Manage Namuna 8 register, Namuna 9(Ka) demand bills, Namuna 10 receipts, and Namuna A writs',
    marathiDescription: 'नमुना ८ मालमत्ता नोंदवही, नमुना ९(क) मागणी बिल, नमुना १० पावती व नमुना अ (रिट) व्यवस्थापित करा',
    href: '/admin/housing',
    group: 'erp_modules',
  },
  {
    key: 'tax_collector',
    label: 'Property Tax & DCB',
    marathiLabel: 'मालमत्ता कर व वसुली',
    description: 'Property tax calculator, Namuna 9(Ka) bulk bills, UPI/Cash receipts, and DCB ledger',
    marathiDescription: 'मालमत्ता कर गणना, नमुना ९(क) बिले, वसुली पावती आणि DCB खातेवही',
    href: '/admin/tax',
    group: 'erp_modules',
  },
  {
    key: 'certificates',
    label: 'Digital Certificates',
    marathiLabel: 'डिजिटल दाखले (नमुना ८/९/ना-हरकत)',
    description: 'Residence, Income, No Dues, Water & Housing NOC printable certificates with QR seal',
    marathiDescription: 'रहिवासी, उत्पन्न, थकबाकी नसल्याचे, नळ व बांधकाम ना-हरकत डिजिटल दाखले',
    href: '/admin/certificates',
    group: 'erp_modules',
  },
  {
    key: 'smart_governance',
    label: 'Gram Sabha & Governance',
    marathiLabel: 'ग्रामसभा व स्मार्ट प्रशासन',
    description: 'Gram Sabha scheduler, minutes/resolutions, household directory, and scheme eligibility engine',
    marathiDescription: 'ग्रामसभा वेळापत्रक, इतिवृत्त/ठराव, कुटुंब नोंदवही आणि योजना पात्रता तपासणी',
    href: '/admin/governance',
    group: 'erp_modules',
  },
  {
    key: 'websites',
    label: 'All GP Websites',
    marathiLabel: 'सर्व ग्रामपंचायत पोर्टल्स',
    description: 'Register and configure multi-tenant Gram Panchayat portals',
    marathiDescription: 'सर्व ग्रामपंचायत संकेतस्थळांची नोंदणी व संरचना करा',
    href: '/admin/websites',
    group: 'superadmin',
    superAdminOnly: true,
  },
  {
    key: 'users',
    label: 'Users & Module RBAC',
    marathiLabel: 'वापरकर्ते व अधिकार',
    description: 'Create users and assign multi-module access permissions',
    marathiDescription: 'वापरकर्ते तयार करा आणि विभागनिहाय अधिकार द्या',
    href: '/admin/users',
    group: 'superadmin',
    superAdminOnly: true,
  },
  {
    key: 'api_docs',
    label: 'Headless API Docs',
    marathiLabel: 'API दस्तऐवज',
    description: 'REST endpoints for client Gram Panchayat websites',
    marathiDescription: 'ग्रामपंचायत संकेतस्थळांसाठी REST API मार्गदर्शक',
    href: '/admin/api-docs',
    group: 'superadmin',
    superAdminOnly: true,
  },
];

export const DEFAULT_WEBSITE_ADMIN_MODULES: ModuleKey[] = [
  'overview',
  'notices',
  'officials',
  'schemes',
  'services',
  'gallery',
  'facilities',
  'grievances',
  'settings',
];

export const ROLE_MODULE_PRESETS: {
  id: string;
  label: string;
  marathiLabel: string;
  designation: string;
  modules: ModuleKey[];
}[] = [
  {
    id: 'website_admin',
    label: 'Website Admin',
    marathiLabel: 'वेबसाइट ॲडमिन',
    designation: 'Website Admin',
    modules: [...DEFAULT_WEBSITE_ADMIN_MODULES],
  },
  {
    id: 'sarpanch',
    label: 'Sarpanch / Leadership',
    marathiLabel: 'सरपंच / नेतृत्व',
    designation: 'Sarpanch',
    modules: [
      'overview',
      'notices',
      'officials',
      'schemes',
      'grievances',
      'housing',
      'smart_governance',
      'certificates',
    ],
  },
  {
    id: 'housing_officer',
    label: 'Housing & Namuna 8/9/10 Operator',
    marathiLabel: 'घरकुल व नमुना ८/९/१० विभाग',
    designation: 'Housing Officer',
    modules: ['overview', 'housing', 'schemes', 'facilities', 'grievances'],
  },
  {
    id: 'tax_collector',
    label: 'Tax Collector',
    marathiLabel: 'कर संकलक (वसुली)',
    designation: 'Tax Collector',
    modules: ['overview', 'tax_collector', 'housing', 'certificates', 'grievances'],
  },
  {
    id: 'data_entry',
    label: 'Data Entry Operator',
    marathiLabel: 'डेटा एंट्री ऑपरेटर',
    designation: 'Data Entry Operator',
    modules: ['overview', 'notices', 'gallery', 'facilities', 'schemes', 'services', 'housing'],
  },
  {
    id: 'full_gp',
    label: 'Full GP Suite (All Modules)',
    marathiLabel: 'संपूर्ण ग्रामपंचायत संच (सर्व विभाग)',
    designation: 'GP Administrator',
    modules: [
      ...DEFAULT_WEBSITE_ADMIN_MODULES,
      'housing',
      'tax_collector',
      'certificates',
      'smart_governance',
    ],
  },
];

export function resolveUserModules(
  role: UserRole,
  allowedModules?: ModuleKey[] | null
): ModuleKey[] {
  if (role === 'superadmin') {
    return ALL_MODULES.map((m) => m.key);
  }
  if (Array.isArray(allowedModules) && allowedModules.length > 0) {
    // Always ensure 'overview' is present if user has dashboard access, and strip superAdminOnly keys
    const superOnly = new Set(ALL_MODULES.filter((m) => m.superAdminOnly).map((m) => m.key));
    const cleaned = allowedModules.filter((k) => !superOnly.has(k));
    return cleaned.includes('overview') ? cleaned : ['overview', ...cleaned];
  }
  return [...DEFAULT_WEBSITE_ADMIN_MODULES];
}

export function hasModuleAccess(
  user: { role: UserRole; allowedModules?: ModuleKey[] | null } | null | undefined,
  moduleKey: ModuleKey
): boolean {
  if (!user) return false;
  if (user.role === 'superadmin') return true;
  const resolved = resolveUserModules(user.role, user.allowedModules);
  return resolved.includes(moduleKey);
}
