import type {
  BilingualText,
  GharkulStage,
  HousingAssessmentValuation,
  HousingConstructionType,
  HousingDemandRecordData,
  HousingNamunaAData,
  HousingPropertyCategory,
  HousingPropertyData,
  HousingRegisterLogData,
  HousingUsageType,
  Namuna10EntryType,
  Namuna10ReceiptItems,
  Namuna9BillItems,
  WebsiteData,
} from '@/types';

export const FINANCIAL_YEARS = ['2026-27', '2025-26', '2024-25', '2027-28'] as const;

export const PROPERTY_CATEGORY_LABELS: Record<HousingPropertyCategory, BilingualText> = {
  residential: { en: 'Residential House', mr: 'निवासी घर' },
  gharkul: { en: 'Gharkul Beneficiary', mr: 'घरकुल लाभार्थी' },
  commercial: { en: 'Commercial Shop', mr: 'व्यावसायिक गाळा' },
  mixed: { en: 'Mixed (Resi + Comm)', mr: 'मिश्र (निवासी + व्यावसायिक)' },
  open_plot: { en: 'Open Plot / Land', mr: 'मोकळी जागा / भूखंड' },
  public_building: { en: 'Public / GP Building', mr: 'सार्वजनिक / ग्रा.पं. इमारत' },
};

export const CONSTRUCTION_TYPE_LABELS: Record<HousingConstructionType, BilingualText> = {
  rcc: { en: 'RCC Slab Structure', mr: 'आर.सी.सी. पद्धतीचे घर' },
  pakka: { en: 'Pakka (Brick & Tin/Tile)', mr: 'विटामातीचे / पक्के घर' },
  ardha_pakka: { en: 'Semi-Pakka', mr: 'अर्ध-पक्के बांधकाम' },
  kaccha: { en: 'Kaccha (Mud / Timber)', mr: 'कच्चे बांधकाम' },
  hut_shed: { en: 'Hut / Temporary Shed', mr: 'झोपडी / तात्पुरते शेड' },
  open_plot: { en: 'Open Land (Unbuilt)', mr: 'खाली प्लॉट / मोकळी जागा' },
};

export const USAGE_TYPE_LABELS: Record<HousingUsageType, BilingualText> = {
  self_occupied: { en: 'Self Occupied', mr: 'स्वतः' },
  rented: { en: 'Rented / Tenant', mr: 'भाडेकरू' },
  vacant: { en: 'Vacant / Locked', mr: 'रिकामे / बंद' },
  institutional: { en: 'Institutional / Community', mr: 'संस्थात्मक / सामाजिक' },
};

export const GHARKUL_STAGE_LABELS: Record<GharkulStage, BilingualText> = {
  none: { en: 'Not Applicable', mr: 'लागू नाही' },
  surveyed: { en: 'Surveyed / Waitlist', mr: 'सर्वेक्षण / प्रतीक्षा यादी' },
  sanctioned: { en: 'Sanctioned', mr: 'मंजूर' },
  plinth: { en: 'Plinth Level', mr: 'पाया (Plinth) स्तर' },
  lintel: { en: 'Lintel / Roof Level', mr: 'लिंटेल / छत स्तर' },
  completed: { en: 'Completed & Occupied', mr: 'पूर्ण व रहिवास सुरू' },
};

export const GHARKUL_SCHEMES = [
  'PMAY-G (Pradhan Mantri Awas)',
  'Ramai Awas Yojana',
  'Shabari Awas Yojana',
  'Modi Awas Gharkul',
  'Yashwantrao Chavan Mukta Vasahat',
  'State Rural Housing Grant',
] as const;

export const OCCUPANCY_LABELS: Record<HousingDemandRecordData['occupancyStatus'], BilingualText> = {
  occupied: { en: 'Occupied by Family', mr: 'कुटुंब वास्तव्यास' },
  rented: { en: 'Tenant Occupied', mr: 'भाडेकरू वास्तव्यास' },
  vacant: { en: 'Vacant', mr: 'रिकामे' },
  under_construction: { en: 'Under Construction', mr: 'बांधकाम सुरू' },
};

