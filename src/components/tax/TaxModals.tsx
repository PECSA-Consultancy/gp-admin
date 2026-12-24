'use client';

import React, { useState } from 'react';
import { ReceiptIndianRupee, Sliders } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { BilingualField } from '@/components/ui/BilingualField';
import { ModalDialog, ModalFooter } from '@/components/ui/ModalDialog';
import { FIELD_CONTROL_CLASS } from '@/components/ui/AdminPrimitives';
import type { Namuna10ReceiptItems, TaxDcbRow, TaxRuleConfigData } from '@/types';
import { computeReceiptTotals, pickText } from '@/components/housing/housingConstants';

export function CollectTaxModal({
  open,
  onClose,
  row,
  financialYear,
  rules,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  row: TaxDcbRow | null;
  financialYear: string;
  rules: TaxRuleConfigData;
  onSuccess: () => Promise<void>;
}) {
  const { tr, isMr } = useAdmin();
  const [paymentMode, setPaymentMode] = useState<'cash' | 'upi' | 'cheque' | 'dd' | 'online'>('cash');
  const [transactionRef, setTransactionRef] = useState('');
  const [bookNumber, setBookNumber] = useState('1');
  const [receiptNumber, setReceiptNumber] = useState('');
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);
  const [applyEarlyRebate, setApplyEarlyRebate] = useState(false);
  const [applyLatePenalty, setApplyLatePenalty] = useState(false);
  const [noticeFee, setNoticeFee] = useState(0);
  const [warrantFee, setWarrantFee] = useState(0);
  const [amountInWords, setAmountInWords] = useState({ en: '', mr: '' });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!row) return null;

  const baseCurrent = Math.max(0, row.currentDemand - row.collectedAmount);
  const baseArrears = Math.max(0, row.arrearsDemand);
  const buildingCurrent = baseCurrent;
  const buildingArrears = baseArrears;

  const sub1To3 = buildingArrears + buildingCurrent;
  const discount5Percent = applyEarlyRebate
    ? Math.round((sub1To3 * (rules.earlyRebatePercent || 5)) / 100)
    : 0;
  const penalty5Percent = applyLatePenalty
    ? Math.round((sub1To3 * (rules.latePenaltyPercent || 5)) / 100)
    : 0;

  const receiptItems: Namuna10ReceiptItems = {
    buildingTax: { arrears: buildingArrears, current: buildingCurrent },
    streetLightTax: { arrears: 0, current: 0 },
    healthTax: { arrears: 0, current: 0 },
    discount5Percent,
    noticeFee: Math.max(0, noticeFee),
    warrantFee: Math.max(0, warrantFee),
    penalty5Percent,
    totalCollected: 0,
  };
  receiptItems.totalCollected = computeReceiptTotals(receiptItems).grandTotal;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/tax/collect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteCode: rules.siteCode,
          propertyId: row.propertyId,
          financialYear,
          billId: row.billId,
          billNumber: row.billNumber,
          bookNumber,
          receiptNumber,
          entryDate,
          paymentMode,
          transactionRef,
          amountInWords,
          receiptItems,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(json.error || tr('Failed to record collection', 'कर वसुली जतन करण्यात अडचण'));
        return;
      }
      await onSuccess();
      onClose();
    } catch (err) {
      console.error('Tax collect error:', err);
      setErrorMsg(tr('Network error while recording receipt.', 'नेटवर्क त्रुटी.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={() => !saving && onClose()}
      busy={saving}
      maxWidthClass="max-w-2xl"
      icon={<ReceiptIndianRupee className="w-5 h-5 text-emerald-600 shrink-0" />}
      title={tr(
        `Record Tax Payment • House #${row.propertyNumber}`,
        `कर वसुली व नमुना १० पावती • घर क्र. #${row.propertyNumber}`
      )}
    >
      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
            {errorMsg}
          </div>
        )}

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <p className="font-extrabold text-slate-900">{pickText(row.ownerName, isMr)}</p>
            <p className="text-slate-500">
              {row.wardNumber} &bull; FY {financialYear}
              {row.billNumber ? ` • Bill #${row.billNumber}` : ''}
            </p>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-slate-500 block">
              {tr('Current Balance Due', 'थकबाकी रक्कम')}
            </span>
            <span className="text-base font-extrabold text-rose-700">₹{row.balanceDue}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Payment Mode', 'पेमेंट प्रकार')}
            </label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as typeof paymentMode)}
              className={FIELD_CONTROL_CLASS}
            >
              <option value="cash">{tr('Cash', 'रोख')}</option>
              <option value="upi">{tr('UPI / QR', 'UPI / QR')}</option>
              <option value="online">{tr('Online / NEFT', 'ऑनलाईन')}</option>
              <option value="cheque">{tr('Cheque', 'धनादेश')}</option>
              <option value="dd">{tr('DD', 'डी.डी.')}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Book / Receipt', 'पुस्तक / पावती क्र.')}
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={bookNumber}
                onChange={(e) => setBookNumber(e.target.value)}
                placeholder="Bk"
                className={FIELD_CONTROL_CLASS}
              />
              <input
                type="text"
                value={receiptNumber}
                onChange={(e) => setReceiptNumber(e.target.value)}
                placeholder="Auto"
                className={FIELD_CONTROL_CLASS}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('Receipt Date', 'पावती दिनांक')}
            </label>
            <input
              type="date"
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              className={FIELD_CONTROL_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {tr('UPI / Cheque Ref', 'संदर्भ क्र.')}
            </label>
            <input
              type="text"
              value={transactionRef}
              onChange={(e) => setTransactionRef(e.target.value)}
              placeholder="Optional"
              className={FIELD_CONTROL_CLASS}
            />
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2.5 text-xs">
          <div className="flex flex-wrap gap-4 font-semibold text-slate-700">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={applyEarlyRebate}
                onChange={(e) => {
                  setApplyEarlyRebate(e.target.checked);
                  if (e.target.checked) setApplyLatePenalty(false);
                }}
              />
              <span>
                {tr(
                  `Apply ${rules.earlyRebatePercent}% Early Rebate (Before 30 Sept)`,
                  `${rules.earlyRebatePercent}% सूट लागू करा (३० सप्टेंबर पूर्वी)`
                )}
              </span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={applyLatePenalty}
                onChange={(e) => {
                  setApplyLatePenalty(e.target.checked);
                  if (e.target.checked) setApplyEarlyRebate(false);
                }}
              />
              <span>
                {tr(
                  `Apply ${rules.latePenaltyPercent}% Late Penalty (After 31 March)`,
                  `${rules.latePenaltyPercent}% दंड लागू करा (३१ मार्च नंतर)`
                )}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {tr('Notice Fee (₹)', 'नोटीस फी (₹)')}
              </label>
              <input
                type="number"
                min={0}
                value={noticeFee || ''}
                onChange={(e) => setNoticeFee(Number(e.target.value) || 0)}
                placeholder="e.g. 12"
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {tr('Warrant Fee (₹)', 'वारंट फी (₹)')}
              </label>
              <input
                type="number"
                min={0}
                value={warrantFee || ''}
                onChange={(e) => setWarrantFee(Number(e.target.value) || 0)}
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {tr('Rebate / Penalty', 'सूट / दंड')}
              </label>
              <div className="p-2 bg-white border border-slate-200 rounded-lg font-bold">
                -{discount5Percent} / +{penalty5Percent}
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-emerald-800 mb-1">
                {tr('Payable Now (₹)', 'एकूण वसूल रक्कम (₹)')}
              </label>
              <div className="p-2 bg-emerald-600 text-white rounded-lg font-extrabold text-sm text-center">
                ₹{receiptItems.totalCollected}
              </div>
            </div>
          </div>
        </div>

        <BilingualField
          value={amountInWords}
          onChange={setAmountInWords}
          enLabel="Amount in Words (EN)"
          mrLabel="अक्षरी रक्कम (मराठी)"
          enPlaceholder="Optional e.g. One Thousand Six Hundred Only"
          mrPlaceholder="उदा. एक हजार सहाशे रुपये फक्त"
        />

        <ModalFooter
          onCancel={onClose}
          saving={saving}
          submitLabel={tr('Confirm & Issue Namuna 10 Receipt', 'वसुली नोंदवा व नमुना १० पावती तयार करा')}
        />
      </form>
    </ModalDialog>
  );
}

