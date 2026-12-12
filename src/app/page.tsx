import Link from 'next/link';
import {
  Landmark,
  ShieldCheck,
  Globe2,
  Layers,
  ArrowRight,
  Lock,
  CheckCircle2,
} from 'lucide-react';

export default function RootHomePage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col justify-between">
      {/* Indian Tricolor Top Accent Bar */}
      <div>
        <div className="h-1.5 w-full bg-linear-to-r from-orange-500 via-white to-emerald-600" />

        <header className="bg-white border-b border-slate-200 px-6 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
                <Landmark className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-base tracking-tight text-slate-900 block">
                  Smart Gram Panchayat ERP &amp; CMS
                </span>
                <span className="text-[11px] text-slate-500 font-medium block">
                  Government of Maharashtra &bull; Panchayati Raj Digital Grid
                </span>
              </div>
            </div>

            <Link
              href="/login"
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-2"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Sign In to Control Centre</span>
            </Link>
          </div>
        </header>
      </div>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto px-6 py-12 space-y-10 w-full">
        <div className="bg-linear-to-r from-blue-700 via-blue-800 to-indigo-950 rounded-2xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="absolute -right-24 -top-24 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-bold uppercase tracking-widest text-blue-100">
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              <span>Multi-Tenant Administrative Control Grid</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Unified CMS &amp; Role-Based Portal for Gram Panchayats
            </h1>

            <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed">
              Manage Gram Panchayat notices, officials, welfare schemes, citizen services, public
              facilities, and citizen grievances in English &amp; Marathi—with granular multi-module
              user permissions controlled by Super Admin.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                href="/login"
                className="px-7 py-3.5 rounded-xl bg-white hover:bg-blue-50 text-blue-900 font-extrabold text-sm shadow-lg transition-all flex items-center gap-2"
              >
                <span>Launch Control Centre</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 flex items-center justify-center">
              <Globe2 className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base text-slate-900">
              Super Admin Multi-Portal Control
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Switch across Gram Panchayat portals (`gpgankhaira.in`, `gpkatangi.in`), register new
              GPs, and assign multiple modules per user from one interface.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base text-slate-900">
              Focused Website Admin Suite
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Streamlined workspace for Notices, Officials, Schemes, Services, Gallery,
              Facilities, Contact Info, and Kanban Grievance Redressal.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base text-slate-900">
              Granular Multi-Module RBAC
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Assign combined roles (e.g., Website Admin + Sarpanch + Tax Collector) per Gram
              Panchayat user with strict tenant isolation.
            </p>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-5 text-center text-xs text-slate-500">
        <p>Maharashtra Gram Panchayat ERP &amp; CMS &bull; Designed &amp; Powered by Pecsa IT Solutions</p>
      </footer>
    </div>
  );
}
