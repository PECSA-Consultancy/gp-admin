'use client';

import React, { useState } from 'react';
import { Home, FileText, ClipboardCheck, ChevronDown, ChevronUp } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { BilingualField } from '@/components/ui/BilingualField';
import { MediaUploadField } from '@/components/ui/MediaUploadField';
import { ModalDialog, ModalFooter } from '@/components/ui/ModalDialog';
import { FIELD_CONTROL_CLASS } from '@/components/ui/AdminPrimitives';
import type {
  GharkulStage,
  HousingAssessmentValuation,
  HousingConstructionType,
  HousingDemandRecordData,
  HousingPropertyCategory,
  HousingPropertyData,
  HousingRegisterLogData,
  HousingUsageType,
  Namuna10EntryType,
  Namuna10ReceiptItems,
  Namuna9BillItems,
} from '@/types';
import {
  CONDITION_LABELS,
  CONSTRUCTION_TYPE_LABELS,
  FINANCIAL_YEARS,
  GHARKUL_SCHEMES,
  GHARKUL_STAGE_LABELS,
  NAMUNA10_TYPE_LABELS,
  OCCUPANCY_LABELS,
  PROPERTY_CATEGORY_LABELS,
  USAGE_TYPE_LABELS,
  computeReceiptTotals,
  createEmptyAssessment,
  createEmptyBillItems,
  createEmptyReceiptItems,
  pickText,
  sumAssessmentTax,
  sumBillItems,
} from './housingConstants';

/* =========================================================================
   1. Namuna 8 — Property & Assessment Master Modal
   ========================================================================= */
