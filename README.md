# Gram Panchayat Multi-Tenant Admin Panel & CMS (GP CMS)

A modern, production-grade Multi-Tenant Content Management System (CMS) designed specifically for Gram Panchayat websites (e.g., `gpgankhaira.in`, `gpkatangi.in`). Built with **Next.js 16, TypeScript, Node.js, and MongoDB**.

---

## 🏛️ System Overview

This admin portal enables centralized and delegated governance across all Gram Panchayat websites:

1. **Role-Based Access Control (RBAC)**:
   - **Super Admin (`superadmin`)**:
     - Global access across all Gram Panchayat websites.
     - **Active Website Dropdown Switcher** in the top navigation bar to seamlessly switch between any registered GP website (`gpgankhaira.in`, `gpkatangi.in`, etc.) and immediately edit all its contents.
     - Can register new Gram Panchayat websites with domain mapping, district, taluka, and auto-provisioned page sections.
     - Can create and manage GP Admin user accounts and assign them to specific panchayat websites.
   - **Panchayat Admin (`admin`)**:
     - Strictly scoped to their assigned Gram Panchayat (e.g. `gpgankhaira` or `gpkatangi`).
     - Website dropdown is locked to their assigned GP with clear indicator.
     - All API routes and database queries enforce tenant isolation (attempting to access another GP website returns `403 Forbidden`).

2. **Every Page & Every Section Studio**:
   - Complete granular CMS allowing users to edit **all things from every page and every section**:
     - 🏠 **Home Page**: Hero Banner, Breaking News Marquee ticker, Village Key Statistics (Area, Population, Families, Literacy Rate, Wards), Leadership Desk (Sarpanch & Gram Sevak messages/photos), Quick Services grid, Flagship Schemes highlights.
     - ℹ️ **About Us Page**: Historical Heritage, Geography & Crops, Vision & Mission 2030, Demographic census data, Administrative Committee structure.
     - 📢 **Notices & Tenders Page**: Official announcements, Gram Sabha notices, road tenders, downloadable PDFs, pinned priority.
     - 📜 **Welfare Schemes Page**: Central & State schemes, eligibility criteria, benefits, required documents, application links.
     - 🛎️ **Citizen Services Page**: Birth/Death certificates, Namuna 8 property tax extract, NOC, delivery timeline under RTS Act, statutory fees.
     - 📸 **Photo Gallery Page**: Development works, festivals, cleanliness drives, album categories, photo captions.
     - 🏢 **Facilities & Assets Page**: Primary schools, Anganwadi, Health sub-centres, RO water plants, solar street lighting.
     - 📞 **Contact & Grievances Page**: Office location, map embed, office hours, helpline numbers, online citizen complaints inbox.
     - ⚙️ **Global Header & Footer**: Emblem of India/Maharashtra, official logo, emergency toll-free numbers, social media links, copyright.

3. **Bilingual Support (English & Marathi)**:
   - Every title, subtitle, description, counter label, and rich text content supports side-by-side English (`en`) and Marathi (`mr`).
   - Includes real-time bilingual language preview toggle (`मराठी` / `English`).

4. **Headless Public REST API for Client Websites**:
   - Client frontends (`gpgankhaira.in`, `gpkatangi.in`, Vite/React/Next.js/HTML) can query:
     - `GET /api/public/v1/content?site=gpgankhaira` &rarr; Returns full site branding, all published sections grouped by page, active notices, officials, schemes, and services.
     - `GET /api/public/v1/content?site=gpgankhaira&page=home` &rarr; Returns only home page sections.
     - `POST /api/public/v1/contact` &rarr; Submits citizen grievances/inquiries directly into the GP admin inbox.

---

## 🗄️ Database Architecture & Recommendation

- **Recommended Database: MongoDB (with Mongoose)**
  - **Why MongoDB is the optimal choice for Gram Panchayat CMS**:
    1. **Dynamic Section Schemas**: Different Gram Panchayats have varying sections, custom statistics counters, banner badges, and bilingual key-values (`{ en: string, mr: string }`). MongoDB's flexible document model supports this natively without painful SQL alter-table migrations.
    2. **Multi-Tenant Scoping**: Each collection is indexed with compound keys `{ siteCode: 1, ... }` ensuring sub-millisecond lookups and clean data partitioning.
    3. **Hierarchical Content**: Village details naturally contain nested arrays (ward members with ward numbers and contacts, facilities with units and coordinates, gallery albums).
- **Hybrid Offline/Atlas Architecture**:
  - The repository layer (`src/lib/db.ts`) connects to MongoDB Atlas or local MongoDB when `MONGODB_URI` is provided.
  - If MongoDB is temporarily offline or in local development without MongoDB installed, it automatically uses an atomic file-backed JSON store in `.data/db.json` with zero configuration!

---

## 🔐 Default Login Credentials (Pre-Seeded)

