import React, { useState } from 'react';
import {
  Calculator,
  Zap,
  Clock,
  Sparkles,
  HelpCircle,
  Plus,
  ArrowRight,
  Lightbulb,
  Check,
  RotateCcw
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import {
  calculateDailyEnergyKWh,
  calculateMonthlyEnergyKWh,
  calculateEnergyCost
} from '../utils/energyCalculations.js';
import { formatCurrency, formatKWh } from '../utils/formatting.js';

export default function CalculatorPage() {
  const { settings, addAppliance, setCurrentPage } = useApp();
  const { addToast } = useToast();

  const [watts, setWatts] = useState(75);
  const [quantity, setQuantity] = useState(1);
  const [dailyHours, setDailyHours] = useState(8);
  const [billingDays, setBillingDays] = useState(30);
  const [ratePerUnit, setRatePerUnit] = useState(settings?.defaultRatePerUnit || 8.5);
  const [standbyWatts, setStandbyWatts] = useState(0);
  const [standbyHours, setStandbyHours] = useState(0);
  const [applianceName, setApplianceName] = useState('My Simulation Appliance');
  const [category, setCategory] = useState('Cooling');

  // Calculations
  const dailyKWh = calculateDailyEnergyKWh({
    watts,
    quantity,
    dailyHours,
    standbyWatts,
    standbyHours
  });

  const weeklyKWh = Number((dailyKWh * 7).toFixed(3));
  const monthlyKWh = calculateMonthlyEnergyKWh({ dailyKWh, daysInMonth: billingDays });
  const costAnalysis = calculateEnergyCost({ unitsKWh: monthlyKWh, ratePerUnit });

  const dailyCost = Number((dailyKWh * ratePerUnit).toFixed(2));
  const hourlyCost = dailyHours > 0 ? Number((dailyCost / dailyHours).toFixed(2)) : 0;

  const handleSaveToRoom = async () => {
    try {
      await addAppliance({
        name: applianceName,
        category,
        watts: Number(watts),
        quantity: Number(quantity),
        dailyHours: Number(dailyHours),
        daysPerMonth: Number(billingDays),
        standbyWatts: Number(standbyWatts),
        standbyHours: Number(standbyHours),
        assignedTo: 'shared',
        notes: 'Added from Interactive Calculator'
      });
      addToast(`Saved "${applianceName}" to room appliances!`, 'success');
      setCurrentPage('appliances');
    } catch {
      addToast('Failed to save appliance.', 'error');
    }
  };

  const handleReset = () => {
    setWatts(75);
    setQuantity(1);
    setDailyHours(8);
    setBillingDays(30);
    setRatePerUnit(settings?.defaultRatePerUnit || 8.5);
    setStandbyWatts(0);
    setStandbyHours(0);
    setApplianceName('My Simulation Appliance');
  };

  return (
    <div className="space-y-6 pb-12 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Interactive Electricity Calculator
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Simulate appliance power consumption, convert watts to kWh units, and calculate electricity expenses.
          </p>
        </div>

        <button
          onClick={handleReset}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Default
        </button>
      </div>

      {/* Main Grid: Left Controls, Right Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form Sliders & Inputs (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Calculator className="w-5 h-5 text-brand-500" />
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Appliance Parameters</h3>
          </div>

          {/* Quick preset buttons */}
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Quick Test Presets
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { name: '75W Ceiling Fan', w: 75, h: 10, cat: 'Cooling' },
                { name: '65W Laptop', w: 65, h: 8, cat: 'Computing' },
                { name: '300W Gaming PC', w: 300, h: 5, cat: 'Computing' },
                { name: '180W Air Cooler', w: 180, h: 7, cat: 'Cooling' },
                { name: '1500W AC', w: 1500, h: 6, cat: 'Cooling' },
                { name: '20W LED Batten', w: 20, h: 6, cat: 'Lighting' },
                { name: '2000W Geyser', w: 2000, h: 0.75, cat: 'Heating' },
              ].map(p => (
                <button
                  key={p.name}
                  onClick={() => {
                    setWatts(p.w);
                    setDailyHours(p.h);
                    setApplianceName(p.name);
                    setCategory(p.cat);
                  }}
                  className="px-3 py-1 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-950/80 text-slate-700 dark:text-slate-300 transition"
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {/* Appliance Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Appliance Nickname
              </label>
              <input
                type="text"
                value={applianceName}
                onChange={(e) => setApplianceName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
              />
            </div>

            {/* Power in Watts */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Power Rating (Watts)
                </label>
                <span className="font-mono font-bold text-sm text-brand-600 dark:text-brand-400">
                  {watts} W
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="3000"
                step="5"
                value={watts}
                onChange={(e) => setWatts(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-500"
              />
              <div className="flex items-center gap-2 mt-1.5">
                <input
                  type="number"
                  min="1"
                  max="10000"
                  value={watts}
                  onChange={(e) => setWatts(Number(e.target.value))}
                  className="w-32 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-mono font-bold dark:text-white"
                />
                <span className="text-xs text-slate-500">Watts (check the label on back of device)</span>
              </div>
            </div>

            {/* Quantity */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Billing Days
                </label>
                <input
                  type="number"
                  min="1"
                  max="365"
                  value={billingDays}
                  onChange={(e) => setBillingDays(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                />
              </div>
            </div>

            {/* Daily Usage Hours */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Daily Usage Duration
                </label>
                <span className="font-mono font-bold text-sm text-brand-600 dark:text-brand-400">
                  {dailyHours} hours / day
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="24"
                step="0.5"
                value={dailyHours}
                onChange={(e) => setDailyHours(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-500"
              />
              <div className="flex items-center gap-2 mt-1.5">
                <input
                  type="number"
                  min="0"
                  max="24"
                  step="0.1"
                  value={dailyHours}
                  onChange={(e) => setDailyHours(Math.min(24, Math.max(0, Number(e.target.value))))}
                  className="w-28 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-mono font-bold dark:text-white"
                />
                <span className="text-xs text-slate-500">Hours per day (0 - 24)</span>
              </div>
            </div>

            {/* Tariff Rate */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Electricity Rate (₹ per unit)
              </label>
              <div className="relative">
                <span className="text-slate-400 absolute left-3.5 top-2.5 font-bold text-sm">₹</span>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="30"
                  value={ratePerUnit}
                  onChange={(e) => setRatePerUnit(Number(e.target.value))}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Calculated Results & Educational Breakdown (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Main Result Card */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-brand-600 to-navy-900 text-white shadow-xl shadow-brand-500/10 space-y-4">
            <div className="flex items-center justify-between text-xs font-medium text-brand-100">
              <span className="uppercase tracking-wider">Estimated Cost</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white font-mono">
                {billingDays} Days Cycle
              </span>
            </div>

            <div>
              <p className="text-4xl font-black font-mono tracking-tight">
                {formatCurrency(costAnalysis.totalAmount)}
              </p>
              <p className="text-xs text-brand-200 mt-1">
                Based on {formatKWh(monthlyKWh)} total consumption
              </p>
            </div>

            {/* Multi-frequency Breakdown */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/10 text-xs">
              <div className="p-2.5 rounded-xl bg-white/10">
                <span className="text-brand-200 block text-[10px]">Daily Consumption</span>
                <span className="font-mono font-bold text-sm">{dailyKWh} kWh</span>
                <span className="block text-[10px] text-brand-200">{formatCurrency(dailyCost)} / day</span>
              </div>

              <div className="p-2.5 rounded-xl bg-white/10">
                <span className="text-brand-200 block text-[10px]">Weekly Units</span>
                <span className="font-mono font-bold text-sm">{weeklyKWh} kWh</span>
                <span className="block text-[10px] text-brand-200">{formatCurrency(weeklyKWh * ratePerUnit)} / wk</span>
              </div>

              <div className="p-2.5 rounded-xl bg-white/10">
                <span className="text-brand-200 block text-[10px]">Cost Per Hour</span>
                <span className="font-mono font-bold text-sm">{formatCurrency(hourlyCost)}/hr</span>
              </div>

              <div className="p-2.5 rounded-xl bg-white/10">
                <span className="text-brand-200 block text-[10px]">Annual Forecast</span>
                <span className="font-mono font-bold text-sm">{formatCurrency(costAnalysis.totalAmount * 12)}</span>
              </div>
            </div>

            {/* Action: Add to Room */}
            <button
              onClick={handleSaveToRoom}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Save Appliance to My Room
            </button>
          </div>

          {/* Educational Formula Card */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                How is 1 Unit Calculated?
              </h4>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              In India and standard electrical billing, <strong className="text-slate-900 dark:text-white">1 Unit = 1 Kilowatt-hour (kWh)</strong>. This equals running 1,000 Watts for exactly 1 hour.
            </p>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 font-mono text-xs text-brand-600 dark:text-brand-400 border border-slate-200 dark:border-slate-700">
              Units (kWh) = (Watts × Qty × Hours) ÷ 1000<br/>
              = ({watts}W × {quantity} × {dailyHours}h) ÷ 1000<br/>
              = {dailyKWh} kWh per day
            </div>

            <p className="text-[11px] text-slate-500">
              For example: Running a 75W ceiling fan for 13.3 hours consumes exactly 1 unit of electricity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
