'use client';

import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Edit3,
  Plus,
  Printer,
  Search,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { ModuleGuard, PageHeader } from '@/components/layout/PageHeader';
import { useTenantCollection, getGpDisplayName } from '@/hooks/useTenantCollection';
import {
  DocumentChecklistField,
  EmptyStateCard,
  FIELD_CONTROL_CLASS,
  LoadingCard,
} from '@/components/ui/AdminPrimitives';
import { BilingualField } from '@/components/ui/BilingualField';
import { MediaUploadField } from '@/components/ui/MediaUploadField';
import { ModalDialog, ModalFooter } from '@/components/ui/ModalDialog';
import type {
  BilingualText,
  CitizenHouseholdData,
  GramSabhaMeetingData,
  GramSabhaMeetingType,
} from '@/types';
import { formatIndianDate, pickText } from '@/components/housing/housingConstants';
import { CertificatePrintModal } from '@/components/erp/CertificatePrintModal';

type GovTab = 'meetings' | 'households';

const MEETING_TYPE_LABELS: Record<GramSabhaMeetingType, BilingualText> = {
  gram_sabha: { en: 'Gram Sabha', mr: 'ग्रामसभा' },
  masik_sabha: { en: 'Masik Sabha (Monthly)', mr: 'मासिक सभा' },
  mahila_sabha: { en: 'Mahila Sabha', mr: 'महिला सभा' },
  special_sabha: { en: 'Special Assembly', mr: 'विशेष सभा' },
};

function createEmptyMeeting(): GramSabhaMeetingData {
  return {
    siteCode: '',
    meetingNumber: '',
    meetingType: 'gram_sabha',
    meetingDate: new Date().toISOString().split('T')[0],
    meetingTime: '11:00 AM',
    venue: { en: 'Gram Panchayat Office Courtyard', mr: 'ग्रामपंचायत कार्यालय प्रांगण' },
    title: { en: '', mr: '' },
    agenda: { en: '', mr: '' },
    minutes: { en: '', mr: '' },
    resolutions: [],
    presidingOfficer: 'Sarpanch',
    attendanceCount: 0,
    womenAttendanceCount: 0,
    quorumMet: true,
    attachmentUrl: '',
    status: 'scheduled',
  };
}

function createEmptyHousehold(): CitizenHouseholdData {
  return {
    siteCode: '',
    householdUid: '',
    propertyNumber: '',
    wardNumber: 'Ward 1',
    headName: { en: '', mr: '' },
    mobile: '',
    familyMembersCount: 4,
    annualIncome: 80000,
    socialCategory: 'obc',
    rationCardType: 'bpl',
    occupation: 'farmer',
    hasAgriculturalLand: true,
    isWidowHeaded: false,
    hasSeniorCitizen: false,
    hasDisabledMember: false,
    needsGharkul: false,
    remarks: { en: '', mr: '' },
  };
}

function getEligibleSchemes(h: CitizenHouseholdData, isMr: boolean): string[] {
  const matches: string[] = [];
  if (h.needsGharkul || h.rationCardType === 'bpl' || h.rationCardType === 'aay') {
    if (h.socialCategory === 'sc') {
      matches.push(isMr ? 'रमाई आवास घरकुल योजना' : 'Ramai Awas Gharkul Yojana');
    } else if (h.socialCategory === 'st') {
      matches.push(isMr ? 'शबरी आदिवासी घरकुल योजना' : 'Shabari Awas Yojana');
    } else {
      matches.push(isMr ? 'प्रधानमंत्री आवास / मोदी आवास योजना' : 'PMAY-G / Modi Awas Yojana');
    }
  }
  if (h.hasAgriculturalLand || h.occupation === 'farmer') {
    matches.push(isMr ? 'पीएम-किसान व नमो शेतकरी सन्मान निधी' : 'PM-KISAN & Namo Shetkari');
  }
  if (h.isWidowHeaded || h.hasSeniorCitizen || h.hasDisabledMember) {
    matches.push(
      isMr ? 'संजय गांधी निराधार / श्रावणबाळ निवृत्तीवेतन' : 'Sanjay Gandhi Niradhar / Shravanbal Pension'
    );
  }
  if (h.rationCardType === 'bpl' || h.rationCardType === 'aay' || h.annualIncome <= 120000) {
    matches.push(
      isMr ? 'महात्मा फुले जन आरोग्य / आयुष्मान भारत' : 'Ayushman Bharat / MJPJAY Health Cover'
    );
  }
  if (h.occupation === 'agri_labor' || h.rationCardType === 'bpl') {
    matches.push(isMr ? 'मनरेगा रोजगार हमी कार्ड' : 'MGNREGA Job Card');
  }
  return matches;
}