export const CONDITION_LABELS: Record<HousingDemandRecordData['housingCondition'], BilingualText> = {
  good: { en: 'Good / Safe', mr: 'सुस्थितीत / सुरक्षित' },
  needs_repair: { en: 'Needs Minor Repair', mr: 'दुरुस्तीची गरज' },
  dilapidated: { en: 'Dilapidated / Priority', mr: 'जीर्ण / प्राधान्य यादी' },
  new_gharkul: { en: 'Newly Built Gharkul', mr: 'नवीन घरकुल बांधकाम' },
};

export const NAMUNA10_TYPE_LABELS: Record<Namuna10EntryType, BilingualText> = {
  tax_receipt: { en: 'Tax & Fee Receipt (Namuna 10)', mr: 'इमारत व इतर कर पावती (नमुना १०)' },
  allotment: { en: 'Gharkul Allotment Entry', mr: 'घरकुल वाटप नोंद' },
  mutation: { en: 'Ownership Mutation (Ferfar)', mr: 'मालकी हक्क फेरफार' },
  inspection: { en: 'Site Verification Inspection', mr: 'जागा व बांधकाम तपासणी' },
  completion: { en: 'Work Completion Certificate', mr: 'बांधकाम पूर्णत्व प्रमाणपत्र' },
  ownership_noc: { en: 'Housing NOC / Extract', mr: 'घरकुल / बांधकाम ना-हरकत' },
  verification: { en: 'Annual Register Verification', mr: 'वार्षिक नोंदवही पडताळणी' },
};

export const NAMUNA_A_STATUS_LABELS: Record<HousingNamunaAData['status'], BilingualText> = {
  issued: { en: 'Issued (30-Day Notice)', mr: 'निर्गमित (३० दिवस मुदत)' },
  served: { en: 'Served to Citizen', mr: 'बजावणी पूर्ण' },
  paid: { en: 'Dues Settled', mr: 'रक्कम भरणा पूर्ण' },
  warrant_stage: { en: 'Warrant Stage (Overdue)', mr: 'जप्ती अधिपत्र टप्पा' },
  cancelled: { en: 'Cancelled', mr: 'रद्द' },
};

export function pickText(text: BilingualText | undefined, isMr: boolean): string {
  if (!text) return '—';
  return (isMr ? text.mr || text.en : text.en || text.mr) || '—';
}

export function createEmptyAssessment(): HousingAssessmentValuation {
  return {
    landRate: 0,
    buildingRate: 0,
    constructionRate: 0,
    depreciationRate: 0.9,
    usageFactor: 1,
    capitalValue: 0,
    taxRatePaise: 1.3,
    buildingOrLandTax: 0,
    streetLightTax: 40,
    healthTax: 40,
    generalWaterTax: 120,
    specialWaterTax: 0,
    totalTax: 200,
    appealRemarks: '',
  };
}

export function sumAssessmentTax(a: HousingAssessmentValuation): number {
  return Number(
    (
      (Number(a.buildingOrLandTax) || 0) +
      (Number(a.streetLightTax) || 0) +
      (Number(a.healthTax) || 0) +
      (Number(a.generalWaterTax) || 0) +
      (Number(a.specialWaterTax) || 0)
    ).toFixed(2)
  );
}

export function createEmptyBillItems(assessment?: HousingAssessmentValuation): Namuna9BillItems {
  const houseCurr = Number(assessment?.buildingOrLandTax) || 0;
  const lightCurr = Number(assessment?.streetLightTax) || 0;
  const healthCurr = Number(assessment?.healthTax) || 0;
  const gWaterCurr = Number(assessment?.generalWaterTax) || 0;
  const sWaterCurr = Number(assessment?.specialWaterTax) || 0;
  const totalAmount = Number(
    (houseCurr + lightCurr + healthCurr + gWaterCurr + sWaterCurr).toFixed(2)
  );
  return {
    houseLand: { arrears: 0, current: houseCurr },
    streetLight: { arrears: 0, current: lightCurr },
    health: { arrears: 0, current: healthCurr },
    generalWater: { arrears: 0, current: gWaterCurr },
    specialWater: { arrears: 0, current: sWaterCurr },
    other: { label: '', arrears: 0, current: 0 },
    penalty5Percent: 0,
    totalAmount,
  };
}

