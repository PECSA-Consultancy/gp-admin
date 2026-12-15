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
