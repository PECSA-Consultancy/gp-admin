import crypto from 'crypto';
import mongoose from 'mongoose';
import type {
  CitizenCertificateData,
  CitizenHouseholdData,
  GramSabhaMeetingData,
  HousingDemandRecordData,
  HousingNamunaAData,
  HousingPropertyData,
  HousingRegisterLogData,
  Namuna10ReceiptItems,
  Namuna9BillItems,
  TaxDcbRow,
  TaxRuleConfigData,
} from '@/types';
import {
  CitizenCertificate,
  CitizenHousehold,
  GramSabhaMeeting,
  HousingDemandRecord,
  HousingNamunaA,
  HousingProperty,
  HousingRegisterLog,
  TaxRuleConfig,
} from '@/models';
import {
  mongoDeleteTenantDoc,
  mongoSaveTenantDoc,
  requireDB,
  serializeDoc,
  serializeDocs,
  siteCodeFilter,
} from './db';

/* =========================================================================
   1. PROPERTY TAX & DCB ENGINE (Connected to Namuna 8 / 9(Ka) / 10 / A)
   ========================================================================= */

export function defaultTaxRuleConfig(
  siteCode: string,
  financialYear = '2026-27'
): TaxRuleConfigData {
  return {
    siteCode,
    financialYear,
    houseTaxRatePer1000: 1.3,
    streetLightTaxFlat: 40,
    healthTaxFlat: 40,
    generalWaterTaxFlat: 120,
    specialWaterTaxFlat: 1000,
    earlyRebatePercent: 5,
    latePenaltyPercent: 5,
    writNoticeFee: 12,
    warrantFeeDefault: 25,
    rebateDeadlineLabel: '30 September',
    penaltyStartLabel: '31 March',
  };
}

export async function getTaxRuleConfig(
  siteCode: string,
  financialYear = '2026-27'
): Promise<TaxRuleConfigData> {
  await requireDB();
  const doc = await TaxRuleConfig.findOne({
    siteCode: siteCodeFilter(siteCode),
    financialYear,
  }).lean();
  return doc ? serializeDoc<TaxRuleConfigData>(doc) : defaultTaxRuleConfig(siteCode, financialYear);
}

export async function saveTaxRuleConfig(data: TaxRuleConfigData): Promise<TaxRuleConfigData> {
  await requireDB();
  const fy = (data.financialYear || '2026-27').trim();
  const payload = {
    ...defaultTaxRuleConfig(data.siteCode, fy),
    ...data,
    financialYear: fy,
  };
  delete payload._id;

  const updated = await TaxRuleConfig.findOneAndUpdate(
    { siteCode: siteCodeFilter(data.siteCode), financialYear: fy },
    { $set: payload },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  ).lean();
  return serializeDoc<TaxRuleConfigData>(updated);
}

function sumPair(p?: { arrears?: number; current?: number }): { arrears: number; current: number } {
  return {
    arrears: Number(p?.arrears) || 0,
    current: Number(p?.current) || 0,
  };
}

export interface TaxDcbSummaryPayload {
  financialYear: string;
  rules: TaxRuleConfigData;
  totals: {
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
  };
  rows: TaxDcbRow[];
}

