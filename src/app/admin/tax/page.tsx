'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calculator,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  IndianRupee,
  Printer,
  ReceiptIndianRupee,
  Search,
  Sliders,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { getGpDisplayName } from '@/hooks/useTenantCollection';
import { EmptyStateCard, LoadingCard, FIELD_CONTROL_CLASS } from '@/components/ui/AdminPrimitives';
import type { TaxDcbRow, TaxRuleConfigData } from '@/types';
import {
  FINANCIAL_YEARS,
  downloadCsvWithBom,
  pickText,
} from '@/components/housing/housingConstants';
import { CollectTaxModal, TaxRulesForm } from '@/components/tax/TaxModals';

type TaxTab = 'dcb' | 'calculator' | 'rules';

const DCB_BADGES: Record<TaxDcbRow['status'], string> = {
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  partial: 'bg-amber-50 text-amber-700 border-amber-200',
  unpaid: 'bg-rose-50 text-rose-700 border-rose-200',
  unbilled: 'bg-slate-100 text-slate-600 border-slate-200',
};

interface DcbTotals {
  totalProperties: number;
  billedProperties: number;
  unbilledProperties: number;
  paidCount: number;
  partialCount: number;
  unpaidCount: number;
  totalArrears: number;
  totalCurrentDemand: number;
  totalDemand: number;
  totalCollected: number;
  totalDiscount: number;
  totalPenalty: number;
  totalBalance: number;
  collectionPercent: number;
}

