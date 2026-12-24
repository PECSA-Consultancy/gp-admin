'use client';

import React from 'react';
import { Building2, Printer, QrCode, ShieldCheck, X } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import type {
  BilingualText,
  CertificateType,
  CitizenCertificateData,
  GramSabhaMeetingData,
  WebsiteData,
} from '@/types';
import { formatIndianDate, pickText } from '@/components/housing/housingConstants';

export const CERT_TYPE_LABELS: Record<CertificateType, BilingualText> = {
  residence: { en: 'Residence Certificate', mr: 'रहिवासी दाखला' },
  income: { en: 'Income Certificate', mr: 'उत्पन्नाचा दाखला' },
  no_dues: { en: 'Tax No-Dues Certificate', mr: 'थकबाकी नसल्याचे प्रमाणपत्र (ना-हरकत)' },
  water_noc: { en: 'Water Connection NOC', mr: 'नळ जोडणी ना-हरकत प्रमाणपत्र' },
  construction_noc: { en: 'Building / Housing NOC', mr: 'घर बांधकाम परवानगी ना-हरकत' },
  vital_extract: { en: 'Birth / Death / Marriage Extract', mr: 'जन्म / मृत्यू / विवाह नोंद दाखला' },
};

export function CertificatePrintModal({
  certificate,
  meeting,
  website,
  onClose,
}: {
  certificate?: CitizenCertificateData | null;
  meeting?: GramSabhaMeetingData | null;
  website: WebsiteData | null;
  onClose: () => void;
}) {
  const { tr, isMr } = useAdmin();
  if (!certificate && !meeting) return null;

  const gpNameMr = website?.marathiName || website?.name || 'ग्रामपंचायत';
  const gpNameEn = website?.name || 'Gram Panchayat';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs overflow-y-auto p-3 sm:p-6 print:static print:bg-white print:p-0 print:overflow-visible"
    >
      <div className="max-w-3xl mx-auto space-y-3 print:max-w-none print:space-y-0">
        <div className="no-print flex items-center justify-between gap-3 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg">
          <span className="text-xs font-semibold truncate">
            {tr('Official A4 Print Preview', 'अधिकृत A4 प्रिंट पूर्वदृश्य')}
          </span>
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
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="print-sheet bg-white rounded-2xl border-2 border-slate-800 shadow-2xl p-6 sm:p-10 text-slate-900 space-y-6">
          {/* GP Letterhead */}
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
                  महाराष्ट्र शासन | Government of Maharashtra
                </p>
                <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  {gpNameMr} ({gpNameEn})
                </h1>
                <p className="text-xs text-slate-600">
                  तालुका: {website?.taluka || '—'} &bull; जिल्हा: {website?.district || '—'}
                  {website?.lgdCode ? ` • LGD: ${website.lgdCode}` : ''}
                </p>
              </div>
            </div>
            {certificate && (
              <div className="text-right text-xs shrink-0">
                <p className="font-extrabold text-slate-900">{certificate.certificateNumber}</p>
                <p className="text-slate-600">दिनांक: {formatIndianDate(certificate.issueDate)}</p>
              </div>
            )}
            {meeting && (
              <div className="text-right text-xs shrink-0">
                <p className="font-extrabold text-slate-900">{meeting.meetingNumber}</p>
                <p className="text-slate-600">दिनांक: {formatIndianDate(meeting.meetingDate)}</p>
              </div>
            )}
          </div>

          {certificate && (
            <div className="space-y-5">
              <div className="bg-slate-100 border border-slate-400 rounded-xl px-4 py-3 text-center">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  {CERT_TYPE_LABELS[certificate.certificateType]?.mr}
                </h2>
                <p className="text-xs font-bold text-slate-600 uppercase">
                  {CERT_TYPE_LABELS[certificate.certificateType]?.en}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-between items-start text-sm leading-7">
                <div className="space-y-3 flex-1">
                  <p>
                    प्रमाणीत करण्यात येते की, श्री. / श्रीमती{' '}
                    <span className="font-extrabold underline decoration-dotted px-1">
                      {certificate.applicantName?.mr || certificate.applicantName?.en}
                    </span>{' '}
                    {certificate.fatherOrSpouseName?.mr || certificate.fatherOrSpouseName?.en ? (
                      <>
                        (वडिलांचे/पतीचे नाव:{' '}
                        <span className="font-bold">
                          {pickText(certificate.fatherOrSpouseName, isMr)}
                        </span>
                        )
                      </>
                    ) : null}{' '}
                    हे <span className="font-bold">{gpNameMr}</span> येथील कायमचे / अधिकृत रहिवासी आहेत.
                  </p>
                  <p className="text-xs text-slate-700">
                    This is to certify that{' '}
                    <span className="font-bold">
                      {certificate.applicantName?.en || certificate.applicantName?.mr}
                    </span>{' '}
                    is verified on the official records of <span className="font-bold">{gpNameEn}</span>.
                  </p>

                  <table className="w-full border border-slate-300 border-collapse text-xs mt-2">
                    <tbody>
                      <tr className="border-b border-slate-300">
                        <th className="w-2/5 text-left py-2 px-3 bg-slate-50 font-bold border-r border-slate-300">
                          {tr('Purpose / Reason', 'दाखल्याचे प्रयोजन')}
                        </th>
                        <td className="py-2 px-3">{pickText(certificate.purpose, isMr)}</td>
                      </tr>
                      {certificate.propertyNumber && (
                        <tr className="border-b border-slate-300">
                          <th className="text-left py-2 px-3 bg-slate-50 font-bold border-r border-slate-300">
                            {tr('House / Ward No.', 'घर क्र. व प्रभाग')}
                          </th>
                          <td className="py-2 px-3">
                            #{certificate.propertyNumber} ({certificate.wardNumber || '—'})
                          </td>
                        </tr>
                      )}
                      {certificate.certificateType === 'income' && (
                        <tr className="border-b border-slate-300">
                          <th className="text-left py-2 px-3 bg-slate-50 font-bold border-r border-slate-300">
                            {tr('Annual Family Income', 'वार्षिक उत्पन्न')}
                          </th>
                          <td className="py-2 px-3 font-bold">
                            ₹{certificate.annualIncome || 0} / year
                          </td>
                        </tr>
                      )}
                      {certificate.certificateType === 'no_dues' && (
                        <tr className="border-b border-slate-300">
                          <th className="text-left py-2 px-3 bg-slate-50 font-bold border-r border-slate-300">
                            {tr('Gram Panchayat Tax Clearance', 'ग्रामपंचायत कर थकबाकी स्थिती')}
                          </th>
                          <td className="py-2 px-3 font-bold text-emerald-700">
                            {certificate.noDuesVerified
                              ? tr('Zero Arrears Verified (No Dues)', 'कोणतीही थकबाकी नाही (सत्यापित)')
                              : tr('Certified by Issuing Officer', 'अधिकाऱ्यामार्फत प्रमाणित')}
                          </td>
                        </tr>
                      )}
                      {(certificate.aadhaarLast4 || certificate.rationCardNo) && (
                        <tr>
                          <th className="text-left py-2 px-3 bg-slate-50 font-bold border-r border-slate-300">
                            {tr('Identity Reference', 'ओळख संदर्भ')}
                          </th>
                          <td className="py-2 px-3">
                            {certificate.aadhaarLast4 ? `Aadhaar: XXXX-XXXX-${certificate.aadhaarLast4}` : ''}
                            {certificate.rationCardNo ? ` • Ration Card: ${certificate.rationCardNo}` : ''}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {certificate.photoUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={certificate.photoUrl}
                    alt="Applicant"
                    className="w-24 h-28 object-cover rounded-lg border border-slate-300 shrink-0"
                  />
                )}
              </div>

              <div className="pt-6 grid grid-cols-2 gap-6 items-end border-t border-slate-200">
                <div className="flex items-center gap-2 text-[11px] text-slate-600">
                  <QrCode className="w-9 h-9 text-slate-800 shrink-0" />
                  <div>
                    <p className="font-extrabold text-slate-900">
                      Verify Code: {certificate.verificationHash}
                    </p>
                    <p className="flex items-center gap-1 text-emerald-700 font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" /> Digitally Recorded GP Dakhla
                    </p>
                  </div>
                </div>
                <div className="text-right space-y-6">
                  <div className="h-8" />
                  <div className="inline-block border-t border-slate-800 pt-1.5 px-4 text-center">
                    <p className="text-xs font-bold text-slate-900">
                      सरपंच / ग्रामविकास अधिकारी ({certificate.officerName || 'Gramsevak'})
                    </p>
                    <p className="text-[10px] text-slate-500">{gpNameMr}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {meeting && (
            <div className="space-y-4">
              <div className="bg-slate-100 border border-slate-400 rounded-xl px-4 py-3 text-center">
                <h2 className="text-base font-extrabold text-slate-900">
                  {meeting.title?.mr || meeting.title?.en}
                </h2>
                <p className="text-xs text-slate-600 font-bold">
                  {meeting.meetingNumber} &bull; {pickText(meeting.venue, isMr)} &bull;{' '}
                  {meeting.meetingTime || '11:00 AM'}
                </p>
              </div>

              <div className="text-xs space-y-3">
                <div>
                  <h4 className="font-extrabold text-slate-800 uppercase mb-1">
                    {tr('Agenda / Subjects', 'सभेची विषयपत्रिका')}
                  </h4>
                  <p className="p-3 bg-slate-50 rounded-lg border border-slate-200 whitespace-pre-line">
                    {pickText(meeting.agenda, isMr)}
                  </p>
                </div>

                <div>
                  <h4 className="font-extrabold text-slate-800 uppercase mb-1">
                    {tr('Resolutions Passed (Tharao)', 'मंजूर झालेले ठराव')}
                  </h4>
                  <ul className="list-disc pl-5 space-y-1">
                    {meeting.resolutions.length > 0 ? (
                      meeting.resolutions.map((r, i) => <li key={i}>{r}</li>)
                    ) : (
                      <li className="text-slate-400">—</li>
                    )}
                  </ul>
                </div>

                {(meeting.minutes?.en || meeting.minutes?.mr) && (
                  <div>
                    <h4 className="font-extrabold text-slate-800 uppercase mb-1">
                      {tr('Meeting Minutes (Itivrutta)', 'इतिवृत्त')}
                    </h4>
                    <p className="p-3 bg-slate-50 rounded-lg border border-slate-200 whitespace-pre-line">
                      {pickText(meeting.minutes, isMr)}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap justify-between gap-2 pt-2 font-bold text-slate-700 border-t border-slate-200">
                  <span>
                    {tr('Total Attendance', 'एकूण उपस्थिती')}: {meeting.attendanceCount} (
                    {tr('Women', 'महिला')}: {meeting.womenAttendanceCount})
                  </span>
                  <span>
                    {tr('Quorum', 'गणपूर्ती')}:{' '}
                    {meeting.quorumMet ? tr('Met', 'पूर्ण') : tr('Adjourned', 'अपूर्ण')}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
