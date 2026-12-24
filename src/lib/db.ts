import mongoose, { Model } from 'mongoose';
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
} from '@/types';
import {
  Website,
  User,
  PageSection,
  Notice,
  Official,
  Scheme,
  Service,
  GalleryItem,
  Facility,
  Grievance,
  MediaAsset,
  HousingProperty,
  HousingDemandRecord,
  HousingRegisterLog,
  HousingNamunaA,
  TaxRuleConfig,
  CitizenCertificate,
  GramSabhaMeeting,
  CitizenHousehold,
} from '@/models';
import {
  SEED_WEBSITES,
  SEED_USERS,
  generateDefaultSections,
  SEED_NOTICES,
  SEED_OFFICIALS,
  SEED_SCHEMES,
  SEED_SERVICES,
  SEED_GALLERY,
  SEED_FACILITIES,
} from './seedData';
import {
  RENGEPAR_FACILITIES,
  RENGEPAR_GALLERY,
  RENGEPAR_NOTICES,
  RENGEPAR_OFFICIALS,
  RENGEPAR_SCHEMES,
  RENGEPAR_SERVICES,
  RENGEPAR_SITE_CODE,
  RENGEPAR_WEBSITE,
  buildRengeparSections,
  isRengeparSiteAlias,
} from './seedRengepar';

interface MongooseGlobalCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  seeded: boolean;
  seedPromise: Promise<void> | null;
  lastError: string | null;
}

const globalWithMongoose = globalThis as typeof globalThis & {
  __gpMongooseCache?: MongooseGlobalCache;
};

const mongoCache: MongooseGlobalCache =
  globalWithMongoose.__gpMongooseCache || {
    conn: null,
    promise: null,
    seeded: false,
    seedPromise: null,
    lastError: null,
  };

globalWithMongoose.__gpMongooseCache = mongoCache;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function siteCodeFilter(siteCode: string): RegExp {
  return new RegExp(`^${escapeRegex(siteCode.trim())}$`, 'i');
}

export { siteCodeFilter };

export function serializeDoc<T>(doc: unknown): T {
  if (!doc) return doc as T;
  const maybeDoc = doc as { toObject?: () => Record<string, unknown> };
  const plain =
    typeof maybeDoc.toObject === 'function'
      ? maybeDoc.toObject()
      : { ...(doc as Record<string, unknown>) };
  if (plain._id !== undefined && plain._id !== null) {
    plain._id = String(plain._id);
  }
  delete plain.__v;
  return plain as T;
}

export function serializeDocs<T>(docs: unknown[]): T[] {
  return docs.map((d) => serializeDoc<T>(d));
}

/**
 * Seed MongoDB on first connection if empty, and ensure Rengepar/D. is present idempotently.
 */
async function seedMongoIfEmpty(): Promise<void> {
  if (mongoCache.seeded) return;
  if (mongoCache.seedPromise) return mongoCache.seedPromise;

  mongoCache.seedPromise = (async () => {
    try {
      const [websiteCount, userCount] = await Promise.all([
        Website.countDocuments(),
        User.countDocuments(),
      ]);

      if (websiteCount === 0 && userCount === 0) {
        const defaultSections = [
          ...generateDefaultSections('gpgankhaira'),
          ...generateDefaultSections('gpkatangi'),
          ...generateDefaultSections(RENGEPAR_SITE_CODE),
        ];

        await Promise.all([
          Website.insertMany(SEED_WEBSITES),
          User.insertMany(SEED_USERS),
          PageSection.insertMany(defaultSections),
          Notice.insertMany(SEED_NOTICES),
          Official.insertMany(SEED_OFFICIALS),
          Scheme.insertMany(SEED_SCHEMES),
          Service.insertMany(SEED_SERVICES),
          GalleryItem.insertMany(SEED_GALLERY),
          Facility.insertMany(SEED_FACILITIES),
          Grievance.create({
            siteCode: 'gpgankhaira',
            citizenName: 'Rameshwar Patil',
            mobile: '9822334455',
            email: 'rameshwar@gmail.com',
            wardNumber: '2',
            subject: 'Street light repair required in Ward 2',
            description:
              'Two solar street lights near the temple are flickering and need maintenance.',
            category: 'electricity',
            status: 'pending',
            adminRemark: '',
          }),
        ]);
        console.log('Seeded MongoDB with initial Gram Panchayat data');
      } else {
        const rengeparExists = await Website.exists({
          siteCode: { $in: ['rengepar_d', 'gprengepar'] },
        });
        if (!rengeparExists) {
          const ops: Promise<unknown>[] = [
            Website.create(RENGEPAR_WEBSITE),
            PageSection.insertMany(buildRengeparSections(RENGEPAR_SITE_CODE)),
            Notice.insertMany(RENGEPAR_NOTICES),
            Official.insertMany(RENGEPAR_OFFICIALS),
            Scheme.insertMany(RENGEPAR_SCHEMES),
            Service.insertMany(RENGEPAR_SERVICES),
            GalleryItem.insertMany(RENGEPAR_GALLERY),
            Facility.insertMany(RENGEPAR_FACILITIES),
          ];
          const rengeparAdmin = SEED_USERS.find((u) => u.username === 'admin_rengepar');
          if (rengeparAdmin) {
            const adminExists = await User.exists({ username: rengeparAdmin.username });
            if (!adminExists) {
              ops.push(User.create(rengeparAdmin));
            }
          }
          await Promise.all(ops);
          console.log('Seeded MongoDB with Gram Panchayat Rengepar/D. data');
        }
      }

      mongoCache.seeded = true;
    } finally {
      mongoCache.seedPromise = null;
    }
  })();

  return mongoCache.seedPromise;
}

