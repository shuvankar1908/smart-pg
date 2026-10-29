import React, { useState } from 'react';
import {
  Settings,
  Home,
  Zap,
  Wallet,
  Moon,
  Sun,
  Database,
  HardDrive,
  Download,
  Upload,
  RotateCcw,
  Trash2,
  CheckCircle2,
  Shield,
  HelpCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import { downloadCSV } from '../services/exportService.js';

export default function SettingsPage() {
  const {
    settings,
    updateAppSettings,
    isSupabase,
    handleResetData,
    handleClearData,
    handleImportBackup,
    exportFullBackupJSON
  } = useApp();
  const { theme, toggleTheme } = useTheme();
  const { addToast } = useToast();
  const { user } = useAuth();
  const isCloudMode = isSupabase && !user?.isDemo;

  const [formData, setFormData] = useState({
    pgName: settings?.pgName || 'Green Meadows Student PG',
    roomNumber: settings?.roomNumber || '204',
    roomNickname: settings?.roomNickname || 'Engineers Den',
    monthlyBudget: settings?.monthlyBudget || 2500,
    defaultRatePerUnit: settings?.defaultRatePerUnit || 8.50,
    fixedCharges: settings?.fixedCharges || 60,
    taxPercent: settings?.taxPercent || 5.0,
    billingCycleDay: settings?.billingCycleDay || 1,
    tariffType: settings?.tariffType || 'flat'
  });

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await updateAppSettings({
        ...formData,
        monthlyBudget: Number(formData.monthlyBudget),
        defaultRatePerUnit: Number(formData.defaultRatePerUnit),
        fixedCharges: Number(formData.fixedCharges),
        taxPercent: Number(formData.taxPercent),
        billingCycleDay: Number(formData.billingCycleDay)
      });
      addToast('Settings updated successfully', 'success');
    } catch {
      addToast('Failed to update settings.', 'error');
    }
  };

  const handleDownloadBackup = async () => {
    try {
      const jsonStr = await exportFullBackupJSON();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `smart_pg_backup_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      addToast('Backup JSON downloaded', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to create backup.', 'error');
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        await handleImportBackup(evt.target.result);
        addToast('Data restored from backup!', 'success');
      } catch (err) {
        addToast('Invalid backup file format.', 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          System Settings & Data Management
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Configure room parameters, tariff pricing, appearance, and cloud database persistence.
        </p>
      </div>

      {/* Form Section */}
      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* PG & Room Profile Card */}
        <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Home className="w-5 h-5 text-brand-500" />
            <h3 className="font-bold text-base text-slate-900 dark:text-white">PG & Accommodation Details</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                PG / Hostel Name
              </label>
              <input
                type="text"
                required
                value={formData.pgName}
                onChange={(e) => setFormData({ ...formData, pgName: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Room Number / Flat No
              </label>
              <input
                type="text"
                required
                value={formData.roomNumber}
                onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Room Nickname
              </label>
              <input
                type="text"
                value={formData.roomNickname}
                onChange={(e) => setFormData({ ...formData, roomNickname: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Tariffs & Budget Card */}
        <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Zap className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Tariff & Budget Configurations</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Electricity Rate (₹ / unit)
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={formData.defaultRatePerUnit}
                onChange={(e) => setFormData({ ...formData, defaultRatePerUnit: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono font-bold dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Monthly Target Budget (₹)
              </label>
              <input
                type="number"
                step="50"
                required
                value={formData.monthlyBudget}
                onChange={(e) => setFormData({ ...formData, monthlyBudget: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono font-bold dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Billing Cycle Day
              </label>
              <input
                type="number"
                min="1"
                max="31"
                value={formData.billingCycleDay}
                onChange={(e) => setFormData({ ...formData, billingCycleDay: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono dark:text-white"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-500/25 transition"
            >
              Save Configuration Changes
            </button>
          </div>
        </div>
      </form>

      {/* Theme & Display Options */}
      <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-slate-900 dark:text-white">Interface Theme Preference</h3>
        <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
              {theme === 'light' ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-brand-400" />}
            </div>
            <div>
              <p className="font-bold text-sm text-slate-900 dark:text-white capitalize">{theme} Mode Active</p>
              <p className="text-xs text-slate-500">Toggle between high-contrast light and dark SaaS themes</p>
            </div>
          </div>

          <button
            onClick={toggleTheme}
            className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold shadow-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Switch to {theme === 'light' ? 'Dark' : 'Light'}
          </button>
        </div>
      </div>

      {/* Supabase Connection Status Card */}
      <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-brand-500" />
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Backend Database Status</h3>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
            isCloudMode
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300'
              : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300'
          }`}>
            {isCloudMode ? 'Supabase Configured' : 'Local Demo Mode (Active)'}
          </span>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {isCloudMode
            ? 'Supabase project settings are configured. Confirm connectivity by signing in and saving a record; RLS policies must also be applied in the Supabase SQL Editor.'
            : 'Smart PG is running in standalone Local Demo Mode using browser LocalStorage. Data is stored locally on this machine and is ideal for college lab demonstrations and vivas.'}
        </p>

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 font-mono text-xs text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
          VITE_SUPABASE_URL: {isCloudMode ? 'Configured (Active)' : 'Not Set (Using LocalStorage fallback)'}<br/>
          Database Engine: PostgreSQL with RLS schema (supabase_schema.sql)
        </div>
      </div>

      {/* Backup, Reset & Danger Zone */}
      <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-slate-900 dark:text-white">Backup & Maintenance</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleDownloadBackup}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-2xl text-xs font-bold transition"
          >
            <Download className="w-4 h-4 text-brand-500" /> Export Full JSON Backup
          </button>

          <label className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-2xl text-xs font-bold transition cursor-pointer">
            <Upload className="w-4 h-4 text-emerald-500" /> Restore from JSON Backup
            <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        {!isCloudMode && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              onClick={() => setConfirmResetOpen(true)}
              className="w-full sm:w-auto px-4 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:hover:bg-amber-900 dark:text-amber-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> Reset College Demo Data
            </button>

            <button
              onClick={() => setConfirmClearOpen(true)}
              className="w-full sm:w-auto px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:hover:bg-rose-900 dark:text-rose-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4" /> Clear All Local Data
            </button>
          </div>
        )}
      </div>

      {/* Confirmation Modals */}
      <ConfirmModal
        isOpen={confirmResetOpen}
        title="Reset Demo Data"
        message="This will overwrite current appliances and bills with the standard college PG presentation demo set. Continue?"
        confirmText="Reset to Demo"
        confirmVariant="primary"
        onConfirm={async () => {
          await handleResetData();
          setConfirmResetOpen(false);
          addToast('Demo dataset loaded successfully', 'success');
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />

      <ConfirmModal
        isOpen={confirmClearOpen}
        title="Clear All Local Storage"
        message="Are you sure you want to completely erase all PG appliances, roommates, and records from this browser?"
        confirmText="Erase All Data"
        confirmVariant="danger"
        onConfirm={async () => {
          await handleClearData();
          setConfirmClearOpen(false);
          addToast('All local data cleared.', 'info');
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