function TaxCollectorWorkspace() {
  const { activeWebsite, selectedSiteCode, tr, isMr } = useAdmin();
  const gpDisplayName = getGpDisplayName(activeWebsite, selectedSiteCode, isMr);

  const [financialYear, setFinancialYear] = useState<string>('2026-27');
  const [activeTab, setActiveTab] = useState<TaxTab>('dcb');
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<TaxDcbRow[]>([]);
  const [totals, setTotals] = useState<DcbTotals>({
    totalProperties: 0,
    billedProperties: 0,
    unbilledProperties: 0,
    paidCount: 0,
    partialCount: 0,
    unpaidCount: 0,
    totalArrears: 0,
    totalCurrentDemand: 0,
    totalDemand: 0,
    totalCollected: 0,
    totalDiscount: 0,
    totalPenalty: 0,
    totalBalance: 0,
    collectionPercent: 0,
  });
  const [rules, setRules] = useState<TaxRuleConfigData>({
    siteCode: selectedSiteCode,
    financialYear: '2026-27',
    houseTaxRatePer1000: 1.3,
    streetLightTaxFlat: 40,
    healthTaxFlat: 40,
    generalWaterTaxFlat: 120,
    specialWaterTaxFlat: 1000,
    earlyRebatePercent: 5,
    latePenaltyPercent: 5,
    writNoticeFee: 12,
    warrantFeeDefault: 25,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [wardFilter, setWardFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [collectRow, setCollectRow] = useState<TaxDcbRow | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [savingRules, setSavingRules] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Calculator state
  const [calcAreaSqM, setCalcAreaSqM] = useState(45);
  const [calcRrRate, setCalcRrRate] = useState(3500);
  const [calcDepRate, setCalcDepRate] = useState(0.9);
  const [calcUsageFactor, setCalcUsageFactor] = useState(1.0);
  const [calcHasWater, setCalcHasWater] = useState(true);
  const [calcSpecialWater, setCalcSpecialWater] = useState(false);

  const loadDcb = useCallback(async () => {
    if (!selectedSiteCode) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/tax/dcb?siteCode=${encodeURIComponent(selectedSiteCode)}&financialYear=${encodeURIComponent(
          financialYear
        )}`
      );
      if (res.ok) {
        const data = (await res.json()) as {
          rows?: TaxDcbRow[];
          totals?: DcbTotals;
          rules?: TaxRuleConfigData;
        };
        setRows(data.rows || []);
        if (data.totals) setTotals(data.totals);
        if (data.rules) setRules(data.rules);
      }
    } catch (err) {
      console.error('Failed loading tax DCB:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedSiteCode, financialYear]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadDcb();
    }, 0);
    return () => clearTimeout(t);
  }, [loadDcb]);

  const wardOptions = useMemo(() => {
    const set = new Set<string>();
    for (const r of rows) {
      if (r.wardNumber) set.add(r.wardNumber);
    }
    return Array.from(set).sort();
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return rows.filter((r) => {
      if (wardFilter !== 'ALL' && r.wardNumber !== wardFilter) return false;
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (!q) return true;
      return `${r.propertyNumber} ${r.wardNumber} ${r.ownerName?.en || ''} ${r.ownerName?.mr || ''} ${
        r.billNumber || ''
      }`
        .toLowerCase()
        .includes(q);
    });
  }, [rows, wardFilter, statusFilter, searchTerm]);

  const handleBulkGenerateBills = async () => {
    setBulkBusy(true);
    setBannerMessage(null);
    try {
      const res = await fetch(
        `/api/tax/bulk-bills?siteCode=${encodeURIComponent(selectedSiteCode)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ financialYear }),
        }
      );
      const data = (await res.json()) as { createdCount?: number; skippedCount?: number; error?: string };
      if (res.ok) {
        setBannerMessage(
          tr(
            `Generated ${data.createdCount || 0} Namuna 9(Ka) demand bills for FY ${financialYear} (${data.skippedCount || 0} already billed).`,
            `सन ${financialYear} साठी ${data.createdCount || 0} नवीन नमुना ९(क) बिले तयार झाली (${data.skippedCount || 0} आधीच तयार होती).`
          )
        );
        await loadDcb();
      } else {
        setBannerMessage(data.error || tr('Failed generating bills', 'बिले तयार करताना त्रुटी'));
      }
    } finally {
      setBulkBusy(false);
    }
  };

  const handleSaveRules = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRules(true);
    setBannerMessage(null);
    try {
      const res = await fetch(
        `/api/tax/rules?siteCode=${encodeURIComponent(selectedSiteCode)}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...rules, financialYear }),
        }
      );
      if (res.ok) {
        setBannerMessage(
          tr('Tax rate rules saved for this Gram Panchayat.', 'ग्रामपंचायत कर नियम यशस्वीरित्या जतन झाले.')
        );
        await loadDcb();
      }
    } finally {
      setSavingRules(false);
    }
  };

  const handleExportDcbCsv = () => {
    downloadCsvWithBom(
      `${selectedSiteCode}-tax-dcb-${financialYear}.csv`,
      [
        'House No',
        'Ward',
        'Owner (EN)',
        'Owner (MR)',
        'Bill No',
        'Arrears ₹',
        'Current ₹',
        'Total Demand ₹',
        'Collected ₹',
        'Discount ₹',
        'Balance Due ₹',
        'Status',
      ],
      filteredRows.map((r) => [
        r.propertyNumber,
        r.wardNumber,
        r.ownerName?.en || '',
        r.ownerName?.mr || '',
        r.billNumber || '',
        r.arrearsDemand,
        r.currentDemand,
        r.totalDemand,
        r.collectedAmount,
        r.discountAllowed,
        r.balanceDue,
        r.status,
      ])
    );
  };

  // Live calculator values
  const calcCapitalValue = Math.round(calcAreaSqM * calcRrRate * calcDepRate * calcUsageFactor);
  const calcHouseTax = Math.round((calcCapitalValue * (rules.houseTaxRatePer1000 || 1.3)) / 1000);
  const calcLight = rules.streetLightTaxFlat || 40;
  const calcHealth = rules.healthTaxFlat || 40;
  const calcWater = calcSpecialWater
    ? rules.specialWaterTaxFlat || 1000
    : calcHasWater
    ? rules.generalWaterTaxFlat || 120
    : 0;
  const calcTotalTax = calcHouseTax + calcLight + calcHealth + calcWater;

  return (
    <div className="space-y-6">
      <PageHeader
        badge={tr('PROPERTY TAX & DCB LEDGER', 'मालमत्ता कर व मागणी-वसुली-थकबाकी (DCB)')}
        badgeTone="emerald"
        title={tr('Property Tax & Collection System', 'मालमत्ता कर वसुली व DCB खातेवही')}
        subtitle={tr(
          `Connected to Namuna 8, 9(Ka), 10 & A registers for ${gpDisplayName}.`,
          `${gpDisplayName} च्या नमुना ८, ९(क), १० आणि 'अ' नोंदवह्यांशी थेट जोडलेली कर वसुली प्रणाली.`
        )}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={financialYear}
              onChange={(e) => setFinancialYear(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
            >
              {FINANCIAL_YEARS.map((fy) => (
                <option key={fy} value={fy}>
                  FY {fy}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleExportDcbCsv}
              className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{tr('Export DCB', 'DCB डाउनलोड')}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 flex items-center gap-1.5 cursor-pointer no-print"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{tr('Print', 'प्रिंट')}</span>
            </button>
            {totals.unbilledProperties > 0 && (
              <button
                type="button"
                disabled={bulkBusy}
                onClick={handleBulkGenerateBills}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer no-print"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {bulkBusy
                    ? tr('Generating...', 'तयार होत आहे...')
                    : tr(
                        `Generate ${totals.unbilledProperties} Bills`,
                        `${totals.unbilledProperties} बिले तयार करा`
                      )}
                </span>
              </button>
            )}
          </div>
        }
      />

      {bannerMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center justify-between gap-2">
          <span>{bannerMessage}</span>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
          >
            &times;
          </button>
        </div>
      )}

      {/* DCB KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{tr('Total Demand (D)', 'एकूण मागणी (D)')}</span>
            <IndianRupee className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-1.5">₹{totals.totalDemand}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {tr('Arrears', 'थकबाकी')}: ₹{totals.totalArrears} &bull; {tr('Curr', 'चालू')}: ₹
            {totals.totalCurrentDemand}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-emerald-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{tr('Collected (C)', 'एकूण वसुली (C)')}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1.5">₹{totals.totalCollected}</p>
          <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
            {totals.collectionPercent}% {tr('recovery', 'वसुली पूर्ण')}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-rose-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{tr('Balance Due (B)', 'शिल्लक थकबाकी (B)')}</span>
            <TrendingUp className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-extrabold text-rose-700 mt-1.5">₹{totals.totalBalance}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {totals.unpaidCount} {tr('unpaid', 'बाकी')} &bull; {totals.partialCount}{' '}
            {tr('partial', 'अंशतः')}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{tr('Billed Houses', 'बिल आकारणी घरे')}</span>
            <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {totals.billedProperties}/{totals.totalProperties}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            <Link href="/admin/housing" className="text-blue-600 font-bold hover:underline">
              {tr('Open Namuna 8/9/10/A', 'नमुना ८/९/१०/अ पहा')} &rarr;
            </Link>
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 grid grid-cols-1 sm:grid-cols-3 gap-2 shadow-xs no-print">
        {(
          [
            {
              id: 'dcb',
              label: tr('DCB Register & Collection', 'DCB खातेवही व वसुली'),
              icon: ReceiptIndianRupee,
            },
            {
              id: 'calculator',
              label: tr('Property Tax Auto-Calculator', 'मालमत्ता कर गणकयंत्र'),
              icon: Calculator,
            },
            {
              id: 'rules',
              label: tr('Tax Slabs & Rate Rules', 'कर दर व नियम'),
              icon: Sliders,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'dcb' && (
        <>
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex flex-col md:flex-row gap-3 no-print">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={tr(
                  'Search house no., owner name, or bill no...',
                  'घर क्र., मालक नाव किंवा बिल क्र. शोधा...'
                )}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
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
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700"
            >
              <option value="ALL">{tr('All Payment Status', 'सर्व स्थिती')}</option>
              <option value="unpaid">{tr('Unpaid', 'थकीत / बाकी')}</option>
              <option value="partial">{tr('Partial', 'अंशतः भरणा')}</option>
              <option value="paid">{tr('Paid', 'पूर्ण वसूल')}</option>
              <option value="unbilled">{tr('Unbilled', 'बिल बाकी')}</option>
            </select>
          </div>

          {loading ? (
            <LoadingCard message={tr('Computing DCB ledger...', 'DCB खातेवही लोड होत आहे...')} />
          ) : filteredRows.length === 0 ? (
            <EmptyStateCard
              icon={<ReceiptIndianRupee className="w-10 h-10" />}
              title={tr('No properties found in DCB register', 'DCB नोंदवहीत मालमत्ता आढळली नाही')}
              subtitle={tr(
                'Register houses in Housing (Namuna 8) first, then generate Namuna 9(Ka) demand bills here.',
                'प्रथम नमुना ८ मध्ये घरे नोंदवा आणि त्यानंतर येथे कर आकारणी वसुली सुरू करा.'
              )}
            />
          ) : (
            <>
              <div className="hidden lg:block bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-4">{tr('House / Ward', 'घर क्र. / प्रभाग')}</th>
                      <th className="py-3 px-4">{tr('Taxpayer Name', 'करदात्याचे नाव')}</th>
                      <th className="py-3 px-3 text-right">{tr('Arrears', 'मागील')}</th>
                      <th className="py-3 px-3 text-right">{tr('Current', 'चालू')}</th>
                      <th className="py-3 px-3 text-right">{tr('Demand', 'एकूण मागणी')}</th>
                      <th className="py-3 px-3 text-right">{tr('Collected', 'वसूल')}</th>
                      <th className="py-3 px-3 text-right">{tr('Balance', 'शिल्लक')}</th>
                      <th className="py-3 px-3">{tr('Status', 'स्थिती')}</th>
                      <th className="py-3 px-4 text-right no-print">{tr('Collect', 'वसुली')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredRows.map((r) => (
                      <tr key={r.propertyId} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-extrabold text-slate-900">
                          #{r.propertyNumber}
                          <div className="text-[11px] font-normal text-slate-500">{r.wardNumber}</div>
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-800">
                          {pickText(r.ownerName, isMr)}
                          {r.billNumber && (
                            <div className="text-[10px] font-normal text-slate-400">
                              Bill #{r.billNumber}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right">₹{r.arrearsDemand}</td>
                        <td className="py-3 px-3 text-right">₹{r.currentDemand}</td>
                        <td className="py-3 px-3 text-right font-bold">₹{r.totalDemand}</td>
                        <td className="py-3 px-3 text-right font-bold text-emerald-700">
                          ₹{r.collectedAmount}
                        </td>
                        <td className="py-3 px-3 text-right font-extrabold text-rose-700">
                          ₹{r.balanceDue}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${
                              DCB_BADGES[r.status]
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right no-print">
                          <button
                            type="button"
                            onClick={() => setCollectRow(r)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                          >
                            {tr('Collect', 'वसूल')}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredRows.map((r) => (
                  <div
                    key={r.propertyId}
                    className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-extrabold text-blue-700">
                          #{r.propertyNumber} &bull; {r.wardNumber}
                        </span>
                        <h3 className="font-bold text-sm text-slate-900">
                          {pickText(r.ownerName, isMr)}
                        </h3>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${
                          DCB_BADGES[r.status]
                        }`}
                      >
                        {r.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 rounded-lg p-2 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Demand</span>
                        <span className="font-bold">₹{r.totalDemand}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Paid</span>
                        <span className="font-bold text-emerald-700">₹{r.collectedAmount}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Due</span>
                        <span className="font-extrabold text-rose-700">₹{r.balanceDue}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCollectRow(r)}
                      className="w-full py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                    >
                      {tr('Record Tax Payment (Namuna 10)', 'कर वसुली नोंदवा (नमुना १०)')}
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}

      {activeTab === 'calculator' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-blue-600" />
              {tr('Maharashtra GP Assessment Calculator', 'महाराष्ट्र ग्रामपंचायत कर गणकयंत्र')}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {tr('Area (Sq.Meters)', 'क्षेत्रफळ (चौ.मी.)')}
                </label>
                <input
                  type="number"
                  min={1}
                  value={calcAreaSqM}
                  onChange={(e) => setCalcAreaSqM(Number(e.target.value) || 0)}
                  className={FIELD_CONTROL_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {tr('Ready Reckoner Rate (₹/Sq.M)', 'रेडीरेकनर दर (₹/चौ.मी.)')}
                </label>
                <input
                  type="number"
                  min={0}
                  value={calcRrRate}
                  onChange={(e) => setCalcRrRate(Number(e.target.value) || 0)}
                  className={FIELD_CONTROL_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {tr('Depreciation Rate', 'घसारा दर')}
                </label>
                <input
                  type="number"
                  step="0.05"
                  min={0.1}
                  max={1}
                  value={calcDepRate}
                  onChange={(e) => setCalcDepRate(Number(e.target.value) || 0.9)}
                  className={FIELD_CONTROL_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {tr('Usage Factor', 'वापरानुसार भारांक')}
                </label>
                <select
                  value={calcUsageFactor}
                  onChange={(e) => setCalcUsageFactor(Number(e.target.value))}
                  className={FIELD_CONTROL_CLASS}
                >
                  <option value={1}>1.00 — Residential (निवासी)</option>
                  <option value={1.25}>1.25 — Commercial (व्यावसायिक)</option>
                  <option value={1.5}>1.50 — Industrial (औद्योगिक)</option>
                </select>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={calcHasWater}
                  onChange={(e) => setCalcHasWater(e.target.checked)}
                />
                <span>{tr('General Water Connection', 'सामान्य नळ जोडणी')}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={calcSpecialWater}
                  onChange={(e) => setCalcSpecialWater(e.target.checked)}
                />
                <span>{tr('Special Water Line', 'विशेष नळ जोडणी')}</span>
              </label>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 text-white p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="text-xs font-semibold text-slate-400">
                {tr('Estimated Capital Value (भांडवली मूल्य)', 'अंदाजित भांडवली मूल्य')}
              </span>
              <span className="text-base font-extrabold text-blue-300">₹{calcCapitalValue}</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-300">{tr('House Tax', 'घरपट्टी')}</span>
                <span className="font-bold">₹{calcHouseTax}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">{tr('Street Light Tax', 'दिवाबत्ती कर')}</span>
                <span className="font-bold">₹{calcLight}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">{tr('Health & Sanitation Tax', 'आरोग्य कर')}</span>
                <span className="font-bold">₹{calcHealth}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">{tr('Water Tax', 'पाणीपट्टी')}</span>
                <span className="font-bold">₹{calcWater}</span>
              </div>
              <div className="border-t border-slate-800 pt-2.5 flex justify-between text-base font-extrabold text-emerald-400">
                <span>{tr('Annual Total Demand', 'वार्षिक एकूण मागणी')}</span>
                <span>₹{calcTotalTax}</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 pt-1">
              {tr(
                `Before 30 Sept (${rules.earlyRebatePercent}% rebate): ₹${Math.round(
                  calcTotalTax * (1 - (rules.earlyRebatePercent || 5) / 100)
                )} • After 31 March (+${rules.latePenaltyPercent}%): ₹${Math.round(
                  calcTotalTax * (1 + (rules.latePenaltyPercent || 5) / 100)
                )}`,
                `३० सप्टेंबर पूर्वी (${rules.earlyRebatePercent}% सूट): ₹${Math.round(
                  calcTotalTax * (1 - (rules.earlyRebatePercent || 5) / 100)
                )} • ३१ मार्च नंतर (+${rules.latePenaltyPercent}% दंड): ₹${Math.round(
                  calcTotalTax * (1 + (rules.latePenaltyPercent || 5) / 100)
                )}`
              )}
            </p>
          </div>
        </div>
      )}

      {activeTab === 'rules' && (
        <TaxRulesForm
          rules={rules}
          setRules={setRules}
          onSave={handleSaveRules}
          saving={savingRules}
        />
      )}

      <CollectTaxModal
        open={Boolean(collectRow)}
        onClose={() => setCollectRow(null)}
        row={collectRow}
        financialYear={financialYear}
        rules={rules}
        onSuccess={loadDcb}
      />
    </div>
  );
}

export default function TaxCollectorModulePage() {
  return (
    <ModuleGuard moduleKey="tax_collector">
      <TaxCollectorWorkspace />
    </ModuleGuard>
  );
}