export function getLastMongoError(): string | null {
  return mongoCache.lastError;
}

/**
 * Connect to MongoDB. Returns false instead of throwing (used by /api/health).
 */
export async function connectDB(): Promise<boolean> {
  const mongoUri = process.env.MONGODB_URI?.trim();
  if (!mongoUri) {
    mongoCache.lastError = 'MONGODB_URI is not configured';
    return false;
  }

  if (mongoCache.conn && mongoose.connection.readyState === 1) {
    mongoCache.lastError = null;
    await seedMongoIfEmpty();
    return true;
  }

  try {
    if (!mongoCache.promise) {
      mongoCache.promise = mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 8000,
        bufferCommands: false,
      });
    }

    mongoCache.conn = await mongoCache.promise;
    mongoCache.lastError = null;
    await seedMongoIfEmpty();
    return true;
  } catch (err: unknown) {
    mongoCache.promise = null;
    mongoCache.conn = null;
    const rawMessage = err instanceof Error ? err.message : String(err);
    const message = rawMessage.replace(/mongodb(\+srv)?:\/\/\S+/gi, '[redacted-uri]');
    mongoCache.lastError = message;
    console.error('MongoDB connection failed:', message);
    return false;
  }
}

/**
 * Require a live MongoDB connection. Never falls back to local or seed data.
 */
export async function requireDB(): Promise<void> {
  const connected = await connectDB();
  if (!connected) {
    throw new Error(
      `MongoDB database unavailable: ${mongoCache.lastError || 'connection failed'}`
    );
  }
}

/* =========================================================================
   SHARED MONGOOSE TENANT HELPERS
   ========================================================================= */

export async function mongoSaveTenantDoc<TDoc, TData extends { _id?: string; siteCode: string }>(
  model: Model<TDoc>,
  data: TData
): Promise<TData> {
  const { _id, ...payload } = data;

  if (_id) {
    if (!mongoose.isValidObjectId(_id)) {
      throw new Error('Invalid record ID');
    }
    const updated = await model
      .findOneAndUpdate(
        { _id, siteCode: siteCodeFilter(data.siteCode) } as Record<string, unknown>,
        { $set: payload as Record<string, unknown> },
        { new: true, runValidators: true }
      )
      .lean();

    if (!updated) {
      throw new Error('Record not found for this Gram Panchayat');
    }
    return serializeDoc<TData>(updated);
  }

  const created = await model.create(payload as unknown as Parameters<Model<TDoc>['create']>[0]);
  return serializeDoc<TData>(created);
}

export async function mongoDeleteTenantDoc<T>(
  model: Model<T>,
  id: string,
  siteCode?: string
): Promise<boolean> {
  if (!mongoose.isValidObjectId(id)) {
    return false;
  }
  const query: Record<string, unknown> = { _id: id };
  if (siteCode) {
    query.siteCode = siteCodeFilter(siteCode);
  }
  const res = await model.deleteOne(query);
  return res.deletedCount > 0;
}

/* =========================================================================
   REPOSITORIES (STRICT MONGODB ONLY — NO FALLBACK)
   ========================================================================= */

// 1. WEBSITES
export async function getWebsites(): Promise<WebsiteData[]> {
  await requireDB();
  const docs = await Website.find().sort({ createdAt: 1 }).lean();
  return serializeDocs<WebsiteData>(docs);
}

export async function getWebsiteByCode(siteCode: string): Promise<WebsiteData | null> {
  await requireDB();
  const candidates = isRengeparSiteAlias(siteCode)
    ? [siteCode, RENGEPAR_SITE_CODE, 'gprengepar']
    : [siteCode];

  for (const candidate of candidates) {
    const doc = await Website.findOne({ siteCode: siteCodeFilter(candidate) }).lean();
    if (doc) return serializeDoc<WebsiteData>(doc);
  }
  return null;
}

