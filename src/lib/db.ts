import fs from 'fs';
import os from 'os';
import path from 'path';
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

// File-based DB path for zero-config offline fallback.
// Serverless environments (Netlify / AWS Lambda) mount /var/task read-only, so use os.tmpdir() there.
const IS_SERVERLESS = Boolean(
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.VERCEL
);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), 'gp-admin-data')
  : path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let memoryFallbackStore: LocalDBStore | null = null;

interface LocalDBStore {
  websites: WebsiteData[];
  users: UserData[];
  sections: PageSectionData[];
  notices: NoticeData[];
  officials: OfficialData[];
  schemes: SchemeData[];
  services: ServiceData[];
  gallery: GalleryItemData[];
  facilities: FacilityData[];
  grievances: GrievanceData[];
}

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

function serializeDoc<T>(doc: unknown): T {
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

function serializeDocs<T>(docs: unknown[]): T[] {
  return docs.map((d) => serializeDoc<T>(d));
}

function stripPassword(user: UserData): UserData {
  const safe = { ...user };
  delete safe.password;
  return safe;
}

/**
 * Seed MongoDB on first connection if both websites and users collections are empty.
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
        // Ensure Rengepar/D. is seeded into existing MongoDB deployments idempotently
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
 * Initialize connection to MongoDB or fallback to local file store.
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
    console.warn(
      'MongoDB connection failed:',
      message,
      '- Using local persistent file DB store.'
    );
    return false;
  }
}

function buildInitialStore(): LocalDBStore {
  const initialSections = [
    ...generateDefaultSections('gpgankhaira'),
    ...generateDefaultSections('gpkatangi'),
    ...generateDefaultSections(RENGEPAR_SITE_CODE),
  ].map((sec, idx) => ({ ...sec, _id: `sec_${idx + 1}` }));

  return {
    websites: SEED_WEBSITES.map((w, idx) => ({ ...w, _id: `web_${idx + 1}` })),
    users: SEED_USERS.map((u, idx) => ({ ...u, _id: `usr_${idx + 1}` })),
    sections: initialSections,
    notices: SEED_NOTICES.map((n, idx) => ({ ...n, _id: `not_${idx + 1}` })),
    officials: SEED_OFFICIALS.map((o, idx) => ({ ...o, _id: `off_${idx + 1}` })),
    schemes: SEED_SCHEMES.map((s, idx) => ({ ...s, _id: `sch_${idx + 1}` })),
    services: SEED_SERVICES.map((s, idx) => ({ ...s, _id: `srv_${idx + 1}` })),
    gallery: SEED_GALLERY.map((g, idx) => ({ ...g, _id: `gal_${idx + 1}` })),
    facilities: SEED_FACILITIES.map((f, idx) => ({ ...f, _id: `fac_${idx + 1}` })),
    grievances: [
      {
        _id: 'grv_1',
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
        createdAt: new Date().toISOString(),
      },
    ],
  };
}

/**
 * Ensure the local JSON store exists and is seeded with defaults
 */
function readLocalStore(): LocalDBStore {
  if (memoryFallbackStore) {
    return memoryFallbackStore;
  }

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (!fs.existsSync(DB_FILE)) {
      const initialStore = buildInitialStore();
      fs.writeFileSync(DB_FILE, JSON.stringify(initialStore, null, 2), 'utf-8');
      memoryFallbackStore = initialStore;
      return initialStore;
    }

    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as LocalDBStore;

    // Ensure Rengepar/D. is merged into existing local JSON DBs idempotently
    const hasRengepar = (parsed.websites || []).some((w) => isRengeparSiteAlias(w.siteCode));
    if (!hasRengepar) {
      parsed.websites.push({ ...RENGEPAR_WEBSITE, _id: `web_rengepar_${Date.now()}` });
      const adminUser = SEED_USERS.find((u) => u.username === 'admin_rengepar');
      if (adminUser && !parsed.users.some((u) => u.username === adminUser.username)) {
        parsed.users.push({ ...adminUser, _id: `usr_rengepar_${Date.now()}` });
      }
      const ts = Date.now();
      parsed.sections.push(
        ...buildRengeparSections(RENGEPAR_SITE_CODE).map((s, i) => ({
          ...s,
          _id: `sec_ren_${ts}_${i}`,
        }))
      );
      parsed.notices.push(
        ...RENGEPAR_NOTICES.map((n, i) => ({ ...n, _id: `not_ren_${ts}_${i}` }))
      );
      parsed.officials.push(
        ...RENGEPAR_OFFICIALS.map((o, i) => ({ ...o, _id: `off_ren_${ts}_${i}` }))
      );
      parsed.schemes.push(
        ...RENGEPAR_SCHEMES.map((s, i) => ({ ...s, _id: `sch_ren_${ts}_${i}` }))
      );
      parsed.services.push(
        ...RENGEPAR_SERVICES.map((s, i) => ({ ...s, _id: `srv_ren_${ts}_${i}` }))
      );
      parsed.gallery.push(
        ...RENGEPAR_GALLERY.map((g, i) => ({ ...g, _id: `gal_ren_${ts}_${i}` }))
      );
      parsed.facilities.push(
        ...RENGEPAR_FACILITIES.map((f, i) => ({ ...f, _id: `fac_ren_${ts}_${i}` }))
      );
      writeLocalStore(parsed);
    }

    memoryFallbackStore = parsed;
    return parsed;
  } catch (e) {
    console.warn('Local file DB read/write fallback to memory:', e);
    const initialStore = buildInitialStore();
    memoryFallbackStore = initialStore;
    return initialStore;
  }
}

