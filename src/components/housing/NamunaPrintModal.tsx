'use client';

import React from 'react';
import { Printer, X, ShieldCheck, Building2 } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import type {
  HousingDemandRecordData,
  HousingNamunaAData,
  HousingPropertyData,
  HousingRegisterLogData,
  WebsiteData,
} from '@/types';
import {
  CONDITION_LABELS,
  CONSTRUCTION_TYPE_LABELS,
  GHARKUL_STAGE_LABELS,
  NAMUNA10_TYPE_LABELS,
  OCCUPANCY_LABELS,
  PROPERTY_CATEGORY_LABELS,
  USAGE_TYPE_LABELS,
  computeReceiptTotals,
  formatIndianDate,
  pickText,
} from './housingConstants';

export type NamunaPrintTarget =
  | { kind: 'namuna8'; item: HousingPropertyData }
  | { kind: 'namuna9'; item: HousingDemandRecordData; property?: HousingPropertyData }
  | { kind: 'namuna10'; item: HousingRegisterLogData; property?: HousingPropertyData }
  | { kind: 'namunaA'; item: HousingNamunaAData; property?: HousingPropertyData };

function BilingualRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <tr className="border-b border-slate-300">
      <th className="w-2/5 text-left py-2 px-3 bg-slate-50 text-slate-700 font-bold text-xs align-top border-r border-slate-300">
        {label}
      </th>
      <td className="py-2 px-3 text-slate-900 text-xs font-medium align-top">{value}</td>
    </tr>
  );
}

function fmtMoney(n?: number): string {
  const num = Number(n) || 0;
  return num === 0 ? '—' : num.toFixed(0);
}