export async function saveWebsite(website: WebsiteData): Promise<WebsiteData> {
  await requireDB();
  const existing = await Website.findOne({ siteCode: siteCodeFilter(website.siteCode) });
  const payload = { ...website };
  delete payload._id;

  if (existing) {
    Object.assign(existing, payload, { siteCode: existing.siteCode });
    const saved = await existing.save();
    return serializeDoc<WebsiteData>(saved);
  }

  const created = await Website.create(payload);
  const defaultSecs = generateDefaultSections(created.siteCode);
  if (defaultSecs.length > 0) {
    await PageSection.insertMany(defaultSecs);
  }
  return serializeDoc<WebsiteData>(created);
}

export async function deleteWebsite(siteCode: string): Promise<boolean> {
  await requireDB();
  const filter = siteCodeFilter(siteCode);
  const res = await Website.deleteOne({ siteCode: filter });
  if (res.deletedCount > 0) {
    await Promise.all([
      PageSection.deleteMany({ siteCode: filter }),
      Notice.deleteMany({ siteCode: filter }),
      Official.deleteMany({ siteCode: filter }),
      Scheme.deleteMany({ siteCode: filter }),
      Service.deleteMany({ siteCode: filter }),
      GalleryItem.deleteMany({ siteCode: filter }),
      Facility.deleteMany({ siteCode: filter }),
      Grievance.deleteMany({ siteCode: filter }),
      MediaAsset.deleteMany({ siteCode: filter }),
      HousingProperty.deleteMany({ siteCode: filter }),
      HousingDemandRecord.deleteMany({ siteCode: filter }),
      HousingRegisterLog.deleteMany({ siteCode: filter }),
      HousingNamunaA.deleteMany({ siteCode: filter }),
      TaxRuleConfig.deleteMany({ siteCode: filter }),
      CitizenCertificate.deleteMany({ siteCode: filter }),
      GramSabhaMeeting.deleteMany({ siteCode: filter }),
      CitizenHousehold.deleteMany({ siteCode: filter }),
    ]);
    return true;
  }
  return false;
}

// 2. USERS
export async function getUsers(): Promise<UserData[]> {
  await requireDB();
  const docs = await User.find().select('-password').sort({ createdAt: 1 }).lean();
  return serializeDocs<UserData>(docs);
}

export async function getUserWithPassword(usernameOrEmail: string): Promise<UserData | null> {
  await requireDB();
  const normalized = usernameOrEmail.toLowerCase().trim();
  const pattern = new RegExp(`^${escapeRegex(normalized)}$`, 'i');
  const doc = await User.findOne({
    $or: [{ username: pattern }, { email: pattern }],
  }).lean();
  return doc ? serializeDoc<UserData>(doc) : null;
}

export async function getUserById(id: string): Promise<UserData | null> {
  await requireDB();
  if (!mongoose.isValidObjectId(id)) return null;
  const doc = await User.findById(id).select('-password').lean();
  return doc ? serializeDoc<UserData>(doc) : null;
}

export async function findUserConflict(
  username: string,
  email: string,
  excludeUserId?: string
): Promise<'username' | 'email' | null> {
  await requireDB();
  const baseExclude =
    excludeUserId && mongoose.isValidObjectId(excludeUserId)
      ? { _id: { $ne: excludeUserId } }
      : {};

  const [usernameHit, emailHit] = await Promise.all([
    User.exists({
      ...baseExclude,
      username: new RegExp(`^${escapeRegex(username.trim())}$`, 'i'),
    }),
    User.exists({
      ...baseExclude,
      email: new RegExp(`^${escapeRegex(email.trim())}$`, 'i'),
    }),
  ]);

  if (usernameHit) return 'username';
  if (emailHit) return 'email';
  return null;
}

export async function saveUser(userData: UserData): Promise<UserData> {
  await requireDB();
  const { _id, ...payload } = userData;
  let existing = null;

  if (_id && mongoose.isValidObjectId(_id)) {
    existing = await User.findById(_id);
  } else if (payload.username) {
    existing = await User.findOne({
      username: new RegExp(`^${escapeRegex(payload.username.trim())}$`, 'i'),
    });
  }

  if (existing) {
    const nextPassword = payload.password ? payload.password : existing.password;
    Object.assign(existing, payload, { password: nextPassword });
    const saved = await existing.save();
    const safe = serializeDoc<UserData>(saved);
    delete safe.password;
    return safe;
  }

  const created = await User.create(payload);
  const safe = serializeDoc<UserData>(created);
  delete safe.password;
  return safe;
}

export async function deleteUser(id: string): Promise<boolean> {
  await requireDB();
  if (!mongoose.isValidObjectId(id)) return false;
  const res = await User.deleteOne({ _id: id });
  return res.deletedCount > 0;
}