function writeLocalStore(store: LocalDBStore) {
  memoryFallbackStore = store;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tempFile = `${DB_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(store, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE);
  } catch (e) {
    console.warn('Local file DB write failed, keeping in-memory store:', e);
  }
}

/* =========================================================================
   SHARED MONGOOSE TENANT HELPERS
   ========================================================================= */

async function mongoSaveTenantDoc<TDoc, TData extends { _id?: string; siteCode: string }>(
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

async function mongoDeleteTenantDoc<T>(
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
   REPOSITORIES (UNIFIED FOR MONGOOSE & FILE STORE)
   ========================================================================= */

// 1. WEBSITES
export async function getWebsites(): Promise<WebsiteData[]> {
  if (await connectDB()) {
    const docs = await Website.find().sort({ createdAt: 1 }).lean();
    return serializeDocs<WebsiteData>(docs);
  }
  const store = readLocalStore();
  return store.websites;
}

export async function getWebsiteByCode(siteCode: string): Promise<WebsiteData | null> {
  const candidates = isRengeparSiteAlias(siteCode)
    ? [siteCode, RENGEPAR_SITE_CODE, 'gprengepar']
    : [siteCode];

  if (await connectDB()) {
    for (const candidate of candidates) {
      const doc = await Website.findOne({ siteCode: siteCodeFilter(candidate) }).lean();
      if (doc) return serializeDoc<WebsiteData>(doc);
    }
    return null;
  }
  const store = readLocalStore();
  for (const candidate of candidates) {
    const found = store.websites.find(
      (w) =>
        w.siteCode.toLowerCase() === candidate.toLowerCase() ||
        w.domain.toLowerCase() === candidate.toLowerCase()
    );
    if (found) return found;
  }
  return null;
}

export async function saveWebsite(website: WebsiteData): Promise<WebsiteData> {
  if (await connectDB()) {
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

  const store = readLocalStore();
  const idx = store.websites.findIndex(
    (w) => w.siteCode.toLowerCase() === website.siteCode.toLowerCase()
  );

  if (idx >= 0) {
    store.websites[idx] = {
      ...store.websites[idx],
      ...website,
      updatedAt: new Date().toISOString(),
    };
    writeLocalStore(store);
    return store.websites[idx];
  }

  const newWebsite: WebsiteData = {
    ...website,
    _id: `web_${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  store.websites.push(newWebsite);

  const defaultSecs = generateDefaultSections(website.siteCode).map((sec, i) => ({
    ...sec,
    _id: `sec_${Date.now()}_${i}`,
  }));
  store.sections.push(...defaultSecs);

  writeLocalStore(store);
  return newWebsite;
}

export async function deleteWebsite(siteCode: string): Promise<boolean> {
  if (await connectDB()) {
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
      ]);
      return true;
    }
    return false;
  }

  const store = readLocalStore();
  const initialLen = store.websites.length;
  store.websites = store.websites.filter((w) => w.siteCode !== siteCode);
  if (store.websites.length !== initialLen) {
    store.sections = store.sections.filter((s) => s.siteCode !== siteCode);
    store.notices = store.notices.filter((n) => n.siteCode !== siteCode);
    store.officials = store.officials.filter((o) => o.siteCode !== siteCode);
    store.schemes = store.schemes.filter((s) => s.siteCode !== siteCode);
    store.services = store.services.filter((s) => s.siteCode !== siteCode);
    store.gallery = store.gallery.filter((g) => g.siteCode !== siteCode);
    store.facilities = store.facilities.filter((f) => f.siteCode !== siteCode);
    store.grievances = store.grievances.filter((gr) => gr.siteCode !== siteCode);
    writeLocalStore(store);
    return true;
  }
  return false;
}