export function sumBillItems(b: Namuna9BillItems): number {
  const sumPair = (p: { arrears: number; current: number }) =>
    (Number(p.arrears) || 0) + (Number(p.current) || 0);
  return Number(
    (
      sumPair(b.houseLand) +
      sumPair(b.streetLight) +
      sumPair(b.health) +
      sumPair(b.generalWater) +
      sumPair(b.specialWater) +
      sumPair(b.other) +
      (Number(b.penalty5Percent) || 0)
    ).toFixed(2)
  );
}

export function createEmptyReceiptItems(bill?: Namuna9BillItems): Namuna10ReceiptItems {
  const buildingTax = bill?.houseLand ? { ...bill.houseLand } : { arrears: 0, current: 0 };
  const streetLightTax = bill?.streetLight ? { ...bill.streetLight } : { arrears: 0, current: 0 };
  const healthTax = bill?.health ? { ...bill.health } : { arrears: 0, current: 0 };
  const base: Namuna10ReceiptItems = {
    buildingTax,
    streetLightTax,
    healthTax,
    discount5Percent: 0,
    noticeFee: 0,
    warrantFee: 0,
    penalty5Percent: Number(bill?.penalty5Percent) || 0,
    totalCollected: 0,
  };
  return { ...base, totalCollected: computeReceiptTotals(base).grandTotal };
}

export function computeReceiptTotals(r: Namuna10ReceiptItems) {
  const sumPair = (p: { arrears: number; current: number }) =>
    (Number(p.arrears) || 0) + (Number(p.current) || 0);
  const sub1To3 = sumPair(r.buildingTax) + sumPair(r.streetLightTax) + sumPair(r.healthTax);
  const afterDiscount = Math.max(0, sub1To3 - (Number(r.discount5Percent) || 0));
  const sub6To8 = afterDiscount + (Number(r.noticeFee) || 0) + (Number(r.warrantFee) || 0);
  const grandTotal = Number((sub6To8 + (Number(r.penalty5Percent) || 0)).toFixed(2));
  return { sub1To3, afterDiscount, sub6To8, grandTotal };
}

export function createEmptyPropertyForm(): HousingPropertyData {
  return {
    siteCode: '',
    srNo: 0,
    propertyNumber: '',
    wardNumber: 'Ward 1',
    roadOrStreetName: { en: '', mr: '' },
    surveyOrGatNo: '',
    ownerName: { en: '', mr: '' },
    fatherOrSpouseName: { en: '', mr: '' },
    occupierName: { en: '', mr: '' },
    propertyDescription: { en: '', mr: '' },
    mobile: '',
    category: 'residential',
    constructionType: 'pakka',
    usageType: 'self_occupied',
    lengthFt: 0,
    widthFt: 0,
    totalAreaSqFt: 0,
    totalAreaSqM: 0,
    builtUpSqFt: 0,
    floors: 1,
    constructionYear: '',
    assessmentPeriod: '2025-26 to 2028-29',
    assessment: createEmptyAssessment(),
    boundaries: { east: '', west: '', north: '', south: '' },
    gharkul: { isBeneficiary: false, schemeName: '', sanctionId: '', stage: 'none' },
    utilities: { hasWaterConnection: false, hasToilet: true, hasElectricity: true },
    status: 'verified',
    remarks: { en: '', mr: '' },
    photoUrl: '',
  };
}

