import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  Tv,
  Copy,
  Edit2,
  Trash2,
  Download,
  Zap,
  Info,
  Clock,
  Check,
  X,
  Sparkles,
  Sliders
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import { formatCurrency, formatKWh } from '../utils/formatting.js';
import { validateAppliance } from '../utils/validation.js';
import { exportAppliancesCSV } from '../services/exportService.js';

// Common Appliance Presets with realistic college PG wattages & hours
export const APPLIANCE_PRESETS = [
  { name: 'Ceiling Fan', category: 'Cooling', watts: 75, dailyHours: 10, standbyWatts: 0, standbyHours: 0, notes: 'Standard 1200mm PG fan' },
  { name: 'BLDC Ceiling Fan', category: 'Cooling', watts: 32, dailyHours: 10, standbyWatts: 0.5, standbyHours: 14, notes: '5-star energy efficient BLDC motor' },
  { name: 'LED Batten Light', category: 'Lighting', watts: 20, dailyHours: 6, standbyWatts: 0, standbyHours: 0, notes: 'Tubelight replacement batten' },
  { name: 'LED Bulb (9W)', category: 'Lighting', watts: 9, dailyHours: 5, standbyWatts: 0, standbyHours: 0, notes: 'Desk / bed light bulb' },
  { name: 'Laptop (Work/Study)', category: 'Computing', watts: 65, dailyHours: 8, standbyWatts: 2, standbyHours: 16, notes: 'Standard Type-C / 65W adapter' },
  { name: 'Gaming Desktop PC', category: 'Computing', watts: 300, dailyHours: 4, standbyWatts: 5, standbyHours: 20, notes: 'Rig with dedicated graphics card' },
  { name: 'Room Air Cooler', category: 'Cooling', watts: 180, dailyHours: 6, standbyWatts: 0, standbyHours: 0, notes: 'Desert / personal cooler pump & fan' },
  { name: 'Split Air Conditioner (1.5 Ton)', category: 'Cooling', watts: 1500, dailyHours: 6, standbyWatts: 3, standbyHours: 18, notes: 'Inverter AC runtime' },
  { name: 'Mini Refrigerator', category: 'Kitchen', watts: 120, dailyHours: 8, standbyWatts: 1, standbyHours: 16, notes: 'Compressor cycles ~8h/day' },
  { name: 'Water Geyser / Immersion Rod', category: 'Heating', watts: 2000, dailyHours: 0.75, standbyWatts: 0, standbyHours: 0, notes: '45 mins bath heating daily' },
  { name: 'Electric Kettle', category: 'Kitchen', watts: 1200, dailyHours: 0.3, standbyWatts: 0, standbyHours: 0, notes: 'Maggie / tea boiling ~18 mins/day' },
  { name: 'Smart TV / Monitor (32")', category: 'Electronics', watts: 60, dailyHours: 4, standbyWatts: 1.5, standbyHours: 20, notes: 'Room entertainment screen' },
  { name: 'Fast Phone Charger', category: 'Electronics', watts: 33, dailyHours: 2, standbyWatts: 0.2, standbyHours: 22, notes: 'Fast-charging smartphone brick' },
  { name: 'Iron Box', category: 'Other', watts: 1000, dailyHours: 0.25, standbyWatts: 0, standbyHours: 0, notes: 'College uniform iron ~15 mins' }
];

const CATEGORIES = ['All', 'Cooling', 'Lighting', 'Computing', 'Kitchen', 'Heating', 'Electronics', 'Other'];