// 2. USERS
export async function getUsers(): Promise<UserData[]> {
  if (await connectDB()) {
    const docs = await User.find().select('-password').sort({ createdAt: 1 }).lean();
    return serializeDocs<UserData>(docs);
  }
  const store = readLocalStore();
  return store.users.map(stripPassword);
}

export async function getUserWithPassword(usernameOrEmail: string): Promise<UserData | null> {
  const normalized = usernameOrEmail.toLowerCase().trim();
  if (await connectDB()) {
    const pattern = new RegExp(`^${escapeRegex(normalized)}$`, 'i');
    const doc = await User.findOne({
      $or: [{ username: pattern }, { email: pattern }],
    }).lean();
    return doc ? serializeDoc<UserData>(doc) : null;
  }

  const store = readLocalStore();
  return (
    store.users.find(
      (u) => u.username.toLowerCase() === normalized || u.email.toLowerCase() === normalized
    ) || null
  );
}

export async function getUserById(id: string): Promise<UserData | null> {
  if (await connectDB()) {
    if (!mongoose.isValidObjectId(id)) return null;
    const doc = await User.findById(id).select('-password').lean();
    return doc ? serializeDoc<UserData>(doc) : null;
  }

  const store = readLocalStore();
  const user = store.users.find((u) => u._id === id);
  if (!user) return null;
  return stripPassword(user);
}