// 3. PAGE SECTIONS
export async function getPageSections(siteCode: string, page?: string): Promise<PageSectionData[]> {
  await requireDB();
  const query: Record<string, unknown> = { siteCode: siteCodeFilter(siteCode) };
  if (page) query.page = page;
  const docs = await PageSection.find(query).sort({ order: 1 }).lean();
  return serializeDocs<PageSectionData>(docs);
}

export async function getPageSection(
  siteCode: string,
  page: string,
  sectionKey: string
): Promise<PageSectionData | null> {
  await requireDB();
  const query: Record<string, unknown> = {
    siteCode: siteCodeFilter(siteCode),
    page,
    sectionKey,
  };
  const doc = await PageSection.findOne(query).lean();
  return doc ? serializeDoc<PageSectionData>(doc) : null;
}

export async function savePageSection(sectionData: PageSectionData): Promise<PageSectionData> {
  await requireDB();
  const { _id, ...payload } = sectionData;

  if (_id && mongoose.isValidObjectId(_id)) {
    const updated = await PageSection.findOneAndUpdate(
      { _id, siteCode: siteCodeFilter(sectionData.siteCode) },
      { $set: payload },
      { new: true, runValidators: true }
    ).lean();
    if (!updated) {
      throw new Error('Section not found for current Gram Panchayat website');
    }
    return serializeDoc<PageSectionData>(updated);
  }

  const upserted = await PageSection.findOneAndUpdate(
    {
      siteCode: siteCodeFilter(sectionData.siteCode),
      page: sectionData.page,
      sectionKey: sectionData.sectionKey,
    },
    { $set: payload },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  ).lean();
  return serializeDoc<PageSectionData>(upserted);
}

export async function deletePageSection(id: string, siteCode?: string): Promise<boolean> {
  await requireDB();
  return mongoDeleteTenantDoc(PageSection, id, siteCode);
}

// 4. NOTICES
export async function getNotices(siteCode: string): Promise<NoticeData[]> {
  await requireDB();
  const docs = await Notice.find({ siteCode: siteCodeFilter(siteCode) })
    .sort({ isPinned: -1, createdAt: -1 })
    .lean();
  return serializeDocs<NoticeData>(docs);
}

export async function saveNotice(noticeData: NoticeData): Promise<NoticeData> {
  await requireDB();
  return mongoSaveTenantDoc(Notice, noticeData);
}

export async function deleteNotice(id: string, siteCode?: string): Promise<boolean> {
  await requireDB();
  return mongoDeleteTenantDoc(Notice, id, siteCode);
}

// 5. OFFICIALS
export async function getOfficials(siteCode: string): Promise<OfficialData[]> {
  await requireDB();
  const docs = await Official.find({ siteCode: siteCodeFilter(siteCode) })
    .sort({ order: 1 })
    .lean();
  return serializeDocs<OfficialData>(docs);
}

export async function saveOfficial(data: OfficialData): Promise<OfficialData> {
  await requireDB();
  return mongoSaveTenantDoc(Official, data);
}

export async function deleteOfficial(id: string, siteCode?: string): Promise<boolean> {
  await requireDB();
  return mongoDeleteTenantDoc(Official, id, siteCode);
}

// 6. SCHEMES
export async function getSchemes(siteCode: string): Promise<SchemeData[]> {
  await requireDB();
  const docs = await Scheme.find({ siteCode: siteCodeFilter(siteCode) })
    .sort({ order: 1 })
    .lean();
  return serializeDocs<SchemeData>(docs);
}

export async function saveScheme(data: SchemeData): Promise<SchemeData> {
  await requireDB();
  return mongoSaveTenantDoc(Scheme, data);
}

export async function deleteScheme(id: string, siteCode?: string): Promise<boolean> {
  await requireDB();
  return mongoDeleteTenantDoc(Scheme, id, siteCode);
}

// 7. SERVICES
export async function getServices(siteCode: string): Promise<ServiceData[]> {
  await requireDB();
  const docs = await Service.find({ siteCode: siteCodeFilter(siteCode) })
    .sort({ order: 1 })
    .lean();
  return serializeDocs<ServiceData>(docs);
}

export async function saveService(data: ServiceData): Promise<ServiceData> {
  await requireDB();
  return mongoSaveTenantDoc(Service, data);
}

export async function deleteService(id: string, siteCode?: string): Promise<boolean> {
  await requireDB();
  return mongoDeleteTenantDoc(Service, id, siteCode);
}

// 8. GALLERY
export async function getGalleryItems(siteCode: string): Promise<GalleryItemData[]> {
  await requireDB();
  const docs = await GalleryItem.find({ siteCode: siteCodeFilter(siteCode) })
    .sort({ order: 1 })
    .lean();
  return serializeDocs<GalleryItemData>(docs);
}

export async function saveGalleryItem(data: GalleryItemData): Promise<GalleryItemData> {
  await requireDB();
  return mongoSaveTenantDoc(GalleryItem, data);
}

