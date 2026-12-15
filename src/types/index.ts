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