function GovernanceWorkspace() {
  const { activeWebsite, selectedSiteCode, tr, isMr } = useAdmin();
  const gpDisplayName = getGpDisplayName(activeWebsite, selectedSiteCode, isMr);

  const {
    items: meetings,
    loading: loadingMeetings,
    reload: reloadMeetings,
    removeItem: removeMeeting,
  } = useTenantCollection<GramSabhaMeetingData>({
    endpoint: 'governance/meetings',
    dataKey: 'meetings',
  });

  const {
    items: households,
    loading: loadingHouseholds,
    reload: reloadHouseholds,
    removeItem: removeHousehold,
  } = useTenantCollection<CitizenHouseholdData>({
    endpoint: 'governance/households',
    dataKey: 'households',
  });

  const [activeTab, setActiveTab] = useState<GovTab>('meetings');
  const [searchTerm, setSearchTerm] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [meetingModalOpen, setMeetingModalOpen] = useState(false);
  const [meetingEditing, setMeetingEditing] = useState<GramSabhaMeetingData | null>(null);
  const [meetingForm, setMeetingForm] = useState<GramSabhaMeetingData>(createEmptyMeeting);
  const [printMeeting, setPrintMeeting] = useState<GramSabhaMeetingData | null>(null);

  const [hhModalOpen, setHhModalOpen] = useState(false);
  const [hhEditing, setHhEditing] = useState<CitizenHouseholdData | null>(null);
  const [hhForm, setHhForm] = useState<CitizenHouseholdData>(createEmptyHousehold);

  const filteredMeetings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return meetings.filter((m) => {
      if (!q) return true;
      return `${m.meetingNumber} ${m.title?.en || ''} ${m.title?.mr || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [meetings, searchTerm]);

  const filteredHouseholds = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return households.filter((h) => {
      if (!q) return true;
      return `${h.householdUid} ${h.propertyNumber || ''} ${h.headName?.en || ''} ${
        h.headName?.mr || ''
      }`
        .toLowerCase()
        .includes(q);
    });
  }, [households, searchTerm]);

  const saveMeetingRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const url = meetingEditing?._id
        ? `/api/governance/meetings/${meetingEditing._id}?siteCode=${encodeURIComponent(
            selectedSiteCode
          )}`
        : `/api/governance/meetings?siteCode=${encodeURIComponent(selectedSiteCode)}`;
      const res = await fetch(url, {
        method: meetingEditing?._id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...meetingForm, siteCode: selectedSiteCode }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(json.error || tr('Failed saving meeting', 'सभा जतन करण्यात अडचण'));
        return;
      }
      setMeetingModalOpen(false);
      await reloadMeetings();
    } finally {
      setSaving(false);
    }
  };

  const saveHouseholdRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const url = hhEditing?._id
        ? `/api/governance/households/${hhEditing._id}?siteCode=${encodeURIComponent(
            selectedSiteCode
          )}`
        : `/api/governance/households?siteCode=${encodeURIComponent(selectedSiteCode)}`;
      const res = await fetch(url, {
        method: hhEditing?._id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...hhForm, siteCode: selectedSiteCode }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(json.error || tr('Failed saving household', 'कुटुंब नोंद जतन करण्यात अडचण'));
        return;
      }
      setHhModalOpen(false);
      await reloadHouseholds();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className={printMeeting ? 'no-print space-y-6' : 'space-y-6'}>
        <PageHeader
          badge={tr('SMART GOVERNANCE & GRAM SABHA', 'स्मार्ट प्रशासन व ग्रामसभा')}
          badgeTone="indigo"
          title={tr('Gram Sabha & Eligibility Engine', 'ग्रामसभा व योजना पात्रता प्रणाली')}
          subtitle={tr(
            `Schedule Gram Sabhas, record resolutions, and auto-match households to welfare schemes for ${gpDisplayName}.`,
            `${gpDisplayName} साठी ग्रामसभा इतिवृत्त/ठराव व कुटुंब योजना पात्रता तपासणी व्यवस्थापित करा.`
          )}
          actions={
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                if (activeTab === 'meetings') {
                  setMeetingEditing(null);
                  setMeetingForm({ ...createEmptyMeeting(), siteCode: selectedSiteCode });
                  setMeetingModalOpen(true);
                } else {
                  setHhEditing(null);
                  setHhForm({ ...createEmptyHousehold(), siteCode: selectedSiteCode });
                  setHhModalOpen(true);
                }
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>
                {activeTab === 'meetings'
                  ? tr('Schedule Gram Sabha', 'नवीन ग्रामसभा नोंदवा')
                  : tr('Add Household Profile', 'नवीन कुटुंब नोंदवा')}
              </span>
            </button>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <span className="text-xs font-semibold text-slate-500">
              {tr('Gram Sabha Meetings', 'एकूण सभा')}
            </span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{meetings.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <span className="text-xs font-semibold text-slate-500">
              {tr('Resolutions Passed', 'मंजूर ठराव')}
            </span>
            <p className="text-2xl font-extrabold text-indigo-700 mt-1">
              {meetings.reduce((a, m) => a + (m.resolutions?.length || 0), 0)}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <span className="text-xs font-semibold text-slate-500">
              {tr('Registered Households', 'नोंदवलेली कुटुंबे')}
            </span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{households.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <span className="text-xs font-semibold text-slate-500">
              {tr('Gharkul Eligible Needs', 'घरकुल गरजू कुटुंबे')}
            </span>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1">
              {households.filter((h) => h.needsGharkul).length}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-2 grid grid-cols-1 sm:grid-cols-2 gap-2 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab('meetings')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'meetings'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <CalendarClock className="w-4 h-4" />
            <span>
              {tr('Gram Sabha Scheduler & Resolutions', 'ग्रामसभा वेळापत्रक व ठराव')} ({meetings.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('households')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'households'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {tr('Households & Scheme Eligibility Engine', 'कुटुंबे व योजना पात्रता तपासणी')} (
              {households.length})
            </span>
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={tr('Search meetings, resolutions, or households...', 'सभा, ठराव किंवा कुटुंब शोधा...')}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
            />
          </div>
        </div>

        {activeTab === 'meetings' ? (
          loadingMeetings ? (
            <LoadingCard message={tr('Loading Gram Sabha records...', 'ग्रामसभा नोंदी लोड होत आहेत...')} />
          ) : filteredMeetings.length === 0 ? (
            <EmptyStateCard
              icon={<CalendarClock className="w-10 h-10" />}
              title={tr('No Gram Sabha meetings scheduled yet', 'अद्याप ग्रामसभा नोंदवलेली नाही')}
              subtitle={tr(
                'Schedule your Gram Sabha, record citizen attendance & resolutions, and print official minutes.',
                'ग्रामसभा वेळापत्रक, उपस्थिती व ठराव नोंदवा आणि अधिकृत इतिवृत्त प्रिंट करा.'
              )}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredMeetings.map((m) => (
                <div
                  key={m._id}
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-extrabold text-indigo-700">
                        {m.meetingNumber} &bull; {pickText(MEETING_TYPE_LABELS[m.meetingType], isMr)} &bull;{' '}
                        {formatIndianDate(m.meetingDate)}
                      </span>
                      <h3 className="font-bold text-sm text-slate-900 mt-0.5">
                        {pickText(m.title, isMr)}
                      </h3>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold uppercase">
                      {m.status}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 flex flex-wrap gap-3">
                    <span>
                      <Users className="w-3.5 h-3.5 inline mr-1" />
                      {m.attendanceCount} ({tr('Women', 'महिला')}: {m.womenAttendanceCount})
                    </span>
                    <span>
                      <CheckCircle2 className="w-3.5 h-3.5 inline mr-1 text-emerald-600" />
                      {m.resolutions?.length || 0} {tr('Resolutions', 'ठराव')}
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setPrintMeeting(m)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> {tr('Print Minutes', 'इतिवृत्त प्रिंट')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg(null);
                        setMeetingEditing(m);
                        setMeetingForm({ ...createEmptyMeeting(), ...m });
                        setMeetingModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void removeMeeting(
                          m._id,
                          tr(`Delete meeting ${m.meetingNumber}?`, `सभा ${m.meetingNumber} हटवायची का?`)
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
        ) : loadingHouseholds ? (
          <LoadingCard message={tr('Loading households...', 'कुटुंब माहिती लोड होत आहे...')} />
        ) : filteredHouseholds.length === 0 ? (
          <EmptyStateCard
            icon={<Users className="w-10 h-10" />}
            title={tr('No citizen households added yet', 'अद्याप कुटुंब नोंद नाही')}
            subtitle={tr(
              'Add household profiles to automatically match eligible Central & State welfare schemes.',
              'पात्र शासकीय योजना आपोआप तपासण्यासाठी गावातील कुटुंबांची नोंद करा.'
            )}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredHouseholds.map((hh) => {
              const matched = getEligibleSchemes(hh, isMr);
              return (
                <div
                  key={hh._id}
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-extrabold text-indigo-700">
                        {hh.householdUid} &bull; {hh.wardNumber}
                        {hh.propertyNumber ? ` • House #${hh.propertyNumber}` : ''}
                      </span>
                      <h3 className="font-bold text-sm text-slate-900 mt-0.5">
                        {pickText(hh.headName, isMr)}
                      </h3>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold uppercase">
                      {hh.rationCardType} &bull; {hh.socialCategory}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600">
                    {hh.familyMembersCount} {tr('Members', 'सदस्य')} &bull; ₹{hh.annualIncome}/yr
                  </div>

                  <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 space-y-1">
                    <div className="text-[11px] font-extrabold text-emerald-900 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      {tr('Auto-Matched Eligible Schemes', 'पात्र शासकीय योजना')} ({matched.length})
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {matched.length > 0 ? (
                        matched.map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded bg-white text-emerald-800 border border-emerald-200 text-[10px] font-semibold"
                          >
                            {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] text-slate-500">
                          {tr('General citizen services eligible', 'सर्वसाधारण नागरिक सेवा')}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg(null);
                        setHhEditing(hh);
                        setHhForm({ ...createEmptyHousehold(), ...hh });
                        setHhModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void removeHousehold(
                          hh._id,
                          tr(
                            `Delete household ${hh.householdUid}?`,
                            `कुटुंब ${hh.householdUid} हटवायचे का?`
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
        )}
      </div>

      {/* Meeting Modal */}
      <ModalDialog
        open={meetingModalOpen}
        onClose={() => !saving && setMeetingModalOpen(false)}
        busy={saving}
        maxWidthClass="max-w-2xl"
        icon={<CalendarClock className="w-5 h-5 text-indigo-600 shrink-0" />}
        title={
          meetingEditing
            ? tr('Edit Gram Sabha Record', 'ग्रामसभा संपादित करा')
            : tr('Schedule / Record Gram Sabha', 'नवीन ग्रामसभा नोंदवा')
        }
      >
        <form onSubmit={saveMeetingRecord} className="space-y-4 mt-4">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {tr('Meeting Type', 'सभेचा प्रकार')}
              </label>
              <select
                value={meetingForm.meetingType}
                onChange={(e) =>
                  setMeetingForm({
                    ...meetingForm,
                    meetingType: e.target.value as GramSabhaMeetingType,
                  })
                }
                className={FIELD_CONTROL_CLASS}
              >
                {(Object.keys(MEETING_TYPE_LABELS) as GramSabhaMeetingType[]).map((k) => (
                  <option key={k} value={k}>
                    {pickText(MEETING_TYPE_LABELS[k], isMr)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {tr('Date', 'दिनांक')}
              </label>
              <input
                type="date"
                required
                value={meetingForm.meetingDate}
                onChange={(e) => setMeetingForm({ ...meetingForm, meetingDate: e.target.value })}
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {tr('Status', 'स्थिती')}
              </label>
              <select
                value={meetingForm.status}
                onChange={(e) =>
                  setMeetingForm({
                    ...meetingForm,
                    status: e.target.value as GramSabhaMeetingData['status'],
                  })
                }
                className={FIELD_CONTROL_CLASS}
              >
                <option value="scheduled">{tr('Scheduled', 'नियोजित')}</option>
                <option value="completed">{tr('Completed', 'संपन्न')}</option>
                <option value="cancelled">{tr('Cancelled', 'रद्द')}</option>
              </select>
            </div>
          </div>

          <BilingualField
            requiredEn={!isMr}
            requiredMr={isMr}
            value={meetingForm.title}
            onChange={(next) => setMeetingForm((prev) => ({ ...prev, title: next }))}
            enLabel="Meeting Title (EN)"
            mrLabel="सभेचे शीर्षक (मराठी)"
            enPlaceholder="e.g. Republic Day Special Gram Sabha"
            mrPlaceholder="उदा. प्रजासत्ताक दिन विशेष ग्रामसभा"
          />

          <BilingualField
            type="textarea"
            rows={2}
            value={meetingForm.agenda}
            onChange={(next) => setMeetingForm((prev) => ({ ...prev, agenda: next }))}
            enLabel="Agenda Points (EN)"
            mrLabel="सभेची विषयपत्रिका (मराठी)"
            enPlaceholder="Key subjects to discuss"
            mrPlaceholder="सभेतील मुख्य विषय"
          />

          <DocumentChecklistField
            label={tr('Resolutions Passed (Tharao)', 'मंजूर ठराव जोडा')}
            documents={meetingForm.resolutions}
            onChange={(next) => setMeetingForm({ ...meetingForm, resolutions: next })}
            placeholder={tr('Type resolution & click Add', 'ठराव लिहा आणि जोडा क्लिक करा')}
          />

          <BilingualField
            type="textarea"
            rows={2}
            value={meetingForm.minutes || { en: '', mr: '' }}
            onChange={(next) => setMeetingForm((prev) => ({ ...prev, minutes: next }))}
            enLabel="Minutes Summary (EN)"
            mrLabel="इतिवृत्त सारांश (MR)"
            enPlaceholder="Meeting proceedings summary"
            mrPlaceholder="सभेचे संक्षिप्त इतिवृत्त"
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {tr('Total Attendance', 'एकूण उपस्थिती')}
              </label>
              <input
                type="number"
                min={0}
                value={meetingForm.attendanceCount}
                onChange={(e) =>
                  setMeetingForm({ ...meetingForm, attendanceCount: Number(e.target.value) || 0 })
                }
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {tr('Women Attendance', 'महिला उपस्थिती')}
              </label>
              <input
                type="number"
                min={0}
                value={meetingForm.womenAttendanceCount}
                onChange={(e) =>
                  setMeetingForm({
                    ...meetingForm,
                    womenAttendanceCount: Number(e.target.value) || 0,
                  })
                }
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 pt-6 cursor-pointer">
              <input
                type="checkbox"
                checked={meetingForm.quorumMet}
                onChange={(e) => setMeetingForm({ ...meetingForm, quorumMet: e.target.checked })}
              />
              <span>{tr('Quorum Met', 'गणपूर्ती पूर्ण')}</span>
            </label>
          </div>

          <MediaUploadField
            label={tr('Signed Minutes PDF / Photo', 'स्वाक्षरीत इतिवृत्त PDF / फोटो')}
            value={meetingForm.attachmentUrl || ''}
            onChange={(nextUrl) => setMeetingForm({ ...meetingForm, attachmentUrl: nextUrl })}
            siteCode={selectedSiteCode}
            accept="image/png,image/jpeg,image/webp,application/pdf,.pdf"
            previewMode="file"
            uploadOnly
            uploadLabelEn="Upload Minutes"
            uploadLabelMr="इतिवृत्त अपलोड"
          />

          <ModalFooter
            onCancel={() => setMeetingModalOpen(false)}
            saving={saving}
            submitLabel={tr('Save Gram Sabha Record', 'ग्रामसभा जतन करा')}
          />
        </form>
      </ModalDialog>

      {/* Household Modal */}
      <ModalDialog
        open={hhModalOpen}
        onClose={() => !saving && setHhModalOpen(false)}
        busy={saving}
        maxWidthClass="max-w-2xl"
        icon={<Users className="w-5 h-5 text-indigo-600 shrink-0" />}
        title={
          hhEditing
            ? tr('Edit Household Profile', 'कुटुंब माहिती संपादित करा')
            : tr('Add Citizen Household', 'नवीन कुटुंब नोंदवा')
        }
      >
        <form onSubmit={saveHouseholdRecord} className="space-y-4 mt-4">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
              {errorMsg}
            </div>
          )}

          <BilingualField
            requiredEn={!isMr}
            requiredMr={isMr}
            value={hhForm.headName}
            onChange={(next) => setHhForm((prev) => ({ ...prev, headName: next }))}
            enLabel="Household Head Name (EN)"
            mrLabel="कुटुंब प्रमुखाचे नाव (मराठी)"
            enPlaceholder="Full name"
            mrPlaceholder="पूर्ण नाव"
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {tr('Ward *', 'प्रभाग *')}
              </label>
              <input
                type="text"
                required
                value={hhForm.wardNumber}
                onChange={(e) => setHhForm({ ...hhForm, wardNumber: e.target.value })}
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {tr('House No.', 'घर क्र.')}
              </label>
              <input
                type="text"
                value={hhForm.propertyNumber || ''}
                onChange={(e) => setHhForm({ ...hhForm, propertyNumber: e.target.value })}
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {tr('Members', 'सदस्य')}
              </label>
              <input
                type="number"
                min={1}
                value={hhForm.familyMembersCount}
                onChange={(e) =>
                  setHhForm({ ...hhForm, familyMembersCount: Number(e.target.value) || 1 })
                }
                className={FIELD_CONTROL_CLASS}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {tr('Annual Income ₹', 'वार्षिक उत्पन्न ₹')}
              </label>
              <input
                type="number"
                min={0}
                value={hhForm.annualIncome}
                onChange={(e) => setHhForm({ ...hhForm, annualIncome: Number(e.target.value) || 0 })}
                className={FIELD_CONTROL_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {tr('Social Category', 'सामाजिक प्रवर्ग')}
              </label>
              <select
                value={hhForm.socialCategory}
                onChange={(e) =>
                  setHhForm({
                    ...hhForm,
                    socialCategory: e.target.value as CitizenHouseholdData['socialCategory'],
                  })
                }
                className={FIELD_CONTROL_CLASS}
              >
                <option value="general">General</option>
                <option value="obc">OBC</option>
                <option value="sc">SC</option>
                <option value="st">ST</option>
                <option value="nt_vjnt">NT / VJNT</option>
                <option value="sbc">SBC</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {tr('Ration Card', 'रेशन कार्ड')}
              </label>
              <select
                value={hhForm.rationCardType}
                onChange={(e) =>
                  setHhForm({
                    ...hhForm,
                    rationCardType: e.target.value as CitizenHouseholdData['rationCardType'],
                  })
                }
                className={FIELD_CONTROL_CLASS}
              >
                <option value="bpl">BPL (Yellow/Saffron)</option>
                <option value="aay">AAY (Antyodaya)</option>
                <option value="apl">APL (White)</option>
                <option value="none">None</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {tr('Occupation', 'व्यवसाय')}
              </label>
              <select
                value={hhForm.occupation}
                onChange={(e) =>
                  setHhForm({
                    ...hhForm,
                    occupation: e.target.value as CitizenHouseholdData['occupation'],
                  })
                }
                className={FIELD_CONTROL_CLASS}
              >
                <option value="farmer">{tr('Farmer', 'शेतकरी')}</option>
                <option value="agri_labor">{tr('Agri Labor', 'शेतमजूर')}</option>
                <option value="self_employed">{tr('Self Employed', 'स्वयंरोजगार')}</option>
                <option value="salaried">{tr('Salaried', 'नोकरी')}</option>
                <option value="other">{tr('Other', 'इतर')}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={hhForm.hasAgriculturalLand}
                onChange={(e) => setHhForm({ ...hhForm, hasAgriculturalLand: e.target.checked })}
              />
              <span>{tr('Has Farm Land', 'शेतजमीन आहे')}</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={hhForm.needsGharkul}
                onChange={(e) => setHhForm({ ...hhForm, needsGharkul: e.target.checked })}
              />
              <span>{tr('Needs Gharkul', 'घरकुल गरज आहे')}</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={hhForm.isWidowHeaded}
                onChange={(e) => setHhForm({ ...hhForm, isWidowHeaded: e.target.checked })}
              />
              <span>{tr('Widow Headed', 'विधवा महिला प्रमुख')}</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={hhForm.hasSeniorCitizen}
                onChange={(e) => setHhForm({ ...hhForm, hasSeniorCitizen: e.target.checked })}
              />
              <span>{tr('Senior Citizen', 'ज्येष्ठ नागरिक')}</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={hhForm.hasDisabledMember}
                onChange={(e) => setHhForm({ ...hhForm, hasDisabledMember: e.target.checked })}
              />
              <span>{tr('Divyang Member', 'दिव्यांग सदस्य')}</span>
            </label>
          </div>

          <ModalFooter
            onCancel={() => setHhModalOpen(false)}
            saving={saving}
            submitLabel={tr('Save Household Profile', 'कुटुंब नोंद जतन करा')}
          />
        </form>
      </ModalDialog>

      <CertificatePrintModal
        meeting={printMeeting}
        website={activeWebsite}
        onClose={() => setPrintMeeting(null)}
      />
    </div>
  );
}

export default function SmartGovernanceModulePage() {
  return (
    <ModuleGuard moduleKey="smart_governance">
      <GovernanceWorkspace />
    </ModuleGuard>
  );
}