export async function deleteGalleryItem(id: string, siteCode?: string): Promise<boolean> {
  await requireDB();
  return mongoDeleteTenantDoc(GalleryItem, id, siteCode);
}

// 9. FACILITIES
export async function getFacilities(siteCode: string): Promise<FacilityData[]> {
  await requireDB();
  const docs = await Facility.find({ siteCode: siteCodeFilter(siteCode) })
    .sort({ order: 1 })
    .lean();
  return serializeDocs<FacilityData>(docs);
}

export async function saveFacility(data: FacilityData): Promise<FacilityData> {
  await requireDB();
  return mongoSaveTenantDoc(Facility, data);
}

export async function deleteFacility(id: string, siteCode?: string): Promise<boolean> {
  await requireDB();
  return mongoDeleteTenantDoc(Facility, id, siteCode);
}

// 10. GRIEVANCES
export async function getGrievances(siteCode: string): Promise<GrievanceData[]> {
  await requireDB();
  const docs = await Grievance.find({ siteCode: siteCodeFilter(siteCode) })
    .sort({ createdAt: -1 })
    .lean();
  return serializeDocs<GrievanceData>(docs);
}

export async function saveGrievance(data: GrievanceData): Promise<GrievanceData> {
  await requireDB();
  if (!data._id) {
    return mongoSaveTenantDoc(Grievance, {
      ...data,
      status: data.status || 'pending',
    });
  }
  return mongoSaveTenantDoc(Grievance, data);
}

// 11. MEDIA ASSETS (Persistent MongoDB Binary Store for Netlify Serverless)
export interface StoredMediaAsset {
  _id: string;
  siteCode: string;
  filename: string;
  mimeType: string;
  size: number;
  data: Buffer;
  uploadedBy?: string;
}

export async function saveMediaAsset(input: {
  siteCode: string;
  filename: string;
  mimeType: string;
  size: number;
  data: Buffer;
  uploadedBy?: string;
}): Promise<Omit<StoredMediaAsset, 'data'>> {
  await requireDB();
  const created = await MediaAsset.create(input);
  return {
    _id: String(created._id),
    siteCode: created.siteCode,
    filename: created.filename,
    mimeType: created.mimeType,
    size: created.size,
    uploadedBy: created.uploadedBy,
  };
}

export async function getMediaAssetById(id: string): Promise<StoredMediaAsset | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }
  await requireDB();
  const doc = await MediaAsset.findById(id).lean();
  if (!doc || !doc.data) return null;

  const raw = doc.data as unknown;
  const buf = Buffer.isBuffer(raw)
    ? raw
    : Buffer.from(
        (raw as { buffer?: Uint8Array }).buffer ?? (raw as Uint8Array)
      );

  return {
    _id: String(doc._id),
    siteCode: doc.siteCode,
    filename: doc.filename,
    mimeType: doc.mimeType,
    size: doc.size,
    data: buf,
    uploadedBy: doc.uploadedBy,
  };
}

// 11b. HOUSING MODULE (Namuna 8, Namuna 9 & Namuna 10)
function normalizePropertyGeometry(data: HousingPropertyData): HousingPropertyData {
  const lengthFt = Math.max(0, Number(data.lengthFt) || 0);
  const widthFt = Math.max(0, Number(data.widthFt) || 0);
  const computedSqFt = lengthFt > 0 && widthFt > 0 ? Number((lengthFt * widthFt).toFixed(2)) : 0;
  const totalAreaSqFt = Math.max(0, Number(data.totalAreaSqFt) || computedSqFt);
  const totalAreaSqM =
    Number(data.totalAreaSqM) > 0
      ? Number(Number(data.totalAreaSqM).toFixed(2))
      : Number((totalAreaSqFt * 0.092903).toFixed(2));
  const builtUpSqFt = Math.max(0, Number(data.builtUpSqFt) || 0);
  const floors = Math.max(0, Number(data.floors) || 1);

  return {
    ...data,
    propertyNumber: data.propertyNumber.trim(),
    wardNumber: data.wardNumber.trim(),
    surveyOrGatNo: (data.surveyOrGatNo || '').trim(),
    lengthFt,
    widthFt,
    totalAreaSqFt,
    totalAreaSqM,
    builtUpSqFt,
    floors,
  };
}

export async function getHousingProperties(siteCode: string): Promise<HousingPropertyData[]> {
  await requireDB();
  const docs = await HousingProperty.find({ siteCode: siteCodeFilter(siteCode) })
    .sort({ wardNumber: 1, propertyNumber: 1 })
    .lean();
  return serializeDocs<HousingPropertyData>(docs);
}