export async function getTaxDcbLedger(
  siteCode: string,
  financialYear = '2026-27'
): Promise<TaxDcbSummaryPayload> {
  await requireDB();
  const filter = siteCodeFilter(siteCode);

  const [rules, propDocs, billDocs, receiptDocs, writDocs] = await Promise.all([
    getTaxRuleConfig(siteCode, financialYear),
    HousingProperty.find({ siteCode: filter }).sort({ wardNumber: 1, propertyNumber: 1 }).lean(),
    HousingDemandRecord.find({ siteCode: filter, financialYear }).lean(),
    HousingRegisterLog.find({
      siteCode: filter,
      financialYear,
      entryType: 'tax_receipt',
      status: { $ne: 'cancelled' },
    }).lean(),
    HousingNamunaA.find({
      siteCode: filter,
      financialYear,
      status: { $ne: 'cancelled' },
    }).lean(),
  ]);

  const properties = serializeDocs<HousingPropertyData>(propDocs);
  const bills = serializeDocs<HousingDemandRecordData>(billDocs);
  const receipts = serializeDocs<HousingRegisterLogData>(receiptDocs);
  const writs = serializeDocs<HousingNamunaAData>(writDocs);

  const billByProp = new Map<string, HousingDemandRecordData>();
  for (const b of bills) {
    if (b.propertyId) billByProp.set(String(b.propertyId), b);
  }

  const receiptAggByProp = new Map<
    string,
    { collected: number; discount: number; penalty: number; count: number }
  >();
  for (const r of receipts) {
    const pid = String(r.propertyId || '');
    if (!pid) continue;
    const prev = receiptAggByProp.get(pid) || {
      collected: 0,
      discount: 0,
      penalty: 0,
      count: 0,
    };
    const ri = r.receiptItems;
    prev.collected += Number(ri?.totalCollected) || 0;
    prev.discount += Number(ri?.discount5Percent) || 0;
    prev.penalty += Number(ri?.penalty5Percent) || 0;
    prev.count += 1;
    receiptAggByProp.set(pid, prev);
  }

  const writCountByProp = new Map<string, number>();
  for (const w of writs) {
    const pid = String(w.propertyId || '');
    if (pid) writCountByProp.set(pid, (writCountByProp.get(pid) || 0) + 1);
  }

  let totalArrears = 0;
  let totalCurrentDemand = 0;
  let totalDemand = 0;
  let totalCollected = 0;
  let totalDiscount = 0;
  let totalPenalty = 0;
  let totalBalance = 0;
  let billedProperties = 0;
  let paidCount = 0;
  let partialCount = 0;
  let unpaidCount = 0;

  const rows: TaxDcbRow[] = properties.map((prop) => {
    const pid = String(prop._id || '');
    const bill = billByProp.get(pid);
    const rec = receiptAggByProp.get(pid) || {
      collected: 0,
      discount: 0,
      penalty: 0,
      count: 0,
    };
    const writCount = writCountByProp.get(pid) || 0;

    let arrearsDemand = 0;
    let currentDemand = 0;
    let billPenalty = 0;

    if (bill?.billItems) {
      const bi = bill.billItems;
      const lines = [
        sumPair(bi.houseLand),
        sumPair(bi.streetLight),
        sumPair(bi.health),
        sumPair(bi.generalWater),
        sumPair(bi.specialWater),
        sumPair(bi.other),
      ];
      arrearsDemand = lines.reduce((acc, l) => acc + l.arrears, 0);
      currentDemand = lines.reduce((acc, l) => acc + l.current, 0);
      billPenalty = Number(bi.penalty5Percent) || 0;
    } else if (prop.assessment && Number(prop.assessment.totalTax) > 0) {
      currentDemand = Number(prop.assessment.totalTax) || 0;
    }

    const rowDemand = Number((arrearsDemand + currentDemand + billPenalty).toFixed(2));
    const collectedAmount = Number(rec.collected.toFixed(2));
    const discountAllowed = Number(rec.discount.toFixed(2));
    const penaltyApplied = Number((billPenalty + rec.penalty).toFixed(2));
    const balanceDue = Math.max(
      0,
      Number((rowDemand - collectedAmount - discountAllowed).toFixed(2))
    );

    let status: TaxDcbRow['status'] = 'unbilled';
    if (bill) {
      billedProperties += 1;
      if (balanceDue <= 0 && (collectedAmount > 0 || rowDemand === 0)) {
        status = 'paid';
        paidCount += 1;
      } else if (collectedAmount > 0) {
        status = 'partial';
        partialCount += 1;
      } else {
        status = 'unpaid';
        unpaidCount += 1;
      }
    }

    totalArrears += arrearsDemand;
    totalCurrentDemand += currentDemand;
    totalDemand += rowDemand;
    totalCollected += collectedAmount;
    totalDiscount += discountAllowed;
    totalPenalty += penaltyApplied;
    totalBalance += balanceDue;

    return {
      propertyId: pid,
      propertyNumber: prop.propertyNumber,
      wardNumber: prop.wardNumber,
      ownerName: prop.ownerName,
      category: prop.category,
      constructionType: prop.constructionType,
      totalAreaSqFt: prop.totalAreaSqFt,
      totalAreaSqM: prop.totalAreaSqM,
      arrearsDemand,
      currentDemand,
      totalDemand: rowDemand,
      collectedAmount,
      discountAllowed,
      penaltyApplied,
      balanceDue,
      billId: bill?._id,
      billNumber: bill?.billNumber || bill?.registerSerialNo,
      receiptCount: rec.count,
      writCount,
      status,
    };
  });

  const collectionPercent =
    totalDemand > 0 ? Math.min(100, Math.round(((totalCollected + totalDiscount) / totalDemand) * 100)) : 0;

  return {
    financialYear,
    rules,
    totals: {
      totalProperties: properties.length,
      billedProperties,
      unbilledProperties: Math.max(0, properties.length - billedProperties),
      paidCount,
      partialCount,
      unpaidCount,
      totalArrears: Number(totalArrears.toFixed(2)),
      totalCurrentDemand: Number(totalCurrentDemand.toFixed(2)),
      totalDemand: Number(totalDemand.toFixed(2)),
      totalCollected: Number(totalCollected.toFixed(2)),
      totalDiscount: Number(totalDiscount.toFixed(2)),
      totalPenalty: Number(totalPenalty.toFixed(2)),
      totalBalance: Number(totalBalance.toFixed(2)),
      collectionPercent,
    },
    rows,
  };
}