export async function saveUser(userData: UserData): Promise<UserData> {
  if (await connectDB()) {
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

  const store = readLocalStore();
  const idx = store.users.findIndex(
    (u) =>
      (userData._id && u._id === userData._id) ||
      u.username.toLowerCase() === userData.username.toLowerCase()
  );

  if (idx >= 0) {
    const existing = store.users[idx];
    store.users[idx] = {
      ...existing,
      ...userData,
      password: userData.password ? userData.password : existing.password,
    };
    writeLocalStore(store);
    return stripPassword(store.users[idx]);
  }

  const newUser: UserData = {
    ...userData,
    _id: `usr_${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  store.users.push(newUser);
  writeLocalStore(store);
  return stripPassword(newUser);
}

export async function deleteUser(id: string): Promise<boolean> {
  if (await connectDB()) {
    if (!mongoose.isValidObjectId(id)) return false;
    const res = await User.deleteOne({ _id: id });
    return res.deletedCount > 0;
  }

  const store = readLocalStore();
  const initial = store.users.length;
  store.users = store.users.filter((u) => u._id !== id);
  if (store.users.length !== initial) {
    writeLocalStore(store);
    return true;
  }
  return false;
}

// 3. PAGE SECTIONS (EVERY PAGE & EVERY SECTION)
export async function getPageSections(siteCode: string, page?: string): Promise<PageSectionData[]> {
  if (await connectDB()) {
    const query: Record<string, unknown> = { siteCode: siteCodeFilter(siteCode) };
    if (page) query.page = page;
    const docs = await PageSection.find(query).sort({ order: 1 }).lean();
    return serializeDocs<PageSectionData>(docs);
  }

  const store = readLocalStore();
  return store.sections
    .filter((s) => {
      const matchSite = s.siteCode.toLowerCase() === siteCode.toLowerCase();
      if (!matchSite) return false;
      if (page) return s.page === page;
      return true;
    })
    .sort((a, b) => a.order - b.order);
}

export async function getPageSection(
  siteCode: string,
  page: string,
  sectionKey: string
): Promise<PageSectionData | null> {
  if (await connectDB()) {
    const query: Record<string, unknown> = {
      siteCode: siteCodeFilter(siteCode),
      page,
      sectionKey,
    };
    const doc = await PageSection.findOne(query).lean();
    return doc ? serializeDoc<PageSectionData>(doc) : null;
  }

  const store = readLocalStore();
  return (
    store.sections.find(
      (s) =>
        s.siteCode.toLowerCase() === siteCode.toLowerCase() &&
        s.page === page &&
        s.sectionKey === sectionKey
    ) || null
  );
}

export async function savePageSection(sectionData: PageSectionData): Promise<PageSectionData> {
  if (await connectDB()) {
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

  const store = readLocalStore();
  const idx = store.sections.findIndex(
    (s) =>
      (sectionData._id && s._id === sectionData._id) ||
      (s.siteCode.toLowerCase() === sectionData.siteCode.toLowerCase() &&
        s.page === sectionData.page &&
        s.sectionKey === sectionData.sectionKey)
  );

  if (idx >= 0) {
    store.sections[idx] = {
      ...store.sections[idx],
      ...sectionData,
      updatedAt: new Date().toISOString(),
    };
    writeLocalStore(store);
    return store.sections[idx];
  }

  const newSec: PageSectionData = {
    ...sectionData,
    _id: `sec_${Date.now()}`,
    updatedAt: new Date().toISOString(),
  };
  store.sections.push(newSec);
  writeLocalStore(store);
  return newSec;
}

export async function deletePageSection(id: string, siteCode?: string): Promise<boolean> {
  if (await connectDB()) {
    return mongoDeleteTenantDoc(PageSection, id, siteCode);
  }

  const store = readLocalStore();
  const initial = store.sections.length;
  store.sections = store.sections.filter((s) => {
    if (s._id !== id) return true;
    if (siteCode && s.siteCode !== siteCode) return true;
    return false;
  });
  if (store.sections.length !== initial) {
    writeLocalStore(store);
    return true;
  }
  return false;
}

// 4. NOTICES
export async function getNotices(siteCode: string): Promise<NoticeData[]> {
  if (await connectDB()) {
    const docs = await Notice.find({ siteCode: siteCodeFilter(siteCode) })
      .sort({ isPinned: -1, createdAt: -1 })
      .lean();
    return serializeDocs<NoticeData>(docs);
  }

  const store = readLocalStore();
  return store.notices
    .filter((n) => n.siteCode.toLowerCase() === siteCode.toLowerCase())
    .sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));
}

export async function saveNotice(noticeData: NoticeData): Promise<NoticeData> {
  if (await connectDB()) {
    return mongoSaveTenantDoc(Notice, noticeData);
  }

  const store = readLocalStore();
  const idx = store.notices.findIndex((n) => noticeData._id && n._id === noticeData._id);

  if (idx >= 0) {
    store.notices[idx] = { ...store.notices[idx], ...noticeData };
    writeLocalStore(store);
    return store.notices[idx];
  }

  const newNotice: NoticeData = {
    ...noticeData,
    _id: `not_${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  store.notices.unshift(newNotice);
  writeLocalStore(store);
  return newNotice;
}

export async function deleteNotice(id: string, siteCode?: string): Promise<boolean> {
  if (await connectDB()) {
    return mongoDeleteTenantDoc(Notice, id, siteCode);
  }

  const store = readLocalStore();
  const initial = store.notices.length;
  store.notices = store.notices.filter((n) => {
    if (n._id !== id) return true;
    if (siteCode && n.siteCode !== siteCode) return true;
    return false;
  });
  if (store.notices.length !== initial) {
    writeLocalStore(store);
    return true;
  }
  return false;
}

// 5. OFFICIALS
export async function getOfficials(siteCode: string): Promise<OfficialData[]> {
  if (await connectDB()) {
    const docs = await Official.find({ siteCode: siteCodeFilter(siteCode) })
      .sort({ order: 1 })
      .lean();
    return serializeDocs<OfficialData>(docs);
  }

  const store = readLocalStore();
  return store.officials
    .filter((o) => o.siteCode.toLowerCase() === siteCode.toLowerCase())
    .sort((a, b) => a.order - b.order);
}

export async function saveOfficial(data: OfficialData): Promise<OfficialData> {
  if (await connectDB()) {
    return mongoSaveTenantDoc(Official, data);
  }

  const store = readLocalStore();
  const idx = store.officials.findIndex((o) => data._id && o._id === data._id);

  if (idx >= 0) {
    store.officials[idx] = { ...store.officials[idx], ...data };
    writeLocalStore(store);
    return store.officials[idx];
  }

  const newOfficial: OfficialData = {
    ...data,
    _id: `off_${Date.now()}`,
  };
  store.officials.push(newOfficial);
  writeLocalStore(store);
  return newOfficial;
}

export async function deleteOfficial(id: string, siteCode?: string): Promise<boolean> {
  if (await connectDB()) {
    return mongoDeleteTenantDoc(Official, id, siteCode);
  }

  const store = readLocalStore();
  const initial = store.officials.length;
  store.officials = store.officials.filter((o) => {
    if (o._id !== id) return true;
    if (siteCode && o.siteCode !== siteCode) return true;
    return false;
  });
  if (store.officials.length !== initial) {
    writeLocalStore(store);
    return true;
  }
  return false;
}

// 6. SCHEMES
export async function getSchemes(siteCode: string): Promise<SchemeData[]> {
  if (await connectDB()) {
    const docs = await Scheme.find({ siteCode: siteCodeFilter(siteCode) })
      .sort({ order: 1 })
      .lean();
    return serializeDocs<SchemeData>(docs);
  }

  const store = readLocalStore();
  return store.schemes
    .filter((s) => s.siteCode.toLowerCase() === siteCode.toLowerCase())
    .sort((a, b) => a.order - b.order);
}

export async function saveScheme(data: SchemeData): Promise<SchemeData> {
  if (await connectDB()) {
    return mongoSaveTenantDoc(Scheme, data);
  }

  const store = readLocalStore();
  const idx = store.schemes.findIndex((s) => data._id && s._id === data._id);

  if (idx >= 0) {
    store.schemes[idx] = { ...store.schemes[idx], ...data };
    writeLocalStore(store);
    return store.schemes[idx];
  }

  const newScheme: SchemeData = {
    ...data,
    _id: `sch_${Date.now()}`,
  };
  store.schemes.push(newScheme);
  writeLocalStore(store);
  return newScheme;
}

export async function deleteScheme(id: string, siteCode?: string): Promise<boolean> {
  if (await connectDB()) {
    return mongoDeleteTenantDoc(Scheme, id, siteCode);
  }

  const store = readLocalStore();
  const initial = store.schemes.length;
  store.schemes = store.schemes.filter((s) => {
    if (s._id !== id) return true;
    if (siteCode && s.siteCode !== siteCode) return true;
    return false;
  });
  if (store.schemes.length !== initial) {
    writeLocalStore(store);
    return true;
  }
  return false;
}

// 7. SERVICES
export async function getServices(siteCode: string): Promise<ServiceData[]> {
  if (await connectDB()) {
    const docs = await Service.find({ siteCode: siteCodeFilter(siteCode) })
      .sort({ order: 1 })
      .lean();
    return serializeDocs<ServiceData>(docs);
  }

  const store = readLocalStore();
  return store.services
    .filter((s) => s.siteCode.toLowerCase() === siteCode.toLowerCase())
    .sort((a, b) => a.order - b.order);
}

export async function saveService(data: ServiceData): Promise<ServiceData> {
  if (await connectDB()) {
    return mongoSaveTenantDoc(Service, data);
  }

  const store = readLocalStore();
  const idx = store.services.findIndex((s) => data._id && s._id === data._id);

  if (idx >= 0) {
    store.services[idx] = { ...store.services[idx], ...data };
    writeLocalStore(store);
    return store.services[idx];
  }

  const newService: ServiceData = {
    ...data,
    _id: `srv_${Date.now()}`,
  };
  store.services.push(newService);
  writeLocalStore(store);
  return newService;
}

export async function deleteService(id: string, siteCode?: string): Promise<boolean> {
  if (await connectDB()) {
    return mongoDeleteTenantDoc(Service, id, siteCode);
  }

  const store = readLocalStore();
  const initial = store.services.length;
  store.services = store.services.filter((s) => {
    if (s._id !== id) return true;
    if (siteCode && s.siteCode !== siteCode) return true;
    return false;
  });
  if (store.services.length !== initial) {
    writeLocalStore(store);
    return true;
  }
  return false;
}

// 8. GALLERY
export async function getGalleryItems(siteCode: string): Promise<GalleryItemData[]> {
  if (await connectDB()) {
    const docs = await GalleryItem.find({ siteCode: siteCodeFilter(siteCode) })
      .sort({ order: 1 })
      .lean();
    return serializeDocs<GalleryItemData>(docs);
  }

  const store = readLocalStore();
  return store.gallery
    .filter((g) => g.siteCode.toLowerCase() === siteCode.toLowerCase())
    .sort((a, b) => a.order - b.order);
}

export async function saveGalleryItem(data: GalleryItemData): Promise<GalleryItemData> {
  if (await connectDB()) {
    return mongoSaveTenantDoc(GalleryItem, data);
  }

  const store = readLocalStore();
  const idx = store.gallery.findIndex((g) => data._id && g._id === data._id);

  if (idx >= 0) {
    store.gallery[idx] = { ...store.gallery[idx], ...data };
    writeLocalStore(store);
    return store.gallery[idx];
  }

  const newGallery: GalleryItemData = {
    ...data,
    _id: `gal_${Date.now()}`,
  };
  store.gallery.push(newGallery);
  writeLocalStore(store);
  return newGallery;
}

export async function deleteGalleryItem(id: string, siteCode?: string): Promise<boolean> {
  if (await connectDB()) {
    return mongoDeleteTenantDoc(GalleryItem, id, siteCode);
  }

  const store = readLocalStore();
  const initial = store.gallery.length;
  store.gallery = store.gallery.filter((g) => {
    if (g._id !== id) return true;
    if (siteCode && g.siteCode !== siteCode) return true;
    return false;
  });
  if (store.gallery.length !== initial) {
    writeLocalStore(store);
    return true;
  }
  return false;
}

// 9. FACILITIES
export async function getFacilities(siteCode: string): Promise<FacilityData[]> {
  if (await connectDB()) {
    const docs = await Facility.find({ siteCode: siteCodeFilter(siteCode) })
      .sort({ order: 1 })
      .lean();
    return serializeDocs<FacilityData>(docs);
  }

  const store = readLocalStore();
  return store.facilities
    .filter((f) => f.siteCode.toLowerCase() === siteCode.toLowerCase())
    .sort((a, b) => a.order - b.order);
}

export async function saveFacility(data: FacilityData): Promise<FacilityData> {
  if (await connectDB()) {
    return mongoSaveTenantDoc(Facility, data);
  }

  const store = readLocalStore();
  const idx = store.facilities.findIndex((f) => data._id && f._id === data._id);

  if (idx >= 0) {
    store.facilities[idx] = { ...store.facilities[idx], ...data };
    writeLocalStore(store);
    return store.facilities[idx];
  }

  const newFacility: FacilityData = {
    ...data,
    _id: `fac_${Date.now()}`,
  };
  store.facilities.push(newFacility);
  writeLocalStore(store);
  return newFacility;
}

export async function deleteFacility(id: string, siteCode?: string): Promise<boolean> {
  if (await connectDB()) {
    return mongoDeleteTenantDoc(Facility, id, siteCode);
  }

  const store = readLocalStore();
  const initial = store.facilities.length;
  store.facilities = store.facilities.filter((f) => {
    if (f._id !== id) return true;
    if (siteCode && f.siteCode !== siteCode) return true;
    return false;
  });
  if (store.facilities.length !== initial) {
    writeLocalStore(store);
    return true;
  }
  return false;
}

// 10. GRIEVANCES
export async function getGrievances(siteCode: string): Promise<GrievanceData[]> {
  if (await connectDB()) {
    const docs = await Grievance.find({ siteCode: siteCodeFilter(siteCode) })
      .sort({ createdAt: -1 })
      .lean();
    return serializeDocs<GrievanceData>(docs);
  }

  const store = readLocalStore();
  return store.grievances
    .filter((g) => g.siteCode.toLowerCase() === siteCode.toLowerCase())
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
}

export async function saveGrievance(data: GrievanceData): Promise<GrievanceData> {
  if (await connectDB()) {
    if (!data._id) {
      return mongoSaveTenantDoc(Grievance, {
        ...data,
        status: data.status || 'pending',
      });
    }
    return mongoSaveTenantDoc(Grievance, data);
  }

  const store = readLocalStore();
  const idx = store.grievances.findIndex((g) => data._id && g._id === data._id);

  if (idx >= 0) {
    store.grievances[idx] = { ...store.grievances[idx], ...data };
    writeLocalStore(store);
    return store.grievances[idx];
  }

  const newGrievance: GrievanceData = {
    ...data,
    _id: `grv_${Date.now()}`,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  store.grievances.unshift(newGrievance);
  writeLocalStore(store);
  return newGrievance;
}