export async function saveHousingProperty(
  data: HousingPropertyData
): Promise<HousingPropertyData> {
  await requireDB();
  const normalized = normalizePropertyGeometry(data);
  const saved = await mongoSaveTenantDoc(HousingProperty, normalized);

  if (saved._id) {
    await Promise.all([
      HousingDemandRecord.updateMany(
        { siteCode: siteCodeFilter(saved.siteCode), propertyId: saved._id },
        {
          $set: {
            propertyNumber: saved.propertyNumber,
            wardNumber: saved.wardNumber,
          },
        }
      ),
      HousingRegisterLog.updateMany(
        { siteCode: siteCodeFilter(saved.siteCode), propertyId: saved._id },
        {
          $set: {
            propertyNumber: saved.propertyNumber,
            wardNumber: saved.wardNumber,
          },
        }
      ),
      HousingNamunaA.updateMany(
        { siteCode: siteCodeFilter(saved.siteCode), propertyId: saved._id },
        {
          $set: {
            propertyNumber: saved.propertyNumber,
            wardNumber: saved.wardNumber,
          },
        }
      ),
    ]);
  }

  return saved;
}

export async function deleteHousingProperty(id: string, siteCode?: string): Promise<boolean> {
  await requireDB();
  const deleted = await mongoDeleteTenantDoc(HousingProperty, id, siteCode);
  if (deleted) {
    const scope = siteCode ? { siteCode: siteCodeFilter(siteCode), propertyId: id } : { propertyId: id };
    await Promise.all([
      HousingDemandRecord.deleteMany(scope),
      HousingRegisterLog.deleteMany(scope),
      HousingNamunaA.deleteMany(scope),
    ]);
  }
  return deleted;
}

async function resolveParentPropertyForTenant(
  siteCode: string,
  propertyId?: string,
  propertyNumber?: string
): Promise<HousingPropertyData> {
  const filter: Record<string, unknown> = { siteCode: siteCodeFilter(siteCode) };
  let doc: unknown = null;

  if (propertyId && mongoose.isValidObjectId(propertyId)) {
    doc = await HousingProperty.findOne({ ...filter, _id: propertyId }).lean();
  }
  if (!doc && propertyNumber?.trim()) {
    doc = await HousingProperty.findOne({
      ...filter,
      propertyNumber: propertyNumber.trim(),
    }).lean();
  }
  if (!doc) {
    throw new Error('Linked Namuna 8 property was not found for this Gram Panchayat.');
  }
  return serializeDoc<HousingPropertyData>(doc);
}

export async function getHousingDemands(
  siteCode: string,
  financialYear?: string
): Promise<HousingDemandRecordData[]> {
  await requireDB();
  const query: Record<string, unknown> = { siteCode: siteCodeFilter(siteCode) };
  if (financialYear?.trim()) {
    query.financialYear = financialYear.trim();
  }
  const docs = await HousingDemandRecord.find(query)
    .sort({ financialYear: -1, registerSerialNo: 1, propertyNumber: 1 })
    .lean();
  return serializeDocs<HousingDemandRecordData>(docs);
}

export async function saveHousingDemand(
  data: HousingDemandRecordData
): Promise<HousingDemandRecordData> {
  await requireDB();
  const parent = await resolveParentPropertyForTenant(
    data.siteCode,
    data.propertyId,
    data.propertyNumber
  );

  let registerSerialNo = (data.registerSerialNo || '').trim();
  if (!registerSerialNo) {
    const count = await HousingDemandRecord.countDocuments({
      siteCode: siteCodeFilter(data.siteCode),
      financialYear: data.financialYear,
    });
    const yearPrefix = (data.financialYear || '2026').slice(0, 4);
    registerSerialNo = `N9-${yearPrefix}-${String(count + 1).padStart(4, '0')}`;
  }

  return mongoSaveTenantDoc(HousingDemandRecord, {
    ...data,
    propertyId: String(parent._id),
    propertyNumber: parent.propertyNumber,
    wardNumber: parent.wardNumber,
    registerSerialNo,
    familyMembersCount: Math.max(1, Number(data.familyMembersCount) || 1),
    householdHead:
      data.householdHead?.en || data.householdHead?.mr
        ? data.householdHead
        : parent.ownerName,
    taxDeferred: true,
  });
}

export async function deleteHousingDemand(id: string, siteCode?: string): Promise<boolean> {
  await requireDB();
  return mongoDeleteTenantDoc(HousingDemandRecord, id, siteCode);
}

export async function getHousingLogs(siteCode: string): Promise<HousingRegisterLogData[]> {
  await requireDB();
  const docs = await HousingRegisterLog.find({ siteCode: siteCodeFilter(siteCode) })
    .sort({ entryDate: -1, createdAt: -1 })
    .lean();
  return serializeDocs<HousingRegisterLogData>(docs);
}

