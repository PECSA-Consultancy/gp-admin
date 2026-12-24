export type UserRole = 'superadmin' | 'admin';

export type ModuleKey =
  | 'overview'
  | 'notices'
  | 'officials'
  | 'schemes'
  | 'services'
  | 'gallery'
  | 'facilities'
  | 'grievances'
  | 'settings'
  | 'tax_collector'
  | 'housing'
  | 'certificates'
  | 'smart_governance'
  | 'websites'
  | 'users'
  | 'api_docs';

export interface BilingualText {
  en: string;
  mr: string;
}

export interface WebsiteData {
  _id?: string;
  name: string;
  marathiName: string;
  siteCode: string; // unique slug e.g. "gpgankhaira", "gpkatangi"
  domain: string; // e.g. "gpgankhaira.in", "gpkatangi.in"
  district: string;
  taluka: string;
  state: string;
  pincode: string;
  lgdCode?: string;
  contactEmail: string;
  contactPhone: string;
  officeAddress: BilingualText;
  logoUrl?: string;
  emblemUrl?: string;
  bannerUrl?: string;
  socialLinks?: {
    facebook?: string;
    twitter?: string;
    youtube?: string;
    instagram?: string;
    whatsapp?: string;
  };
  isActive: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface UserData {
  _id?: string;
  name: string;
  username: string;
  email: string;
  password?: string;
  role: UserRole;
  designationLabel?: string; // e.g. "Sarpanch", "Tax Collector", "Website Admin"
  allowedModules?: ModuleKey[]; // Multi-module permissions managed by Superadmin
  siteCode?: string | null; // null for superadmin, required for admin
  phone?: string;
  isActive: boolean;
  tokenVersion?: number;
  lastLogin?: string | Date;
  createdAt?: string | Date;
}

export type PageSlug = 
  | 'home' 
  | 'about' 
  | 'notices' 
  | 'schemes' 
  | 'services' 
  | 'gallery' 
  | 'facilities' 
  | 'contact' 
  | 'header_footer'
  | 'custom';

export interface SectionMedia {
  url: string;
  type: 'image' | 'video' | 'file';
  alt?: string;
  caption?: BilingualText;
}

export interface PageSectionData {
  _id?: string;
  siteCode: string;
  page: PageSlug;
  sectionKey: string;
  name: string; // Human readable name in admin, e.g. "Hero Banner", "Village Statistics"
  title: BilingualText;
  subtitle: BilingualText;
  description?: BilingualText;
  content?: BilingualText;
  media?: SectionMedia[];
  data?: Record<string, unknown>; // Flexible data for custom widgets, counters, links
  order: number;
  isVisible: boolean;
  updatedBy?: string;
  updatedAt?: string | Date;
}

export interface NoticeData {
  _id?: string;
  siteCode: string;
  title: BilingualText;
  description: BilingualText;
  category: 'important' | 'general' | 'gram_sabha' | 'tender' | 'health' | 'recruitment';
  publishDate: string;
  expiryDate?: string;
  fileUrl?: string;
  isPinned: boolean;
  status: 'published' | 'draft' | 'archived';
  createdAt?: string | Date;
}

export interface OfficialData {
  _id?: string;
  siteCode: string;
  name: BilingualText;
  designation: BilingualText;
  roleCategory: 'sarpanch' | 'upsarpanch' | 'gramsevak' | 'ward_member' | 'staff';
  wardNumber?: number | null;
  phone: string;
  email?: string;
  photoUrl?: string;
  termStart?: string;
  termEnd?: string;
  order: number;
  isActive: boolean;
}

export interface SchemeData {
  _id?: string;
  siteCode: string;
  title: BilingualText;
  shortDescription: BilingualText;
  category: 'agriculture' | 'women_child' | 'education' | 'housing' | 'health' | 'social_welfare' | 'employment';
  sponsor: 'central' | 'state' | 'panchayat';
  eligibility: BilingualText;
  benefits: BilingualText;
  requiredDocuments: string[];
  applicationProcess?: BilingualText;
  applyUrl?: string;
  pdfUrl?: string;
  isActive: boolean;
  order: number;
}

export interface ServiceData {
  _id?: string;
  siteCode: string;
  title: BilingualText;
  description: BilingualText;
  category: 'certificates' | 'revenue' | 'water_sanitation' | 'noc' | 'social';
  processingTime: string;
  fees: string;
  requiredDocuments: string[];
  onlineApplyLink?: string;
  downloadFormUrl?: string;
  order: number;
  isActive: boolean;
}

export interface GalleryItemData {
  _id?: string;
  siteCode: string;
  title: BilingualText;
  category: 'events' | 'development' | 'festivals' | 'swachhata' | 'heritage' | 'general';
  imageUrl: string;
  date?: string;
  order: number;
}

export interface FacilityData {
  _id?: string;
  siteCode: string;
  name: BilingualText;
  category: 'health' | 'education' | 'water' | 'sanitation' | 'roads' | 'community' | 'energy';
  description: BilingualText;
  count?: number;
  location?: string;
  photoUrl?: string;
  order: number;
}

export interface GrievanceData {
  _id?: string;
  siteCode: string;
  citizenName: string;
  mobile: string;
  email?: string;
  wardNumber?: string;
  subject: string;
  description: string;
  category: 'water' | 'electricity' | 'sanitation' | 'roads' | 'tax' | 'other';
  status: 'pending' | 'in_progress' | 'resolved' | 'rejected';
  adminRemark?: string;
  createdAt?: string | Date;
}

/* =========================================================================
   Housing Module (Namuna 8, Namuna 9 & Namuna 10) — Tax-free & Scalable
   ========================================================================= */

export type HousingPropertyCategory =
  | 'residential'
  | 'gharkul'
  | 'commercial'
  | 'mixed'
  | 'open_plot'
  | 'public_building';

export type HousingConstructionType =
  | 'rcc'
  | 'pakka'
  | 'ardha_pakka'
  | 'kaccha'
  | 'hut_shed'
  | 'open_plot';

export type HousingUsageType = 'self_occupied' | 'rented' | 'vacant' | 'institutional';

export type GharkulStage =
  | 'none'
  | 'surveyed'
  | 'sanctioned'
  | 'plinth'
  | 'lintel'
  | 'completed';

export interface HousingAssessmentValuation {
  landRate?: number;
  buildingRate?: number;
  constructionRate?: number;
  depreciationRate?: number;
  usageFactor?: number;
  capitalValue?: number;
  taxRatePaise?: number;
  buildingOrLandTax?: number;
  streetLightTax?: number;
  healthTax?: number;
  generalWaterTax?: number;
  specialWaterTax?: number;
  totalTax?: number;
  appealRemarks?: string;
}

export interface HousingPropertyData {
  _id?: string;
  siteCode: string;
  srNo?: number;
  propertyNumber: string; // Col 4: मालमत्ता क्र.
  wardNumber: string;
  roadOrStreetName?: BilingualText; // Col 2: रस्त्याचे नाव
  surveyOrGatNo: string; // Col 3: सीटी सर्व्हे / गट नं.
  ownerName: BilingualText; // Col 5: मालकाचे नाव
  fatherOrSpouseName: BilingualText;
  occupierName: BilingualText; // Col 6: भोगवटादाराचे नाव
  propertyDescription?: BilingualText; // Col 7: मालमत्तेचे वर्णन (e.g. आर.सी.सी. पद्धतीचे घर)
  mobile?: string;
  category: HousingPropertyCategory;
  constructionType: HousingConstructionType;
  usageType: HousingUsageType;
  lengthFt?: number;
  widthFt?: number;
  totalAreaSqFt: number;
  totalAreaSqM: number;
  builtUpSqFt: number;
  floors: number;
  constructionYear?: string; // Col 8: मिळकत बांधकामाचे वर्ष
  assessmentPeriod?: string; // e.g. "2025-26 to 2028-29"
  assessment?: HousingAssessmentValuation;
  boundaries: {
    east: string;
    west: string;
    north: string;
    south: string;
  };
  gharkul: {
    isBeneficiary: boolean;
    schemeName: string;
    sanctionId?: string;
    stage: GharkulStage;
  };
  utilities: {
    hasWaterConnection: boolean;
    hasToilet: boolean;
    hasElectricity: boolean;
  };
  status: 'verified' | 'draft' | 'disputed' | 'archived';
  remarks?: BilingualText;
  photoUrl?: string;
  metadata?: Record<string, unknown>;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface BillLinePair {
  arrears: number;
  current: number;
}

export interface Namuna9BillItems {
  houseLand: BillLinePair;
  streetLight: BillLinePair;
  health: BillLinePair;
  generalWater: BillLinePair;
  specialWater: BillLinePair;
  other: BillLinePair & { label?: string };
  penalty5Percent: number;
  totalAmount: number;
}

export interface HousingDemandRecordData {
  _id?: string;
  siteCode: string;
  propertyId: string;
  propertyNumber: string;
  wardNumber: string;
  financialYear: string; // e.g. "2026-27"
  registerSerialNo: string; // e.g. "N9-2026-001"
  billNumber?: string; // नमुना ९(क) बिल क्र.
  billDate?: string; // दिनांक
  householdHead: BilingualText; // श्री. / श्रीमती
  familyMembersCount: number;
  occupancyStatus: 'occupied' | 'rented' | 'vacant' | 'under_construction';
  housingCondition: 'good' | 'needs_repair' | 'dilapidated' | 'new_gharkul';
  allotmentReference?: string;
  waterSupplyConnected: boolean;
  sanitationVerified: boolean;
  verificationStatus: 'pending' | 'verified' | 'flagged';
  verifiedBy?: string;
  billItems?: Namuna9BillItems;
  paymentStatus?: 'unpaid' | 'partial' | 'paid';
  paidAmount?: number;
  remarks?: BilingualText;
  taxDeferred?: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export type Namuna10EntryType =
  | 'tax_receipt'
  | 'allotment'
  | 'mutation'
  | 'inspection'
  | 'completion'
  | 'ownership_noc'
  | 'verification';

export interface Namuna10ReceiptItems {
  buildingTax: BillLinePair;
  streetLightTax: BillLinePair;
  healthTax: BillLinePair;
  discount5Percent: number;
  noticeFee: number;
  warrantFee: number;
  penalty5Percent: number;
  totalCollected: number;
}

export interface HousingRegisterLogData {
  _id?: string;
  siteCode: string;
  propertyId: string;
  propertyNumber: string;
  wardNumber: string;
  entryNumber: string; // e.g. "N10-2026-001"
  bookNumber?: string; // पुस्तक क्र.
  receiptNumber?: string; // पावती क्र.
  billNumber?: string; // संदर्भ बिल क्र.
  entryDate: string; // YYYY-MM-DD
  financialYear: string;
  entryType: Namuna10EntryType;
  applicantName: BilingualText;
  subject: BilingualText;
  details: BilingualText;
  receiptItems?: Namuna10ReceiptItems;
  amountInWords?: BilingualText; // अक्षरी रु. ... फक्त
  paymentMode?: 'cash' | 'upi' | 'cheque' | 'dd' | 'online';
  transactionRef?: string;
  officerName?: string;
  gramSabhaResolutionNo?: string;
  attachmentUrl?: string;
  status: 'issued' | 'verified' | 'pending' | 'cancelled';
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

/* =========================================================================
   Namuna 'अ' (नियम ६) — मागणीच्या लेखाचा नमुना (रिट / Writ of Demand)
   ========================================================================= */
export interface HousingNamunaAData {
  _id?: string;
  siteCode: string;
  propertyId: string;
  propertyNumber: string;
  wardNumber: string;
  billNumber?: string;
  noticeNumber: string; // क्र. e.g. "1"
  noticeDate: string; // YYYY-MM-DD
  financialYear: string;
  recipientName: BilingualText; // श्री / श्रीमती
  villageName: BilingualText; // राहणार
  taxOrDuesDescription: BilingualText; // उदा. घर, विज, पाणी
  againstDepartment?: BilingualText; // उदा. टॅक्स / ग्रामपंचायत कर विभाग
  periodStart: string; // YYYY-MM-DD e.g. 2025-04-01
  periodEnd: string; // YYYY-MM-DD e.g. 2026-03-31
  periodYearsLabel: string; // उदा. "1 Year / १ वर्ष"
  demandAmount: number; // येणे असलेली रक्कम रु.
  noticeFeeRupees: number; // लेखाबद्दलची फी रुपये e.g. 12
  noticeFeePaise: number; // नये पैसे
  totalPayable: number; // एकूण येणे + फी
  dueDays: number; // default 30 days
  orderPlace?: string; // आदेशाचे ठिकाण
  officerTitle?: string;
  status: 'issued' | 'served' | 'paid' | 'warrant_stage' | 'cancelled';
  remarks?: BilingualText;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

/* =========================================================================
   Property Tax & DCB Config + Analytics Types
   ========================================================================= */
export interface TaxRuleConfigData {
  _id?: string;
  siteCode: string;
  financialYear: string;
  houseTaxRatePer1000: number; // e.g. 1.25 / 1.30 per ₹1000 capital value
  streetLightTaxFlat: number; // e.g. ₹40/yr
  healthTaxFlat: number; // e.g. ₹40/yr
  generalWaterTaxFlat: number; // e.g. ₹120/yr
  specialWaterTaxFlat: number; // e.g. ₹1000/yr
  earlyRebatePercent: number; // 5% before 30 Sept
  latePenaltyPercent: number; // 5% after 31 March
  writNoticeFee: number; // ₹12 Namuna A fee
  warrantFeeDefault: number; // ₹25 warrant fee
  rebateDeadlineLabel?: string;
  penaltyStartLabel?: string;
  updatedAt?: string | Date;
}

export interface TaxDcbRow {
  propertyId: string;
  propertyNumber: string;
  wardNumber: string;
  ownerName: BilingualText;
  category: HousingPropertyCategory;
  constructionType: HousingConstructionType;
  totalAreaSqFt: number;
  totalAreaSqM: number;
  arrearsDemand: number;
  currentDemand: number;
  totalDemand: number;
  collectedAmount: number;
  discountAllowed: number;
  penaltyApplied: number;
  balanceDue: number;
  billId?: string;
  billNumber?: string;
  receiptCount: number;
  writCount: number;
  status: 'paid' | 'partial' | 'unpaid' | 'unbilled';
}

/* =========================================================================
   Digital Certificates Bureau (Dakhla)
   ========================================================================= */
export type CertificateType =
  | 'residence'
  | 'income'
  | 'no_dues'
  | 'water_noc'
  | 'construction_noc'
  | 'vital_extract';

export interface CitizenCertificateData {
  _id?: string;
  siteCode: string;
  certificateNumber: string; // e.g. CERT-2026-0001
  certificateType: CertificateType;
  issueDate: string; // YYYY-MM-DD
  validUntil?: string;
  propertyId?: string;
  propertyNumber?: string;
  wardNumber?: string;
  applicantName: BilingualText;
  fatherOrSpouseName?: BilingualText;
  purpose: BilingualText;
  annualIncome?: number;
  aadhaarLast4?: string;
  rationCardNo?: string;
  noDuesVerified?: boolean;
  photoUrl?: string;
  officerName?: string;
  verificationHash: string;
  status: 'issued' | 'draft' | 'revoked';
  remarks?: BilingualText;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

/* =========================================================================
   Smart Governance: Gram Sabha Meetings & Household Directory
   ========================================================================= */
export type GramSabhaMeetingType =
  | 'gram_sabha'
  | 'masik_sabha'
  | 'mahila_sabha'
  | 'special_sabha';

export interface GramSabhaMeetingData {
  _id?: string;
  siteCode: string;
  meetingNumber: string; // e.g. GS-2026-01
  meetingType: GramSabhaMeetingType;
  meetingDate: string;
  meetingTime?: string;
  venue: BilingualText;
  title: BilingualText;
  agenda: BilingualText;
  minutes?: BilingualText;
  resolutions: string[];
  presidingOfficer?: string;
  attendanceCount: number;
  womenAttendanceCount: number;
  quorumMet: boolean;
  attachmentUrl?: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface CitizenHouseholdData {
  _id?: string;
  siteCode: string;
  householdUid: string; // e.g. HH-101
  propertyId?: string;
  propertyNumber?: string;
  wardNumber: string;
  headName: BilingualText;
  mobile?: string;
  familyMembersCount: number;
  annualIncome: number;
  socialCategory: 'general' | 'obc' | 'sc' | 'st' | 'nt_vjnt' | 'sbc';
  rationCardType: 'apl' | 'bpl' | 'aay' | 'none';
  occupation: 'farmer' | 'agri_labor' | 'self_employed' | 'salaried' | 'other';
  hasAgriculturalLand: boolean;
  isWidowHeaded: boolean;
  hasSeniorCitizen: boolean;
  hasDisabledMember: boolean;
  needsGharkul: boolean;
  remarks?: BilingualText;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