function buildBillFromPropertyAndRules(
  prop: HousingPropertyData,
  rules: TaxRuleConfigData
): Namuna9BillItems {
  const a = prop.assessment;
  const hasExplicitAssessment = Boolean(a && Number(a.totalTax) > 0);

  const capVal = Number(a?.capitalValue) || 0;
  const computedHouseFromCap =
    capVal > 0 ? Math.round((capVal * (Number(rules.houseTaxRatePer1000) || 1.3)) / 1000) : 0;

  const houseLandCurr = hasExplicitAssessment
    ? Number(a?.buildingOrLandTax) || 0
    : computedHouseFromCap || (prop.category === 'open_plot' ? 100 : 450);
  const streetLightCurr = hasExplicitAssessment
    ? Number(a?.streetLightTax) || 0
    : rules.streetLightTaxFlat;
  const healthCurr = hasExplicitAssessment ? Number(a?.healthTax) || 0 : rules.healthTaxFlat;
  const genWaterCurr = prop.utilities?.hasWaterConnection
    ? hasExplicitAssessment
      ? Number(a?.generalWaterTax) || rules.generalWaterTaxFlat
      : rules.generalWaterTaxFlat
    : hasExplicitAssessment
    ? Number(a?.generalWaterTax) || 0
    : 0;
  const splWaterCurr = hasExplicitAssessment ? Number(a?.specialWaterTax) || 0 : 0;

  const totalAmount = Number(
    (houseLandCurr + streetLightCurr + healthCurr + genWaterCurr + splWaterCurr).toFixed(2)
  );

  return {
    houseLand: { arrears: 0, current: houseLandCurr },
    streetLight: { arrears: 0, current: streetLightCurr },
    health: { arrears: 0, current: healthCurr },
    generalWater: { arrears: 0, current: genWaterCurr },
    specialWater: { arrears: 0, current: splWaterCurr },
    other: { label: '', arrears: 0, current: 0 },
    penalty5Percent: 0,
    totalAmount,
  };
}

