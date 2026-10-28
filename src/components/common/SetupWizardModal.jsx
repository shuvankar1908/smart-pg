import React, { useState } from 'react';
import { Home, Zap, Users, Wallet, Check, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function SetupWizardModal({ isOpen, onClose }) {
  const { settings, updateAppSettings } = useApp();
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    pgName: settings?.pgName || 'Green Meadows Student PG',
    roomNumber: settings?.roomNumber || '204',
    roomNickname: settings?.roomNickname || 'Engineers Den',
    monthlyBudget: settings?.monthlyBudget || 2500,
    defaultRatePerUnit: settings?.defaultRatePerUnit || 8.50,
    openingMeterReading: settings?.openingMeterReading || 4210.5
  });

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateAppSettings({
        ...formData,
        monthlyBudget: Number(formData.monthlyBudget),
        defaultRatePerUnit: Number(formData.defaultRatePerUnit),
        openingMeterReading: Number(formData.openingMeterReading)
      });
      localStorage.setItem('smart_pg_setup_completed_v1', 'true');
      addToast('PG Profile configured successfully!', 'success');
      onClose();
    } catch {
      addToast('Failed to save PG settings.', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-xl w-full p-6 sm:p-8 border border-slate-200 dark:border-slate-800 transform transition-all max-h-[90vh] overflow-y-auto">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-2xl bg-brand-500 text-white shadow-lg shadow-brand-500/25">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 dark:bg-brand-950/80 dark:text-brand-300 mb-1 border border-brand-200 dark:border-brand-800">
              <Sparkles className="w-3 h-3" /> Quick Setup Wizard
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Configure Your PG / Room
            </h2>
          </div>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
          Set up your PG accommodation details to accurately predict power consumption, estimate bills, and share expenses with your roommates.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                PG / Hostel Name
              </label>
              <div className="relative">
                <Home className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={formData.pgName}
                  onChange={(e) => setFormData({ ...formData, pgName: e.target.value })}
                  placeholder="e.g. Green Meadows PG"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Room Number / Flat
              </label>
              <input
                type="text"
                required
                value={formData.roomNumber}
                onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                placeholder="e.g. 204 or B-302"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Room Nickname (Optional)
            </label>
            <input
              type="text"
              value={formData.roomNickname}
              onChange={(e) => setFormData({ ...formData, roomNickname: e.target.value })}
              placeholder="e.g. The Coders Den"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Electricity Rate (₹ / unit)
              </label>
              <div className="relative">
                <span className="text-slate-400 absolute left-3.5 top-2.5 font-bold text-sm">₹</span>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="50"
                  required
                  value={formData.defaultRatePerUnit}
                  onChange={(e) => setFormData({ ...formData, defaultRatePerUnit: e.target.value })}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white font-mono"
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Typical PG submeter: ₹7.50 – ₹10/unit</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Monthly Target Budget (₹)
              </label>
              <div className="relative">
                <Wallet className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="number"
                  step="50"
                  min="200"
                  max="50000"
                  required
                  value={formData.monthlyBudget}
                  onChange={(e) => setFormData({ ...formData, monthlyBudget: e.target.value })}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white font-mono"
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Triggers budget warning alerts</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Opening Submeter Reading (kWh Units)
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.openingMeterReading}
              onChange={(e) => setFormData({ ...formData, openingMeterReading: e.target.value })}
              placeholder="e.g. 4210.5"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white font-mono"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Optional baseline reading from your room submeter</p>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              Skip for now
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-brand-500/25 transition"
            >
              <Check className="w-4 h-4" /> Save & Launch
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
