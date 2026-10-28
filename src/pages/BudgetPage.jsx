import React, { useState } from 'react';
import {
  PiggyBank,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Zap,
  ArrowRight,
  ShieldAlert,
  Flame,
  Clock,
  Sparkles,
  Check
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import {
  calculatePotentialSavings,
  calculateUsageReductionSavings
} from '../utils/energyCalculations.js';
import { formatCurrency, formatKWh } from '../utils/formatting.js';

export default function BudgetPage() {
  const {
    settings,
    breakdown,
    budgetAnalysis,
    updateAppSettings
  } = useApp();
  const { addToast } = useToast();

  const [monthlyBudgetInput, setMonthlyBudgetInput] = useState(settings?.monthlyBudget || 2500);
  const [isEditingBudget, setIsEditingBudget] = useState(false);

  // Interactive Savings Simulator State
  const [curWatts, setCurWatts] = useState(60);
  const [tgtWatts, setTgtWatts] = useState(9);
  const [simHours, setSimHours] = useState(6);
  const [simDays, setSimDays] = useState(30);

  // Reductions Simulator State
  const [reduceWatts, setReduceWatts] = useState(1500); // e.g. AC
  const [reduceHours, setReduceHours] = useState(2); // Cut 2 hours daily

  const rate = settings?.defaultRatePerUnit || 8.5;

  // Calculation 1: Appliance Efficiency Replacement
  const replacementSavings = calculatePotentialSavings({
    currentWatts: curWatts,
    targetWatts: tgtWatts,
    dailyHours: simHours,
    daysInMonth: simDays,
    ratePerUnit: rate
  });

  // Calculation 2: Hours Reduction Savings
  const hoursSavings = calculateUsageReductionSavings({
    watts: reduceWatts,
    quantity: 1,
    hoursReducedPerDay: reduceHours,
    daysInMonth: 30,
    ratePerUnit: rate
  });

  const handleUpdateBudget = async () => {
    try {
      await updateAppSettings({ monthlyBudget: Number(monthlyBudgetInput) });
      setIsEditingBudget(false);
      addToast(`Updated monthly budget to ₹${monthlyBudgetInput}`, 'success');
    } catch {
      addToast('Failed to update budget.', 'error');
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Budget Tracking & Electricity Savings
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Monitor expenditure against limits, set threshold alerts, and discover actionable ways to reduce your PG bill.
          </p>
        </div>
      </div>

      {/* Main Budget Tracker Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Monthly Expenditure Limit
            </span>
            <div className="flex items-center gap-3 mt-1">
              {isEditingBudget ? (
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <span className="text-slate-400 absolute left-3 top-2 font-bold text-sm">₹</span>
                    <input
                      type="number"
                      step="50"
                      value={monthlyBudgetInput}
                      onChange={(e) => setMonthlyBudgetInput(e.target.value)}
                      className="pl-8 pr-3 py-1.5 w-36 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-lg font-black font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                    />
                  </div>
                  <button
                    onClick={handleUpdateBudget}
                    className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-black font-mono text-slate-900 dark:text-white">
                    {formatCurrency(budgetAnalysis.budget)}
                  </span>
                  <button
                    onClick={() => setIsEditingBudget(true)}
                    className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline px-2 py-1 rounded-lg hover:bg-brand-50 dark:hover:bg-brand-950/60"
                  >
                    Edit Budget
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Status Badge */}
          <div className={`px-4 py-2 rounded-2xl border text-xs font-bold flex items-center gap-2 self-start ${
            budgetAnalysis.status === 'danger'
              ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/80 dark:text-rose-300 dark:border-rose-800'
              : budgetAnalysis.status === 'warning'
              ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-800'
              : budgetAnalysis.status === 'caution'
              ? 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950/80 dark:text-yellow-300 dark:border-yellow-800'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800'
          }`}>
            {budgetAnalysis.status === 'danger' ? (
              <ShieldAlert className="w-4 h-4" />
            ) : budgetAnalysis.status === 'warning' || budgetAnalysis.status === 'caution' ? (
              <AlertTriangle className="w-4 h-4" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>{budgetAnalysis.alertMessage}</span>
          </div>
        </div>

        {/* Progress Bar with 75% and 90% Markers */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Progress: {budgetAnalysis.usagePercentage}% used</span>
            <span>
              {budgetAnalysis.remaining >= 0
                ? `${formatCurrency(budgetAnalysis.remaining)} Remaining`
                : `${formatCurrency(Math.abs(budgetAnalysis.remaining))} Over Budget`}
            </span>
          </div>

          <div className="relative w-full h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                budgetAnalysis.status === 'danger'
                  ? 'bg-rose-500'
                  : budgetAnalysis.status === 'warning'
                  ? 'bg-amber-500'
                  : budgetAnalysis.status === 'caution'
                  ? 'bg-yellow-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, budgetAnalysis.usagePercentage)}%` }}
            />
          </div>

          {/* Threshold markers */}
          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono px-1">
            <span>0%</span>
            <span className="text-yellow-600 dark:text-yellow-400 font-bold">75% Notice</span>
            <span className="text-amber-600 dark:text-amber-400 font-bold">90% Alert</span>
            <span className="text-rose-600 dark:text-rose-400 font-bold">100% Limit</span>
          </div>
        </div>
      </div>

      {/* Energy Savings Simulators Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Simulator 1: Replacing High-Wattage Appliances */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Appliance Upgrade Savings Calculator
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            Compare higher-wattage bulbs or equipment against energy-efficient alternatives.
          </p>

          {/* Quick Preset Buttons */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              onClick={() => { setCurWatts(60); setTgtWatts(9); }}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 text-slate-700 dark:text-slate-300"
            >
              60W Bulb → 9W LED
            </button>
            <button
              onClick={() => { setCurWatts(40); setTgtWatts(18); }}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 text-slate-700 dark:text-slate-300"
            >
              40W Tube → 18W Batten
            </button>
            <button
              onClick={() => { setCurWatts(75); setTgtWatts(32); }}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 text-slate-700 dark:text-slate-300"
            >
              75W Fan → 32W BLDC
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Current Power (Watts)
              </label>
              <input
                type="number"
                value={curWatts}
                onChange={(e) => setCurWatts(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold dark:text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Efficient Power (Watts)
              </label>
              <input
                type="number"
                value={tgtWatts}
                onChange={(e) => setTgtWatts(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold dark:text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Daily Hours
              </label>
              <input
                type="number"
                value={simHours}
                onChange={(e) => setSimHours(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold dark:text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Days / Month
              </label>
              <input
                type="number"
                value={simDays}
                onChange={(e) => setSimDays(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold dark:text-white"
              />
            </div>
          </div>

          {/* Results Box */}
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-emerald-800 dark:text-emerald-200 font-semibold">Power Reduction:</span>
              <span className="font-mono font-bold text-emerald-900 dark:text-emerald-100">
                {replacementSavings.wattsSaved} W ({replacementSavings.percentageReduction}% less power)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-emerald-800 dark:text-emerald-200 font-semibold">Monthly Energy Saved:</span>
              <span className="font-mono font-bold text-emerald-900 dark:text-emerald-100">
                {replacementSavings.monthlyKWhSaved} kWh
              </span>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-emerald-200 dark:border-emerald-800 font-bold text-sm text-emerald-900 dark:text-emerald-200">
              <span>Monthly Rupee Savings:</span>
              <span className="font-mono text-base">{formatCurrency(replacementSavings.monthlyCostSaved)}</span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-emerald-700 dark:text-emerald-300">
              <span>Annual Cumulative Savings:</span>
              <span className="font-mono font-bold">{formatCurrency(replacementSavings.yearlyCostSaved)} / year</span>
            </div>
          </div>
        </div>

        {/* Simulator 2: Usage Duration Reduction */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-brand-500" />
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Usage Duration Reduction Calculator
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            Estimate rupee savings from turning off heavy appliances a few hours earlier each day.
          </p>

          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              onClick={() => { setReduceWatts(1500); setReduceHours(2); }}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 text-slate-700 dark:text-slate-300"
            >
              1500W AC (Cut 2 hrs)
            </button>
            <button
              onClick={() => { setReduceWatts(180); setReduceHours(3); }}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 text-slate-700 dark:text-slate-300"
            >
              180W Cooler (Cut 3 hrs)
            </button>
            <button
              onClick={() => { setReduceWatts(250); setReduceHours(2); }}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 text-slate-700 dark:text-slate-300"
            >
              250W Desktop (Cut 2 hrs)
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Appliance Watts
              </label>
              <input
                type="number"
                value={reduceWatts}
                onChange={(e) => setReduceWatts(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold dark:text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Hours Reduced Daily
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="12"
                value={reduceHours}
                onChange={(e) => setReduceHours(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono font-bold dark:text-white"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sky-800 dark:text-sky-200 font-semibold">Daily Units Conserved:</span>
              <span className="font-mono font-bold text-sky-900 dark:text-sky-100">
                {hoursSavings.dailyKWhSaved} kWh / day
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sky-800 dark:text-sky-200 font-semibold">Monthly Units Conserved:</span>
              <span className="font-mono font-bold text-sky-900 dark:text-sky-100">
                {hoursSavings.monthlyKWhSaved} kWh
              </span>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-sky-200 dark:border-sky-800 font-bold text-sm text-sky-900 dark:text-sky-200">
              <span>Direct Rupee Savings:</span>
              <span className="font-mono text-base">{formatCurrency(hoursSavings.monthlyCostSaved)} / mo</span>
            </div>
          </div>
        </div>
      </div>

      {/* College PG Practical Energy Conservation Recommendations */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-brand-500" />
          Practical PG Electricity Saving Recommendations
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-1.5">
            <h4 className="font-bold text-slate-900 dark:text-white">1. AC Temperature Optimization</h4>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Setting AC temperature to 24°C instead of 18°C saves approximately 6% electricity per degree Celsius while maintaining comfort.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-1.5">
            <h4 className="font-bold text-slate-900 dark:text-white">2. Eliminate Standby Phantom Loads</h4>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Laptops and chargers left plugged into switches continuously draw 2W-5W phantom power. Turn off the wall switch when charging finishes.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-1.5">
            <h4 className="font-bold text-slate-900 dark:text-white">3. Shared Refrigerator Defrosting</h4>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Ice build-up greater than 5mm in hostel mini fridges forces the compressor to run 20% longer. Regular defrosting saves electricity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
