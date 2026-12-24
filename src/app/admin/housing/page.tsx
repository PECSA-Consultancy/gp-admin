'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Edit3,
  FilePlus2,
  FileText,
  FileWarning,
  Home,
  Plus,
  Printer,
  ReceiptIndianRupee,
  Search,
  Trash2,
} from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { useTenantCollection, getGpDisplayName } from '@/hooks/useTenantCollection';
import { EmptyStateCard, LoadingCard } from '@/components/ui/AdminPrimitives';
import type {
  HousingDemandRecordData,
  HousingNamunaAData,
  HousingPropertyCategory,
  HousingPropertyData,
  HousingRegisterLogData,
  Namuna10EntryType,
} from '@/types';
import {
  CONDITION_LABELS,
  CONSTRUCTION_TYPE_LABELS,
  FINANCIAL_YEARS,
  GHARKUL_STAGE_LABELS,
  NAMUNA10_TYPE_LABELS,
  NAMUNA_A_STATUS_LABELS,
  OCCUPANCY_LABELS,
  PROPERTY_CATEGORY_LABELS,
  createEmptyDemandForm,
  createEmptyLogForm,
  createEmptyNamunaAForm,
  createEmptyPropertyForm,
  downloadCsvWithBom,
  formatIndianDate,
  pickText,
} from '@/components/housing/housingConstants';
import {
  DemandModal,
  PropertyModal,
  RegisterLogModal,
} from '@/components/housing/HousingModals';
import { NamunaAModal } from '@/components/housing/NamunaAModal';
import {
  NamunaPrintModal,
  type NamunaPrintTarget,
} from '@/components/housing/NamunaPrintModal';

type RegisterTab = 'namuna8' | 'namuna9' | 'namuna10' | 'namunaA';

const STATUS_BADGES: Record<string, string> = {
  verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  issued: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  served: 'bg-blue-50 text-blue-700 border-blue-200',
  draft: 'bg-amber-50 text-amber-700 border-amber-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  disputed: 'bg-rose-50 text-rose-700 border-rose-200',
  flagged: 'bg-rose-50 text-rose-700 border-rose-200',
  warrant_stage: 'bg-rose-50 text-rose-700 border-rose-200',
  archived: 'bg-slate-100 text-slate-600 border-slate-200',
  cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};