export function createEmptyDemandForm(
  financialYear: string,
  property?: HousingPropertyData
): HousingDemandRecordData {
  return {
    siteCode: property?.siteCode || '',
    propertyId: property?._id || '',
    propertyNumber: property?.propertyNumber || '',
    wardNumber: property?.wardNumber || '',
    financialYear,
    registerSerialNo: '',
    billNumber: '',
    billDate: new Date().toISOString().split('T')[0],
    householdHead: property?.ownerName || { en: '', mr: '' },
    familyMembersCount: 4,
    occupancyStatus: 'occupied',
    housingCondition: property?.gharkul?.isBeneficiary ? 'new_gharkul' : 'good',
    allotmentReference: property?.gharkul?.sanctionId || '',
    waterSupplyConnected: property?.utilities?.hasWaterConnection || false,
    sanitationVerified: property?.utilities?.hasToilet ?? true,
    verificationStatus: 'verified',
    verifiedBy: '',
    billItems: createEmptyBillItems(property?.assessment),
    remarks: { en: '', mr: '' },
    taxDeferred: true,
  };
}

export function createEmptyLogForm(
  financialYear: string,
  property?: HousingPropertyData,
  bill?: HousingDemandRecordData
): HousingRegisterLogData {
  return {
    siteCode: property?.siteCode || bill?.siteCode || '',
    propertyId: property?._id || bill?.propertyId || '',
    propertyNumber: property?.propertyNumber || bill?.propertyNumber || '',
    wardNumber: property?.wardNumber || bill?.wardNumber || '',
    entryNumber: '',
    bookNumber: '1',
    receiptNumber: '',
    billNumber: bill?.billNumber || bill?.registerSerialNo || '',
    entryDate: new Date().toISOString().split('T')[0],
    financialYear,
    entryType: 'tax_receipt',
    applicantName: bill?.householdHead || property?.ownerName || { en: '', mr: '' },
    subject: {
      en: 'Property & Water Fee Receipt (Namuna 10)',
      mr: 'इमारत व इतर कर व फी पावती (नमुना १०)',
    },
    details: { en: '', mr: '' },
    receiptItems: createEmptyReceiptItems(bill?.billItems),
    amountInWords: { en: '', mr: '' },
    officerName: '',
    gramSabhaResolutionNo: '',
    attachmentUrl: '',
    status: 'issued',
  };
}

export function createEmptyNamunaAForm(
  financialYear: string,
  website: WebsiteData | null,
  property?: HousingPropertyData,
  bill?: HousingDemandRecordData
): HousingNamunaAData {
  const demandAmount = bill?.billItems?.totalAmount ?? property?.assessment?.totalTax ?? 0;
  const noticeFeeRupees = 12;
  const villageEn = website?.name?.replace(/^Gram Panchayat\s+/i, '') || '';
  const villageMr = website?.marathiName?.replace(/^ग्रामपंचायत\s*/i, '') || villageEn;

  return {
    siteCode: property?.siteCode || bill?.siteCode || '',
    propertyId: property?._id || bill?.propertyId || '',
    propertyNumber: property?.propertyNumber || bill?.propertyNumber || '',
    wardNumber: property?.wardNumber || bill?.wardNumber || '',
    billNumber: bill?.billNumber || bill?.registerSerialNo || '',
    noticeNumber: '',
    noticeDate: new Date().toISOString().split('T')[0],
    financialYear,
    recipientName: bill?.householdHead || property?.ownerName || { en: '', mr: '' },
    villageName: { en: villageEn, mr: villageMr },
    taxOrDuesDescription: { en: 'House, Street Light & Water', mr: 'घर, विज, पाणी' },
    againstDepartment: { en: 'Tax Assessment', mr: 'टॅक्स' },
    periodStart: '2025-04-01',
    periodEnd: '2026-03-31',
    periodYearsLabel: '1 Year / १ वर्ष',
    demandAmount,
    noticeFeeRupees,
    noticeFeePaise: 0,
    totalPayable: Number((demandAmount + noticeFeeRupees).toFixed(2)),
    dueDays: 30,
    orderPlace: villageMr || villageEn,
    officerTitle: 'ग्रामपंचायत अधिकारी',
    status: 'issued',
    remarks: { en: '', mr: '' },
  };
}

export function formatIndianDate(iso?: string): string {
  if (!iso) return '___/___/_____';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function downloadCsvWithBom(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) =>
    `"${String(val ?? '').replaceAll('"', '""')}"`;
  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ];
  const blob = new Blob([`\uFEFF${lines.join('\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