| Role | Username | Password | Assigned Website | Privileges |
| :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin` | `admin123` | **All Websites (Global)** | Switch between all GP websites via topbar dropdown, edit all sections, register new GPs, manage admins |
| **Admin Gankhaira** | `admin_gankhaira` | `admin123` | `gpgankhaira.in` (`gpgankhaira`) | Full edit access locked to Gram Panchayat Gankhaira |
| **Admin Katangi** | `admin_katangi` | `admin123` | `gpkatangi.in` (`gpkatangi`) | Full edit access locked to Gram Panchayat Katangi |

*(The login page at `/login` also has 1-Click Quick Fill buttons for all three accounts).*

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (Optional)
Create `.env.local` if you wish to connect to a live MongoDB Atlas cluster:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/gp_admin_panel?retryWrites=true&w=majority
JWT_SECRET=your-secure-jwt-secret-key-2026
```
*(If `MONGODB_URI` is omitted, the app runs smoothly with the pre-seeded hybrid local database).*

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production
```bash
npm run build
npm run start
```

---

## 🔌 Client Website Integration (Headless API)

Any Gram Panchayat frontend (such as `gpgankhaira.in` or `gpkatangi.in`) can fetch live data with a simple `fetch`:

```typescript
// Example: In your Next.js / React frontend (e.g. gpgankhaira.in)
const res = await fetch('http://localhost:3000/api/public/v1/content?site=gpgankhaira', {
  next: { revalidate: 60 } // ISR Cache 60s
});
const data = await res.json();

// Access sections by page and key:
const hero = data.sectionsByPage.home.hero;
console.log(hero.title.mr); // 'डिजिटल ग्रामपंचायत गणखैरा मध्ये आपले सहर्ष स्वागत आहे'
console.log(hero.title.en); // 'Welcome to Digital Gram Panchayat Gankhaira'

// Village statistics counters:
const stats = data.sectionsByPage.home.stats.data.stats;

// Active notices:
const notices = data.notices;

// Leadership:
const officials = data.officials;
```

### Citizen Grievance Submission
```typescript
await fetch('http://localhost:3000/api/public/v1/contact', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    siteCode: 'gpgankhaira',
    citizenName: 'Rameshwar Patil',
    mobile: '9822334455',
    email: 'citizen@gmail.com',
    wardNumber: '2',
    subject: 'Drinking water pipeline issue',
    description: 'Pipeline leakage near temple.',
    category: 'water'
  })
});
```

---

## 📁 Project Structure

```text
gp-admin-new/
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── layout.tsx         # Admin layout with TopHeader & Sidebar
│   │   │   ├── page.tsx           # Dashboard overview & statistics
│   │   │   ├── pages/page.tsx     # Page & Section Studio (Edit all pages & sections)
│   │   │   ├── notices/page.tsx   # Notices & Tenders manager
│   │   │   ├── officials/page.tsx # Leadership & Ward members manager
│   │   │   ├── schemes/page.tsx   # Welfare schemes manager
│   │   │   ├── services/page.tsx  # Citizen services manager
│   │   │   ├── gallery/page.tsx   # Photo gallery manager
│   │   │   ├── facilities/page.tsx# Facilities & village assets manager
│   │   │   ├── grievances/page.tsx# Citizen inquiries & complaints inbox
│   │   │   ├── settings/page.tsx  # Website profile settings
│   │   │   ├── websites/page.tsx  # Superadmin GP websites manager
│   │   │   ├── users/page.tsx     # Superadmin admin users manager
│   │   │   └── api-docs/page.tsx  # Headless API documentation
│   │   ├── api/
│   │   │   ├── auth/              # login, logout, me
│   │   │   ├── sections/          # GET / PUT / POST page sections
│   │   │   ├── websites/          # GET / POST / PUT websites
│   │   │   ├── notices/           # Notices CRUD
│   │   │   ├── officials/         # Officials CRUD
│   │   │   ├── schemes/           # Schemes CRUD
│   │   │   ├── services/          # Services CRUD
│   │   │   ├── gallery/           # Gallery CRUD
│   │   │   ├── facilities/        # Facilities CRUD
│   │   │   ├── grievances/        # Grievances CRUD
│   │   │   ├── users/             # User accounts CRUD
│   │   │   └── public/v1/         # Headless content & contact endpoints
│   │   ├── login/page.tsx         # Sign-in page with 1-click demo logins
│   │   ├── layout.tsx             # Root HTML layout
│   │   └── page.tsx               # Root portal landing page
│   ├── components/
│   │   └── layout/
│   │       ├── TopHeader.tsx      # Topbar with dynamic Website Selector Dropdown
│   │       └── Sidebar.tsx        # Navigation sidebar
│   ├── context/
│   │   └── AdminContext.tsx       # Global admin state & website switcher
│   ├── lib/
│   │   ├── auth.ts                # JWT authentication & tenant isolation
│   │   ├── db.ts                  # Unified MongoDB/Mongoose & local DB store
│   │   └── seedData.ts            # Default seed data for gpgankhaira & gpkatangi
│   ├── models/                    # Mongoose models with complete schemas
│   └── types/                     # Shared TypeScript interfaces
├── .data/                         # Auto-created local database store
├── package.json
└── README.md
```

---

&copy; Designed & Developed for Gram Panchayat Digital Transformation by Pecsa IT Solutions.