export function PropertyModal({
  open,
  onClose,
  formData,
  setFormData,
  onSubmit,
  saving,
  errorMsg,
  isEditing,
  siteCode,
}: {
  open: boolean;
  onClose: () => void;
  formData: HousingPropertyData;
  setFormData: React.Dispatch<React.SetStateAction<HousingPropertyData>>;
  onSubmit: (e: React.FormEvent) => void;
  saving: boolean;
  errorMsg: string | null;
  isEditing: boolean;
  siteCode: string;
}) {
  const { tr, isMr } = useAdmin();
  const [showAssessment, setShowAssessment] = useState(
    Boolean(formData.assessment && Number(formData.assessment.totalTax) > 0)
  );

  const assessment = formData.assessment || createEmptyAssessment();

  const updateAssessment = (patch: Partial<HousingAssessmentValuation>) => {
    setFormData((prev) => {
      const merged = { ...(prev.assessment || createEmptyAssessment()), ...patch };
      return {
        ...prev,
        assessment: { ...merged, totalTax: sumAssessmentTax(merged) },
      };
    });
  };

  const updateDimensions = (len: number, wid: number) => {
    const safeLen = Math.max(0, len);
    const safeWid = Math.max(0, wid);
    const sqFt =
      safeLen > 0 && safeWid > 0 ? Number((safeLen * safeWid).toFixed(2)) : formData.totalAreaSqFt;
    const sqM = Number((sqFt * 0.092903).toFixed(2));
    setFormData((prev) => ({
      ...prev,
      lengthFt: safeLen,
      widthFt: safeWid,
      totalAreaSqFt: sqFt,
      totalAreaSqM: sqM,
    }));
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      busy={saving}
      maxWidthClass="max-w-3xl"
      icon={<Home className="w-5 h-5 text-blue-600 shrink-0" />}
      title={
        isEditing
          ? tr('Edit Namuna 8 Property Record', 'नमुना ८ मालमत्ता नोंद संपादित करा')
          : tr('Add Namuna 8 House / Property', 'नवीन नमुना ८ घर / मालमत्ता जोडा')
      }
    >
      <form onSubmit={onSubmit} className="space-y-4 mt-4">
        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Sr. No. (Col 1)', 'अ. क्र. (१)')}
            </label>
            <input
              type="number"
              min={0}
              value={formData.srNo || ''}
              onChange={(e) => setFormData({ ...formData, srNo: Number(e.target.value) || 0 })}
              placeholder="e.g. 5"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('House / Property No. *', 'मालमत्ता क्र. (४) *')}
            </label>
            <input
              type="text"
              required
              value={formData.propertyNumber}
              onChange={(e) => setFormData({ ...formData, propertyNumber: e.target.value })}
              placeholder="e.g. 101"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Ward No. *', 'प्रभाग क्र. *')}
            </label>
            <input
              type="text"
              required
              value={formData.wardNumber}
              onChange={(e) => setFormData({ ...formData, wardNumber: e.target.value })}
              placeholder="e.g. Ward 1"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('City Survey / Gat No.', 'सीटी सर्व्हे / गट नं. (३)')}
            </label>
            <input
              type="text"
              value={formData.surveyOrGatNo}
              onChange={(e) => setFormData({ ...formData, surveyOrGatNo: e.target.value })}
              placeholder="e.g. Gat 42"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BilingualField
            value={formData.roadOrStreetName}
            onChange={(next) => setFormData((prev) => ({ ...prev, roadOrStreetName: next }))}
            enLabel="Road / Street Name (Col 2)"
            mrLabel="रस्त्याचे नाव (कॉलम २)"
            enPlaceholder="e.g. Main Village Road"
            mrPlaceholder="उदा. टेवेपार मुख्य रस्ता"
          />
          <BilingualField
            value={formData.propertyDescription}
            onChange={(next) => setFormData((prev) => ({ ...prev, propertyDescription: next }))}
            enLabel="Property Description (Col 7)"
            mrLabel="मालमत्तेचे वर्णन (कॉलम ७)"
            enPlaceholder="e.g. RCC Type House"
            mrPlaceholder="उदा. आर.सी.सी. पद्धतीचे घर"
          />
        </div>

        <BilingualField
          requiredEn={!isMr}
          requiredMr={isMr}
          value={formData.ownerName}
          onChange={(next) => setFormData((prev) => ({ ...prev, ownerName: next }))}
          enLabel="Owner Full Name (Col 5)"
          mrLabel="मालकाचे पूर्ण नाव (कॉलम ५)"
          enPlaceholder="e.g. Kawadu Narayan Jambhulkar"
          mrPlaceholder="उदा. श्री. कवडू नारायण जांभूळकर"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BilingualField
            value={formData.fatherOrSpouseName}
            onChange={(next) => setFormData((prev) => ({ ...prev, fatherOrSpouseName: next }))}
            enLabel="Father / Spouse Name"
            mrLabel="वडिलांचे / पतीचे नाव"
            enPlaceholder="Optional"
            mrPlaceholder="ऐच्छिक"
          />
          <BilingualField
            value={formData.occupierName}
            onChange={(next) => setFormData((prev) => ({ ...prev, occupierName: next }))}
            enLabel="Occupier Name (Col 6)"
            mrLabel="भोगवटादाराचे नाव (कॉलम ६)"
            enPlaceholder="Self / Tenant"
            mrPlaceholder="उदा. स्वतः"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Category', 'प्रकार')}
            </label>
            <select
              value={formData.category}
              onChange={(e) => {
                const cat = e.target.value as HousingPropertyCategory;
                setFormData((prev) => ({
                  ...prev,
                  category: cat,
                  gharkul:
                    cat === 'gharkul'
                      ? {
                          ...prev.gharkul,
                          isBeneficiary: true,
                          stage: prev.gharkul.stage === 'none' ? 'sanctioned' : prev.gharkul.stage,
                        }
                      : prev.gharkul,
                }));
              }}
              className={FIELD_CONTROL_CLASS}
            >
              {(Object.keys(PROPERTY_CATEGORY_LABELS) as HousingPropertyCategory[]).map((k) => (
                <option key={k} value={k}>
                  {pickText(PROPERTY_CATEGORY_LABELS[k], isMr)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Construction', 'बांधकाम')}
            </label>
            <select
              value={formData.constructionType}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  constructionType: e.target.value as HousingConstructionType,
                })
              }
              className={FIELD_CONTROL_CLASS}
            >
              {(Object.keys(CONSTRUCTION_TYPE_LABELS) as HousingConstructionType[]).map((k) => (
                <option key={k} value={k}>
                  {pickText(CONSTRUCTION_TYPE_LABELS[k], isMr)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Usage', 'वापर')}
            </label>
            <select
              value={formData.usageType}
              onChange={(e) =>
                setFormData({ ...formData, usageType: e.target.value as HousingUsageType })
              }
              className={FIELD_CONTROL_CLASS}
            >
              {(Object.keys(USAGE_TYPE_LABELS) as HousingUsageType[]).map((k) => (
                <option key={k} value={k}>
                  {pickText(USAGE_TYPE_LABELS[k], isMr)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Built Year (Col 8)', 'बांधकाम वर्ष (८)')}
            </label>
            <input
              type="text"
              value={formData.constructionYear || ''}
              onChange={(e) => setFormData({ ...formData, constructionYear: e.target.value })}
              placeholder="e.g. 2016 or 10 yrs"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Mobile No.', 'मोबाईल क्र.')}
            </label>
            <input
              type="text"
              value={formData.mobile || ''}
              onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
              placeholder="10-digit"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
        </div>

        {/* Geometry & Dimensions */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
            {tr('Area & Dimensions (Columns 9–11)', 'मोजमाप व क्षेत्रफळ (कॉलम ९–११)')}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {tr('Length (ft)', 'लांबी (फूट)')}
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={formData.lengthFt || ''}
                onChange={(e) => updateDimensions(Number(e.target.value), formData.widthFt || 0)}
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {tr('Width (ft)', 'रुंदी (फूट)')}
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={formData.widthFt || ''}
                onChange={(e) => updateDimensions(formData.lengthFt || 0, Number(e.target.value))}
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {tr('Total Sq.Ft', 'एकूण चौ.फूट')}
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={formData.totalAreaSqFt || ''}
                onChange={(e) => {
                  const sqFt = Math.max(0, Number(e.target.value));
                  setFormData({
                    ...formData,
                    totalAreaSqFt: sqFt,
                    totalAreaSqM: Number((sqFt * 0.092903).toFixed(2)),
                  });
                }}
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {tr('Total Sq.M', 'एकूण चौ.मी.')}
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={formData.totalAreaSqM || ''}
                onChange={(e) =>
                  setFormData({ ...formData, totalAreaSqM: Math.max(0, Number(e.target.value)) })
                }
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {tr('Built-up Sq.Ft', 'बांधकाम चौ.फूट')}
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={formData.builtUpSqFt || ''}
                onChange={(e) =>
                  setFormData({ ...formData, builtUpSqFt: Math.max(0, Number(e.target.value)) })
                }
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {tr('Floors', 'मजले')}
              </label>
              <input
                type="number"
                min={0}
                max={10}
                value={formData.floors}
                onChange={(e) =>
                  setFormData({ ...formData, floors: Math.max(0, Number(e.target.value)) })
                }
                className={FIELD_CONTROL_CLASS}
              />
            </div>
          </div>
        </div>

        {/* Collapsible Assessment & Tax Ledger Columns (12-24) */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowAssessment((v) => !v)}
            className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-extrabold text-emerald-900 cursor-pointer"
          >
            <span>
              {tr(
                `Namuna 8 Columns 12–24: Valuation & Annual Tax Schedule (Optional — Total ₹${
                  assessment.totalTax || 0
                })`,
                `नमुना ८ कॉलम १२–२४: भांडवली मूल्य व कर आकारणी तक्ता (ऐच्छिक — एकूण ₹${
                  assessment.totalTax || 0
                })`
              )}
            </span>
            {showAssessment ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showAssessment && (
            <div className="p-3.5 pt-1 space-y-3 border-t border-emerald-200 bg-white">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {tr('Land Rate (Col 12)', 'जमीन दर (१२)')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={assessment.landRate || ''}
                    onChange={(e) => updateAssessment({ landRate: Number(e.target.value) })}
                    className={FIELD_CONTROL_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {tr('Building Rate (Col 13)', 'इमारत दर (१३)')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={assessment.buildingRate || ''}
                    onChange={(e) => updateAssessment({ buildingRate: Number(e.target.value) })}
                    className={FIELD_CONTROL_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {tr('Depreciation (Col 15)', 'घसारा दर (१५)')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={assessment.depreciationRate ?? 0.9}
                    onChange={(e) =>
                      updateAssessment({ depreciationRate: Number(e.target.value) })
                    }
                    className={FIELD_CONTROL_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {tr('Capital Value ₹ (Col 17)', 'भांडवली मूल्य ₹ (१७)')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={assessment.capitalValue || ''}
                    onChange={(e) => updateAssessment({ capitalValue: Number(e.target.value) })}
                    className={FIELD_CONTROL_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {tr('House/Land (19)', 'इमारत/जमीन (१९)')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={assessment.buildingOrLandTax || ''}
                    onChange={(e) =>
                      updateAssessment({ buildingOrLandTax: Number(e.target.value) })
                    }
                    className={FIELD_CONTROL_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {tr('Street Light (20)', 'दिवाबत्ती (२०)')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={assessment.streetLightTax || ''}
                    onChange={(e) => updateAssessment({ streetLightTax: Number(e.target.value) })}
                    className={FIELD_CONTROL_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {tr('Health (21)', 'आरोग्य (२१)')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={assessment.healthTax || ''}
                    onChange={(e) => updateAssessment({ healthTax: Number(e.target.value) })}
                    className={FIELD_CONTROL_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {tr('Gen Water (22)', 'सा. पाणीपट्टी (२२)')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={assessment.generalWaterTax || ''}
                    onChange={(e) =>
                      updateAssessment({ generalWaterTax: Number(e.target.value) })
                    }
                    className={FIELD_CONTROL_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {tr('Spl Water (23)', 'वि. पाणीपट्टी (२३)')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={assessment.specialWaterTax || ''}
                    onChange={(e) =>
                      updateAssessment({ specialWaterTax: Number(e.target.value) })
                    }
                    className={FIELD_CONTROL_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-800 mb-1">
                    {tr('Total ₹ (24)', 'एकूण ₹ (२४)')}
                  </label>
                  <input
                    type="number"
                    readOnly
                    value={assessment.totalTax || 0}
                    className={`${FIELD_CONTROL_CLASS} font-extrabold bg-emerald-50`}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Four Boundaries (Chatusima) */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
          <div className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
            {tr('Four Boundaries (Chatusima)', 'चतुःसीमा तपशील')}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {(['east', 'west', 'north', 'south'] as const).map((dir) => (
              <div key={dir}>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1 capitalize">
                  {dir === 'east'
                    ? tr('East', 'पूर्व')
                    : dir === 'west'
                    ? tr('West', 'पश्चिम')
                    : dir === 'north'
                    ? tr('North', 'उत्तर')
                    : tr('South', 'दक्षिण')}
                </label>
                <input
                  type="text"
                  value={formData.boundaries?.[dir] || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      boundaries: { ...formData.boundaries, [dir]: e.target.value },
                    })
                  }
                  placeholder={tr('Road / House No.', 'रस्ता / घर क्र.')}
                  className={FIELD_CONTROL_CLASS}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Gharkul Beneficiary Section */}
        <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200 space-y-3">
          <label className="flex items-center gap-2 text-xs font-extrabold text-blue-900 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.gharkul?.isBeneficiary || false}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  gharkul: {
                    ...formData.gharkul,
                    isBeneficiary: e.target.checked,
                    stage:
                      e.target.checked && formData.gharkul.stage === 'none'
                        ? 'sanctioned'
                        : formData.gharkul.stage,
                  },
                })
              }
              className="rounded text-blue-600 focus:ring-blue-600"
            />
            <span>{tr('Gharkul Housing Scheme Beneficiary', 'घरकुल योजना लाभार्थी मालमत्ता')}</span>
          </label>
          {formData.gharkul?.isBeneficiary && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  {tr('Gharkul Scheme', 'घरकुल योजना')}
                </label>
                <select
                  value={formData.gharkul.schemeName}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      gharkul: { ...formData.gharkul, schemeName: e.target.value },
                    })
                  }
                  className={FIELD_CONTROL_CLASS}
                >
                  <option value="">{tr('Select Scheme', 'योजना निवडा')}</option>
                  {GHARKUL_SCHEMES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  {tr('Sanction / Beneficiary ID', 'मंजुरी / लाभार्थी आयडी')}
                </label>
                <input
                  type="text"
                  value={formData.gharkul.sanctionId || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      gharkul: { ...formData.gharkul, sanctionId: e.target.value },
                    })
                  }
                  placeholder="e.g. MH-PMAY-2026-88"
                  className={FIELD_CONTROL_CLASS}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  {tr('Construction Stage', 'बांधकाम टप्पा')}
                </label>
                <select
                  value={formData.gharkul.stage}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      gharkul: { ...formData.gharkul, stage: e.target.value as GharkulStage },
                    })
                  }
                  className={FIELD_CONTROL_CLASS}
                >
                  {(Object.keys(GHARKUL_STAGE_LABELS) as GharkulStage[]).map((st) => (
                    <option key={st} value={st}>
                      {pickText(GHARKUL_STAGE_LABELS[st], isMr)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Utilities + Status + Photo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
          <div className="space-y-2.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              {tr('Utilities & Verification Status', 'सुविधा व पडताळणी स्थिती')}
            </label>
            <div className="flex flex-wrap gap-3 text-xs font-medium text-slate-700">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.utilities?.hasWaterConnection || false}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      utilities: { ...formData.utilities, hasWaterConnection: e.target.checked },
                    })
                  }
                />
                <span>{tr('Water Tap', 'नळ जोडणी')}</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.utilities?.hasToilet ?? true}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      utilities: { ...formData.utilities, hasToilet: e.target.checked },
                    })
                  }
                />
                <span>{tr('Toilet', 'शौचालय')}</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.utilities?.hasElectricity ?? true}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      utilities: { ...formData.utilities, hasElectricity: e.target.checked },
                    })
                  }
                />
                <span>{tr('Electricity', 'वीज')}</span>
              </label>
            </div>
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  status: e.target.value as HousingPropertyData['status'],
                })
              }
              className={FIELD_CONTROL_CLASS}
            >
              <option value="verified">{tr('Verified in Namuna 8', 'नमुना ८ मध्ये सत्यापित')}</option>
              <option value="draft">{tr('Draft Survey', 'मसुदा सर्वेक्षण')}</option>
              <option value="disputed">{tr('Disputed / Under Review', 'वादाधीन / तपासणी सुरू')}</option>
              <option value="archived">{tr('Archived', 'संग्रहित')}</option>
            </select>
          </div>

          <MediaUploadField
            label={tr('House Geo-Tag Photo (Optional)', 'घराचा फोटो (ऐच्छिक)')}
            value={formData.photoUrl || ''}
            onChange={(nextUrl) => setFormData({ ...formData, photoUrl: nextUrl })}
            siteCode={siteCode}
            previewMode="banner"
            uploadOnly
            uploadLabelEn="Upload House Photo"
            uploadLabelMr="घराचा फोटो अपलोड"
          />
        </div>

        <BilingualField
          value={formData.remarks || { en: '', mr: '' }}
          onChange={(next) => setFormData((prev) => ({ ...prev, remarks: next }))}
          enLabel="Remarks / Appeal Ref (Col 31)"
          mrLabel="शेरा व आदेश संदर्भ (कॉलम ३१)"
          enPlaceholder="Optional register notes"
          mrPlaceholder="नोंदवहीतील विशेष शेरा"
        />

        <ModalFooter
          onCancel={onClose}
          saving={saving}
          submitLabel={tr('Save Namuna 8 Record', 'नमुना ८ नोंद जतन करा')}
        />
      </form>
    </ModalDialog>
  );
}

/* =========================================================================
   2. Namuna 9(Ka) — Demand Bill & Annual Housing Modal
   ========================================================================= */
export function DemandModal({
  open,
  onClose,
  formData,
  setFormData,
  properties,
  onSubmit,
  saving,
  errorMsg,
  isEditing,
}: {
  open: boolean;
  onClose: () => void;
  formData: HousingDemandRecordData;
  setFormData: React.Dispatch<React.SetStateAction<HousingDemandRecordData>>;
  properties: HousingPropertyData[];
  onSubmit: (e: React.FormEvent) => void;
  saving: boolean;
  errorMsg: string | null;
  isEditing: boolean;
}) {
  const { tr, isMr } = useAdmin();
  const billItems = formData.billItems || createEmptyBillItems();

  const updateBillPair = (
    key: 'houseLand' | 'streetLight' | 'health' | 'generalWater' | 'specialWater' | 'other',
    field: 'arrears' | 'current',
    val: number
  ) => {
    setFormData((prev) => {
      const currentBill = prev.billItems || createEmptyBillItems();
      const updated: Namuna9BillItems = {
        ...currentBill,
        [key]: { ...currentBill[key], [field]: Math.max(0, val) },
      };
      updated.totalAmount = sumBillItems(updated);
      return { ...prev, billItems: updated };
    });
  };

  const handlePropertySelect = (propId: string) => {
    const found = properties.find((p) => p._id === propId);
    if (!found) return;
    setFormData((prev) => ({
      ...prev,
      propertyId: String(found._id || ''),
      propertyNumber: found.propertyNumber,
      wardNumber: found.wardNumber,
      householdHead:
        prev.householdHead?.en || prev.householdHead?.mr ? prev.householdHead : found.ownerName,
      waterSupplyConnected: found.utilities?.hasWaterConnection ?? prev.waterSupplyConnected,
      sanitationVerified: found.utilities?.hasToilet ?? prev.sanitationVerified,
      billItems: found.assessment ? createEmptyBillItems(found.assessment) : prev.billItems,
    }));
  };

  const billRows: {
    key: 'houseLand' | 'streetLight' | 'health' | 'generalWater' | 'specialWater' | 'other';
    label: string;
  }[] = [
    { key: 'houseLand', label: tr('House / Land Tax', 'घर / जमीन कर') },
    { key: 'streetLight', label: tr('Street Light Tax', 'दिवाबत्ती कर') },
    { key: 'health', label: tr('Health / Sanitation', 'आरोग्य कर') },
    { key: 'generalWater', label: tr('General Water Tax', 'सामान्य पाणी कर') },
    { key: 'specialWater', label: tr('Special Water Tax', 'विशेष पाणी कर') },
    { key: 'other', label: tr('Other Tax', 'इतर कर') },
  ];

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      busy={saving}
      maxWidthClass="max-w-3xl"
      icon={<FileText className="w-5 h-5 text-emerald-600 shrink-0" />}
      title={
        isEditing
          ? tr('Edit Namuna 9(Ka) Demand Bill', 'नमुना ९(क) मागणी बिल संपादित करा')
          : tr('Create Namuna 9(Ka) Demand Bill', 'नवीन नमुना ९(क) करांची मागणी बिल')
      }
    >
      <form onSubmit={onSubmit} className="space-y-4 mt-4">
        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Linked Namuna 8 House *', 'संलग्न नमुना ८ घर क्र. *')}
            </label>
            <select
              required
              value={formData.propertyId}
              onChange={(e) => handlePropertySelect(e.target.value)}
              className={FIELD_CONTROL_CLASS}
            >
              <option value="">{tr('Select house...', 'मालमत्ता निवडा...')}</option>
              {properties.map((p) => (
                <option key={p._id} value={p._id}>
                  #{p.propertyNumber} ({p.wardNumber}) — {pickText(p.ownerName, isMr)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Bill No.', 'बिल क्र.')}
            </label>
            <input
              type="text"
              value={formData.billNumber || ''}
              onChange={(e) => setFormData({ ...formData, billNumber: e.target.value })}
              placeholder="e.g. 1"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Financial Year *', 'सन (आर्थिक वर्ष) *')}
            </label>
            <select
              value={formData.financialYear}
              onChange={(e) => setFormData({ ...formData, financialYear: e.target.value })}
              className={FIELD_CONTROL_CLASS}
            >
              {FINANCIAL_YEARS.map((fy) => (
                <option key={fy} value={fy}>
                  {fy}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Bill Date', 'दिनांक')}
            </label>
            <input
              type="date"
              value={formData.billDate || ''}
              onChange={(e) => setFormData({ ...formData, billDate: e.target.value })}
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Register Serial No.', 'नोंदवही अनुक्रमांक')}
            </label>
            <input
              type="text"
              value={formData.registerSerialNo}
              onChange={(e) => setFormData({ ...formData, registerSerialNo: e.target.value })}
              placeholder="Auto if blank"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Family Members', 'कुटुंब सदस्य')}
            </label>
            <input
              type="number"
              min={1}
              value={formData.familyMembersCount}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  familyMembersCount: Math.max(1, Number(e.target.value)),
                })
              }
              className={FIELD_CONTROL_CLASS}
            />
          </div>
        </div>

        <BilingualField
          value={formData.householdHead}
          onChange={(next) => setFormData((prev) => ({ ...prev, householdHead: next }))}
          enLabel="Shri / Smt (Name)"
          mrLabel="श्री. / श्रीमती (नाव)"
          enPlaceholder="Defaults to Namuna 8 owner"
          mrPlaceholder="निवडलेल्या घर मालकाचे नाव"
        />

        {/* Namuna 9(Ka) Tax Demand Bill Table */}
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-100 px-3.5 py-2 flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-800">
              {tr(
                'Namuna 9(Ka) Demand Bill Lines (Optional / Auto-Summed)',
                'नमुना ९(क) करांची मागणी तक्ता (थकबाकी + चालू)'
              )}
            </span>
            <span className="text-xs font-extrabold text-emerald-700">
              {tr('Total', 'एकूण')}: ₹{billItems.totalAmount || 0}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                  <th className="py-1.5 px-3 text-left">{tr('Tax Head', 'कराचे नाव')}</th>
                  <th className="py-1.5 px-2 text-right">{tr('Arrears ₹', 'थकबाकी ₹')}</th>
                  <th className="py-1.5 px-2 text-right">{tr('Current ₹', 'चालू ₹')}</th>
                  <th className="py-1.5 px-3 text-right">{tr('Total ₹', 'एकूण ₹')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {billRows.map((row) => {
                  const p = billItems[row.key];
                  return (
                    <tr key={row.key}>
                      <td className="py-1.5 px-3 font-semibold text-slate-700">{row.label}</td>
                      <td className="py-1 px-2 text-right">
                        <input
                          type="number"
                          min={0}
                          value={p.arrears || ''}
                          onChange={(e) =>
                            updateBillPair(row.key, 'arrears', Number(e.target.value))
                          }
                          className="w-24 text-right p-1 bg-slate-50 border border-slate-200 rounded text-xs"
                        />
                      </td>
                      <td className="py-1 px-2 text-right">
                        <input
                          type="number"
                          min={0}
                          value={p.current || ''}
                          onChange={(e) =>
                            updateBillPair(row.key, 'current', Number(e.target.value))
                          }
                          className="w-24 text-right p-1 bg-slate-50 border border-slate-200 rounded text-xs"
                        />
                      </td>
                      <td className="py-1.5 px-3 text-right font-bold text-slate-900">
                        {(Number(p.arrears) || 0) + (Number(p.current) || 0)}
                      </td>
                    </tr>
                  );
                })}
                <tr>
                  <td className="py-1.5 px-3 font-semibold text-slate-700">
                    {tr('5% Penalty (After 31 March)', '५% दंड')}
                  </td>
                  <td className="py-1.5 px-2 text-right text-slate-400">—</td>
                  <td className="py-1 px-2 text-right">
                    <input
                      type="number"
                      min={0}
                      value={billItems.penalty5Percent || ''}
                      onChange={(e) =>
                        setFormData((prev) => {
                          const cur = prev.billItems || createEmptyBillItems();
                          const next = { ...cur, penalty5Percent: Math.max(0, Number(e.target.value)) };
                          next.totalAmount = sumBillItems(next);
                          return { ...prev, billItems: next };
                        })
                      }
                      className="w-24 text-right p-1 bg-slate-50 border border-slate-200 rounded text-xs"
                    />
                  </td>
                  <td className="py-1.5 px-3 text-right font-bold text-slate-900">
                    {billItems.penalty5Percent || 0}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Occupancy', 'रहिवास स्थिती')}
            </label>
            <select
              value={formData.occupancyStatus}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  occupancyStatus: e.target.value as HousingDemandRecordData['occupancyStatus'],
                })
              }
              className={FIELD_CONTROL_CLASS}
            >
              {(Object.keys(OCCUPANCY_LABELS) as HousingDemandRecordData['occupancyStatus'][]).map(
                (k) => (
                  <option key={k} value={k}>
                    {pickText(OCCUPANCY_LABELS[k], isMr)}
                  </option>
                )
              )}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Housing Condition', 'घराची स्थिती')}
            </label>
            <select
              value={formData.housingCondition}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  housingCondition: e.target.value as HousingDemandRecordData['housingCondition'],
                })
              }
              className={FIELD_CONTROL_CLASS}
            >
              {(Object.keys(CONDITION_LABELS) as HousingDemandRecordData['housingCondition'][]).map(
                (k) => (
                  <option key={k} value={k}>
                    {pickText(CONDITION_LABELS[k], isMr)}
                  </option>
                )
              )}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Verification Status', 'पडताळणी स्थिती')}
            </label>
            <select
              value={formData.verificationStatus}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  verificationStatus: e.target
                    .value as HousingDemandRecordData['verificationStatus'],
                })
              }
              className={FIELD_CONTROL_CLASS}
            >
              <option value="verified">{tr('Verified / Issued', 'सत्यापित / निर्गमित')}</option>
              <option value="pending">{tr('Pending', 'प्रलंबित')}</option>
              <option value="flagged">{tr('Needs Action', 'कार्यवाही बाकी')}</option>
            </select>
          </div>
        </div>

        <BilingualField
          value={formData.remarks || { en: '', mr: '' }}
          onChange={(next) => setFormData((prev) => ({ ...prev, remarks: next }))}
          enLabel="Remarks (English)"
          mrLabel="शेरा (मराठी)"
          enPlaceholder="Optional remarks"
          mrPlaceholder="ऐच्छिक शेरा"
        />

        <ModalFooter
          onCancel={onClose}
          saving={saving}
          submitLabel={tr('Save Namuna 9(Ka) Bill', 'नमुना ९(क) बिल जतन करा')}
        />
      </form>
    </ModalDialog>
  );
}

/* =========================================================================
   3. Namuna 10 — Official Receipt (1–11) & Housing Log Modal
   ========================================================================= */
export function RegisterLogModal({
  open,
  onClose,
  formData,
  setFormData,
  properties,
  onSubmit,
  saving,
  errorMsg,
  isEditing,
  siteCode,
}: {
  open: boolean;
  onClose: () => void;
  formData: HousingRegisterLogData;
  setFormData: React.Dispatch<React.SetStateAction<HousingRegisterLogData>>;
  properties: HousingPropertyData[];
  onSubmit: (e: React.FormEvent) => void;
  saving: boolean;
  errorMsg: string | null;
  isEditing: boolean;
  siteCode: string;
}) {
  const { tr, isMr } = useAdmin();
  const receiptItems = formData.receiptItems || createEmptyReceiptItems();
  const receiptTotals = computeReceiptTotals(receiptItems);
  const isTaxReceipt = formData.entryType === 'tax_receipt';

  const updateReceiptPair = (
    key: 'buildingTax' | 'streetLightTax' | 'healthTax',
    field: 'arrears' | 'current',
    val: number
  ) => {
    setFormData((prev) => {
      const cur = prev.receiptItems || createEmptyReceiptItems();
      const next: Namuna10ReceiptItems = {
        ...cur,
        [key]: { ...cur[key], [field]: Math.max(0, val) },
      };
      next.totalCollected = computeReceiptTotals(next).grandTotal;
      return { ...prev, receiptItems: next };
    });
  };

  const updateReceiptScalar = (
    key: 'discount5Percent' | 'noticeFee' | 'warrantFee' | 'penalty5Percent',
    val: number
  ) => {
    setFormData((prev) => {
      const cur = prev.receiptItems || createEmptyReceiptItems();
      const next: Namuna10ReceiptItems = {
        ...cur,
        [key]: Math.max(0, val),
      };
      next.totalCollected = computeReceiptTotals(next).grandTotal;
      return { ...prev, receiptItems: next };
    });
  };

  const handlePropertySelect = (propId: string) => {
    const found = properties.find((p) => p._id === propId);
    if (!found) return;
    setFormData((prev) => ({
      ...prev,
      propertyId: String(found._id || ''),
      propertyNumber: found.propertyNumber,
      wardNumber: found.wardNumber,
      applicantName:
        prev.applicantName?.en || prev.applicantName?.mr ? prev.applicantName : found.ownerName,
    }));
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      busy={saving}
      maxWidthClass="max-w-3xl"
      icon={<ClipboardCheck className="w-5 h-5 text-amber-600 shrink-0" />}
      title={
        isEditing
          ? tr('Edit Namuna 10 Receipt / Log', 'नमुना १० पावती / नोंद संपादित करा')
          : tr('Create Namuna 10 Receipt / Entry', 'नवीन नमुना १० पावती / नोंद जोडा')
      }
    >
      <form onSubmit={onSubmit} className="space-y-4 mt-4">
        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Linked Namuna 8 House *', 'संलग्न नमुना ८ घर क्र. *')}
            </label>
            <select
              required
              value={formData.propertyId}
              onChange={(e) => handlePropertySelect(e.target.value)}
              className={FIELD_CONTROL_CLASS}
            >
              <option value="">{tr('Select house...', 'मालमत्ता निवडा...')}</option>
              {properties.map((p) => (
                <option key={p._id} value={p._id}>
                  #{p.propertyNumber} ({p.wardNumber}) — {pickText(p.ownerName, isMr)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Entry Type', 'नोंद प्रकार')}
            </label>
            <select
              value={formData.entryType}
              onChange={(e) =>
                setFormData({ ...formData, entryType: e.target.value as Namuna10EntryType })
              }
              className={FIELD_CONTROL_CLASS}
            >
              {(Object.keys(NAMUNA10_TYPE_LABELS) as Namuna10EntryType[]).map((k) => (
                <option key={k} value={k}>
                  {pickText(NAMUNA10_TYPE_LABELS[k], isMr)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Book No.', 'पुस्तक क्र.')}
            </label>
            <input
              type="text"
              value={formData.bookNumber || ''}
              onChange={(e) => setFormData({ ...formData, bookNumber: e.target.value })}
              placeholder="e.g. 1"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Receipt No.', 'पावती क्र.')}
            </label>
            <input
              type="text"
              value={formData.receiptNumber || ''}
              onChange={(e) => setFormData({ ...formData, receiptNumber: e.target.value })}
              placeholder="e.g. 1"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Ref Bill No.', 'बिल क्र.')}
            </label>
            <input
              type="text"
              value={formData.billNumber || ''}
              onChange={(e) => setFormData({ ...formData, billNumber: e.target.value })}
              placeholder="Optional"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Date *', 'दिनांक *')}
            </label>
            <input
              type="date"
              required
              value={formData.entryDate}
              onChange={(e) => setFormData({ ...formData, entryDate: e.target.value })}
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('FY Year', 'सन')}
            </label>
            <select
              value={formData.financialYear}
              onChange={(e) => setFormData({ ...formData, financialYear: e.target.value })}
              className={FIELD_CONTROL_CLASS}
            >
              {FINANCIAL_YEARS.map((fy) => (
                <option key={fy} value={fy}>
                  {fy}
                </option>
              ))}
            </select>
          </div>
        </div>

        <BilingualField
          value={formData.applicantName}
          onChange={(next) => setFormData((prev) => ({ ...prev, applicantName: next }))}
          enLabel="Shri / Smt (Payer / Applicant)"
          mrLabel="श्री. / श्रीमती (नाव)"
          enPlaceholder="Payer or applicant name"
          mrPlaceholder="कर भरणारा / अर्जदार नाव"
        />

        {isTaxReceipt && (
          <div className="rounded-xl border border-amber-200 overflow-hidden">
            <div className="bg-amber-50 px-3.5 py-2 flex items-center justify-between">
              <span className="text-xs font-extrabold text-amber-900">
                {tr(
                  'Namuna 10 Receipt Breakdown (Rows 1–11)',
                  'नमुना १० वसुली पावती तपशील (अनुक्रम १ ते ११)'
                )}
              </span>
              <span className="text-xs font-extrabold text-emerald-700">
                {tr('Total Collected', 'एकूण वसूल')}: ₹{receiptTotals.grandTotal}
              </span>
            </div>
            <div className="overflow-x-auto bg-white">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                    <th className="py-1.5 px-3 text-left">{tr('Particulars', 'कराचे नाव')}</th>
                    <th className="py-1.5 px-2 text-right">{tr('Previous ₹', 'मागील ₹')}</th>
                    <th className="py-1.5 px-2 text-right">{tr('Current ₹', 'चालू ₹')}</th>
                    <th className="py-1.5 px-3 text-right">{tr('Total ₹', 'एकूण ₹')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(
                    [
                      { key: 'buildingTax', label: '१) इमारत कर (Building Tax)' },
                      { key: 'streetLightTax', label: '२) दिवाबत्ती कर (Street Light)' },
                      { key: 'healthTax', label: '३) आरोग्य कर (Health Tax)' },
                    ] as const
                  ).map((row) => {
                    const p = receiptItems[row.key];
                    return (
                      <tr key={row.key}>
                        <td className="py-1.5 px-3 font-semibold">{row.label}</td>
                        <td className="py-1 px-2 text-right">
                          <input
                            type="number"
                            min={0}
                            value={p.arrears || ''}
                            onChange={(e) =>
                              updateReceiptPair(row.key, 'arrears', Number(e.target.value))
                            }
                            className="w-24 text-right p-1 bg-slate-50 border border-slate-200 rounded text-xs"
                          />
                        </td>
                        <td className="py-1 px-2 text-right">
                          <input
                            type="number"
                            min={0}
                            value={p.current || ''}
                            onChange={(e) =>
                              updateReceiptPair(row.key, 'current', Number(e.target.value))
                            }
                            className="w-24 text-right p-1 bg-slate-50 border border-slate-200 rounded text-xs"
                          />
                        </td>
                        <td className="py-1.5 px-3 text-right font-bold">
                          {(Number(p.arrears) || 0) + (Number(p.current) || 0)}
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="bg-slate-50 font-bold">
                    <td colSpan={3} className="py-1.5 px-3 text-right">
                      ४) एकूण (१ ते ३)
                    </td>
                    <td className="py-1.5 px-3 text-right">{receiptTotals.sub1To3}</td>
                  </tr>
                  {(
                    [
                      { key: 'discount5Percent', label: '५) ५% सूट (Discount -)' },
                      { key: 'noticeFee', label: '७) नोटीस फी (Notice Fee +)' },
                      { key: 'warrantFee', label: '८) वारंट फी (Warrant Fee +)' },
                      { key: 'penalty5Percent', label: '१०) ५% दंड (Penalty +)' },
                    ] as const
                  ).map((row) => (
                    <tr key={row.key}>
                      <td colSpan={3} className="py-1.5 px-3 font-semibold">
                        {row.label}
                      </td>
                      <td className="py-1 px-3 text-right">
                        <input
                          type="number"
                          min={0}
                          value={receiptItems[row.key] || ''}
                          onChange={(e) =>
                            updateReceiptScalar(row.key, Number(e.target.value))
                          }
                          className="w-24 text-right p-1 bg-slate-50 border border-slate-200 rounded text-xs"
                        />
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-emerald-50 font-extrabold text-emerald-900">
                    <td colSpan={3} className="py-2 px-3 text-right">
                      ११) एकूण वसूल (Grand Total Collected)
                    </td>
                    <td className="py-2 px-3 text-right">₹{receiptTotals.grandTotal}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {isTaxReceipt && (
          <BilingualField
            value={formData.amountInWords || { en: '', mr: '' }}
            onChange={(next) => setFormData((prev) => ({ ...prev, amountInWords: next }))}
            enLabel="Amount in Words (EN)"
            mrLabel="अक्षरी रक्कम (अक्षरी रु. ... फक्त)"
            enPlaceholder="e.g. One Thousand Two Hundred Nine Only"
            mrPlaceholder="उदा. एक हजार दोनशे नऊ रुपये फक्त"
          />
        )}

        <BilingualField
          requiredEn={!isMr}
          requiredMr={isMr}
          value={formData.subject}
          onChange={(next) => setFormData((prev) => ({ ...prev, subject: next }))}
          enLabel="Subject / Register Entry Title (EN)"
          mrLabel="नोंदीचा विषय (मराठी)"
          enPlaceholder="e.g. Building & Water Fee Receipt"
          mrPlaceholder="उदा. इमारत व इतर कर व फी पावती"
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Gram Sabha Resolution', 'ग्रामसभा ठराव क्र.')}
            </label>
            <input
              type="text"
              value={formData.gramSabhaResolutionNo || ''}
              onChange={(e) =>
                setFormData({ ...formData, gramSabhaResolutionNo: e.target.value })
              }
              placeholder="Optional"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Collecting / Verifying Officer', 'वसुली / तपासणी अधिकारी')}
            </label>
            <input
              type="text"
              value={formData.officerName || ''}
              onChange={(e) => setFormData({ ...formData, officerName: e.target.value })}
              placeholder="Sachiv / Clerk"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Status', 'स्थिती')}
            </label>
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  status: e.target.value as HousingRegisterLogData['status'],
                })
              }
              className={FIELD_CONTROL_CLASS}
            >
              <option value="issued">{tr('Issued / Collected', 'निर्गमित / वसूल')}</option>
              <option value="verified">{tr('Verified', 'सत्यापित')}</option>
              <option value="pending">{tr('Pending', 'प्रलंबित')}</option>
              <option value="cancelled">{tr('Cancelled', 'रद्द')}</option>
            </select>
          </div>
        </div>

        <MediaUploadField
          label={tr('Signed Receipt Scan / Photo (Optional)', 'स्वाक्षरीत प्रत / फोटो')}
          value={formData.attachmentUrl || ''}
          onChange={(nextUrl) => setFormData({ ...formData, attachmentUrl: nextUrl })}
          siteCode={siteCode}
          accept="image/png,image/jpeg,image/webp,application/pdf,.pdf"
          previewMode="file"
          uploadOnly
          uploadLabelEn="Upload Proof / PDF"
          uploadLabelMr="पुरावा / PDF अपलोड"
        />

        <ModalFooter
          onCancel={onClose}
          saving={saving}
          submitLabel={tr('Save Namuna 10 Entry', 'नमुना १० नोंद जतन करा')}
        />
      </form>
    </ModalDialog>
  );
}