export async function generateBulkNamuna9Bills(
  siteCode: string,
  financialYear = '2026-27'
): Promise<{ createdCount: number; skippedCount: number }> {
  await requireDB();
  const filter = siteCodeFilter(siteCode);
  const [rules, propDocs, existingBills] = await Promise.all([
    getTaxRuleConfig(siteCode, financialYear),
    HousingProperty.find({ siteCode: filter, status: { $ne: 'archived' } }).lean(),
    HousingDemandRecord.find({ siteCode: filter, financialYear }).lean(),
  ]);

  const properties = serializeDocs<HousingPropertyData>(propDocs);
  const existingPropIds = new Set(existingBills.map((b) => String(b.propertyId)));
  let nextSeq = existingBills.length + 1;
  const today = new Date().toISOString().split('T')[0];
  const yearPrefix = financialYear.slice(0, 4);

  const docsToCreate: Record<string, unknown>[] = [];
  for (const prop of properties) {
    const pid = String(prop._id || '');
    if (!pid || existingPropIds.has(pid)) continue;

    const billItems = buildBillFromPropertyAndRules(prop, rules);
    const serial = `N9-${yearPrefix}-${String(nextSeq).padStart(4, '0')}`;
    const billNum = String(nextSeq);
    nextSeq += 1;

    docsToCreate.push({
      siteCode,
      propertyId: pid,
      propertyNumber: prop.propertyNumber,
      wardNumber: prop.wardNumber,
      financialYear,
      registerSerialNo: serial,
      billNumber: billNum,
      billDate: today,
      householdHead: prop.ownerName,
      familyMembersCount: 4,
      occupancyStatus: prop.usageType === 'rented' ? 'rented' : prop.usageType === 'vacant' ? 'vacant' : 'occupied',
      housingCondition: prop.gharkul?.isBeneficiary ? 'new_gharkul' : 'good',
      allotmentReference: prop.gharkul?.sanctionId || '',
      waterSupplyConnected: prop.utilities?.hasWaterConnection || false,
      sanitationVerified: prop.utilities?.hasToilet ?? true,
      verificationStatus: 'verified',
      billItems,
      paymentStatus: 'unpaid',
      paidAmount: 0,
      taxDeferred: false,
    });
  }

  if (docsToCreate.length > 0) {
    await HousingDemandRecord.insertMany(docsToCreate);
  }

  return {
    createdCount: docsToCreate.length,
    skippedCount: properties.length - docsToCreate.length,
  };
}

