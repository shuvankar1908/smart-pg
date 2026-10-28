import React, { useState } from 'react';
import {
  BarChart3,
  Download,
  Printer,
  Calendar,
  Zap,
  TrendingUp,
  FileSpreadsheet,
  CheckCircle2,
  GraduationCap
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import {
  exportAppliancesCSV,
  exportBillsCSV,
  exportRoommateSplitCSV,
  triggerPrintReport
} from '../services/exportService.js';
import { formatCurrency, formatKWh, formatDate } from '../utils/formatting.js';

const COLORS = ['#0284c7', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

export default function ReportsPage() {
  const {
    settings,
    appliances,
    roommates,
    bills,
    breakdown,
    budgetAnalysis
  } = useApp();
  const { addToast } = useToast();

  const [filterPeriod, setFilterPeriod] = useState('current'); // 'current' | 'all'

  // Appliance Chart Data: Top 6
  const applianceBarData = (breakdown.items || []).slice(0, 6).map(app => ({
    name: app.name.split('(')[0].trim().slice(0, 14),
    units: app.monthlyKWh,
    cost: app.monthlyCost
  }));

  // Roommate Share Distribution Data
  const roommateShareData = roommates.map((rm, idx) => {
    const share = breakdown.totalEstimatedCost / Math.max(1, roommates.length);
    return {
      name: rm.name,
      value: Number(share.toFixed(2))
    };
  });

  return (
    <div className="space-y-6 pb-12 max-w-6xl mx-auto">
      {/* College Printable Report Header (Print-only) */}
      <div className="print-only border-b-2 border-slate-900 pb-4 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
              Smart PG Electricity Audit Report
            </h1>
            <p className="text-xs text-slate-600">
              Department of Computer Science & Engineering • College Mini Project
            </p>
          </div>
          <div className="text-right text-xs">
            <p className="font-bold">{settings?.pgName}</p>
            <p>Room: {settings?.roomNumber} ({settings?.roomNickname})</p>
            <p>Generated: {new Date().toLocaleDateString('en-IN')}</p>
          </div>
        </div>
      </div>

      {/* Screen Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Reports & Comprehensive Analytics
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Export audit data, view visual breakdowns, and print semester project evaluation sheets.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportAppliancesCSV(appliances, settings?.defaultRatePerUnit || 8.5)}
            className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-50 transition shadow-sm"
          >
            <Download className="w-3.5 h-3.5" /> Appliances CSV
          </button>
          <button
            onClick={() => exportBillsCSV(bills)}
            className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-50 transition shadow-sm"
          >
            <Download className="w-3.5 h-3.5" /> Bills CSV
          </button>
          <button
            onClick={() => {
              triggerPrintReport();
              addToast('Opening print dialog...', 'info');
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-500/25 transition"
          >
            <Printer className="w-4 h-4" /> Print Audit Sheet
          </button>
        </div>
      </div>

      {/* Summary Metrics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm card-print">
          <span className="text-xs font-medium text-slate-500 block">Total Audited Appliances</span>
          <p className="text-2xl font-black font-mono text-slate-900 dark:text-white mt-1">
            {appliances.length}
          </p>
          <span className="text-[11px] text-slate-400">In Room {settings?.roomNumber}</span>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm card-print">
          <span className="text-xs font-medium text-slate-500 block">Monthly Units (Forecast)</span>
          <p className="text-2xl font-black font-mono text-slate-900 dark:text-white mt-1">
            {formatKWh(breakdown.totalMonthlyKWh)}
          </p>
          <span className="text-[11px] text-slate-400">30 days @ 100% duty</span>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm card-print">
          <span className="text-xs font-medium text-slate-500 block">Estimated Room Cost</span>
          <p className="text-2xl font-black font-mono text-brand-600 dark:text-brand-400 mt-1">
            {formatCurrency(breakdown.totalEstimatedCost)}
          </p>
          <span className="text-[11px] text-slate-400">₹{settings?.defaultRatePerUnit}/kWh unit</span>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm card-print">
          <span className="text-xs font-medium text-slate-500 block">Per Person Share</span>
          <p className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400 mt-1">
            {formatCurrency(breakdown.totalEstimatedCost / Math.max(1, roommates.length))}
          </p>
          <span className="text-[11px] text-slate-400">For {roommates.length} roommates</span>
        </div>
      </div>

      {/* Visual Analytics Charts Section (Hidden in print if needed or rendered nicely) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 no-print">
        {/* Chart 1: Highest Consuming Appliances */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1">
            Highest Consuming Appliances (Monthly Units)
          </h3>
          <p className="text-xs text-slate-500 mb-4">Top contributors to monthly electrical load in kWh</p>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={applianceBarData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} angle={-15} textAnchor="end" />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  formatter={(val) => [`${val} kWh`, 'Units']}
                  contentStyle={{ borderRadius: '12px', background: '#0f172a', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="units" fill="#0284c7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Roommate Share Distribution */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1">
            Roommate Financial Split Allocation
          </h3>
          <p className="text-xs text-slate-500 mb-4">Individual share distribution in Rupees (₹)</p>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roommateShareData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name.split(' ')[0]}: ₹${value}`}
                >
                  {roommateShareData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => [`₹${val}`, 'Share']}
                  contentStyle={{ borderRadius: '12px', background: '#0f172a', color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Appliance Audit Table (Included in Print) */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm card-print">
        <h3 className="font-bold text-base text-slate-900 dark:text-white mb-3">
          Appliance Energy Audit Breakdown Table
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-400 uppercase tracking-wider">
                <th className="py-2.5 font-bold">Appliance</th>
                <th className="py-2.5 font-bold">Category</th>
                <th className="py-2.5 font-bold text-right">Power</th>
                <th className="py-2.5 font-bold text-right">Qty</th>
                <th className="py-2.5 font-bold text-right">Daily Hrs</th>
                <th className="py-2.5 font-bold text-right">Monthly kWh</th>
                <th className="py-2.5 font-bold text-right">Est. Cost (₹)</th>
                <th className="py-2.5 font-bold text-right">% of Bill</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {breakdown.items.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 font-semibold text-slate-900 dark:text-white">{app.name}</td>
                  <td className="py-2.5 text-slate-500">{app.category}</td>
                  <td className="py-2.5 font-mono text-right">{app.watts} W</td>
                  <td className="py-2.5 font-mono text-right">{app.quantity}</td>
                  <td className="py-2.5 font-mono text-right">{app.dailyHours} h</td>
                  <td className="py-2.5 font-mono font-bold text-brand-600 dark:text-brand-400 text-right">{app.monthlyKWh}</td>
                  <td className="py-2.5 font-mono font-bold text-right">{formatCurrency(app.monthlyCost)}</td>
                  <td className="py-2.5 font-mono text-right text-slate-500">{app.percentage}%</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-900 dark:border-slate-600 font-bold text-slate-900 dark:text-white">
                <td colSpan="5" className="py-3 uppercase tracking-wider">Total Room Monthly Load</td>
                <td className="py-3 font-mono text-right text-brand-600">{breakdown.totalMonthlyKWh} kWh</td>
                <td className="py-3 font-mono text-right text-emerald-600">{formatCurrency(breakdown.totalEstimatedCost)}</td>
                <td className="py-3 font-mono text-right">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* College Project Evaluation Signatures (Printed only) */}
      <div className="print-only pt-12 mt-8 border-t border-slate-300">
        <div className="grid grid-cols-3 gap-8 text-center text-xs">
          <div>
            <div className="border-b border-slate-400 pb-12 mb-2" />
            <p className="font-bold">Student Signature</p>
            <p className="text-[10px] text-slate-500">Candidate / Roll No.</p>
          </div>
          <div>
            <div className="border-b border-slate-400 pb-12 mb-2" />
            <p className="font-bold">Project Guide / Mentor</p>
            <p className="text-[10px] text-slate-500">Department Faculty</p>
          </div>
          <div>
            <div className="border-b border-slate-400 pb-12 mb-2" />
            <p className="font-bold">External Examiner</p>
            <p className="text-[10px] text-slate-500">Evaluation & Viva Date</p>
          </div>
        </div>
      </div>
    </div>
  );
}
