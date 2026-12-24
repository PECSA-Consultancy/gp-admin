'use client';

import React from 'react';
import { FileWarning } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { BilingualField } from '@/components/ui/BilingualField';
import { ModalDialog, ModalFooter } from '@/components/ui/ModalDialog';
import { FIELD_CONTROL_CLASS } from '@/components/ui/AdminPrimitives';
import type { HousingNamunaAData, HousingPropertyData } from '@/types';
import {
  FINANCIAL_YEARS,
  NAMUNA_A_STATUS_LABELS,
  pickText,
} from './housingConstants';

export function NamunaAModal({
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
  formData: HousingNamunaAData;
  setFormData: React.Dispatch<React.SetStateAction<HousingNamunaAData>>;
  properties: HousingPropertyData[];
  onSubmit: (e: React.FormEvent) => void;
  saving: boolean;
  errorMsg: string | null;
  isEditing: boolean;
}) {
  const { tr, isMr } = useAdmin();

  const updateAmounts = (demandAmount: number, feeRs: number, feePaise: number) => {
    const safeDemand = Math.max(0, demandAmount);
    const safeFeeRs = Math.max(0, feeRs);
    const safeFeePaise = Math.max(0, feePaise);
    setFormData((prev) => ({
      ...prev,
      demandAmount: safeDemand,
      noticeFeeRupees: safeFeeRs,
      noticeFeePaise: safeFeePaise,
      totalPayable: Number((safeDemand + safeFeeRs + safeFeePaise / 100).toFixed(2)),
    }));
  };

  const handlePropertySelect = (propId: string) => {
    const found = properties.find((p) => p._id === propId);
    if (!found) return;
    const taxTotal = found.assessment?.totalTax || 0;
    setFormData((prev) => ({
      ...prev,
      propertyId: String(found._id || ''),
      propertyNumber: found.propertyNumber,
      wardNumber: found.wardNumber,
      recipientName:
        prev.recipientName?.en || prev.recipientName?.mr ? prev.recipientName : found.ownerName,
      demandAmount: prev.demandAmount > 0 ? prev.demandAmount : taxTotal,
      totalPayable:
        prev.demandAmount > 0
          ? prev.totalPayable
          : Number((taxTotal + (prev.noticeFeeRupees || 0)).toFixed(2)),
    }));
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      busy={saving}
      maxWidthClass="max-w-2xl"
      icon={<FileWarning className="w-5 h-5 text-rose-600 shrink-0" />}
      title={
        isEditing
          ? tr("Edit Namuna 'A' Writ Notice", "नमुना 'अ' रिट नोटीस संपादित करा")
          : tr("Issue Namuna 'A' Writ of Demand (नियम ६)", "नवीन नमुना 'अ' मागणी लेख (रिट) तयार करा")
      }
    >
      <form onSubmit={onSubmit} className="space-y-4 mt-4">
        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
            {errorMsg}
          </div>
        )}

        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
          {tr(
            'Statutory 30-day final demand writ (Namuna A, Rule 6) issued before attachment/warrant action.',
            'जप्तीचे अधिपत्र काढण्यापूर्वी ३१ दिवसांत थकबाकी व फी भरण्यासाठी नियम ६ अन्वये बजावण्यात येणारी अधिकृत नमुना अ नोटीस.'
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Linked House (Namuna 8) *', 'संलग्न घर क्र. (नमुना ८) *')}
            </label>
            <select
              required
              value={formData.propertyId}
              onChange={(e) => handlePropertySelect(e.target.value)}
              className={FIELD_CONTROL_CLASS}
            >
              <option value="">{tr('Select house...', 'घर निवडा...')}</option>
              {properties.map((p) => (
                <option key={p._id} value={p._id}>
                  #{p.propertyNumber} ({p.wardNumber}) — {pickText(p.ownerName, isMr)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Writ / Notice No.', 'रिट / नोटीस क्र.')}
            </label>
            <input
              type="text"
              value={formData.noticeNumber}
              onChange={(e) => setFormData({ ...formData, noticeNumber: e.target.value })}
              placeholder="Auto e.g. 1"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Notice Date *', 'नोटीस दिनांक *')}
            </label>
            <input
              type="date"
              required
              value={formData.noticeDate}
              onChange={(e) => setFormData({ ...formData, noticeDate: e.target.value })}
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Ref Bill No. (9 Ka)', 'संदर्भ बिल क्र. (९ क)')}
            </label>
            <input
              type="text"
              value={formData.billNumber || ''}
              onChange={(e) => setFormData({ ...formData, billNumber: e.target.value })}
              placeholder="e.g. Bill #1"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Financial Year', 'आर्थिक वर्ष')}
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
          requiredEn={!isMr}
          requiredMr={isMr}
          value={formData.recipientName}
          onChange={(next) => setFormData((prev) => ({ ...prev, recipientName: next }))}
          enLabel="Recipient Name (Shri / Smt)"
          mrLabel="श्री / श्रीमती (नाव)"
          enPlaceholder="e.g. Kishor Gajbhiye"
          mrPlaceholder="उदा. किशोर जगदीश गजभिये"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BilingualField
            value={formData.villageName}
            onChange={(next) => setFormData((prev) => ({ ...prev, villageName: next }))}
            enLabel="Resident Village (EN)"
            mrLabel="राहणार गाव (मराठी)"
            enPlaceholder="Village name"
            mrPlaceholder="उदा. टेवेपार / रेंगेपार"
          />
          <BilingualField
            value={formData.taxOrDuesDescription}
            onChange={(next) =>
              setFormData((prev) => ({ ...prev, taxOrDuesDescription: next }))
            }
            enLabel="Dues Description (EN)"
            mrLabel="येणे असलेल्या रकमेचे वर्णन (MR)"
            enPlaceholder="e.g. House, Light & Water"
            mrPlaceholder="उदा. घर, विज, पाणी"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Period Start', 'कालावधी सुरुवात')}
            </label>
            <input
              type="date"
              value={formData.periodStart}
              onChange={(e) => setFormData({ ...formData, periodStart: e.target.value })}
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Period End', 'कालावधी समाप्ती')}
            </label>
            <input
              type="date"
              value={formData.periodEnd}
              onChange={(e) => setFormData({ ...formData, periodEnd: e.target.value })}
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Period Duration', 'मुदत (वर्षे)')}
            </label>
            <input
              type="text"
              value={formData.periodYearsLabel}
              onChange={(e) => setFormData({ ...formData, periodYearsLabel: e.target.value })}
              placeholder="e.g. १ वर्ष"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              {tr('Demand Amt (₹)', 'मागणी रक्कम (₹)')}
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={formData.demandAmount || ''}
              onChange={(e) =>
                updateAmounts(
                  Number(e.target.value),
                  formData.noticeFeeRupees || 0,
                  formData.noticeFeePaise || 0
                )
              }
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              {tr('Writ Fee (₹)', 'लेख फी (रु.)')}
            </label>
            <input
              type="number"
              min={0}
              value={formData.noticeFeeRupees ?? 12}
              onChange={(e) =>
                updateAmounts(
                  formData.demandAmount || 0,
                  Number(e.target.value),
                  formData.noticeFeePaise || 0
                )
              }
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              {tr('Total Payable (₹)', 'एकूण देय (₹)')}
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={formData.totalPayable || ''}
              onChange={(e) =>
                setFormData({ ...formData, totalPayable: Math.max(0, Number(e.target.value)) })
              }
              className={`${FIELD_CONTROL_CLASS} font-extrabold`}
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              {tr('Status', 'स्थिती')}
            </label>
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  status: e.target.value as HousingNamunaAData['status'],
                })
              }
              className={FIELD_CONTROL_CLASS}
            >
              {(Object.keys(NAMUNA_A_STATUS_LABELS) as HousingNamunaAData['status'][]).map((k) => (
                <option key={k} value={k}>
                  {pickText(NAMUNA_A_STATUS_LABELS[k], isMr)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Order Place', 'आदेशाचे ठिकाण')}
            </label>
            <input
              type="text"
              value={formData.orderPlace || ''}
              onChange={(e) => setFormData({ ...formData, orderPlace: e.target.value })}
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Due Notice Days', 'मुदत (दिवस)')}
            </label>
            <input
              type="number"
              min={1}
              value={formData.dueDays || 30}
              onChange={(e) =>
                setFormData({ ...formData, dueDays: Math.max(1, Number(e.target.value)) })
              }
              className={FIELD_CONTROL_CLASS}
            />
          </div>
        </div>

        <ModalFooter
          onCancel={onClose}
          saving={saving}
          submitLabel={tr("Save Namuna 'A' Writ", "नमुना 'अ' रिट जतन करा")}
        />
      </form>
    </ModalDialog>
  );
}
