import React, { useState } from 'react';
import {
  Sparkles,
  Calendar,
  Gauge,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Save,
  HelpCircle,
  FileSpreadsheet
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { calculateEnergyCost } from '../utils/energyCalculations.js';
import { compareActualVsEstimated } from '../utils/billCalculations.js';
import { formatCurrency, formatKWh } from '../utils/formatting.js';

export default function BillPredictorPage() {
  const {
    settings,
    breakdown,
    addBillRecord,
    setCurrentPage,
    updateAppSettings
  } = useApp();
  const { addToast } = useToast();

  // Period setup
  const [periodStart, setPeriodStart] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().split('T')[0];
  });
  const [periodEnd, setPeriodEnd] = useState(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  });
  const [billingDays, setBillingDays] = useState(30);

  // Tariff mode
  const [tariffType, setTariffType] = useState(settings?.tariffType || 'flat');
  const [ratePerUnit, setRatePerUnit] = useState(settings?.defaultRatePerUnit || 8.5);
  const [fixedCharges, setFixedCharges] = useState(settings?.fixedCharges || 50);
  const [taxPercent, setTaxPercent] = useState(settings?.taxPercent || 5.0);

  // Actual readings
  const [openingReading, setOpeningReading] = useState(settings?.openingMeterReading || 4210.5);
  const [closingReading, setClosingReading] = useState(4428.5);
  const [actualBillAmount, setActualBillAmount] = useState(1925.0);
  const [billNotes, setBillNotes] = useState('');

  // Actual consumed units from meter
  const actualMeterUnits = Math.max(0, Number((closingReading - openingReading).toFixed(2)));
  const estimatedUnits = Number((breakdown.totalMonthlyKWh * Number(billingDays || 30) / 30).toFixed(2));

  // Estimated Bill from Appliances Model
  const estimatedCostObj = calculateEnergyCost({
    unitsKWh: estimatedUnits,
    ratePerUnit,
    fixedCharges,
    taxPercent,
    slabTariff: tariffType === 'slab' ? settings?.slabConfig : null
  });

  // Comparison
  const comparison = compareActualVsEstimated({
    estimatedUnits,
    estimatedCost: estimatedCostObj.totalAmount,
    actualUnits: actualMeterUnits,
    actualCost: actualBillAmount
  });

  const handleSaveRecord = async (e) => {
    e.preventDefault();
    try {
      await addBillRecord({
        periodStart,
        periodEnd,
        billingDays: Number(billingDays),
        ratePerUnit: Number(ratePerUnit),
        estimatedUnits,
        estimatedAmount: estimatedCostObj.totalAmount,
        actualUnits: actualMeterUnits,
        actualAmount: Number(actualBillAmount),
        openingMeterReading: Number(openingReading),
        closingMeterReading: Number(closingReading),
        splitMethod: 'usage',
        status: 'Settled',
        notes: billNotes || 'Utility submeter recorded via Bill Predictor'
      });

      // Update opening meter reading to new closing reading
      await updateAppSettings({ openingMeterReading: Number(closingReading) });

      addToast('Bill record and meter reading saved to History!', 'success');
      setCurrentPage('history');
    } catch {
      addToast('Failed to save bill record.', 'error');
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Monthly Bill Predictor & Meter Audit
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Simulate your estimated electricity bill and cross-verify with your physical PG submeter readings.
          </p>
        </div>

        <button
          onClick={() => setCurrentPage('history')}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 rounded-xl transition shadow-sm"
        >
          <FileSpreadsheet className="w-4 h-4 text-brand-500" /> View History
        </button>
      </div>

      {/* Main Grid: Tariff Configuration + Meter Entry + Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Tariff & Period Configuration (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Card 1: Billing Period & Rates */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <Sliders className="w-5 h-5 text-brand-500" />
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Tariff & Cycle Settings</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={periodStart}
                  onChange={(e) => setPeriodStart(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={periodEnd}
                  onChange={(e) => setPeriodEnd(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Tariff Structure
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTariffType('flat')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                    tariffType === 'flat'
                      ? 'bg-brand-50 border-brand-500 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Flat Rate (Submeter)
                </button>
                <button
                  type="button"
                  onClick={() => setTariffType('slab')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                    tariffType === 'slab'
                      ? 'bg-brand-50 border-brand-500 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Tiered Slabs (Board)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Rate (₹ / unit)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={ratePerUnit}
                  onChange={(e) => setRatePerUnit(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-mono font-bold dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Fixed Meter Charge (₹)
                </label>
                <input
                  type="number"
                  step="5"
                  value={fixedCharges}
                  onChange={(e) => setFixedCharges(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-mono font-bold dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Electricity Tax / Surcharge (%)
              </label>
              <input
                type="number"
                step="0.5"
                value={taxPercent}
                onChange={(e) => setTaxPercent(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-mono font-bold dark:text-white"
              />
            </div>
          </div>

          {/* Card 2: Actual PG Submeter Entry */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <Gauge className="w-5 h-5 text-amber-500" />
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Actual PG Meter Readings</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Opening Reading
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={openingReading}
                  onChange={(e) => setOpeningReading(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-mono font-bold dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Closing Reading
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={closingReading}
                  onChange={(e) => setClosingReading(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-mono font-bold dark:text-white"
                />
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs">
              <span className="text-slate-500">Net Meter Units:</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                {actualMeterUnits} kWh
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Actual Bill Billed by PG Owner (₹)
              </label>
              <input
                type="number"
                step="1"
                value={actualBillAmount}
                onChange={(e) => setActualBillAmount(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono font-bold text-amber-600 dark:text-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Notes
              </label>
              <input
                type="text"
                value={billNotes}
                onChange={(e) => setBillNotes(e.target.value)}
                placeholder="e.g. October bill with cooler usage"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Prediction & Variance Analysis (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Predicted Bill Card */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                  Model Prediction
                </span>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
                  {formatCurrency(estimatedCostObj.totalAmount)}
                </h3>
              </div>
              <div className="p-3 rounded-2xl bg-brand-50 dark:bg-brand-950 text-brand-600">
                <Sparkles className="w-6 h-6" />
              </div>
            </div>

            {/* Breakdown item list */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 divide-y divide-slate-200 dark:divide-slate-700 text-xs">
              <div className="py-2 flex items-center justify-between">
                <span className="text-slate-500">Total Appliance Consumption</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {formatKWh(estimatedCostObj.unitsKWh)}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <span className="text-slate-500">Base Energy Charges</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {formatCurrency(estimatedCostObj.energyCharges)}
                </span>
              </div>
              {estimatedCostObj.fixedCharges > 0 && (
                <div className="py-2 flex items-center justify-between">
                  <span className="text-slate-500">Fixed Meter Charge</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {formatCurrency(estimatedCostObj.fixedCharges)}
                  </span>
                </div>
              )}
              {estimatedCostObj.taxAmount > 0 && (
                <div className="py-2 flex items-center justify-between">
                  <span className="text-slate-500">Electricity Duty ({taxPercent}%)</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {formatCurrency(estimatedCostObj.taxAmount)}
                  </span>
                </div>
              )}
            </div>

            {/* Disclaimer */}
            <p className="text-[11px] text-slate-400 italic">
              * Note: Prediction is an estimate based on appliance runtimes and submeter tariff rules. Actual electricity bills may vary slightly due to utility grid power factor and line losses.
            </p>
          </div>

          {/* Actual vs Estimated Comparison Card */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Estimated vs Actual Meter Comparison
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
                <span className="text-slate-400 block text-[10px]">Estimated Units</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                  {comparison.estimatedUnits} kWh
                </span>
                <span className="text-[10px] text-slate-500 block">{formatCurrency(comparison.estimatedCost)}</span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
                <span className="text-slate-400 block text-[10px]">Actual Meter Units</span>
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                  {comparison.actualUnits} kWh
                </span>
                <span className="text-[10px] text-slate-500 block">{formatCurrency(comparison.actualCost)}</span>
              </div>

              <div className="col-span-2 sm:col-span-1 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
                <span className="text-slate-400 block text-[10px]">Variance</span>
                <span className={`font-mono font-bold ${
                  Math.abs(comparison.unitsPctDiff) <= 5
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}>
                  {comparison.unitsDiff > 0 ? `+${comparison.unitsDiff}` : comparison.unitsDiff} kWh ({comparison.unitsPctDiff}%)
                </span>
                <span className="text-[10px] text-slate-500 block">
                  {comparison.costDiff > 0 ? `+₹${comparison.costDiff}` : `₹${comparison.costDiff}`}
                </span>
              </div>
            </div>

            {/* Smart Diagnosis Card */}
            <div className={`p-4 rounded-2xl border text-xs leading-relaxed flex items-start gap-3 ${
              Math.abs(comparison.unitsPctDiff) <= 5
                ? 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800'
                : 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800'
            }`}>
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Audit Intelligence</p>
                <p className="mt-0.5">{comparison.insight}</p>
              </div>
            </div>

            {/* Save Bill Action */}
            <button
              onClick={handleSaveRecord}
              className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-500/25 transition flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" /> Save This Bill to Billing History
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