export async function recordTaxPaymentAndReceipt(input: {
  siteCode: string;
  propertyId: string;
  financialYear: string;
  billId?: string;
  billNumber?: string;
  bookNumber?: string;
  receiptNumber?: string;
  entryDate?: string;
  paymentMode: 'cash' | 'upi' | 'cheque' | 'dd' | 'online';
  transactionRef?: string;
  officerName?: string;
  amountInWords?: { en: string; mr: string };
  receiptItems: Namuna10ReceiptItems;
}): Promise<HousingRegisterLogData> {
  await requireDB();
  const filter = siteCodeFilter(input.siteCode);
  const propDoc = await HousingProperty.findOne({
    _id: input.propertyId,
    siteCode: filter,
  }).lean();
  if (!propDoc) {
    throw new Error('Property not found for this Gram Panchayat.');
  }
  const prop = serializeDoc<HousingPropertyData>(propDoc);

  const count = await HousingRegisterLog.countDocuments({ siteCode: filter });
  const entryDate = input.entryDate || new Date().toISOString().split('T')[0];
  const yearPrefix = entryDate.slice(0, 4);
  const entryNumber = `N10-${yearPrefix}-${String(count + 1).padStart(4, '0')}`;
  const receiptNumber = input.receiptNumber?.trim() || String(count + 1);

  const created = await mongoSaveTenantDoc(HousingRegisterLog, {
    siteCode: input.siteCode,
    propertyId: String(prop._id),
    propertyNumber: prop.propertyNumber,
    wardNumber: prop.wardNumber,
    entryNumber,
    bookNumber: input.bookNumber?.trim() || '1',
    receiptNumber,
    billNumber: input.billNumber || '',
    entryDate,
    financialYear: input.financialYear,
    entryType: 'tax_receipt' as const,
    applicantName: prop.ownerName,
    subject: {
      en: `Tax Payment Receipt (${input.paymentMode.toUpperCase()})`,
      mr: `इमारत व इतर कर वसुली पावती (${input.paymentMode.toUpperCase()})`,
    },
    details: {
      en: input.transactionRef ? `Ref: ${input.transactionRef}` : 'Recorded at GP Tax Counter',
      mr: input.transactionRef ? `संदर्भ: ${input.transactionRef}` : 'ग्रामपंचायत कर वसुली कक्षात नोंदवले',
    },
    receiptItems: input.receiptItems,
    amountInWords: input.amountInWords || { en: '', mr: '' },
    paymentMode: input.paymentMode,
    transactionRef: input.transactionRef || '',
    officerName: input.officerName || 'Tax Collector',
    status: 'issued' as const,
  } as HousingRegisterLogData);

  // Reconcile linked Namuna 9(Ka) bill & active Namuna A writs
  const demandFilter: Record<string, unknown> = {
    siteCode: filter,
    propertyId: String(prop._id),
    financialYear: input.financialYear,
  };
  const billDoc = input.billId && mongoose.isValidObjectId(input.billId)
    ? await HousingDemandRecord.findById(input.billId).lean()
    : await HousingDemandRecord.findOne(demandFilter).lean();

  if (billDoc) {
    const billTotal = Number((billDoc.billItems as Namuna9BillItems | undefined)?.totalAmount) || 0;
    const prevPaid = Number(billDoc.paidAmount) || 0;
    const nextPaid = Number(
      (
        prevPaid +
        (Number(input.receiptItems.totalCollected) || 0) +
        (Number(input.receiptItems.discount5Percent) || 0)
      ).toFixed(2)
    );
    const paymentStatus: 'paid' | 'partial' | 'unpaid' =
      nextPaid >= billTotal && billTotal > 0 ? 'paid' : nextPaid > 0 ? 'partial' : 'unpaid';

    await HousingDemandRecord.updateOne(
      { _id: billDoc._id },
      { $set: { paidAmount: nextPaid, paymentStatus, taxDeferred: false } }
    );

    if (paymentStatus === 'paid') {
      await HousingNamunaA.updateMany(
        {
          siteCode: filter,
          propertyId: String(prop._id),
          financialYear: input.financialYear,
          status: { $in: ['issued', 'served', 'warrant_stage'] },
        },
        { $set: { status: 'paid' } }
      );
    }
  }

  return created;
}

/* =========================================================================
   2. DIGITAL CERTIFICATES BUREAU (Dakhla)
   ========================================================================= */

export async function getCertificates(siteCode: string): Promise<CitizenCertificateData[]> {
  await requireDB();
  const docs = await CitizenCertificate.find({ siteCode: siteCodeFilter(siteCode) })
    .sort({ issueDate: -1, createdAt: -1 })
    .lean();
  return serializeDocs<CitizenCertificateData>(docs);
}

export async function saveCertificate(
  data: CitizenCertificateData
): Promise<CitizenCertificateData> {
  await requireDB();
  const filter = siteCodeFilter(data.siteCode);

  let certificateNumber = (data.certificateNumber || '').trim();
  if (!certificateNumber) {
    const count = await CitizenCertificate.countDocuments({ siteCode: filter });
    const yr = (data.issueDate || new Date().toISOString().slice(0, 10)).slice(0, 4);
    certificateNumber = `CERT-${yr}-${String(count + 1).padStart(4, '0')}`;
  }

  let propertyNumber = data.propertyNumber || '';
  let wardNumber = data.wardNumber || '';
  let noDuesVerified = Boolean(data.noDuesVerified);

  if (data.propertyId && mongoose.isValidObjectId(data.propertyId)) {
    const prop = await HousingProperty.findOne({ _id: data.propertyId, siteCode: filter }).lean();
    if (prop) {
      propertyNumber = prop.propertyNumber;
      wardNumber = prop.wardNumber;
      if (data.certificateType === 'no_dues') {
        const dcb = await getTaxDcbLedger(data.siteCode, '2026-27');
        const row = dcb.rows.find((r) => r.propertyId === String(prop._id));
        if (row) {
          noDuesVerified = row.balanceDue <= 0;
        }
      }
    }
  }

  const verificationHash =
    data.verificationHash?.trim() ||
    crypto
      .createHash('sha256')
      .update(`${data.siteCode}:${certificateNumber}:${data.issueDate}:${Date.now()}`)
      .digest('hex')
      .slice(0, 12)
      .toUpperCase();

  return mongoSaveTenantDoc(CitizenCertificate, {
    ...data,
    certificateNumber,
    propertyNumber,
    wardNumber,
    noDuesVerified,
    verificationHash,
  });
}

