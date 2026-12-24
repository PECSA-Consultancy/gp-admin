import mongoose, { Schema, Document, Model } from 'mongoose';
import {
  WebsiteData,
  UserData,
  PageSectionData,
  NoticeData,
  OfficialData,
  SchemeData,
  ServiceData,
  GalleryItemData,
  FacilityData,
  GrievanceData,
  HousingPropertyData,
  HousingDemandRecordData,
  HousingRegisterLogData,
  HousingNamunaAData,
  TaxRuleConfigData,
  CitizenCertificateData,
  GramSabhaMeetingData,
  CitizenHouseholdData,
} from '@/types';

// Helper for bilingual schema
const BilingualSchema = {
  en: { type: String, default: '' },
  mr: { type: String, default: '' },
};

/* =========================================================================
   1. Website Model
   ========================================================================= */
export interface IWebsite extends Omit<WebsiteData, '_id'>, Document {}

const WebsiteSchema = new Schema<IWebsite>(
  {
    name: { type: String, required: true },
    marathiName: { type: String, required: true },
    siteCode: { type: String, required: true, unique: true, index: true },
    domain: { type: String, required: true, index: true },
    district: { type: String, required: true },
    taluka: { type: String, required: true },
    state: { type: String, default: 'Maharashtra' },
    pincode: { type: String, required: true },
    lgdCode: { type: String },
    contactEmail: { type: String, default: '' },
    contactPhone: { type: String, default: '' },
    officeAddress: BilingualSchema,
    logoUrl: { type: String, default: '' },
    emblemUrl: { type: String, default: '' },
    bannerUrl: { type: String, default: '' },
    socialLinks: {
      facebook: { type: String, default: '' },
      twitter: { type: String, default: '' },
      youtube: { type: String, default: '' },
      instagram: { type: String, default: '' },
      whatsapp: { type: String, default: '' },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

/* =========================================================================
   2. User Model (Superadmin & Admin)
   ========================================================================= */
export interface IUser extends Omit<UserData, '_id'>, Document {}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    username: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['superadmin', 'admin'], default: 'admin' },
    designationLabel: { type: String, default: '' },
    allowedModules: [{ type: String }],
    siteCode: { type: String, default: null, index: true }, // null for superadmin
    phone: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    tokenVersion: { type: Number, default: 0 },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

/* =========================================================================
   3. PageSection Model (Every page & every section CMS)
   ========================================================================= */
export interface IPageSection extends Omit<PageSectionData, '_id'>, Document {}

const PageSectionSchema = new Schema<IPageSection>(
  {
    siteCode: { type: String, required: true, index: true },
    page: { type: String, required: true, index: true },
    sectionKey: { type: String, required: true, index: true },
    name: { type: String, required: true },
    title: BilingualSchema,
    subtitle: BilingualSchema,
    description: BilingualSchema,
    content: BilingualSchema,
    media: [
      {
        url: { type: String, required: true },
        type: { type: String, enum: ['image', 'video', 'file'], default: 'image' },
        alt: { type: String, default: '' },
        caption: BilingualSchema,
      },
    ],
    data: { type: Schema.Types.Mixed, default: {} },
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
    updatedBy: { type: String, default: 'system' },
  },
  { timestamps: true }
);

PageSectionSchema.index({ siteCode: 1, page: 1, sectionKey: 1 }, { unique: true });

/* =========================================================================
   4. Notice Model
   ========================================================================= */
export interface INotice extends Omit<NoticeData, '_id'>, Document {}

const NoticeSchema = new Schema<INotice>(
  {
    siteCode: { type: String, required: true, index: true },
    title: BilingualSchema,
    description: BilingualSchema,
    category: {
      type: String,
      enum: ['important', 'general', 'gram_sabha', 'tender', 'health', 'recruitment'],
      default: 'general',
    },
    publishDate: { type: String, required: true },
    expiryDate: { type: String },
    fileUrl: { type: String, default: '' },
    isPinned: { type: Boolean, default: false },
    status: { type: String, enum: ['published', 'draft', 'archived'], default: 'published' },
  },
  { timestamps: true }
);

/* =========================================================================
   5. Official Model (Panchayat Leadership & Ward Members)
   ========================================================================= */
export interface IOfficial extends Omit<OfficialData, '_id'>, Document {}

const OfficialSchema = new Schema<IOfficial>(
  {
    siteCode: { type: String, required: true, index: true },
    name: BilingualSchema,
    designation: BilingualSchema,
    roleCategory: {
      type: String,
      enum: ['sarpanch', 'upsarpanch', 'gramsevak', 'ward_member', 'staff'],
      required: true,
    },
    wardNumber: { type: Number, default: null },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    photoUrl: { type: String, default: '' },
    termStart: { type: String, default: '' },
    termEnd: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

/* =========================================================================
   6. Scheme Model (Welfare Schemes)
   ========================================================================= */
export interface IScheme extends Omit<SchemeData, '_id'>, Document {}

const SchemeSchema = new Schema<IScheme>(
  {
    siteCode: { type: String, required: true, index: true },
    title: BilingualSchema,
    shortDescription: BilingualSchema,
    category: {
      type: String,
      enum: ['agriculture', 'women_child', 'education', 'housing', 'health', 'social_welfare', 'employment'],
      default: 'social_welfare',
    },
    sponsor: { type: String, enum: ['central', 'state', 'panchayat'], default: 'state' },
    eligibility: BilingualSchema,
    benefits: BilingualSchema,
    requiredDocuments: [{ type: String }],
    applicationProcess: BilingualSchema,
    applyUrl: { type: String, default: '' },
    pdfUrl: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

/* =========================================================================
   7. Service Model (Citizen Services)
   ========================================================================= */
export interface IService extends Omit<ServiceData, '_id'>, Document {}

const ServiceSchema = new Schema<IService>(
  {
    siteCode: { type: String, required: true, index: true },
    title: BilingualSchema,
    description: BilingualSchema,
    category: {
      type: String,
      enum: ['certificates', 'revenue', 'water_sanitation', 'noc', 'social'],
      default: 'certificates',
    },
    processingTime: { type: String, default: '3-7 Days' },
    fees: { type: String, default: 'Free' },
    requiredDocuments: [{ type: String }],
    onlineApplyLink: { type: String, default: '' },
    downloadFormUrl: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

/* =========================================================================
   8. GalleryItem Model
   ========================================================================= */
export interface IGalleryItem extends Omit<GalleryItemData, '_id'>, Document {}

const GalleryItemSchema = new Schema<IGalleryItem>(
  {
    siteCode: { type: String, required: true, index: true },
    title: BilingualSchema,
    category: {
      type: String,
      enum: ['events', 'development', 'festivals', 'swachhata', 'heritage', 'general'],
      default: 'general',
    },
    imageUrl: { type: String, required: true },
    date: { type: String, default: '' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

/* =========================================================================
   9. Facility Model
   ========================================================================= */
export interface IFacility extends Omit<FacilityData, '_id'>, Document {}

const FacilitySchema = new Schema<IFacility>(
  {
    siteCode: { type: String, required: true, index: true },
    name: BilingualSchema,
    category: {
      type: String,
      enum: ['health', 'education', 'water', 'sanitation', 'roads', 'community', 'energy'],
      default: 'community',
    },
    description: BilingualSchema,
    count: { type: Number, default: 1 },
    location: { type: String, default: '' },
    photoUrl: { type: String, default: '' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

/* =========================================================================
   10. Grievance Model (Contact / Grievances)
   ========================================================================= */
export interface IGrievance extends Omit<GrievanceData, '_id'>, Document {}

const GrievanceSchema = new Schema<IGrievance>(
  {
    siteCode: { type: String, required: true, index: true },
    citizenName: { type: String, required: true },
    mobile: { type: String, required: true },
    email: { type: String, default: '' },
    wardNumber: { type: String, default: '' },
    subject: { type: String, required: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ['water', 'electricity', 'sanitation', 'roads', 'tax', 'other'],
      default: 'other',
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'resolved', 'rejected'],
      default: 'pending',
    },
    adminRemark: { type: String, default: '' },
  },
  { timestamps: true }
);

/* =========================================================================
   11. Media Asset Model (Images, Logos, Emblems, Notice PDFs)
   ========================================================================= */
export interface IMediaAsset extends Document {
  siteCode: string;
  filename: string;
  mimeType: string;
  size: number;
  data: Buffer;
  uploadedBy?: string;
}

const MediaAssetSchema = new Schema<IMediaAsset>(
  {
    siteCode: { type: String, required: true, index: true },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
    uploadedBy: { type: String, default: '' },
  },
  { timestamps: true }
);

/* =========================================================================
   12. Housing Module Models (Namuna 8, Namuna 9, Namuna 10)
   ========================================================================= */
export interface IHousingProperty extends Omit<HousingPropertyData, '_id'>, Document {}

const HousingPropertySchema = new Schema<IHousingProperty>(
  {
    siteCode: { type: String, required: true, index: true },
    srNo: { type: Number, default: 0 },
    propertyNumber: { type: String, required: true, trim: true },
    wardNumber: { type: String, required: true, trim: true },
    roadOrStreetName: BilingualSchema,
    surveyOrGatNo: { type: String, default: '' },
    ownerName: BilingualSchema,
    fatherOrSpouseName: BilingualSchema,
    occupierName: BilingualSchema,
    propertyDescription: BilingualSchema,
    mobile: { type: String, default: '' },
    category: {
      type: String,
      enum: ['residential', 'gharkul', 'commercial', 'mixed', 'open_plot', 'public_building'],
      default: 'residential',
    },
    constructionType: {
      type: String,
      enum: ['rcc', 'pakka', 'ardha_pakka', 'kaccha', 'hut_shed', 'open_plot'],
      default: 'pakka',
    },
    usageType: {
      type: String,
      enum: ['self_occupied', 'rented', 'vacant', 'institutional'],
      default: 'self_occupied',
    },
    lengthFt: { type: Number, default: 0 },
    widthFt: { type: Number, default: 0 },
    totalAreaSqFt: { type: Number, default: 0 },
    totalAreaSqM: { type: Number, default: 0 },
    builtUpSqFt: { type: Number, default: 0 },
    floors: { type: Number, default: 1 },
    constructionYear: { type: String, default: '' },
    assessmentPeriod: { type: String, default: '' },
    assessment: {
      landRate: { type: Number, default: 0 },
      buildingRate: { type: Number, default: 0 },
      constructionRate: { type: Number, default: 0 },
      depreciationRate: { type: Number, default: 0.9 },
      usageFactor: { type: Number, default: 1 },
      capitalValue: { type: Number, default: 0 },
      taxRatePaise: { type: Number, default: 0 },
      buildingOrLandTax: { type: Number, default: 0 },
      streetLightTax: { type: Number, default: 0 },
      healthTax: { type: Number, default: 0 },
      generalWaterTax: { type: Number, default: 0 },
      specialWaterTax: { type: Number, default: 0 },
      totalTax: { type: Number, default: 0 },
      appealRemarks: { type: String, default: '' },
    },
    boundaries: {
      east: { type: String, default: '' },
      west: { type: String, default: '' },
      north: { type: String, default: '' },
      south: { type: String, default: '' },
    },
    gharkul: {
      isBeneficiary: { type: Boolean, default: false },
      schemeName: { type: String, default: '' },
      sanctionId: { type: String, default: '' },
      stage: {
        type: String,
        enum: ['none', 'surveyed', 'sanctioned', 'plinth', 'lintel', 'completed'],
        default: 'none',
      },
    },
    utilities: {
      hasWaterConnection: { type: Boolean, default: false },
      hasToilet: { type: Boolean, default: true },
      hasElectricity: { type: Boolean, default: true },
    },
    status: {
      type: String,
      enum: ['verified', 'draft', 'disputed', 'archived'],
      default: 'verified',
    },
    remarks: BilingualSchema,
    photoUrl: { type: String, default: '' },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);
HousingPropertySchema.index({ siteCode: 1, propertyNumber: 1 }, { unique: true });

export interface IHousingDemandRecord extends Omit<HousingDemandRecordData, '_id'>, Document {}

const HousingDemandRecordSchema = new Schema<IHousingDemandRecord>(
  {
    siteCode: { type: String, required: true, index: true },
    propertyId: { type: String, required: true, index: true },
    propertyNumber: { type: String, required: true, trim: true },
    wardNumber: { type: String, default: '' },
    financialYear: { type: String, required: true, trim: true },
    registerSerialNo: { type: String, required: true, trim: true },
    billNumber: { type: String, default: '' },
    billDate: { type: String, default: '' },
    householdHead: BilingualSchema,
    familyMembersCount: { type: Number, default: 1 },
    occupancyStatus: {
      type: String,
      enum: ['occupied', 'rented', 'vacant', 'under_construction'],
      default: 'occupied',
    },
    housingCondition: {
      type: String,
      enum: ['good', 'needs_repair', 'dilapidated', 'new_gharkul'],
      default: 'good',
    },
    allotmentReference: { type: String, default: '' },
    waterSupplyConnected: { type: Boolean, default: false },
    sanitationVerified: { type: Boolean, default: true },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'flagged'],
      default: 'verified',
    },
    verifiedBy: { type: String, default: '' },
    billItems: { type: Schema.Types.Mixed, default: null },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'partial', 'paid'],
      default: 'unpaid',
    },
    paidAmount: { type: Number, default: 0 },
    remarks: BilingualSchema,
    taxDeferred: { type: Boolean, default: true },
  },
  { timestamps: true }
);
HousingDemandRecordSchema.index(
  { siteCode: 1, propertyId: 1, financialYear: 1 },
  { unique: true }
);

export interface IHousingRegisterLog extends Omit<HousingRegisterLogData, '_id'>, Document {}

const HousingRegisterLogSchema = new Schema<IHousingRegisterLog>(
  {
    siteCode: { type: String, required: true, index: true },
    propertyId: { type: String, required: true, index: true },
    propertyNumber: { type: String, required: true, trim: true },
    wardNumber: { type: String, default: '' },
    entryNumber: { type: String, required: true, trim: true },
    bookNumber: { type: String, default: '' },
    receiptNumber: { type: String, default: '' },
    billNumber: { type: String, default: '' },
    entryDate: { type: String, required: true },
    financialYear: { type: String, required: true, trim: true },
    entryType: {
      type: String,
      enum: [
        'tax_receipt',
        'allotment',
        'mutation',
        'inspection',
        'completion',
        'ownership_noc',
        'verification',
      ],
      default: 'tax_receipt',
    },
    applicantName: BilingualSchema,
    subject: BilingualSchema,
    details: BilingualSchema,
    receiptItems: { type: Schema.Types.Mixed, default: null },
    amountInWords: BilingualSchema,
    paymentMode: {
      type: String,
      enum: ['cash', 'upi', 'cheque', 'dd', 'online'],
      default: 'cash',
    },
    transactionRef: { type: String, default: '' },
    officerName: { type: String, default: '' },
    gramSabhaResolutionNo: { type: String, default: '' },
    attachmentUrl: { type: String, default: '' },
    status: {
      type: String,
      enum: ['issued', 'verified', 'pending', 'cancelled'],
      default: 'verified',
    },
  },
  { timestamps: true }
);
HousingRegisterLogSchema.index({ siteCode: 1, entryNumber: 1 }, { unique: true });

export interface IHousingNamunaA extends Omit<HousingNamunaAData, '_id'>, Document {}

const HousingNamunaASchema = new Schema<IHousingNamunaA>(
  {
    siteCode: { type: String, required: true, index: true },
    propertyId: { type: String, required: true, index: true },
    propertyNumber: { type: String, required: true, trim: true },
    wardNumber: { type: String, default: '' },
    billNumber: { type: String, default: '' },
    noticeNumber: { type: String, required: true, trim: true },
    noticeDate: { type: String, required: true },
    financialYear: { type: String, required: true, trim: true },
    recipientName: BilingualSchema,
    villageName: BilingualSchema,
    taxOrDuesDescription: BilingualSchema,
    againstDepartment: BilingualSchema,
    periodStart: { type: String, default: '' },
    periodEnd: { type: String, default: '' },
    periodYearsLabel: { type: String, default: '1 Year' },
    demandAmount: { type: Number, default: 0 },
    noticeFeeRupees: { type: Number, default: 12 },
    noticeFeePaise: { type: Number, default: 0 },
    totalPayable: { type: Number, default: 0 },
    dueDays: { type: Number, default: 30 },
    orderPlace: { type: String, default: '' },
    officerTitle: { type: String, default: '' },
    status: {
      type: String,
      enum: ['issued', 'served', 'paid', 'warrant_stage', 'cancelled'],
      default: 'issued',
    },
    remarks: BilingualSchema,
  },
  { timestamps: true }
);
HousingNamunaASchema.index({ siteCode: 1, noticeNumber: 1 }, { unique: true });

export interface ITaxRuleConfig extends Omit<TaxRuleConfigData, '_id'>, Document {}

const TaxRuleConfigSchema = new Schema<ITaxRuleConfig>(
  {
    siteCode: { type: String, required: true, index: true },
    financialYear: { type: String, required: true, trim: true },
    houseTaxRatePer1000: { type: Number, default: 1.3 },
    streetLightTaxFlat: { type: Number, default: 40 },
    healthTaxFlat: { type: Number, default: 40 },
    generalWaterTaxFlat: { type: Number, default: 120 },
    specialWaterTaxFlat: { type: Number, default: 1000 },
    earlyRebatePercent: { type: Number, default: 5 },
    latePenaltyPercent: { type: Number, default: 5 },
    writNoticeFee: { type: Number, default: 12 },
    warrantFeeDefault: { type: Number, default: 25 },
    rebateDeadlineLabel: { type: String, default: '30 September' },
    penaltyStartLabel: { type: String, default: '31 March' },
  },
  { timestamps: true }
);
TaxRuleConfigSchema.index({ siteCode: 1, financialYear: 1 }, { unique: true });

export interface ICitizenCertificate extends Omit<CitizenCertificateData, '_id'>, Document {}

const CitizenCertificateSchema = new Schema<ICitizenCertificate>(
  {
    siteCode: { type: String, required: true, index: true },
    certificateNumber: { type: String, required: true, trim: true },
    certificateType: {
      type: String,
      enum: ['residence', 'income', 'no_dues', 'water_noc', 'construction_noc', 'vital_extract'],
      default: 'residence',
    },
    issueDate: { type: String, required: true },
    validUntil: { type: String, default: '' },
    propertyId: { type: String, default: '' },
    propertyNumber: { type: String, default: '' },
    wardNumber: { type: String, default: '' },
    applicantName: BilingualSchema,
    fatherOrSpouseName: BilingualSchema,
    purpose: BilingualSchema,
    annualIncome: { type: Number, default: 0 },
    aadhaarLast4: { type: String, default: '' },
    rationCardNo: { type: String, default: '' },
    noDuesVerified: { type: Boolean, default: false },
    photoUrl: { type: String, default: '' },
    officerName: { type: String, default: '' },
    verificationHash: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ['issued', 'draft', 'revoked'],
      default: 'issued',
    },
    remarks: BilingualSchema,
  },
  { timestamps: true }
);
CitizenCertificateSchema.index({ siteCode: 1, certificateNumber: 1 }, { unique: true });

export interface IGramSabhaMeeting extends Omit<GramSabhaMeetingData, '_id'>, Document {}

const GramSabhaMeetingSchema = new Schema<IGramSabhaMeeting>(
  {
    siteCode: { type: String, required: true, index: true },
    meetingNumber: { type: String, required: true, trim: true },
    meetingType: {
      type: String,
      enum: ['gram_sabha', 'masik_sabha', 'mahila_sabha', 'special_sabha'],
      default: 'gram_sabha',
    },
    meetingDate: { type: String, required: true },
    meetingTime: { type: String, default: '11:00 AM' },
    venue: BilingualSchema,
    title: BilingualSchema,
    agenda: BilingualSchema,
    minutes: BilingualSchema,
    resolutions: [{ type: String }],
    presidingOfficer: { type: String, default: '' },
    attendanceCount: { type: Number, default: 0 },
    womenAttendanceCount: { type: Number, default: 0 },
    quorumMet: { type: Boolean, default: true },
    attachmentUrl: { type: String, default: '' },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled'],
      default: 'scheduled',
    },
  },
  { timestamps: true }
);
GramSabhaMeetingSchema.index({ siteCode: 1, meetingNumber: 1 }, { unique: true });

export interface ICitizenHousehold extends Omit<CitizenHouseholdData, '_id'>, Document {}

const CitizenHouseholdSchema = new Schema<ICitizenHousehold>(
  {
    siteCode: { type: String, required: true, index: true },
    householdUid: { type: String, required: true, trim: true },
    propertyId: { type: String, default: '' },
    propertyNumber: { type: String, default: '' },
    wardNumber: { type: String, required: true, trim: true },
    headName: BilingualSchema,
    mobile: { type: String, default: '' },
    familyMembersCount: { type: Number, default: 1 },
    annualIncome: { type: Number, default: 0 },
    socialCategory: {
      type: String,
      enum: ['general', 'obc', 'sc', 'st', 'nt_vjnt', 'sbc'],
      default: 'general',
    },
    rationCardType: {
      type: String,
      enum: ['apl', 'bpl', 'aay', 'none'],
      default: 'apl',
    },
    occupation: {
      type: String,
      enum: ['farmer', 'agri_labor', 'self_employed', 'salaried', 'other'],
      default: 'farmer',
    },
    hasAgriculturalLand: { type: Boolean, default: false },
    isWidowHeaded: { type: Boolean, default: false },
    hasSeniorCitizen: { type: Boolean, default: false },
    hasDisabledMember: { type: Boolean, default: false },
    needsGharkul: { type: Boolean, default: false },
    remarks: BilingualSchema,
  },
  { timestamps: true }
);
CitizenHouseholdSchema.index({ siteCode: 1, householdUid: 1 }, { unique: true });

export const Website: Model<IWebsite> =
  mongoose.models.Website || mongoose.model<IWebsite>('Website', WebsiteSchema);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export const PageSection: Model<IPageSection> =
  mongoose.models.PageSection || mongoose.model<IPageSection>('PageSection', PageSectionSchema);

export const Notice: Model<INotice> =
  mongoose.models.Notice || mongoose.model<INotice>('Notice', NoticeSchema);

export const Official: Model<IOfficial> =
  mongoose.models.Official || mongoose.model<IOfficial>('Official', OfficialSchema);

export const Scheme: Model<IScheme> =
  mongoose.models.Scheme || mongoose.model<IScheme>('Scheme', SchemeSchema);

export const Service: Model<IService> =
  mongoose.models.Service || mongoose.model<IService>('Service', ServiceSchema);

export const GalleryItem: Model<IGalleryItem> =
  mongoose.models.GalleryItem || mongoose.model<IGalleryItem>('GalleryItem', GalleryItemSchema);

export const Facility: Model<IFacility> =
  mongoose.models.Facility || mongoose.model<IFacility>('Facility', FacilitySchema);

export const Grievance: Model<IGrievance> =
  mongoose.models.Grievance || mongoose.model<IGrievance>('Grievance', GrievanceSchema);

export const MediaAsset: Model<IMediaAsset> =
  mongoose.models.MediaAsset || mongoose.model<IMediaAsset>('MediaAsset', MediaAssetSchema);

export const HousingProperty: Model<IHousingProperty> =
  mongoose.models.HousingProperty ||
  mongoose.model<IHousingProperty>('HousingProperty', HousingPropertySchema);

export const HousingDemandRecord: Model<IHousingDemandRecord> =
  mongoose.models.HousingDemandRecord ||
  mongoose.model<IHousingDemandRecord>('HousingDemandRecord', HousingDemandRecordSchema);

export const HousingRegisterLog: Model<IHousingRegisterLog> =
  mongoose.models.HousingRegisterLog ||
  mongoose.model<IHousingRegisterLog>('HousingRegisterLog', HousingRegisterLogSchema);

export const HousingNamunaA: Model<IHousingNamunaA> =
  mongoose.models.HousingNamunaA ||
  mongoose.model<IHousingNamunaA>('HousingNamunaA', HousingNamunaASchema);

export const TaxRuleConfig: Model<ITaxRuleConfig> =
  mongoose.models.TaxRuleConfig ||
  mongoose.model<ITaxRuleConfig>('TaxRuleConfig', TaxRuleConfigSchema);

export const CitizenCertificate: Model<ICitizenCertificate> =
  mongoose.models.CitizenCertificate ||
  mongoose.model<ICitizenCertificate>('CitizenCertificate', CitizenCertificateSchema);

export const GramSabhaMeeting: Model<IGramSabhaMeeting> =
  mongoose.models.GramSabhaMeeting ||
  mongoose.model<IGramSabhaMeeting>('GramSabhaMeeting', GramSabhaMeetingSchema);

export const CitizenHousehold: Model<ICitizenHousehold> =
  mongoose.models.CitizenHousehold ||
  mongoose.model<ICitizenHousehold>('CitizenHousehold', CitizenHouseholdSchema);