function HousingModuleContent() {
  const { activeWebsite, selectedSiteCode, tr, isMr } = useAdmin();
  const gpDisplayName = getGpDisplayName(activeWebsite, selectedSiteCode, isMr);

  const {
    items: properties,
    loading: loadingProps,
    reload: reloadProperties,
    removeItem: removeProperty,
  } = useTenantCollection<HousingPropertyData>({
    endpoint: 'housing/properties',
    dataKey: 'properties',
  });

  const {
    items: demands,
    loading: loadingDemands,
    reload: reloadDemands,
    removeItem: removeDemand,
  } = useTenantCollection<HousingDemandRecordData>({
    endpoint: 'housing/demands',
    dataKey: 'demands',
  });

  const {
    items: logs,
    loading: loadingLogs,
    reload: reloadLogs,
    removeItem: removeLog,
  } = useTenantCollection<HousingRegisterLogData>({
    endpoint: 'housing/logs',
    dataKey: 'logs',
  });

  const {
    items: writs,
    loading: loadingWrits,
    reload: reloadWrits,
    removeItem: removeWrit,
  } = useTenantCollection<HousingNamunaAData>({
    endpoint: 'housing/namuna-a',
    dataKey: 'notices',
  });

  const [activeTab, setActiveTab] = useState<RegisterTab>('namuna8');
  const [searchTerm, setSearchTerm] = useState('');
  const [wardFilter, setWardFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [financialYear, setFinancialYear] = useState<string>('2026-27');

  // Shared modal states
  const [propModalOpen, setPropModalOpen] = useState(false);
  const [propEditing, setPropEditing] = useState<HousingPropertyData | null>(null);
  const [propForm, setPropForm] = useState<HousingPropertyData>(createEmptyPropertyForm);

  const [demandModalOpen, setDemandModalOpen] = useState(false);
  const [demandEditing, setDemandEditing] = useState<HousingDemandRecordData | null>(null);
  const [demandForm, setDemandForm] = useState<HousingDemandRecordData>(() =>
    createEmptyDemandForm('2026-27')
  );

  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logEditing, setLogEditing] = useState<HousingRegisterLogData | null>(null);
  const [logForm, setLogForm] = useState<HousingRegisterLogData>(() =>
    createEmptyLogForm('2026-27')
  );

  const [writModalOpen, setWritModalOpen] = useState(false);
  const [writEditing, setWritEditing] = useState<HousingNamunaAData | null>(null);
  const [writForm, setWritForm] = useState<HousingNamunaAData>(() =>
    createEmptyNamunaAForm('2026-27', null)
  );

  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [printTarget, setPrintTarget] = useState<NamunaPrintTarget | null>(null);

  const propertyMap = useMemo(() => {
    const map = new Map<string, HousingPropertyData>();
    for (const p of properties) {
      if (p._id) map.set(p._id, p);
    }
    return map;
  }, [properties]);

  const wardOptions = useMemo(() => {
    const set = new Set<string>();
    for (const p of properties) {
      if (p.wardNumber) set.add(p.wardNumber);
    }
    return Array.from(set).sort();
  }, [properties]);

  const filteredProperties = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return properties.filter((p) => {
      if (wardFilter !== 'ALL' && p.wardNumber !== wardFilter) return false;
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      if (!q) return true;
      const hay = [
        p.propertyNumber,
        p.wardNumber,
        p.surveyOrGatNo,
        p.ownerName?.en,
        p.ownerName?.mr,
        p.occupierName?.en,
        p.occupierName?.mr,
        p.roadOrStreetName?.en,
        p.roadOrStreetName?.mr,
        p.gharkul?.schemeName,
        p.gharkul?.sanctionId,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [properties, searchTerm, wardFilter, categoryFilter]);

  const filteredDemands = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return demands.filter((d) => {
      if (financialYear !== 'ALL' && d.financialYear !== financialYear) return false;
      if (wardFilter !== 'ALL' && d.wardNumber !== wardFilter) return false;
      if (!q) return true;
      const hay = [
        d.registerSerialNo,
        d.billNumber,
        d.propertyNumber,
        d.wardNumber,
        d.householdHead?.en,
        d.householdHead?.mr,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [demands, financialYear, wardFilter, searchTerm]);

  const filteredLogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return logs.filter((l) => {
      if (financialYear !== 'ALL' && l.financialYear !== financialYear) return false;
      if (wardFilter !== 'ALL' && l.wardNumber !== wardFilter) return false;
      if (!q) return true;
      const hay = [
        l.entryNumber,
        l.receiptNumber,
        l.billNumber,
        l.propertyNumber,
        l.wardNumber,
        l.applicantName?.en,
        l.applicantName?.mr,
        l.subject?.en,
        l.subject?.mr,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [logs, financialYear, wardFilter, searchTerm]);

  const filteredWrits = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return writs.filter((w) => {
      if (financialYear !== 'ALL' && w.financialYear !== financialYear) return false;
      if (wardFilter !== 'ALL' && w.wardNumber !== wardFilter) return false;
      if (!q) return true;
      const hay = [
        w.noticeNumber,
        w.propertyNumber,
        w.billNumber,
        w.recipientName?.en,
        w.recipientName?.mr,
        w.villageName?.en,
        w.villageName?.mr,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [writs, financialYear, wardFilter, searchTerm]);

  const stats = useMemo(() => {
    const gharkulTotal = properties.filter(
      (p) => p.category === 'gharkul' || p.gharkul?.isBeneficiary
    ).length;
    const totalBilled = filteredDemands.reduce(
      (acc, d) => acc + (Number(d.billItems?.totalAmount) || 0),
      0
    );
    const totalCollected = filteredLogs.reduce(
      (acc, l) => acc + (Number(l.receiptItems?.totalCollected) || 0),
      0
    );
    return {
      totalProps: properties.length,
      gharkulTotal,
      demandsCount: filteredDemands.length,
      totalBilled,
      logsCount: filteredLogs.length,
      totalCollected,
      writsCount: filteredWrits.length,
    };
  }, [properties, filteredDemands, filteredLogs, filteredWrits.length]);

  async function saveTenantRecord<T>({
    endpoint,
    editingId,
    payload,
    onSuccess,
  }: {
    endpoint: string;
    editingId?: string;
    payload: T;
    onSuccess: () => Promise<void>;
  }) {
    setSaving(true);
    setModalError(null);
    try {
      const url = editingId
        ? `/api/${endpoint}/${editingId}?siteCode=${encodeURIComponent(selectedSiteCode)}`
        : `/api/${endpoint}?siteCode=${encodeURIComponent(selectedSiteCode)}`;
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, siteCode: selectedSiteCode }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setModalError(json.error || tr('Failed to save record', 'नोंद जतन करण्यात अडचण'));
        return;
      }
      await onSuccess();
    } catch (err) {
      console.error(`Failed saving ${endpoint}:`, err);
      setModalError(tr('Network or server error while saving.', 'नेटवर्क किंवा सर्व्हर त्रुटी.'));
    } finally {
      setSaving(false);
    }
  }

  const openNewProperty = () => {
    setModalError(null);
    setPropEditing(null);
    setPropForm({ ...createEmptyPropertyForm(), siteCode: selectedSiteCode });
    setPropModalOpen(true);
  };

  const openEditProperty = (prop: HousingPropertyData) => {
    setModalError(null);
    setPropEditing(prop);
    const empty = createEmptyPropertyForm();
    setPropForm({
      ...empty,
      ...prop,
      boundaries: { ...empty.boundaries, ...prop.boundaries },
      gharkul: { ...empty.gharkul, ...prop.gharkul },
      utilities: { ...empty.utilities, ...prop.utilities },
      assessment: { ...empty.assessment, ...prop.assessment },
    });
    setPropModalOpen(true);
  };

  const openNewDemand = (linkedProp?: HousingPropertyData) => {
    setModalError(null);
    setDemandEditing(null);
    const fy = financialYear === 'ALL' ? '2026-27' : financialYear;
    const base = createEmptyDemandForm(fy, linkedProp || properties[0]);
    base.siteCode = selectedSiteCode;
    setDemandForm(base);
    setDemandModalOpen(true);
  };

  const openEditDemand = (item: HousingDemandRecordData) => {
    setModalError(null);
    setDemandEditing(item);
    setDemandForm({ ...item });
    setDemandModalOpen(true);
  };

  const openNewLog = (linkedProp?: HousingPropertyData, linkedBill?: HousingDemandRecordData) => {
    setModalError(null);
    setLogEditing(null);
    const fy = financialYear === 'ALL' ? '2026-27' : financialYear;
    const base = createEmptyLogForm(fy, linkedProp || properties[0], linkedBill);
    base.siteCode = selectedSiteCode;
    setLogForm(base);
    setLogModalOpen(true);
  };

  const openEditLog = (item: HousingRegisterLogData) => {
    setModalError(null);
    setLogEditing(item);
    setLogForm({ ...item });
    setLogModalOpen(true);
  };

  const openNewWrit = (linkedProp?: HousingPropertyData, linkedBill?: HousingDemandRecordData) => {
    setModalError(null);
    setWritEditing(null);
    const fy = financialYear === 'ALL' ? '2026-27' : financialYear;
    const base = createEmptyNamunaAForm(fy, activeWebsite, linkedProp || properties[0], linkedBill);
    base.siteCode = selectedSiteCode;
    setWritForm(base);
    setWritModalOpen(true);
  };

  const openEditWrit = (item: HousingNamunaAData) => {
    setModalError(null);
    setWritEditing(item);
    setWritForm({ ...item });
    setWritModalOpen(true);
  };

  const handleExportCsv = () => {
    if (activeTab === 'namuna8') {
      downloadCsvWithBom(
        `${selectedSiteCode}-namuna8-register.csv`,
        [
          'Property No',
          'Ward',
          'Survey/Gat No',
          'Owner (EN)',
          'Owner (MR)',
          'Category',
          'Sq.Ft',
          'Sq.M',
          'Annual Tax Total',
          'Gharkul Scheme',
          'Status',
        ],
        filteredProperties.map((p) => [
          p.propertyNumber,
          p.wardNumber,
          p.surveyOrGatNo || '',
          p.ownerName?.en || '',
          p.ownerName?.mr || '',
          p.category,
          p.totalAreaSqFt,
          p.totalAreaSqM,
          p.assessment?.totalTax || 0,
          p.gharkul?.schemeName || '',
          p.status,
        ])
      );
      return;
    }

    if (activeTab === 'namuna9') {
      downloadCsvWithBom(
        `${selectedSiteCode}-namuna9ka-${financialYear}.csv`,
        [
          'Bill No',
          'Serial No',
          'FY',
          'House No',
          'Ward',
          'Name (MR)',
          'Total Bill ₹',
          'Occupancy',
          'Status',
        ],
        filteredDemands.map((d) => [
          d.billNumber || '',
          d.registerSerialNo,
          d.financialYear,
          d.propertyNumber,
          d.wardNumber,
          d.householdHead?.mr || d.householdHead?.en || '',
          d.billItems?.totalAmount || 0,
          d.occupancyStatus,
          d.verificationStatus,
        ])
      );
      return;
    }

    if (activeTab === 'namuna10') {
      downloadCsvWithBom(
        `${selectedSiteCode}-namuna10-${financialYear}.csv`,
        [
          'Book No',
          'Receipt / Entry No',
          'Date',
          'House No',
          'Type',
          'Name (MR)',
          'Collected ₹',
          'Status',
        ],
        filteredLogs.map((l) => [
          l.bookNumber || '',
          l.receiptNumber || l.entryNumber,
          l.entryDate,
          l.propertyNumber,
          l.entryType,
          l.applicantName?.mr || l.applicantName?.en || '',
          l.receiptItems?.totalCollected || 0,
          l.status,
        ])
      );
      return;
    }

    downloadCsvWithBom(
      `${selectedSiteCode}-namunaA-writs-${financialYear}.csv`,
      [
        'Notice No',
        'Date',
        'House No',
        'Recipient',
        'Village',
        'Demand ₹',
        'Fee ₹',
        'Total Payable ₹',
        'Status',
      ],
      filteredWrits.map((w) => [
        w.noticeNumber,
        w.noticeDate,
        w.propertyNumber,
        w.recipientName?.mr || w.recipientName?.en || '',
        w.villageName?.mr || w.villageName?.en || '',
        w.demandAmount,
        w.noticeFeeRupees,
        w.totalPayable,
        w.status,
      ])
    );
  };

  const isLoading = loadingProps || loadingDemands || loadingLogs || loadingWrits;

  return (
    <div className="space-y-6">
      <div className={printTarget ? 'no-print space-y-6' : 'space-y-6'}>
        <PageHeader
          badge={tr(
            'GRAM PANCHAYAT REGISTERS • NAMUNA 8 / 9(KA) / 10 / A',
            'ग्रामपंचायत वैधानिक नोंदवह्या • नमुना ८ / ९(क) / १० / अ'
          )}
          badgeTone="emerald"
          title={tr('Housing & Namuna Registers', 'घरकुल व नमुना नोंदवही कक्ष')}
          subtitle={tr(
            `Manage Namuna 8 register, Namuna 9(Ka) demand bills, Namuna 10 receipts, and Namuna 'A' writs for ${gpDisplayName}.`,
            `${gpDisplayName} साठी नमुना ८ मालमत्ता नोंदवही, नमुना ९(क) मागणी बिल, नमुना १० पावती व नमुना 'अ' (रिट) एकाच ठिकाणी व्यवस्थापित करा.`
          )}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{tr('Export CSV', 'CSV डाउनलोड')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (activeTab === 'namuna8') openNewProperty();
                  else if (activeTab === 'namuna9') openNewDemand();
                  else if (activeTab === 'namuna10') openNewLog();
                  else openNewWrit();
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {activeTab === 'namuna8'
                    ? tr('Add House (Namuna 8)', 'नवीन घर (नमुना ८)')
                    : activeTab === 'namuna9'
                    ? tr('New Bill (Namuna 9 Ka)', 'नवीन बिल (नमुना ९ क)')
                    : activeTab === 'namuna10'
                    ? tr('New Receipt / Log (Namuna 10)', 'नवीन पावती (नमुना १०)')
                    : tr("Issue Writ (Namuna 'A')", "नवीन रिट (नमुना 'अ')")}
                </span>
              </button>
            </div>
          }
        />

        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>{tr('Namuna 8 Houses', 'नमुना ८ घरे व मालमत्ता')}</span>
              <Home className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900 mt-1.5">{stats.totalProps}</p>
            <p className="text-[11px] text-indigo-700 font-semibold mt-0.5">
              {stats.gharkulTotal} {tr('Gharkul beneficiaries', 'घरकुल लाभार्थी')}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>{tr('Namuna 9(Ka) Bills', 'नमुना ९(क) मागणी बिले')}</span>
              <FileText className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900 mt-1.5">{stats.demandsCount}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {tr('Billed Total', 'एकूण मागणी')}: ₹{stats.totalBilled}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>{tr('Namuna 10 Receipts', 'नमुना १० पावत्या व नोंदी')}</span>
              <ReceiptIndianRupee className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900 mt-1.5">{stats.logsCount}</p>
            <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
              {tr('Collected', 'वसूल')}: ₹{stats.totalCollected}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>{tr("Namuna 'A' Writs", "नमुना 'अ' रिट नोटीस")}</span>
              <FileWarning className="w-4 h-4 text-rose-600" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900 mt-1.5">{stats.writsCount}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {tr('30-day statutory demand notices', 'नियम ६ अन्वये ३० दिवस नोटीस')}
            </p>
          </div>
        </div>

        {/* 4 Register Tabs */}
        <div className="bg-white rounded-2xl border border-slate-200 p-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 shadow-xs">
          {(
            [
              {
                id: 'namuna8',
                title: tr('Namuna 8 • Property Register', 'नमुना ८ • मालमत्ता नोंदवही'),
                count: properties.length,
              },
              {
                id: 'namuna9',
                title: tr('Namuna 9(Ka) • Demand Bills', 'नमुना ९(क) • मागणी बिले'),
                count: demands.length,
              },
              {
                id: 'namuna10',
                title: tr('Namuna 10 • Receipts & Logs', 'नमुना १० • पावती व नोंदी'),
                count: logs.length,
              },
              {
                id: 'namunaA',
                title: tr("Namuna 'A' • Writ Notices", "नमुना 'अ' • मागणी रिट"),
                count: writs.length,
              },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span className="truncate">{tab.title}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold shrink-0 ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-slate-700 border border-slate-200'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={tr(
                'Search by house no., owner/payer name, bill no., or notice no...',
                'घर क्र., मालक/नाव, बिल क्र., किंवा नोटीस क्र. ने शोधा...'
              )}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <select
            value={wardFilter}
            onChange={(e) => setWardFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700"
          >
            <option value="ALL">{tr('All Wards', 'सर्व प्रभाग')}</option>
            {wardOptions.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>

          {activeTab === 'namuna8' ? (
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700"
            >
              <option value="ALL">{tr('All Categories', 'सर्व प्रकार')}</option>
              {(Object.keys(PROPERTY_CATEGORY_LABELS) as HousingPropertyCategory[]).map((k) => (
                <option key={k} value={k}>
                  {pickText(PROPERTY_CATEGORY_LABELS[k], isMr)}
                </option>
              ))}
            </select>
          ) : (
            <select
              value={financialYear}
              onChange={(e) => setFinancialYear(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700"
            >
              <option value="ALL">{tr('All Financial Years', 'सर्व आर्थिक वर्षे')}</option>
              {FINANCIAL_YEARS.map((fy) => (
                <option key={fy} value={fy}>
                  FY {fy}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Register Content */}
        {isLoading ? (
          <LoadingCard
            message={tr('Loading Gram Panchayat registers...', 'ग्रामपंचायत नोंदवह्या लोड होत आहेत...')}
          />
        ) : activeTab === 'namuna8' ? (
          filteredProperties.length === 0 ? (
            <EmptyStateCard
              icon={<Home className="w-10 h-10" />}
              title={tr('No Namuna 8 house records yet', 'अद्याप नमुना ८ घर नोंद नाही')}
              subtitle={tr(
                'Click "Add House (Namuna 8)" to register properties and generate Namuna 9(Ka), 10, and Namuna A.',
                'नमुना ८ मालमत्ता नोंदणी सुरू करण्यासाठी "नवीन घर (नमुना ८)" वर क्लिक करा.'
              )}
            />
          ) : (
            <>
              <div className="hidden lg:block bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-4">{tr('House / Ward', 'घर क्र. / प्रभाग')}</th>
                      <th className="py-3 px-4">{tr('Owner & Street', 'मालक व रस्ता')}</th>
                      <th className="py-3 px-4">{tr('Type & Area', 'वर्णन व क्षेत्रफळ')}</th>
                      <th className="py-3 px-4">{tr('Assessment / Gharkul', 'कर / घरकुल')}</th>
                      <th className="py-3 px-4">{tr('Status', 'स्थिती')}</th>
                      <th className="py-3 px-4 text-right">{tr('Quick Issue & Actions', 'जलद नमुने व कृती')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredProperties.map((prop) => (
                      <tr key={prop._id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 align-top">
                          <div className="font-extrabold text-slate-900">
                            #{prop.propertyNumber}
                            {prop.srNo ? ` (Sr.${prop.srNo})` : ''}
                          </div>
                          <div className="text-[11px] text-slate-500">{prop.wardNumber}</div>
                          {prop.surveyOrGatNo && (
                            <div className="text-[10px] text-slate-400">
                              Gat: {prop.surveyOrGatNo}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 align-top">
                          <div className="font-bold text-slate-900">
                            {pickText(prop.ownerName, isMr)}
                          </div>
                          {(prop.roadOrStreetName?.en || prop.roadOrStreetName?.mr) && (
                            <div className="text-[11px] text-slate-500">
                              {pickText(prop.roadOrStreetName, isMr)}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 align-top">
                          <div className="font-semibold text-slate-800">
                            {prop.propertyDescription?.mr ||
                              prop.propertyDescription?.en ||
                              pickText(CONSTRUCTION_TYPE_LABELS[prop.constructionType], isMr)}
                          </div>
                          <div className="text-[11px] font-semibold text-blue-700 mt-0.5">
                            {prop.totalAreaSqFt} sq.ft ({prop.totalAreaSqM} sq.m)
                          </div>
                        </td>
                        <td className="py-3 px-4 align-top">
                          {Number(prop.assessment?.totalTax) > 0 && (
                            <div className="font-bold text-emerald-700">
                              ₹{prop.assessment?.totalTax}/yr
                            </div>
                          )}
                          {prop.gharkul?.isBeneficiary ? (
                            <div className="text-[11px] text-indigo-700 font-semibold">
                              {prop.gharkul.schemeName || 'Gharkul'} &bull;{' '}
                              {pickText(GHARKUL_STAGE_LABELS[prop.gharkul.stage], isMr)}
                            </div>
                          ) : (
                            !Number(prop.assessment?.totalTax) && (
                              <span className="text-slate-400 text-[11px]">—</span>
                            )
                          )}
                        </td>
                        <td className="py-3 px-4 align-top">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold capitalize ${
                              STATUS_BADGES[prop.status] || STATUS_BADGES.draft
                            }`}
                          >
                            {prop.status === 'verified' && <CheckCircle2 className="w-3 h-3" />}
                            {prop.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 align-top text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openNewDemand(prop)}
                              title={tr('Create Namuna 9(Ka) Bill', 'नमुना ९(क) बिल तयार करा')}
                              className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold cursor-pointer"
                            >
                              +9(क)
                            </button>
                            <button
                              type="button"
                              onClick={() => openNewLog(prop)}
                              title={tr('Issue Namuna 10 Receipt', 'नमुना १० पावती')}
                              className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 text-[11px] font-bold cursor-pointer"
                            >
                              +10
                            </button>
                            <button
                              type="button"
                              onClick={() => openNewWrit(prop)}
                              title={tr("Issue Namuna 'A' Writ", "नमुना 'अ' रिट काढा")}
                              className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold cursor-pointer"
                            >
                              +अ
                            </button>
                            <button
                              type="button"
                              onClick={() => setPrintTarget({ kind: 'namuna8', item: prop })}
                              title={tr('Print Namuna 8 Extract', 'नमुना ८ उतारा प्रिंट')}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditProperty(prop)}
                              className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void removeProperty(
                                  prop._id,
                                  tr(
                                    `Delete House #${prop.propertyNumber} and linked Namuna 9/10/A records?`,
                                    `घर क्र. #${prop.propertyNumber} आणि संलग्न नमुना ९/१०/अ नोंदी हटवायच्या का?`
                                  )
                                ).then(async (ok) => {
                                  if (ok) {
                                    await Promise.all([
                                      reloadDemands(),
                                      reloadLogs(),
                                      reloadWrits(),
                                    ]);
                                  }
                                })
                              }
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredProperties.map((prop) => (
                  <div
                    key={prop._id}
                    className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-extrabold text-blue-700">
                          #{prop.propertyNumber} &bull; {prop.wardNumber}
                        </span>
                        <h3 className="font-bold text-sm text-slate-900">
                          {pickText(prop.ownerName, isMr)}
                        </h3>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[10px] font-bold capitalize ${
                          STATUS_BADGES[prop.status] || STATUS_BADGES.draft
                        }`}
                      >
                        {prop.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 flex flex-wrap gap-x-3 gap-y-1">
                      <span>{prop.totalAreaSqFt} sq.ft</span>
                      {Number(prop.assessment?.totalTax) > 0 && (
                        <span className="font-bold text-emerald-700">
                          &bull; ₹{prop.assessment?.totalTax}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => openNewDemand(prop)}
                        className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold cursor-pointer"
                      >
                        +9(क)
                      </button>
                      <button
                        type="button"
                        onClick={() => openNewLog(prop)}
                        className="px-2 py-1 rounded-lg bg-amber-50 text-amber-700 text-[11px] font-bold cursor-pointer"
                      >
                        +10
                      </button>
                      <button
                        type="button"
                        onClick={() => openNewWrit(prop)}
                        className="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-bold cursor-pointer"
                      >
                        +अ
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrintTarget({ kind: 'namuna8', item: prop })}
                        className="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Printer className="w-3 h-3" /> {tr('Print', 'प्रिंट')}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditProperty(prop)}
                        className="ml-auto p-1.5 rounded-lg bg-blue-50 text-blue-700 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )
        ) : activeTab === 'namuna9' ? (
          filteredDemands.length === 0 ? (
            <EmptyStateCard
              icon={<FileText className="w-10 h-10" />}
              title={tr('No Namuna 9(Ka) bills found', 'नमुना ९(क) मागणी बिल सापडले नाही')}
              subtitle={tr(
                'Generate a Namuna 9(Ka) Demand Bill from here or directly via "+9(क)" on any Namuna 8 house.',
                'येथून किंवा नमुना ८ मधील "+9(क)" वर क्लिक करून नवीन मागणी बिल तयार करा.'
              )}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredDemands.map((d) => {
                const linkedProp = propertyMap.get(d.propertyId);
                return (
                  <div
                    key={d._id}
                    className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-extrabold text-emerald-700">
                          {d.billNumber ? `Bill #${d.billNumber} • ` : ''}
                          {d.registerSerialNo} &bull; FY {d.financialYear} &bull; #{d.propertyNumber}
                        </span>
                        <h3 className="font-bold text-sm text-slate-900 mt-0.5">
                          {pickText(d.householdHead, isMr)}
                        </h3>
                      </div>
                      <span className="text-sm font-extrabold text-slate-900">
                        ₹{d.billItems?.totalAmount || 0}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 flex flex-wrap gap-x-3 gap-y-1">
                      <span>
                        {d.familyMembersCount} {tr('Members', 'सदस्य')}
                      </span>
                      <span>&bull; {pickText(OCCUPANCY_LABELS[d.occupancyStatus], isMr)}</span>
                      <span>&bull; {pickText(CONDITION_LABELS[d.housingCondition], isMr)}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => openNewLog(linkedProp, d)}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-bold cursor-pointer"
                      >
                        {tr('+ Receipt (10)', '+ पावती (१०)')}
                      </button>
                      <button
                        type="button"
                        onClick={() => openNewWrit(linkedProp, d)}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold cursor-pointer"
                      >
                        {tr('+ Writ (A)', '+ रिट (अ)')}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPrintTarget({
                            kind: 'namuna9',
                            item: d,
                            property: linkedProp,
                          })
                        }
                        className="ml-auto px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" /> {tr('Print Bill', 'बिल प्रिंट')}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditDemand(d)}
                        className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void removeDemand(
                            d._id,
                            tr(
                              `Delete Namuna 9(Ka) bill ${d.registerSerialNo}?`,
                              `नमुना ९(क) बिल ${d.registerSerialNo} हटवायचे का?`
                            )
                          )
                        }
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : activeTab === 'namuna10' ? (
          filteredLogs.length === 0 ? (
            <EmptyStateCard
              icon={<FilePlus2 className="w-10 h-10" />}
              title={tr('No Namuna 10 receipts or logs yet', 'अद्याप नमुना १० पावती / नोंद नाही')}
              subtitle={tr(
                'Record Namuna 10 tax receipts (rows 1–11), Gharkul allotments, inspections, or mutations.',
                'येथे नमुना १० कर व फी पावती किंवा घरकुल तपासणी/फेरफार नोंदी करा.'
              )}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredLogs.map((l) => (
                <div
                  key={l._id}
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-extrabold text-amber-700">
                        {l.bookNumber ? `Bk.${l.bookNumber} ` : ''}
                        {l.receiptNumber ? `Rcpt #${l.receiptNumber}` : l.entryNumber} &bull;{' '}
                        {formatIndianDate(l.entryDate)} &bull; #{l.propertyNumber}
                      </span>
                      <h3 className="font-bold text-sm text-slate-900 mt-0.5">
                        {pickText(l.applicantName, isMr)}
                      </h3>
                    </div>
                    {l.entryType === 'tax_receipt' && l.receiptItems ? (
                      <span className="text-sm font-extrabold text-emerald-700">
                        ₹{l.receiptItems.totalCollected}
                      </span>
                    ) : (
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[10px] font-bold capitalize ${
                          STATUS_BADGES[l.status] || STATUS_BADGES.pending
                        }`}
                      >
                        {l.status}
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-700">
                      {pickText(NAMUNA10_TYPE_LABELS[l.entryType as Namuna10EntryType], isMr)}
                    </span>{' '}
                    &bull; {pickText(l.subject, isMr)}
                  </div>

                  <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() =>
                        setPrintTarget({
                          kind: 'namuna10',
                          item: l,
                          property: propertyMap.get(l.propertyId),
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> {tr('Print Receipt', 'पावती प्रिंट')}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditLog(l)}
                      className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void removeLog(
                          l._id,
                          tr(
                            `Delete Namuna 10 entry ${l.entryNumber}?`,
                            `नमुना १० नोंद ${l.entryNumber} हटवायची का?`
                          )
                        )
                      }
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : filteredWrits.length === 0 ? (
          <EmptyStateCard
            icon={<FileWarning className="w-10 h-10" />}
            title={tr("No Namuna 'A' writs issued yet", "अद्याप नमुना 'अ' रिट नोटीस काढलेली नाही")}
            subtitle={tr(
              "Issue a statutory 30-day Namuna 'A' Demand Writ (Rule 6) from here or via '+अ' on any house/bill.",
              "नियम ६ अन्वये ३० दिवसांची अधिकृत नमुना 'अ' मागणी नोटीस येथून किंवा '+अ' वरून तयार करा."
            )}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredWrits.map((w) => (
              <div
                key={w._id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-extrabold text-rose-700">
                      नमुना &apos;अ&apos; #{w.noticeNumber} &bull; {formatIndianDate(w.noticeDate)} &bull;
                      House #{w.propertyNumber}
                    </span>
                    <h3 className="font-bold text-sm text-slate-900 mt-0.5">
                      {pickText(w.recipientName, isMr)}
                    </h3>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                      STATUS_BADGES[w.status] || STATUS_BADGES.issued
                    }`}
                  >
                    {pickText(NAMUNA_A_STATUS_LABELS[w.status], isMr)}
                  </span>
                </div>

                <div className="text-xs text-slate-600 flex flex-wrap gap-x-3 gap-y-1">
                  <span>{pickText(w.villageName, isMr)}</span>
                  <span>&bull; {pickText(w.taxOrDuesDescription, isMr)}</span>
                  <span className="font-extrabold text-slate-900">
                    &bull; ₹{w.demandAmount} + ₹{w.noticeFeeRupees} fee = ₹{w.totalPayable}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() =>
                      setPrintTarget({
                        kind: 'namunaA',
                        item: w,
                        property: propertyMap.get(w.propertyId),
                      })
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" /> {tr("Print Namuna 'A'", "नमुना 'अ' प्रिंट")}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditWrit(w)}
                    className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void removeWrit(
                        w._id,
                        tr(
                          `Delete Namuna 'A' notice #${w.noticeNumber}?`,
                          `नमुना 'अ' रिट क्र. #${w.noticeNumber} हटवायची का?`
                        )
                      )
                    }
                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <PropertyModal
        open={propModalOpen}
        onClose={() => !saving && setPropModalOpen(false)}
        formData={propForm}
        setFormData={setPropForm}
        isEditing={Boolean(propEditing)}
        saving={saving}
        errorMsg={modalError}
        siteCode={selectedSiteCode}
        onSubmit={(e) => {
          e.preventDefault();
          void saveTenantRecord({
            endpoint: 'housing/properties',
            editingId: propEditing?._id,
            payload: propForm,
            onSuccess: async () => {
              setPropModalOpen(false);
              await Promise.all([
                reloadProperties(),
                reloadDemands(),
                reloadLogs(),
                reloadWrits(),
              ]);
            },
          });
        }}
      />

      <DemandModal
        open={demandModalOpen}
        onClose={() => !saving && setDemandModalOpen(false)}
        formData={demandForm}
        setFormData={setDemandForm}
        properties={properties}
        isEditing={Boolean(demandEditing)}
        saving={saving}
        errorMsg={modalError}
        onSubmit={(e) => {
          e.preventDefault();
          void saveTenantRecord({
            endpoint: 'housing/demands',
            editingId: demandEditing?._id,
            payload: demandForm,
            onSuccess: async () => {
              setDemandModalOpen(false);
              await reloadDemands();
            },
          });
        }}
      />

      <RegisterLogModal
        open={logModalOpen}
        onClose={() => !saving && setLogModalOpen(false)}
        formData={logForm}
        setFormData={setLogForm}
        properties={properties}
        isEditing={Boolean(logEditing)}
        saving={saving}
        errorMsg={modalError}
        siteCode={selectedSiteCode}
        onSubmit={(e) => {
          e.preventDefault();
          void saveTenantRecord({
            endpoint: 'housing/logs',
            editingId: logEditing?._id,
            payload: logForm,
            onSuccess: async () => {
              setLogModalOpen(false);
              await reloadLogs();
            },
          });
        }}
      />

      <NamunaAModal
        open={writModalOpen}
        onClose={() => !saving && setWritModalOpen(false)}
        formData={writForm}
        setFormData={setWritForm}
        properties={properties}
        isEditing={Boolean(writEditing)}
        saving={saving}
        errorMsg={modalError}
        onSubmit={(e) => {
          e.preventDefault();
          void saveTenantRecord({
            endpoint: 'housing/namuna-a',
            editingId: writEditing?._id,
            payload: writForm,
            onSuccess: async () => {
              setWritModalOpen(false);
              await reloadWrits();
            },
          });
        }}
      />

      <NamunaPrintModal
        target={printTarget}
        website={activeWebsite}
        onClose={() => setPrintTarget(null)}
      />
    </div>
  );
}

export default function HousingAdminPage() {
  return (
    <ModuleGuard moduleKey="housing">
      <HousingModuleContent />
    </ModuleGuard>
  );
}