export function TaxRulesForm({
  rules,
  setRules,
  onSave,
  saving,
}: {
  rules: TaxRuleConfigData;
  setRules: React.Dispatch<React.SetStateAction<TaxRuleConfigData>>;
  onSave: (e: React.FormEvent) => void;
  saving: boolean;
}) {
  const { tr } = useAdmin();

  const numField = (
    label: string,
    key: keyof TaxRuleConfigData,
    step = '1'
  ) => (
    <div>
      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
        {label}
      </label>
      <input
        type="number"
        min={0}
        step={step}
        value={(rules[key] as number) ?? 0}
        onChange={(e) => setRules((prev) => ({ ...prev, [key]: Number(e.target.value) || 0 }))}
        className={FIELD_CONTROL_CLASS}
      />
    </div>
  );

  return (
    <form
      onSubmit={onSave}
      className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5"
    >
      <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
        <Sliders className="w-5 h-5 text-emerald-600" />
        <div>
          <h3 className="font-extrabold text-sm text-slate-900">
            {tr(
              `Gram Panchayat Tax Rate & Rebate Rules (FY ${rules.financialYear})`,
              `ग्रामपंचायत कर आकारणी दर व सूट/दंड नियम (सन ${rules.financialYear})`
            )}
          </h3>
          <p className="text-xs text-slate-500">
            {tr(
              'Used by bulk Namuna 9(Ka) billing, auto-calculator, and Namuna 10 receipt engine.',
              'नमुना ९(क) बिल निर्मिती, कर गणकयंत्र आणि नमुना १० पावती प्रणालीसाठी लागू होणारे दर.'
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {numField(tr('House Tax Rate (₹ per ₹1000 CV)', 'घरपट्टी दर (प्रति ₹१००० भांडवली मूल्य)'), 'houseTaxRatePer1000', '0.05')}
        {numField(tr('Street Light Tax (₹/yr)', 'दिवाबत्ती कर (वार्षिक ₹)'), 'streetLightTaxFlat')}
        {numField(tr('Health & Sanitation Tax (₹/yr)', 'आरोग्य व स्वच्छता कर (वार्षिक ₹)'), 'healthTaxFlat')}
        {numField(tr('General Water Tax (₹/yr)', 'सामान्य पाणीपट्टी (वार्षिक ₹)'), 'generalWaterTaxFlat')}
        {numField(tr('Special Water Tap Tax (₹/yr)', 'विशेष पाणीपट्टी (वार्षिक ₹)'), 'specialWaterTaxFlat')}
        {numField(tr('Early Payment Rebate (%)', 'वेळेवर भरणा सूट (%)'), 'earlyRebatePercent', '0.5')}
        {numField(tr('Late Payment Penalty (%)', 'विलंब दंड (%)'), 'latePenaltyPercent', '0.5')}
        {numField(tr('Namuna A Writ Fee (₹)', 'नमुना अ रिट फी (₹)'), 'writNoticeFee')}
        {numField(tr('Default Warrant Fee (₹)', 'वारंट फी (₹)'), 'warrantFeeDefault')}
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
        >
          {saving ? tr('Saving Rules...', 'जतन होत आहे...') : tr('Save Tax Rules', 'कर नियम जतन करा')}
        </button>
      </div>
    </form>
  );
}