export default function AppliancesPage() {
  const {
    appliances,
    roommates,
    settings,
    breakdown,
    addAppliance,
    updateAppliance,
    duplicateAppliance,
    deleteAppliance
  } = useApp();
  const { addToast } = useToast();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('monthlyCost'); // 'monthlyCost' | 'watts' | 'name' | 'dailyHours'
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc' | 'desc'

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    category: 'Cooling',
    watts: 75,
    quantity: 1,
    dailyHours: 6,
    daysPerMonth: 30,
    standbyWatts: 0,
    standbyHours: 0,
    assignedTo: 'shared',
    notes: ''
  });
  const [formErrors, setFormErrors] = useState({});

  // Preset Selection
  const applyPreset = (preset) => {
    setFormData(prev => ({
      ...prev,
      name: preset.name,
      category: preset.category,
      watts: preset.watts,
      dailyHours: preset.dailyHours,
      standbyWatts: preset.standbyWatts || 0,
      standbyHours: preset.standbyHours || 0,
      notes: preset.notes || ''
    }));
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      category: 'Cooling',
      watts: 75,
      quantity: 1,
      dailyHours: 6,
      daysPerMonth: 30,
      standbyWatts: 0,
      standbyHours: 0,
      assignedTo: 'shared',
      notes: ''
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (app) => {
    setEditingItem(app);
    setFormData({
      name: app.name,
      category: app.category || 'Other',
      watts: app.watts,
      quantity: app.quantity || 1,
      dailyHours: app.dailyHours,
      daysPerMonth: app.daysPerMonth || 30,
      standbyWatts: app.standbyWatts || 0,
      standbyHours: app.standbyHours || 0,
      assignedTo: app.assignedTo || 'shared',
      notes: app.notes || ''
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const validation = validateAppliance(formData);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      addToast('Please correct form errors.', 'error');
      return;
    }

    try {
      if (editingItem) {
        await updateAppliance(editingItem.id, {
          ...formData,
          watts: Number(formData.watts),
          quantity: Number(formData.quantity),
          dailyHours: Number(formData.dailyHours),
          daysPerMonth: Number(formData.daysPerMonth),
          standbyWatts: Number(formData.standbyWatts || 0),
          standbyHours: Number(formData.standbyHours || 0)
        });
        addToast(`Updated ${formData.name}`, 'success');
      } else {
        await addAppliance({
          ...formData,
          watts: Number(formData.watts),
          quantity: Number(formData.quantity),
          dailyHours: Number(formData.dailyHours),
          daysPerMonth: Number(formData.daysPerMonth),
          standbyWatts: Number(formData.standbyWatts || 0),
          standbyHours: Number(formData.standbyHours || 0)
        });
        addToast(`Added ${formData.name}`, 'success');
      }
      setIsModalOpen(false);
    } catch {
      addToast('Failed to save appliance.', 'error');
    }
  };

  const handleDuplicate = async (id) => {
    try {
      await duplicateAppliance(id);
      addToast('Appliance duplicated successfully', 'success');
    } catch {
      addToast('Failed to duplicate appliance.', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return;
    try {
      await deleteAppliance(deleteTargetId);
      addToast('Appliance deleted.', 'info');
      setDeleteTargetId(null);
    } catch {
      addToast('Failed to delete appliance.', 'error');
    }
  };

  // Enriched & Filtered List
  const filteredAppliances = useMemo(() => {
    const list = breakdown.items || [];
    return list.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
        (item.notes && item.notes.toLowerCase().includes(search.toLowerCase()));
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      return matchesSearch && matchesCat;
    }).sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];
      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }
      if (sortOrder === 'asc') return valA > valB ? 1 : -1;
      return valA < valB ? 1 : -1;
    });
  }, [breakdown.items, search, selectedCategory, sortBy, sortOrder]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Appliance Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Register and audit electrical devices to calculate daily and monthly consumption.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportAppliancesCSV(appliances, settings?.defaultRatePerUnit || 8.5)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-50 shadow-sm transition"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/25 transition"
          >
            <Plus className="w-4 h-4" /> Add Appliance
          </button>
        </div>
      </div>

      {/* Search, Filter & Sort Controls */}
      <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Search bar */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search appliances by name, notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
            />
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300">
              <ArrowUpDown className="w-3.5 h-3.5 text-brand-500" />
              <span>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent border-none focus:outline-none cursor-pointer font-bold text-slate-900 dark:text-white"
              >
                <option value="monthlyCost">Estimated Cost</option>
                <option value="monthlyKWh">Monthly Units (kWh)</option>
                <option value="watts">Power (Watts)</option>
                <option value="name">Name</option>
                <option value="dailyHours">Daily Hours</option>
              </select>
            </div>

            <button
              onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
              className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold"
              title={`Sorting ${sortOrder === 'asc' ? 'Ascending' : 'Descending'}`}
            >
              {sortOrder === 'asc' ? '▲' : '▼'}
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 no-scrollbar text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1" />
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full font-medium shrink-0 transition ${
                selectedCategory === cat
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Appliances Table / Grid */}
      {filteredAppliances.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
          <Tv className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">No appliances match your filter</h3>
          <p className="text-xs text-slate-400 mt-1">Try clearing your search or switching categories.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAppliances.map((app) => {
            const assignedRoommate = roommates.find(r => r.id === app.assignedTo);

            return (
              <div
                key={app.id}
                className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-brand-300 hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      {app.category}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      app.assignedTo === 'shared' || !app.assignedTo
                        ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                        : 'bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300'
                    }`}>
                      {app.assignedTo === 'shared' || !app.assignedTo
                        ? 'Room Common'
                        : `Owner: ${assignedRoommate ? assignedRoommate.name : 'Roommate'}`}
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 dark:text-white line-clamp-1">
                    {app.name}
                  </h3>

                  {app.notes && (
                    <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{app.notes}</p>
                  )}

                  {/* Appliance Specs Grid */}
                  <div className="grid grid-cols-2 gap-2 mt-4 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Rated Power</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                        {app.watts} W {app.quantity > 1 && `(×${app.quantity})`}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[10px]">Daily Usage</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                        {app.dailyHours} hrs / day
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[10px]">Monthly Units</span>
                      <span className="font-mono font-bold text-brand-600 dark:text-brand-400">
                        {app.monthlyKWh} kWh
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[10px]">Estimated Cost</span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(app.monthlyCost)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80">
                  <span className="text-[11px] font-semibold text-slate-400">
                    {app.percentage}% of total bill
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDuplicate(app.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      title="Duplicate appliance"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleOpenEdit(app)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      title="Edit appliance"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTargetId(app.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      title="Delete appliance"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Appliance Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-xl w-full p-6 sm:p-7 border border-slate-200 dark:border-slate-800 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {editingItem ? 'Edit Appliance' : 'Add New Appliance'}
                </h3>
                <p className="text-xs text-slate-500">Configure power rating and usage schedules</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Fill Preset Chips */}
            {!editingItem && (
              <div className="mb-4">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Popular PG Presets (Click to autofill)
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-800">
                  {APPLIANCE_PRESETS.map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => applyPreset(p)}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-brand-500 hover:text-brand-600 transition shadow-xs"
                    >
                      {p.name} ({p.watts}W)
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Appliance Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Havells Ceiling Fan"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                  />
                  {formErrors.name && <p className="text-xs text-rose-500 mt-1">{formErrors.name}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                  >
                    {CATEGORIES.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Assigned Owner
                  </label>
                  <select
                    value={formData.assignedTo}
                    onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                  >
                    <option value="shared">Shared Room Appliance</option>
                    {roommates.map(rm => (
                      <option key={rm.id} value={rm.id}>{rm.name} (Personal)</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Power Rating (Watts)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    max="10000"
                    required
                    value={formData.watts}
                    onChange={(e) => setFormData({ ...formData, watts: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                  />
                  {formErrors.watts && <p className="text-xs text-rose-500 mt-1">{formErrors.watts}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    required
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Daily Usage (Hours/day)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="24"
                    required
                    value={formData.dailyHours}
                    onChange={(e) => setFormData({ ...formData, dailyHours: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                  />
                  {formErrors.dailyHours && <p className="text-xs text-rose-500 mt-1">{formErrors.dailyHours}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Billing Days / Month
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={formData.daysPerMonth}
                    onChange={(e) => setFormData({ ...formData, daysPerMonth: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Standby Power (Watts, optional)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={formData.standbyWatts}
                    onChange={(e) => setFormData({ ...formData, standbyWatts: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Standby Hours (Hours/day)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="24"
                    value={formData.standbyHours}
                    onChange={(e) => setFormData({ ...formData, standbyHours: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Notes / Energy Rating
                  </label>
                  <input
                    type="text"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="e.g. 5-star inverter model, shared room appliance"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                  />
                </div>
              </div>

              {/* Live Preview Box */}
              <div className="p-3.5 rounded-2xl bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-900 text-xs flex items-center justify-between">
                <div>
                  <span className="text-brand-900 dark:text-brand-200 font-bold block">Live Calculation</span>
                  <span className="text-brand-700 dark:text-brand-300">
                    {((formData.watts * formData.quantity * formData.dailyHours) / 1000).toFixed(3)} kWh/day
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-brand-900 dark:text-brand-200 font-bold block">Estimated Monthly</span>
                  <span className="font-mono font-bold text-brand-700 dark:text-brand-300">
                    {formatCurrency((((formData.watts * formData.quantity * formData.dailyHours) / 1000) * formData.daysPerMonth) * (settings?.defaultRatePerUnit || 8.5))}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-brand-500/25 transition"
                >
                  {editingItem ? 'Save Changes' : 'Add Appliance'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        title="Delete Appliance"
        message="Are you sure you want to remove this appliance? It will be removed from future bill forecasts and roommate splits."
        confirmText="Delete Appliance"
        confirmVariant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
