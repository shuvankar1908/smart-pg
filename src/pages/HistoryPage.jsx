import React, { useState } from 'react';
import {
  History,
  Plus,
  Search,
  Filter,
  Calendar,
  Trash2,
  Edit2,
  FileText,
  TrendingUp,
  ArrowRight,
  Download,
  X,
  CheckCircle2,
  Layers
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import { formatCurrency, formatKWh, formatDate } from '../utils/formatting.js';
import { exportBillsCSV } from '../services/exportService.js';
import { validateBillRecord } from '../utils/validation.js';

export default function HistoryPage() {
  const {
    bills,
    settings,
    addBillRecord,
    updateBillRecord,
    deleteBillRecord
  } = useApp();
  const { addToast } = useToast();

  const [search, setSearch] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Period Comparison State
  const [isComparing, setIsComparing] = useState(false);
  const [compareIdA, setCompareIdA] = useState(bills[0]?.id || '');
  const [compareIdB, setCompareIdB] = useState(bills[1]?.id || '');

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBill, setEditingBill] = useState(null);
  const [formData, setFormData] = useState({
    periodStart: '',
    periodEnd: '',
    billingDays: 30,
    ratePerUnit: settings?.defaultRatePerUnit || 8.5,
    estimatedUnits: 200,
    estimatedAmount: 1700,
    actualUnits: 210,
    actualAmount: 1785,
    openingMeterReading: 4000,
    closingMeterReading: 4210,
    splitMethod: 'usage',
    status: 'Settled',
    notes: ''
  });
  const [formErrors, setFormErrors] = useState({});

  const handleOpenAdd = () => {
    setEditingBill(null);
    const d = new Date();
    const end = d.toISOString().split('T')[0];
    d.setDate(d.getDate() - 30);
    const start = d.toISOString().split('T')[0];

    setFormData({
      periodStart: start,
      periodEnd: end,
      billingDays: 30,
      ratePerUnit: settings?.defaultRatePerUnit || 8.5,
      estimatedUnits: 210,
      estimatedAmount: 1785,
      actualUnits: 215,
      actualAmount: 1827.5,
      openingMeterReading: 4200,
      closingMeterReading: 4415,
      splitMethod: 'usage',
      status: 'Settled',
      notes: ''
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (b) => {
    setEditingBill(b);
    setFormData({
      periodStart: b.periodStart,
      periodEnd: b.periodEnd,
      billingDays: b.billingDays || 30,
      ratePerUnit: b.ratePerUnit || 8.5,
      estimatedUnits: b.estimatedUnits,
      estimatedAmount: b.estimatedAmount,
      actualUnits: b.actualUnits || '',
      actualAmount: b.actualAmount || '',
      openingMeterReading: b.openingMeterReading || '',
      closingMeterReading: b.closingMeterReading || '',
      splitMethod: b.splitMethod || 'equal',
      status: b.status || 'Settled',
      notes: b.notes || ''
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const val = validateBillRecord(formData);
    if (!val.isValid) {
      setFormErrors(val.errors);
      addToast('Please fix form errors.', 'error');
      return;
    }

    try {
      if (editingBill) {
        await updateBillRecord(editingBill.id, {
          ...formData,
          billingDays: Number(formData.billingDays),
          ratePerUnit: Number(formData.ratePerUnit),
          estimatedUnits: Number(formData.estimatedUnits),
          estimatedAmount: Number(formData.estimatedAmount),
          actualUnits: formData.actualUnits ? Number(formData.actualUnits) : null,
          actualAmount: formData.actualAmount ? Number(formData.actualAmount) : null,
          openingMeterReading: formData.openingMeterReading ? Number(formData.openingMeterReading) : null,
          closingMeterReading: formData.closingMeterReading ? Number(formData.closingMeterReading) : null
        });
        addToast('Bill record updated successfully', 'success');
      } else {
        await addBillRecord({
          ...formData,
          billingDays: Number(formData.billingDays),
          ratePerUnit: Number(formData.ratePerUnit),
          estimatedUnits: Number(formData.estimatedUnits),
          estimatedAmount: Number(formData.estimatedAmount),
          actualUnits: formData.actualUnits ? Number(formData.actualUnits) : null,
          actualAmount: formData.actualAmount ? Number(formData.actualAmount) : null,
          openingMeterReading: formData.openingMeterReading ? Number(formData.openingMeterReading) : null,
          closingMeterReading: formData.closingMeterReading ? Number(formData.closingMeterReading) : null
        });
        addToast('Historical bill record created', 'success');
      }
      setIsModalOpen(false);
    } catch {
      addToast('Failed to save bill record.', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return;
    try {
      await deleteBillRecord(deleteTargetId);
      addToast('Bill record removed from history', 'info');
      setDeleteTargetId(null);
    } catch {
      addToast('Failed to delete bill record.', 'error');
    }
  };

  const filteredBills = bills.filter(b => {
    return (b.notes && b.notes.toLowerCase().includes(search.toLowerCase())) ||
      (b.periodStart && b.periodStart.includes(search)) ||
      (b.periodEnd && b.periodEnd.includes(search));
  });

  const recordA = bills.find(b => b.id === compareIdA);
  const recordB = bills.find(b => b.id === compareIdB);

  return (
    <div className="space-y-6 pb-12 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Billing History & Archives
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Browse past utility records, compare seasonal electricity cycles, and export audit sheets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {bills.length >= 2 && (
            <button
              onClick={() => setIsComparing(!isComparing)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                isComparing
                  ? 'bg-brand-50 border-brand-500 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{isComparing ? 'Close Comparison' : 'Compare Cycles'}</span>
            </button>
          )}

          <button
            onClick={() => exportBillsCSV(bills)}
            className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-50 transition shadow-sm"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>

          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-500/25 transition"
          >
            <Plus className="w-4 h-4" /> Add Bill Record
          </button>
        </div>
      </div>

      {/* Cycle Comparison Tool */}
      {isComparing && bills.length >= 2 && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-brand-200 dark:border-brand-900 shadow-md animate-fadeIn space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-brand-500" />
              Compare Two Billing Periods
            </h3>
            <button
              onClick={() => setIsComparing(false)}
              className="text-xs text-slate-400 hover:text-slate-600"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1">Period A</label>
              <select
                value={compareIdA}
                onChange={(e) => setCompareIdA(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold dark:text-white"
              >
                {bills.map(b => (
                  <option key={b.id} value={b.id}>
                    {formatDate(b.periodStart)} – {formatDate(b.periodEnd)} (₹{b.actualAmount || b.estimatedAmount})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1">Period B</label>
              <select
                value={compareIdB}
                onChange={(e) => setCompareIdB(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold dark:text-white"
              >
                {bills.map(b => (
                  <option key={b.id} value={b.id}>
                    {formatDate(b.periodStart)} – {formatDate(b.periodEnd)} (₹{b.actualAmount || b.estimatedAmount})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {recordA && recordB && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 grid grid-cols-3 gap-4 text-xs">
              <div className="space-y-1">
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Metric</span>
                <p className="font-semibold text-slate-700 dark:text-slate-300">Total Units (kWh)</p>
                <p className="font-semibold text-slate-700 dark:text-slate-300">Total Amount (₹)</p>
                <p className="font-semibold text-slate-700 dark:text-slate-300">Tariff Rate</p>
              </div>

              <div className="space-y-1 text-right">
                <span className="text-brand-600 block text-[10px] font-bold uppercase">Period A</span>
                <p className="font-mono font-bold">{recordA.actualUnits || recordA.estimatedUnits} kWh</p>
                <p className="font-mono font-bold">{formatCurrency(recordA.actualAmount || recordA.estimatedAmount)}</p>
                <p className="font-mono">₹{recordA.ratePerUnit}/unit</p>
              </div>

              <div className="space-y-1 text-right">
                <span className="text-emerald-600 block text-[10px] font-bold uppercase">Period B</span>
                <p className="font-mono font-bold">{recordB.actualUnits || recordB.estimatedUnits} kWh</p>
                <p className="font-mono font-bold">{formatCurrency(recordB.actualAmount || recordB.estimatedAmount)}</p>
                <p className="font-mono">₹{recordB.ratePerUnit}/unit</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Search Input */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Search by date, notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
        />
      </div>

      {/* Bill Records Table */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        {filteredBills.length === 0 ? (
          <div className="text-center py-10">
            <History className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No records found</p>
            <p className="text-xs text-slate-400 mt-1">Record your first utility bill or clear search filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase tracking-wider">
                  <th className="py-3 font-bold">Billing Cycle</th>
                  <th className="py-3 font-bold">Days</th>
                  <th className="py-3 font-bold text-right">Est Units</th>
                  <th className="py-3 font-bold text-right">Actual Units</th>
                  <th className="py-3 font-bold text-right">Billed Amount</th>
                  <th className="py-3 font-bold">Split Method</th>
                  <th className="py-3 font-bold">Status</th>
                  <th className="py-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredBills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="py-3 font-semibold text-slate-900 dark:text-white">
                      {formatDate(bill.periodStart)} – {formatDate(bill.periodEnd)}
                      {bill.notes && <span className="block text-[10px] text-slate-400 font-normal">{bill.notes}</span>}
                    </td>
                    <td className="py-3 text-slate-500">{bill.billingDays || 30}d</td>
                    <td className="py-3 font-mono text-right text-slate-600 dark:text-slate-400">{bill.estimatedUnits} kWh</td>
                    <td className="py-3 font-mono text-right font-bold text-brand-600 dark:text-brand-400">
                      {bill.actualUnits ? `${bill.actualUnits} kWh` : '—'}
                    </td>
                    <td className="py-3 font-mono text-right font-bold text-slate-900 dark:text-white">
                      {formatCurrency(bill.actualAmount || bill.estimatedAmount)}
                    </td>
                    <td className="py-3 capitalize text-slate-500">{bill.splitMethod || 'equal'}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        {bill.status || 'Settled'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEdit(bill)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTargetId(bill.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Bill Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingBill ? 'Edit Bill Record' : 'Record Utility Bill'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={formData.periodStart}
                    onChange={(e) => setFormData({ ...formData, periodStart: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                  />
                  {formErrors.periodStart && <p className="text-xs text-rose-500 mt-1">{formErrors.periodStart}</p>}
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">End Date</label>
                  <input
                    type="date"
                    required
                    value={formData.periodEnd}
                    onChange={(e) => setFormData({ ...formData, periodEnd: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                  />
                  {formErrors.periodEnd && <p className="text-xs text-rose-500 mt-1">{formErrors.periodEnd}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Actual Units (kWh)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.actualUnits}
                    onChange={(e) => setFormData({ ...formData, actualUnits: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-mono font-bold dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Actual Bill Amount (₹)</label>
                  <input
                    type="number"
                    step="1"
                    value={formData.actualAmount}
                    onChange={(e) => setFormData({ ...formData, actualAmount: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-mono font-bold dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Notes / Description</label>
                <input
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g. Paid by Aman via UPI"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-500/25 transition"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        title="Delete Bill Record"
        message="Are you sure you want to permanently delete this billing history entry?"
        confirmText="Delete Record"
        confirmVariant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
