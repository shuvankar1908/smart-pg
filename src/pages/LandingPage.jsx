import React from 'react';
import {
  Zap,
  ArrowRight,
  ShieldCheck,
  Calculator,
  Users,
  PiggyBank,
  FileSpreadsheet,
  BarChart3,
  CheckCircle,
  GraduationCap,
  Sparkles,
  ChevronRight,
  Gauge,
  Sliders
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function LandingPage() {
  const { setCurrentPage, setShowSetupWizard, breakdown, budgetAnalysis } = useApp();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-800 dark:text-slate-100">
      {/* College Project Top Header Banner */}
      <div className="bg-brand-600 text-white text-xs font-semibold py-2 px-4 text-center tracking-wide flex items-center justify-center gap-2">
        <GraduationCap className="w-4 h-4" />
        <span>B.Tech / BCA / MCA Semester Mini Project — Smart PG Electricity Management & Bill Prediction System</span>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 dark:bg-brand-950/80 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 text-xs font-bold uppercase tracking-wider shadow-sm animate-pulse">
              <Zap className="w-4 h-4 fill-current" />
              <span>Smart Hostel & Shared Flat Energy Tracking</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Stop Roommate Arguments Over{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 via-sky-500 to-emerald-500">
                Electricity Bills.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Smart PG enables students living in PGs and hostels to track appliance wattage, predict monthly power costs, split bills fairly based on actual usage, and stay within their monthly budget.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setCurrentPage('dashboard')}
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-xl shadow-brand-500/25 flex items-center justify-center gap-2 transition hover:-translate-y-0.5"
              >
                <span>Open Live Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setCurrentPage('calculator')}
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 transition shadow-sm"
              >
                <Calculator className="w-4 h-4 text-brand-500" />
                <span>Quick Unit Calculator</span>
              </button>

              <button
                onClick={() => setShowSetupWizard(true)}
                className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/60 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-sm transition"
              >
                <Sliders className="w-4 h-4 inline mr-1 text-slate-500" /> Setup Room
              </button>
            </div>
          </div>

          {/* Interactive Metric Showcase Cards */}
          <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                <Gauge className="w-4 h-4 text-brand-500" /> Daily Units
              </div>
              <p className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                {breakdown.totalDailyKWh} <span className="text-xs font-normal text-slate-400">kWh/day</span>
              </p>
              <p className="text-[11px] text-slate-500 mt-1">From registered appliances</p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                <Sparkles className="w-4 h-4 text-amber-500" /> Predicted Bill
              </div>
              <p className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                ₹{breakdown.totalEstimatedCost}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">For 30-day billing period</p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                <PiggyBank className="w-4 h-4 text-emerald-500" /> Budget Health
              </div>
              <p className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400">
                {budgetAnalysis.usagePercentage}%
              </p>
              <p className="text-[11px] text-slate-500 mt-1">₹{budgetAnalysis.remaining} remaining</p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                <Users className="w-4 h-4 text-purple-500" /> Bill Splitting
              </div>
              <p className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                4 Modes
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Equal, Usage & Custom %</p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section className="py-16 bg-white dark:bg-slate-900/60 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400 mb-2">
              Engineered For Student Living
            </h2>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white">
              Complete Electricity Management Suite
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div
              onClick={() => setCurrentPage('appliances')}
              className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 hover:border-brand-400 hover:shadow-lg transition cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-2xl bg-brand-100 dark:bg-brand-950 text-brand-600 dark:text-brand-400 flex items-center justify-center mb-4 group-hover:scale-110 transition">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Appliance Auditing</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                Register fans, ACs, laptops, fridges and chargers. Automatically computes daily & monthly kWh using standard electrical formulas.
              </p>
              <div className="flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-brand-400">
                <span>Manage appliances</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Feature 2 */}
            <div
              onClick={() => setCurrentPage('predictor')}
              className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 hover:border-amber-400 hover:shadow-lg transition cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4 group-hover:scale-110 transition">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Bill Predictor & Actuals</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                Forecast monthly bills using flat or tiered tariff slabs. Input actual submeter readings to detect phantom loads or overbilling.
              </p>
              <div className="flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <span>Predict and compare bill</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Feature 3 */}
            <div
              onClick={() => setCurrentPage('roommates')}
              className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 hover:border-purple-400 hover:shadow-lg transition cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-4 group-hover:scale-110 transition">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Fair Roommate Bill Split</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                Equal split, usage-based (heavy desktop/AC owners pay their own personal share), custom percentages, and WhatsApp shareable links.
              </p>
              <div className="flex items-center gap-1 text-xs font-semibold text-purple-600 dark:text-purple-400">
                <span>Split bill among roommates</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Feature 4 */}
            <div
              onClick={() => setCurrentPage('budget')}
              className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 hover:border-emerald-400 hover:shadow-lg transition cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition">
                <PiggyBank className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Budget & Savings Engine</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                Multi-tier alerts at 75%, 90% and 100% budget. Calculate real rupee savings by switching to LEDs or cutting cooler usage hours.
              </p>
              <div className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <span>Calculate energy savings</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Feature 5 */}
            <div
              onClick={() => setCurrentPage('reports')}
              className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 hover:border-sky-400 hover:shadow-lg transition cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-2xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-4 group-hover:scale-110 transition">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Visual Analytics & Reports</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                Interactive Recharts graphs, appliance consumption breakdown, printable audit sheets, and instant CSV data export.
              </p>
              <div className="flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-400">
                <span>View charts & analytics</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Feature 6 */}
            <div
              onClick={() => setCurrentPage('settings')}
              className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 hover:border-slate-400 hover:shadow-lg transition cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-2xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center mb-4 group-hover:scale-110 transition">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Supabase PostgreSQL + RLS</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                Production-grade cloud database schema with Row Level Security. Seamless fallback to LocalStorage demo mode when offline.
              </p>
              <div className="flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <span>Configure database & settings</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* College Project Architecture & Viva Guide */}
      <section className="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-xl bg-brand-100 dark:bg-brand-950 text-brand-600">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">College Project Abstract & Viva Notes</h3>
              <p className="text-xs text-slate-500">Essential background for laboratory evaluation & project presentation</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-2">
            <div className="space-y-3">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">Problem Statement</h4>
              <p>
                In shared student accommodations (PGs and hostels), electricity bills frequently trigger disputes due to disparate appliance ownership (such as high-wattage gaming desktops, induction cooktops, or air coolers) and untracked energy consumption.
              </p>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-4">Mathematical Methodology</h4>
              <p className="font-mono bg-slate-100 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                Energy (kWh) = (Watts × Qty × Hours) / 1000<br/>
                Monthly Units = Daily kWh × Billing Days<br/>
                Total Cost = (Units × Tariff Rate) + Surcharges
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">Software Architecture</h4>
              <p>
                Built on a modular React 18 single-page application architecture with Vite bundler, Tailwind CSS design system, and Recharts visualization engine. Calculations are strictly isolated in pure TypeScript/JavaScript utility modules backed by automated unit tests.
              </p>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-4">Database & Security</h4>
              <p>
                Employs Supabase PostgreSQL relational database schema with Row Level Security (RLS) policies guaranteeing tenant privacy, paired with an offline LocalStorage engine for standalone demonstrations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
        <p>Smart PG Electricity Tracker • College Mini Project • Fully Functional Prototype</p>
      </footer>
    </div>
  );
}