export async function saveHousingLog(
  data: HousingRegisterLogData
): Promise<HousingRegisterLogData> {
  await requireDB();
  const parent = await resolveParentPropertyForTenant(
    data.siteCode,
    data.propertyId,
    data.propertyNumber
  );

  let entryNumber = (data.entryNumber || '').trim();
  if (!entryNumber) {
    const count = await HousingRegisterLog.countDocuments({
      siteCode: siteCodeFilter(data.siteCode),
    });
    const yearPrefix = (data.entryDate || new Date().toISOString().slice(0, 10)).slice(0, 4);
    entryNumber = `N10-${yearPrefix}-${String(count + 1).padStart(4, '0')}`;
  }

  return mongoSaveTenantDoc(HousingRegisterLog, {
    ...data,
    propertyId: String(parent._id),
    propertyNumber: parent.propertyNumber,
    wardNumber: parent.wardNumber,
    entryNumber,
    applicantName:
      data.applicantName?.en || data.applicantName?.mr
        ? data.applicantName
        : parent.ownerName,
  });
}

export async function deleteHousingLog(id: string, siteCode?: string): Promise<boolean> {
  await requireDB();
  return mongoDeleteTenantDoc(HousingRegisterLog, id, siteCode);
}

export async function getHousingNamunaAs(siteCode: string): Promise<HousingNamunaAData[]> {
  await requireDB();
  const docs = await HousingNamunaA.find({ siteCode: siteCodeFilter(siteCode) })
    .sort({ noticeDate: -1, createdAt: -1 })
    .lean();
  return serializeDocs<HousingNamunaAData>(docs);
}

export async function saveHousingNamunaA(
  data: HousingNamunaAData
): Promise<HousingNamunaAData> {
  await requireDB();
  const parent = await resolveParentPropertyForTenant(
    data.siteCode,
    data.propertyId,
    data.propertyNumber
  );

  let noticeNumber = (data.noticeNumber || '').trim();
  if (!noticeNumber) {
    const count = await HousingNamunaA.countDocuments({
      siteCode: siteCodeFilter(data.siteCode),
    });
    noticeNumber = String(count + 1);
  }

  const demandAmount = Math.max(0, Number(data.demandAmount) || 0);
  const noticeFeeRupees = Math.max(0, Number(data.noticeFeeRupees) || 0);
  const noticeFeePaise = Math.max(0, Number(data.noticeFeePaise) || 0);
  const computedTotal = Number(
    (demandAmount + noticeFeeRupees + noticeFeePaise / 100).toFixed(2)
  );

  return mongoSaveTenantDoc(HousingNamunaA, {
    ...data,
    propertyId: String(parent._id),
    propertyNumber: parent.propertyNumber,
    wardNumber: parent.wardNumber,
    noticeNumber,
    demandAmount,
    noticeFeeRupees,
    noticeFeePaise,
    totalPayable: Number(data.totalPayable) > 0 ? Number(data.totalPayable) : computedTotal,
    dueDays: Math.max(1, Number(data.dueDays) || 30),
    recipientName:
      data.recipientName?.en || data.recipientName?.mr
        ? data.recipientName
        : parent.ownerName,
  });
}

export async function deleteHousingNamunaA(id: string, siteCode?: string): Promise<boolean> {
  await requireDB();
  return mongoDeleteTenantDoc(HousingNamunaA, id, siteCode);
}

// 12. SUPER ADMIN GLOBAL MULTI-TENANT OVERVIEW
export interface SuperAdminPortalOverview {
  siteCode: string;
  name: string;
  marathiName: string;
  domain: string;
  district: string;
  taluka: string;
  logoUrl: string;
  isActive: boolean;
  counts: {
    sections: number;
    visibleSections: number;
    notices: number;
    officials: number;
    schemes: number;
    services: number;
    gallery: number;
    facilities: number;
    grievances: number;
    pendingGrievances: number;
    mediaAssets: number;
    mediaBytes: number;
  };
  readinessScore: number;
  editors: UserData[];
}

export interface SuperAdminOverviewPayload {
  summary: {
    totalWebsites: number;
    activeWebsites: number;
    totalUsers: number;
    activeUsers: number;
    disabledUsers: number;
    gpAdminUsers: number;
    superAdminUsers: number;
    totalPendingGrievances: number;
    totalGrievances: number;
    totalMediaAssets: number;
    totalMediaBytes: number;
    moduleAdoption: Record<string, number>;
  };
  portals: SuperAdminPortalOverview[];
  users: UserData[];
}

async function aggregateCountBySite<TDoc>(
  model: Model<TDoc>,
  match?: Record<string, unknown>
): Promise<Map<string, number>> {
  const pipeline: mongoose.PipelineStage[] = [];
  if (match) pipeline.push({ $match: match });
  pipeline.push({
    $group: {
      _id: { $toLower: '$siteCode' },
      count: { $sum: 1 },
    },
  });
  const rows = await model.aggregate<{ _id: string | null; count: number }>(pipeline);
  const map = new Map<string, number>();
  for (const r of rows) {
    if (r._id) map.set(String(r._id), Number(r.count || 0));
  }
  return map;
}