export function NamunaPrintModal({
  target,
  website,
  onClose,
}: {
  target: NamunaPrintTarget | null;
  website: WebsiteData | null;
  onClose: () => void;
}) {
  const { tr, isMr } = useAdmin();
  if (!target) return null;

  const gpNameMr = website?.marathiName || website?.name || 'ग्रामपंचायत';
  const gpNameEn = website?.name || 'Gram Panchayat';
  const issuedStamp = new Date().toLocaleDateString('en-IN');

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs overflow-y-auto p-3 sm:p-6 print:static print:bg-white print:p-0 print:overflow-visible"
    >
      <div className="max-w-3xl mx-auto space-y-3 print:max-w-none print:space-y-0">
        {/* Action Bar (hidden when printing) */}
        <div className="no-print flex items-center justify-between gap-3 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg">
          <div className="text-xs font-semibold truncate">
            {tr('Official Statutory Gram Panchayat Printout', 'अधिकृत ग्रामपंचायत नमुना प्रिंट पूर्वदृश्य')}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{tr('Print / Save PDF', 'प्रिंट / PDF जतन')}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
              aria-label="Close extract"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable A4 Sheet */}
        <div className="print-sheet bg-white rounded-2xl border border-slate-300 shadow-2xl p-6 sm:p-10 text-slate-900 space-y-5">
          {/* Statutory Letterhead */}
          <div className="border-b-2 border-slate-800 pb-4 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              {website?.logoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={website.logoUrl}
                  alt={gpNameEn}
                  className="w-14 h-14 object-contain rounded-lg border border-slate-200 p-1"
                />
              ) : (
                <div className="w-14 h-14 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center">
                  <Building2 className="w-7 h-7 text-slate-600" />
                </div>
              )}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  महाराष्ट्र ग्रामपंचायत अधिनियम | Government of Maharashtra
                </p>
                <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  {gpNameMr} ({gpNameEn})
                </h1>
                <p className="text-xs text-slate-600">
                  {tr('Taluka', 'पं.स. / तालुका')}: {website?.taluka || '—'} &bull;{' '}
                  {tr('District', 'जिल्हा')}: {website?.district || '—'}
                  {website?.lgdCode ? ` • LGD: ${website.lgdCode}` : ''}
                </p>
              </div>
            </div>
            <div className="text-right text-[11px] text-slate-600 shrink-0">
              <p className="font-bold text-slate-800">
                {tr('Date', 'दिनांक')}: {issuedStamp}
              </p>
              <p className="text-[10px] text-slate-500">Code: {website?.siteCode}</p>
            </div>
          </div>

          {/* ======================== 1. NAMUNA 8 ======================== */}
          {target.kind === 'namuna8' && (
            <div className="space-y-4">
              <div className="bg-slate-100 border border-slate-400 rounded-xl px-4 py-2.5 text-center">
                <h2 className="text-base font-extrabold text-slate-900">
                  नमुना ८ (नियम ३२ (१)) — कर आकारणी व मालमत्ता नोंदवही उतारा
                </h2>
                <p className="text-[11px] font-bold text-slate-600">
                  NAMUNA NO. 8 — PROPERTY & ASSESSMENT REGISTER ({target.item.assessmentPeriod || 'Statutory Extract'})
                </p>
              </div>

              <table className="w-full border border-slate-400 border-collapse">
                <tbody>
                  <BilingualRow
                    label="(१-४) अ.क्र. / रस्त्याचे नाव / सीटी सर्व्हे / मालमत्ता क्र."
                    value={`Sr: ${target.item.srNo || '—'} • ${
                      pickText(target.item.roadOrStreetName, true)
                    } • Survey/Gat: ${target.item.surveyOrGatNo || '—'} • मालमत्ता क्र. #${
                      target.item.propertyNumber
                    } (${target.item.wardNumber})`}
                  />
                  <BilingualRow
                    label="(५) मालकाचे नाव (Owner Name)"
                    value={`${target.item.ownerName?.mr || '—'} (${target.item.ownerName?.en || '—'})`}
                  />
                  <BilingualRow
                    label="वडिलांचे / पतीचे नाव"
                    value={pickText(target.item.fatherOrSpouseName, isMr)}
                  />
                  <BilingualRow
                    label="(६) भोगवटादाराचे नाव (Occupier)"
                    value={pickText(target.item.occupierName, isMr)}
                  />
                  <BilingualRow
                    label="(७-८) मालमत्तेचे वर्णन व बांधकाम वर्ष"
                    value={`${
                      target.item.propertyDescription?.mr ||
                      target.item.propertyDescription?.en ||
                      pickText(CONSTRUCTION_TYPE_LABELS[target.item.constructionType], true)
                    } • ${pickText(PROPERTY_CATEGORY_LABELS[target.item.category], isMr)} • ${pickText(
                      USAGE_TYPE_LABELS[target.item.usageType],
                      isMr
                    )} • वर्ष: ${target.item.constructionYear || '—'} (${target.item.floors || 1} मजले)`}
                  />
                  <BilingualRow
                    label="(९-११) क्षेत्रफळ: लांबी × रुंदी व एकूण (चौ.फु. / चौ.मी.)"
                    value={`${target.item.lengthFt || 0} × ${target.item.widthFt || 0} = ${
                      target.item.totalAreaSqFt
                    } चौ.फू. (${target.item.totalAreaSqM} चौ.मी.)`}
                  />
                  <BilingualRow
                    label="चतुःसीमा (East / West / North / South)"
                    value={`पूर्व: ${target.item.boundaries?.east || '—'} | पश्चिम: ${
                      target.item.boundaries?.west || '—'
                    } | उत्तर: ${target.item.boundaries?.north || '—'} | दक्षिण: ${
                      target.item.boundaries?.south || '—'
                    }`}
                  />
                  <BilingualRow
                    label="घरकुल योजना स्थिती"
                    value={
                      target.item.gharkul?.isBeneficiary
                        ? `${target.item.gharkul.schemeName || 'Gharkul'} — ${pickText(
                            GHARKUL_STAGE_LABELS[target.item.gharkul.stage],
                            isMr
                          )} ${
                            target.item.gharkul.sanctionId
                              ? `(ID: ${target.item.gharkul.sanctionId})`
                              : ''
                          }`
                        : tr('Private Property (Non-Gharkul)', 'खाजगी मालमत्ता (घरकुल नाही)')
                    }
                  />
                  {target.item.assessment && Number(target.item.assessment.totalTax) > 0 && (
                    <>
                      <BilingualRow
                        label="(१२-१८) रेडीरेकनर, घसारा दर, भारांक, भांडवली मूल्य व कर दर"
                        value={`जमीन: ₹${target.item.assessment.landRate || 0} | इमारत: ₹${
                          target.item.assessment.buildingRate || 0
                        } | बांधकाम: ₹${target.item.assessment.constructionRate || 0} | घसारा: ${
                          target.item.assessment.depreciationRate ?? 0.9
                        } | भारांक: ${target.item.assessment.usageFactor ?? 1} | भांडवली मूल्य: ₹${
                          target.item.assessment.capitalValue || 0
                        } | कर दर: ${target.item.assessment.taxRatePaise || 0}`}
                      />
                      <BilingualRow
                        label="(१९-२४) आकारलेले कर (रुपये)"
                        value={`इमारत/जमीन: ₹${target.item.assessment.buildingOrLandTax || 0} | दिवाबत्ती: ₹${
                          target.item.assessment.streetLightTax || 0
                        } | आरोग्य: ₹${target.item.assessment.healthTax || 0} | सा. पाणी: ₹${
                          target.item.assessment.generalWaterTax || 0
                        } | वि. पाणी: ₹${target.item.assessment.specialWaterTax || 0} | एकूण: ₹${
                          target.item.assessment.totalTax || 0
                        }`}
                      />
                    </>
                  )}
                  <BilingualRow
                    label="(२५-३१) अपीलाचे निकाल व शेरा"
                    value={
                      target.item.assessment?.appealRemarks ||
                      pickText(target.item.remarks, isMr)
                    }
                  />
                </tbody>
              </table>
            </div>
          )}

          {/* ======================== 2. NAMUNA 9 (Ka) ======================== */}
          {target.kind === 'namuna9' && (
            <div className="space-y-4">
              <div className="text-center space-y-0.5">
                <p className="text-sm font-extrabold">नमुना ९ (क)</p>
                <p className="text-[11px] font-semibold text-slate-600">(नियम ३२ (५) पहा)</p>
                <h2 className="text-lg font-extrabold tracking-wide underline underline-offset-4">
                  करांची मागणी बिल
                </h2>
              </div>

              <div className="flex flex-wrap justify-between gap-2 text-xs font-bold border-y border-slate-300 py-2">
                <span>
                  बिल क्र.: {target.item.billNumber || target.item.registerSerialNo}
                </span>
                <span>सन: {target.item.financialYear}</span>
                <span>दिनांक: {formatIndianDate(target.item.billDate)}</span>
              </div>

              <div className="text-xs leading-relaxed space-y-1">
                <p>
                  <span className="font-bold">श्री. / श्रीमती:</span>{' '}
                  <span className="font-extrabold">
                    {target.item.householdHead?.mr || '—'} ({target.item.householdHead?.en || '—'})
                  </span>
                </p>
                <p>
                  <span className="font-bold">घर क्रमांक:</span>{' '}
                  <span className="font-extrabold">#{target.item.propertyNumber}</span> ({target.item.wardNumber})
                  यांजकडून पुढील करांची रक्कम वसुलीयोग्य आहे.
                </p>
                <p className="text-[11px] text-slate-700 pt-1">
                  हे बिल आपणास प्राप्त झाल्यापासून देय रकमांचा भरणा १५ दिवसांचे आंत करावा. अन्यथा ग्रामपंचायत अधिनियमाच्या कलम क्र. १२९ (२) अन्वये आपणावर मागणी बजावण्यात येईल.
                </p>
              </div>

              {target.item.billItems && (
                <table className="w-full border border-slate-400 border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-400 py-2 px-3 text-left font-bold">
                        कराचे नाव
                      </th>
                      <th className="border border-slate-400 py-2 px-3 text-right font-bold">
                        थकबाकी (रु.)
                      </th>
                      <th className="border border-slate-400 py-2 px-3 text-right font-bold">
                        चालू (रु.)
                      </th>
                      <th className="border border-slate-400 py-2 px-3 text-right font-bold">
                        एकूण (रु.)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { label: 'घर / जमीन कर', pair: target.item.billItems.houseLand },
                      { label: 'दिवाबत्ती कर', pair: target.item.billItems.streetLight },
                      { label: 'आरोग्य कर', pair: target.item.billItems.health },
                      { label: 'सामान्य पाणी कर', pair: target.item.billItems.generalWater },
                      { label: 'विशेष पाणी कर', pair: target.item.billItems.specialWater },
                      {
                        label: target.item.billItems.other?.label || 'इतर कर',
                        pair: target.item.billItems.other,
                      },
                    ].map((row) => {
                      const arr = Number(row.pair?.arrears) || 0;
                      const cur = Number(row.pair?.current) || 0;
                      return (
                        <tr key={row.label}>
                          <td className="border border-slate-400 py-1.5 px-3 font-semibold">
                            {row.label}
                          </td>
                          <td className="border border-slate-400 py-1.5 px-3 text-right">
                            {fmtMoney(arr)}
                          </td>
                          <td className="border border-slate-400 py-1.5 px-3 text-right">
                            {fmtMoney(cur)}
                          </td>
                          <td className="border border-slate-400 py-1.5 px-3 text-right font-bold">
                            {fmtMoney(arr + cur)}
                          </td>
                        </tr>
                      );
                    })}
                    <tr>
                      <td className="border border-slate-400 py-1.5 px-3 font-semibold">५% दंड</td>
                      <td className="border border-slate-400 py-1.5 px-3 text-right">—</td>
                      <td className="border border-slate-400 py-1.5 px-3 text-right">
                        {fmtMoney(target.item.billItems.penalty5Percent)}
                      </td>
                      <td className="border border-slate-400 py-1.5 px-3 text-right font-bold">
                        {fmtMoney(target.item.billItems.penalty5Percent)}
                      </td>
                    </tr>
                    <tr className="bg-slate-100 font-extrabold">
                      <td colSpan={3} className="border border-slate-400 py-2 px-3 text-right">
                        एकूण देय रक्कम (Total)
                      </td>
                      <td className="border border-slate-400 py-2 px-3 text-right text-sm">
                        ₹{target.item.billItems.totalAmount || 0}
                      </td>
                    </tr>
                  </tbody>
                </table>
              )}

              <div className="text-[11px] bg-slate-50 border border-slate-300 rounded-lg p-3 space-y-1">
                <p>
                  <span className="font-bold">सूचना:- १)</span> वरिल प्रमाणे कराची रक्कम ३० सप्टेंबर पर्यंत भरल्यास घरकर रकमेच्या ५% सूट देण्यात येईल.
                </p>
                <p>
                  <span className="font-bold">२)</span> वरिल प्रमाणे कराची रक्कम ३१ मार्च नंतर भरल्यास घरकर रकमेच्या ५% दंड आकारणीत करण्यात येईल.
                </p>
                <p className="text-slate-600 pt-1">
                  {tr('Occupancy / Condition', 'रहिवास व स्थिती')}:{' '}
                  {pickText(OCCUPANCY_LABELS[target.item.occupancyStatus], isMr)} &bull;{' '}
                  {pickText(CONDITION_LABELS[target.item.housingCondition], isMr)} &bull;{' '}
                  {target.item.familyMembersCount} {tr('Members', 'सदस्य')}
                </p>
              </div>
            </div>
          )}

          {/* ======================== 3. NAMUNA 10 ======================== */}
          {target.kind === 'namuna10' && (
            <div className="space-y-4">
              {target.item.entryType === 'tax_receipt' && target.item.receiptItems ? (
                <>
                  <div className="text-center space-y-0.5">
                    <p className="text-sm font-extrabold">नमुना १०</p>
                    <p className="text-[11px] font-semibold text-slate-600">(नियम ३२ (५) पहा)</p>
                    <h2 className="text-base font-extrabold underline underline-offset-4">
                      इमारत व इतर कर व फी बाबत पावती
                    </h2>
                  </div>

                  <div className="flex flex-wrap justify-between gap-2 text-xs font-bold border-y border-slate-300 py-2">
                    <span>पुस्तक क्र.: {target.item.bookNumber || '1'}</span>
                    <span>पावती क्र.: {target.item.receiptNumber || target.item.entryNumber}</span>
                    <span>दिनांक: {formatIndianDate(target.item.entryDate)}</span>
                  </div>

                  <p className="text-xs leading-relaxed">
                    श्री. / श्रीमती{' '}
                    <span className="font-extrabold">
                      {target.item.applicantName?.mr || target.item.applicantName?.en || '—'}
                    </span>{' '}
                    यांजकडून सन <span className="font-bold">{target.item.financialYear}</span> या वर्षाच्या घर क्र.{' '}
                    <span className="font-extrabold">#{target.item.propertyNumber}</span> बिल क्र.{' '}
                    <span className="font-bold">{target.item.billNumber || '—'}</span> बद्दल पुढील कराची रक्कम मिळाली.
                  </p>

                  {(() => {
                    const r = target.item.receiptItems!;
                    const totals = computeReceiptTotals(r);
                    const rowLine = (
                      idxLabel: string,
                      arr: number | string,
                      cur: number | string,
                      tot: number | string,
                      bold = false
                    ) => (
                      <tr key={idxLabel} className={bold ? 'bg-slate-50 font-extrabold' : ''}>
                        <td className="border border-slate-400 py-1.5 px-3">{idxLabel}</td>
                        <td className="border border-slate-400 py-1.5 px-3 text-right">{arr}</td>
                        <td className="border border-slate-400 py-1.5 px-3 text-right">{cur}</td>
                        <td className="border border-slate-400 py-1.5 px-3 text-right">{tot}</td>
                      </tr>
                    );
                    return (
                      <table className="w-full border border-slate-400 border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-100">
                            <th className="border border-slate-400 py-2 px-3 text-left font-bold">
                              कराचे नाव
                            </th>
                            <th className="border border-slate-400 py-2 px-3 text-right font-bold">
                              मागील (रु.)
                            </th>
                            <th className="border border-slate-400 py-2 px-3 text-right font-bold">
                              चालू (रु.)
                            </th>
                            <th className="border border-slate-400 py-2 px-3 text-right font-bold">
                              एकूण (रु.)
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {rowLine(
                            '१) इमारत कर',
                            fmtMoney(r.buildingTax.arrears),
                            fmtMoney(r.buildingTax.current),
                            fmtMoney(r.buildingTax.arrears + r.buildingTax.current)
                          )}
                          {rowLine(
                            '२) दिवाबत्ती कर',
                            fmtMoney(r.streetLightTax.arrears),
                            fmtMoney(r.streetLightTax.current),
                            fmtMoney(r.streetLightTax.arrears + r.streetLightTax.current)
                          )}
                          {rowLine(
                            '३) आरोग्य कर',
                            fmtMoney(r.healthTax.arrears),
                            fmtMoney(r.healthTax.current),
                            fmtMoney(r.healthTax.arrears + r.healthTax.current)
                          )}
                          {rowLine('४) एकूण (१ ते ३)', '—', '—', totals.sub1To3, true)}
                          {rowLine('५) ५% सूट', '—', '—', fmtMoney(r.discount5Percent))}
                          {rowLine('६) ५% सूट वजा शिल्लक', '—', '—', totals.afterDiscount)}
                          {rowLine('७) नोटीस फी', '—', '—', fmtMoney(r.noticeFee))}
                          {rowLine('८) वारंट फी', '—', '—', fmtMoney(r.warrantFee))}
                          {rowLine('९) एकूण (६ ते ८)', '—', '—', totals.sub6To8)}
                          {rowLine('१०) ५% दंड', '—', '—', fmtMoney(r.penalty5Percent))}
                          {rowLine('११) एकूण वसूल', '—', '—', `₹${totals.grandTotal}`, true)}
                        </tbody>
                      </table>
                    );
                  })()}

                  <p className="text-xs font-bold pt-1">
                    अक्षरी रु.: {pickText(target.item.amountInWords, true)} फक्त
                  </p>
                </>
              ) : (
                <>
                  <div className="bg-slate-100 border border-slate-400 rounded-xl px-4 py-2.5 text-center">
                    <h2 className="text-base font-extrabold text-slate-900">
                      नमुना क्र. १० — घरकुल / मालमत्ता फेरफार, तपासणी व नोंदणी पत्रक
                    </h2>
                  </div>
                  <table className="w-full border border-slate-400 border-collapse">
                    <tbody>
                      <BilingualRow label="नोंद क्र. / दिनांक" value={`${target.item.entryNumber} • ${formatIndianDate(target.item.entryDate)}`} />
                      <BilingualRow label="प्रकार" value={pickText(NAMUNA10_TYPE_LABELS[target.item.entryType], isMr)} />
                      <BilingualRow label="संलग्न घर क्र." value={`#${target.item.propertyNumber} (${target.item.wardNumber})`} />
                      <BilingualRow label="अर्जदार / लाभार्थी" value={pickText(target.item.applicantName, isMr)} />
                      <BilingualRow label="विषय" value={pickText(target.item.subject, isMr)} />
                      <BilingualRow label="तपशील" value={pickText(target.item.details, isMr)} />
                      <BilingualRow label="ग्रामसभा ठराव क्र." value={target.item.gramSabhaResolutionNo || '—'} />
                    </tbody>
                  </table>
                </>
              )}
            </div>
          )}

          {/* ======================== 4. NAMUNA 'A' (रिट) ======================== */}
          {target.kind === 'namunaA' && (() => {
            const a = target.item;
            const village = a.villageName?.mr || a.villageName?.en || gpNameMr.replace(/^ग्रामपंचायत\s*/i, '');
            const recipient = a.recipientName?.mr || a.recipientName?.en || '—';
            const duesDesc = a.taxOrDuesDescription?.mr || a.taxOrDuesDescription?.en || 'घर, विज, पाणी';
            const againstDept = a.againstDepartment?.mr || a.againstDepartment?.en || 'टॅक्स';
            return (
              <div className="space-y-4">
                <div className="text-center space-y-0.5 relative">
                  <h2 className="text-lg font-extrabold">नमुना &apos;अ&apos;</h2>
                  <p className="text-sm font-bold">मागणीच्या लेखाचा नमुना (रिट)</p>
                  <p className="text-xs font-semibold text-slate-600">(नियम ६ पहा)</p>
                  <span className="absolute right-2 top-1 text-base font-extrabold border border-slate-400 px-2.5 py-0.5 rounded">
                    {a.noticeNumber}
                  </span>
                </div>

                <div className="text-xs sm:text-[13px] leading-7 space-y-3 border border-slate-300 rounded-xl p-5 bg-slate-50/40">
                  <p>
                    <span className="font-bold">श्री</span>{' '}
                    <span className="underline decoration-dotted underline-offset-4 font-extrabold px-2">
                      {recipient}
                    </span>
                    <br />
                    अ, ब राहणार{' '}
                    <span className="underline decoration-dotted underline-offset-4 font-bold px-2">
                      {village}
                    </span>{' '}
                    यास
                  </p>

                  <p className="indent-6 text-justify">
                    नोटीस देण्यात येत आहे की,{' '}
                    <span className="font-bold underline decoration-dotted px-1">{village}</span> येथील ग्रामपंचायत
                    श्री <span className="font-extrabold underline decoration-dotted px-1">{recipient}</span> यांचे कडे{' '}
                    <span className="font-bold underline decoration-dotted px-1">{duesDesc}</span> (येणे{' '}
                    {againstDept} च्या संबंधाने यथास्थिती अधिनियमान्वये किंवा नियमान्वये किंवा उपविधीन्वये पंचायतीस येणे असलेल्या कराच्या किंवा रकमेच्या प्रकाराचे वर्णन) बद्दल{' '}
                    <span className="font-bold underline decoration-dotted px-1">{againstDept}</span> यांचे कडून दिनांक{' '}
                    <span className="font-bold underline decoration-dotted px-1">
                      {formatIndianDate(a.periodStart)}
                    </span>{' '}
                    रोजी सुरु होणाऱ्या आणि दिनांक{' '}
                    <span className="font-bold underline decoration-dotted px-1">
                      {formatIndianDate(a.periodEnd)}
                    </span>{' '}
                    रोजी संपणाऱ्या{' '}
                    <span className="font-bold underline decoration-dotted px-1">
                      {a.periodYearsLabel || '१ वर्ष'}
                    </span>{' '}
                    च्या मुदतीसाठी येणे असलेली{' '}
                    <span className="font-extrabold underline decoration-dotted px-1">
                      ₹{a.demandAmount}
                    </span>{' '}
                    रुपयाच्या रक्कमेची मागणी करीत आहे.
                  </p>

                  <p className="text-justify">
                    आणि ह्या लेखाची बजावणी केल्याच्या तारखेपासून{' '}
                    <span className="font-extrabold">{a.dueDays || 30} (तीस)</span> दिवसाचे आंत उक्त रक्कम व या मागणीच्या लेखाबद्दलची फी रुपये{' '}
                    <span className="font-extrabold underline decoration-dotted px-1">
                      {a.noticeFeeRupees}
                    </span>{' '}
                    नये पैसे{' '}
                    <span className="font-bold underline decoration-dotted px-1">
                      {a.noticeFeePaise || 0}
                    </span>{' '}
                    (एकूण <span className="font-extrabold">₹{a.totalPayable}</span>) ही{' '}
                    <span className="font-bold underline decoration-dotted px-1">{village}</span> येथील ग्रामपंचायतीच्या कार्यालयात भरण्यात आली नाही, किंवा ती न भरल्याबद्दल पंचायतीची खात्री होईल अशारितीने पुरेसे कारण दर्शविण्यात आले नाही तर ती रक्कम खर्चासह वसूल करण्यासाठी जप्तीचे अधिपत्र काढण्यात येईल.
                  </p>

                  <p className="pt-2">
                    दिनांक{' '}
                    <span className="font-bold underline decoration-dotted px-2">
                      {formatIndianDate(a.noticeDate)}
                    </span>{' '}
                    <span className="font-bold underline decoration-dotted px-2">
                      {a.orderPlace || village}
                    </span>{' '}
                    येथील पंचायतीच्या आदेशावरुन, (घर क्र. #{a.propertyNumber}
                    {a.billNumber ? ` • बिल क्र. ${a.billNumber}` : ''})
                  </p>
                </div>
              </div>
            );
          })()}

          {/* Statutory Signatures */}
          <div className="pt-6 grid grid-cols-2 gap-6 items-end border-t border-slate-200">
            <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {tr(
                  'Computer-generated Gram Panchayat Statutory Extract.',
                  'संगणकीकृत ग्रामपंचायत अधिकृत नमुना प्रत.'
                )}
              </span>
            </div>
            <div className="text-right space-y-6">
              <div className="h-8" />
              <div className="inline-block border-t border-slate-800 pt-1.5 px-4 text-center">
                <p className="text-xs font-bold text-slate-900">
                  सचिव / वसुली अधिकारी / ग्रामपंचायत अधिकारी
                </p>
                <p className="text-[10px] text-slate-500">{gpNameMr}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