export async function deleteCertificate(id: string, siteCode?: string): Promise<boolean> {
  await requireDB();
  return mongoDeleteTenantDoc(CitizenCertificate, id, siteCode);
}

/* =========================================================================
   3. SMART GOVERNANCE (Gram Sabha Meetings & Household Scheme Eligibility)
   ========================================================================= */

export async function getMeetings(siteCode: string): Promise<GramSabhaMeetingData[]> {
  await requireDB();
  const docs = await GramSabhaMeeting.find({ siteCode: siteCodeFilter(siteCode) })
    .sort({ meetingDate: -1, createdAt: -1 })
    .lean();
  return serializeDocs<GramSabhaMeetingData>(docs);
}

export async function saveMeeting(data: GramSabhaMeetingData): Promise<GramSabhaMeetingData> {
  await requireDB();
  const filter = siteCodeFilter(data.siteCode);
  let meetingNumber = (data.meetingNumber || '').trim();
  if (!meetingNumber) {
    const count = await GramSabhaMeeting.countDocuments({ siteCode: filter });
    const yr = (data.meetingDate || new Date().toISOString().slice(0, 10)).slice(0, 4);
    meetingNumber = `GS-${yr}-${String(count + 1).padStart(2, '0')}`;
  }

  return mongoSaveTenantDoc(GramSabhaMeeting, {
    ...data,
    meetingNumber,
    attendanceCount: Math.max(0, Number(data.attendanceCount) || 0),
    womenAttendanceCount: Math.max(0, Number(data.womenAttendanceCount) || 0),
    resolutions: Array.isArray(data.resolutions) ? data.resolutions.filter(Boolean) : [],
  });
}

export async function deleteMeeting(id: string, siteCode?: string): Promise<boolean> {
  await requireDB();
  return mongoDeleteTenantDoc(GramSabhaMeeting, id, siteCode);
}

export async function getHouseholds(siteCode: string): Promise<CitizenHouseholdData[]> {
  await requireDB();
  const docs = await CitizenHousehold.find({ siteCode: siteCodeFilter(siteCode) })
    .sort({ wardNumber: 1, householdUid: 1 })
    .lean();
  return serializeDocs<CitizenHouseholdData>(docs);
}

export async function saveHousehold(data: CitizenHouseholdData): Promise<CitizenHouseholdData> {
  await requireDB();
  const filter = siteCodeFilter(data.siteCode);
  let householdUid = (data.householdUid || '').trim();
  if (!householdUid) {
    const count = await CitizenHousehold.countDocuments({ siteCode: filter });
    householdUid = `HH-${String(count + 1).padStart(4, '0')}`;
  }

  let propertyNumber = data.propertyNumber || '';
  let wardNumber = data.wardNumber || 'Ward 1';
  if (data.propertyId && mongoose.isValidObjectId(data.propertyId)) {
    const prop = await HousingProperty.findOne({ _id: data.propertyId, siteCode: filter }).lean();
    if (prop) {
      propertyNumber = prop.propertyNumber;
      wardNumber = prop.wardNumber;
    }
  }

  return mongoSaveTenantDoc(CitizenHousehold, {
    ...data,
    householdUid,
    propertyNumber,
    wardNumber,
    familyMembersCount: Math.max(1, Number(data.familyMembersCount) || 1),
    annualIncome: Math.max(0, Number(data.annualIncome) || 0),
  });
}

export async function deleteHousehold(id: string, siteCode?: string): Promise<boolean> {
  await requireDB();
  return mongoDeleteTenantDoc(CitizenHousehold, id, siteCode);
}