export async function getSuperAdminOverview(): Promise<SuperAdminOverviewPayload> {
  await requireDB();

  const [
    websites,
    users,
    sectionsMap,
    visibleSectionsMap,
    noticesMap,
    officialsMap,
    schemesMap,
    servicesMap,
    galleryMap,
    facilitiesMap,
    grievancesMap,
    pendingGrievancesMap,
    mediaAgg,
  ] = await Promise.all([
    getWebsites(),
    getUsers(),
    aggregateCountBySite(PageSection),
    aggregateCountBySite(PageSection, { isVisible: true }),
    aggregateCountBySite(Notice),
    aggregateCountBySite(Official),
    aggregateCountBySite(Scheme),
    aggregateCountBySite(Service),
    aggregateCountBySite(GalleryItem),
    aggregateCountBySite(Facility),
    aggregateCountBySite(Grievance),
    aggregateCountBySite(Grievance, { status: { $in: ['pending', 'in_progress'] } }),
    MediaAsset.aggregate([
      {
        $group: {
          _id: { $toLower: '$siteCode' },
          count: { $sum: 1 },
          bytes: { $sum: '$size' },
        },
      },
    ]),
  ]);

  const mediaMap = new Map<string, { count: number; bytes: number }>();
  let totalMediaAssets = 0;
  let totalMediaBytes = 0;
  for (const m of mediaAgg) {
    const c = Number(m.count || 0);
    const b = Number(m.bytes || 0);
    totalMediaAssets += c;
    totalMediaBytes += b;
    if (m._id) mediaMap.set(String(m._id), { count: c, bytes: b });
  }

  const usersBySite = new Map<string, UserData[]>();
  const moduleAdoption: Record<string, number> = {};

  for (const u of users) {
    if (u.role === 'admin' && u.siteCode) {
      const key = u.siteCode.toLowerCase();
      const list = usersBySite.get(key) || [];
      list.push(u);
      usersBySite.set(key, list);
    }
    for (const mod of u.allowedModules || []) {
      moduleAdoption[mod] = (moduleAdoption[mod] || 0) + 1;
    }
  }

  let totalPendingGrievances = 0;
  let totalGrievances = 0;

  const portals: SuperAdminPortalOverview[] = websites.map((w) => {
    const key = w.siteCode.toLowerCase();
    const mediaStats = mediaMap.get(key) || { count: 0, bytes: 0 };
    const counts = {
      sections: sectionsMap.get(key) || 0,
      visibleSections: visibleSectionsMap.get(key) || 0,
      notices: noticesMap.get(key) || 0,
      officials: officialsMap.get(key) || 0,
      schemes: schemesMap.get(key) || 0,
      services: servicesMap.get(key) || 0,
      gallery: galleryMap.get(key) || 0,
      facilities: facilitiesMap.get(key) || 0,
      grievances: grievancesMap.get(key) || 0,
      pendingGrievances: pendingGrievancesMap.get(key) || 0,
      mediaAssets: mediaStats.count,
      mediaBytes: mediaStats.bytes,
    };

    totalPendingGrievances += counts.pendingGrievances;
    totalGrievances += counts.grievances;

    const editors = usersBySite.get(key) || [];

    // 7 readiness checks: sections, notices, officials, schemes, services, gallery, active editor
    const checks = [
      counts.sections > 0,
      counts.notices > 0,
      counts.officials > 0,
      counts.schemes > 0,
      counts.services > 0,
      counts.gallery > 0,
      editors.some((e) => e.isActive),
    ];
    const readinessScore = Math.round(
      (checks.filter(Boolean).length / checks.length) * 100
    );

    return {
      siteCode: w.siteCode,
      name: w.name,
      marathiName: w.marathiName || w.name,
      domain: w.domain,
      district: w.district,
      taluka: w.taluka,
      logoUrl: w.logoUrl || '',
      isActive: w.isActive !== false,
      counts,
      readinessScore,
      editors,
    };
  });

  return {
    summary: {
      totalWebsites: websites.length,
      activeWebsites: websites.filter((w) => w.isActive !== false).length,
      totalUsers: users.length,
      activeUsers: users.filter((u) => u.isActive).length,
      disabledUsers: users.filter((u) => !u.isActive).length,
      gpAdminUsers: users.filter((u) => u.role === 'admin').length,
      superAdminUsers: users.filter((u) => u.role === 'superadmin').length,
      totalPendingGrievances,
      totalGrievances,
      totalMediaAssets,
      totalMediaBytes,
      moduleAdoption,
    },
    portals,
    users,
  };
}
