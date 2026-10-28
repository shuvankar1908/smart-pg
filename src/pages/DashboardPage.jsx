import React from 'react';
import {
  Zap,
  TrendingUp,
  Wallet,
  Tv,
  Users,
  AlertTriangle,
  Plus,
  Calculator,
  Sparkles,
  ArrowUpRight,
  Flame,
  CheckCircle2,
  Calendar,
  History,
  PiggyBank,
  ChevronRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';
import { useApp } from '../context/AppContext.jsx';
import { formatCurrency, formatKWh, formatDate } from '../utils/formatting.js';

const COLORS = ['#0284c7', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

export default function DashboardPage() {
  const {
    settings,
    appliances,
    roommates,
    bills,
    activities,
    breakdown,
    budgetAnalysis,
    setCurrentPage,
    handleResetData
  } = useApp();

  // Generate 30-day daily consumption curve based on registered appliances
  const dailyChartData = React.useMemo(() => {
    const data = [];
    const baseDaily = breakdown.totalDailyKWh || 0;
    const now = new Date();

    for (let i = 29; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      // Subtle realistic daily variance ±8%
      const dayOfWeek = date.getDay();
      const weekendFactor = (dayOfWeek === 0 || dayOfWeek === 6) ? 1.12 : 0.98;
      const randomJitter = 1 + ((i * 7) % 11 - 5) / 100;
      const units = Number((baseDaily * weekendFactor * randomJitter).toFixed(2));

      data.push({
        day: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        units: units,
        cost: Number((units * (settings?.defaultRatePerUnit || 8.5)).toFixed(1))
      });
    }
    return data;
  }, [breakdown.totalDailyKWh, settings?.defaultRatePerUnit]);

  // Monthly billing comparison data
  const monthlyChartData = React.useMemo(() => {
    if (bills.length > 0) {
      return bills.slice(0, 6).reverse().map(b => ({
        month: b.periodStart ? new Date(b.periodStart).toLocaleDateString('en-IN', { month: 'short' }) : 'Month',
        estimated: b.estimatedUnits,
        actual: b.actualUnits || b.estimatedUnits
      }));
    }
    // Fallback current projection
    return [
      { month: 'Aug', estimated: 195, actual: 202 },
      { month: 'Sep', estimated: 210, actual: 215 },
      { month: 'Oct', estimated: breakdown.totalMonthlyKWh, actual: null }
    ];
  }, [bills, breakdown.totalMonthlyKWh]);

  // Top 5 appliances data for pie chart
  const pieData = React.useMemo(() => {
    if (!breakdown.items || breakdown.items.length === 0) return [];
    const top = breakdown.items.slice(0, 5).map(app => ({
      name: app.name.split('(')[0].trim(),
      value: app.monthlyKWh
    }));
    const othersKWh = breakdown.items.slice(5).reduce((sum, item) => sum + item.monthlyKWh, 0);
    if (othersKWh > 0) {
      top.push({ name: 'Others', value: Number(othersKWh.toFixed(2)) });
    }
    return top;
  }, [breakdown.items]);

  // Empty state handling
  if (appliances.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 text-center">
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="w-16 h-16 rounded-3xl bg-brand-100 dark:bg-brand-950 text-brand-600 flex items-center justify-center mx-auto mb-4">
            <Zap className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">No Appliances Registered Yet</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto mb-6">
            Add your room fans, lights, laptops, and appliances to generate an instant electricity forecast, or load standard college PG demo data.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => setCurrentPage('appliances')}
              className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-md shadow-brand-500/25 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add First Appliance
            </button>
            <button
              onClick={handleResetData}
              className="px-6 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 font-semibold text-sm"
            >
              Load College PG Demo Data
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tracking energy for <span className="font-semibold text-slate-800 dark:text-slate-200">{settings?.pgName}</span> • Room {settings?.roomNumber} ({settings?.roomNickname || 'Flat'})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setCurrentPage('appliances')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-500/25 transition"
          >
            <Plus className="w-4 h-4" /> Add Appliance
          </button>
          <button
            onClick={() => setCurrentPage('calculator')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 rounded-xl text-xs font-bold transition shadow-sm"
          >
            <Calculator className="w-4 h-4 text-brand-500" /> Calculate Bill
          </button>
          <button
            onClick={() => setCurrentPage('roommates')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 rounded-xl text-xs font-bold transition shadow-sm"
          >
            <Users className="w-4 h-4 text-purple-500" /> Split Bill
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Today's Consumption */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            <span>Daily Consumption</span>
            <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black font-mono text-slate-900 dark:text-white">
            {formatKWh(breakdown.totalDailyKWh)}
          </p>
          <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            <span className="font-semibold text-sky-600 dark:text-sky-400">
              {formatCurrency(breakdown.totalDailyKWh * (settings?.defaultRatePerUnit || 8.5))} / day
            </span>
            <span>• estimated baseline</span>
          </div>
        </div>

        {/* Card 2: Projected Monthly Units */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            <span>Monthly Forecast</span>
            <div className="p-2 rounded-xl bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black font-mono text-slate-900 dark:text-white">
            {formatKWh(breakdown.totalMonthlyKWh)}
          </p>
          <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            <span>30 days cycle • ₹{settings?.defaultRatePerUnit}/unit</span>
          </div>
        </div>

        {/* Card 3: Predicted Bill Cost */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            <span>Predicted Bill</span>
            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black font-mono text-slate-900 dark:text-white">
            {formatCurrency(breakdown.totalEstimatedCost)}
          </p>
          <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            <span>Split for {roommates.length || 1} roommates: </span>
            <span className="font-bold text-amber-600 dark:text-amber-400">
              {formatCurrency(breakdown.totalEstimatedCost / Math.max(1, roommates.length))}/each
            </span>
          </div>
        </div>

        {/* Card 4: Monthly Budget Tracker */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            <span>Budget Status</span>
            <div className={`p-2 rounded-xl ${
              budgetAnalysis.status === 'danger'
                ? 'bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400'
                : budgetAnalysis.status === 'warning'
                ? 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400'
                : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400'
            }`}>
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black font-mono text-slate-900 dark:text-white">
            {budgetAnalysis.usagePercentage}%
          </p>
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            <span>Limit: {formatCurrency(budgetAnalysis.budget)}</span>
            <span className={`font-semibold ${budgetAnalysis.remaining >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {budgetAnalysis.remaining >= 0 ? `${formatCurrency(budgetAnalysis.remaining)} left` : `${formatCurrency(Math.abs(budgetAnalysis.remaining))} over`}
            </span>
          </div>
        </div>
      </div>

      {/* Consumption Trend & Appliance Breakdown Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: 30-Day Daily Consumption Curve */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Daily Electricity Consumption Trend
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daily units (kWh) calculated from active appliance run-times
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                <span className="w-2 h-2 rounded-full bg-brand-500" /> Active Load
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorUnits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl text-xs border border-slate-700">
                          <p className="font-bold text-slate-200">{d.day}</p>
                          <p className="text-brand-400 font-mono mt-1">{d.units} kWh ({formatCurrency(d.cost)})</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area type="monotone" dataKey="units" stroke="#0284c7" strokeWidth={2.5} fillOpacity={1} fill="url(#colorUnits)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Appliance Category Breakdown */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Appliance Share</h3>
              <button
                onClick={() => setCurrentPage('appliances')}
                className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center"
              >
                View all <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => [`${val} kWh`, 'Energy']}
                    contentStyle={{ borderRadius: '12px', background: '#0f172a', color: '#fff', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-1.5 mt-2">
              {pieData.slice(0, 4).map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: COLORS[idx % COLORS.length] }} />
                    <span className="text-slate-600 dark:text-slate-400 truncate">{item.name}</span>
                  </div>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">{item.value} kWh</span>
                </div>
              ))}
            </div>
          </div>

          {/* Highest-consuming appliance callout */}
          {breakdown.highestConsumer && (
            <div className="mt-4 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200/70 dark:border-amber-900/60 flex items-center gap-3 text-xs">
              <div className="p-2 rounded-xl bg-amber-500 text-white shrink-0">
                <Flame className="w-4 h-4" />
              </div>
              <div className="truncate">
                <p className="font-bold text-amber-900 dark:text-amber-200">Top Energy Guzzler</p>
                <p className="text-amber-700 dark:text-amber-300 truncate">
                  {breakdown.highestConsumer.name} ({breakdown.highestConsumer.percentage}% of bill)
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Grid: Roommate Dues & Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Roommates Payment Summary */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Roommate Share Status</h3>
              <p className="text-xs text-slate-500">Current billing cycle split tracking</p>
            </div>
            <button
              onClick={() => setCurrentPage('roommates')}
              className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center"
            >
              Manage <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {roommates.map((rm) => {
              const estimatedShare = breakdown.totalEstimatedCost / Math.max(1, roommates.length);
              const isPaid = rm.paymentStatus === 'Paid';

              return (
                <div key={rm.id} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 font-bold flex items-center justify-center text-slate-700 dark:text-slate-300">
                      {rm.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{rm.name}</p>
                      <p className="text-slate-400">{rm.phone ? `Ph: ${rm.phone}` : 'No phone'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {formatCurrency(estimatedShare)}
                    </span>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      isPaid
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    }`}>
                      {rm.paymentStatus || 'Pending'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent System Activities */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent PG Activity</h3>
              <p className="text-xs text-slate-500">Audit trail of adjustments and changes</p>
            </div>
            <History className="w-4 h-4 text-slate-400" />
          </div>

          <div className="space-y-3">
            {activities.slice(0, 4).map((act) => (
              <div key={act.id} className="flex items-start gap-3 text-xs">
                <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 mt-0.5 shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-500" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{act.action}</p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">{act.description}</p>
                </div>
                <span className="text-[10px] text-slate-400 font-mono shrink-0">
                  {act.timestamp ? formatDate(act.timestamp) : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
