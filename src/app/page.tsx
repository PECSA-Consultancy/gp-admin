import Link from 'next/link';
import {
  Building2,
  ShieldCheck,
  Globe2,
  Layers,
  ArrowRight,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export default function RootHomePage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-emerald-950 to-slate-900 text-white flex flex-col justify-between">
      {/* Navigation */}
      <header className="border-b border-white/10 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-lg">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-white block">
                Gram Panchayat Admin Portal
              </span>
              <span className="text-[11px] text-emerald-300 block">
                Government of Maharashtra &bull; Panchayati Raj
              </span>
            </div>
          </div>

          <Link
            href="/login"
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md hover:shadow-lg transition-all flex items-center gap-2"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Sign In to Admin Panel</span>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-5xl mx-auto px-6 py-16 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-900/60 border border-emerald-400/30 text-xs font-semibold text-emerald-200">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Multi-Tenant Content Management System</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight max-w-3xl mx-auto leading-tight">
          Centralized Admin Panel for All Gram Panchayat Portals
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Manage, publish, and customize every section across all Gram Panchayat websites from a
          single dashboard. Role-based access control for Super Admins and Panchayat Admins.
        </p>

        {/* Action Buttons */}
        <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/login"
            className="px-8 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-xl hover:shadow-2xl transition-all flex items-center gap-2"
          >
            <span>Launch Admin Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Feature Highlights */}
        <div className="pt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center">
              <Globe2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-white">Super Admin & Dropdown Switcher</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Superadmin can edit all websites with a seamless topbar dropdown switcher (e.g.{' '}
              <code>gpgankhaira.in</code>, <code>gpkatangi.in</code>).
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-white">Panchayat Admin Isolation</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              GP Admins are strictly scoped to their assigned website with tenant-level data security
              and zero cross-panchayat leaks.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-white">Every Page & Every Section</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Full CMS to edit Hero Banners, Village Stats, Leadership Desk, Notices, Schemes,
              Services, Facilities, Gallery, and Citizen Grievances in English & Marathi.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-500">
        <p>Maharashtra Gram Panchayat CMS &bull; Designed & Powered by Pecsa IT Solutions</p>
      </footer>
    </div>
  );
}
