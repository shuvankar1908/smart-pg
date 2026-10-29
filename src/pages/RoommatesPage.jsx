import React, { useState, useMemo } from 'react';
import {
  Users,
  Plus,
  Share2,
  CheckCircle,
  Clock,
  Edit2,
  Trash2,
  Percent,
  Sliders,
  DollarSign,
  Send,
  Download,
  AlertCircle,
  HelpCircle,
  X
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import {
  calculateEqualSplit,
  calculateUsageBasedSplit,
  calculateCustomPercentageSplit,
  calculateCustomAmountSplit
} from '../utils/billCalculations.js';
import { formatCurrency, formatKWh } from '../utils/formatting.js';
import { validateRoommate } from '../utils/validation.js';
import { exportRoommateSplitCSV } from '../services/exportService.js';

export default function RoommatesPage() {
  const {
    roommates,
    appliances,
    settings,
    breakdown,
    addRoommate,
    updateRoommate,
    deleteRoommate,
    toggleRoommatePayment
  } = useApp();
  const { addToast } = useToast();

  const [splitMethod, setSplitMethod] = useState('usage'); // 'equal' | 'usage' | 'percentage' | 'amount'
  const [customPercentages, setCustomPercentages] = useState({});
  const [customAmounts, setCustomAmounts] = useState({});

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    roomNumber: settings?.roomNumber || '204',
    splitPercentage: 33.3,
    paymentStatus: 'Pending'
  });
  const [formErrors, setFormErrors] = useState({});

  const totalBill = breakdown.totalEstimatedCost || 0;

  // Initialize custom percentages and amounts if needed
  React.useEffect(() => {
    if (roommates.length > 0) {
      const pMap = {};
      const aMap = {};
      const equalShare = Number((totalBill / roommates.length).toFixed(2));
      const equalPct = Number((100 / roommates.length).toFixed(1));

      roommates.forEach(r => {
        pMap[r.id] = r.splitPercentage || equalPct;
        aMap[r.id] = equalShare;
      });
      setCustomPercentages(pMap);
      setCustomAmounts(aMap);
    }
  }, [roommates, totalBill]);

  // Compute split based on active method
  const splitResult = useMemo(() => {
    if (splitMethod === 'equal') {
      return calculateEqualSplit(totalBill, roommates);
    } else if (splitMethod === 'usage') {
      return calculateUsageBasedSplit({
        appliances,
        roommates,
        ratePerUnit: settings?.defaultRatePerUnit || 8.5,
        fixedCharges: settings?.fixedCharges || 0,
        taxPercent: settings?.taxPercent || 0,
        slabTariff: settings?.tariffType === 'slab' ? settings?.slabConfig : null,
        daysInMonth: 30
      });
    } else if (splitMethod === 'percentage') {
      return calculateCustomPercentageSplit(totalBill, customPercentages, roommates);
    } else {
      return calculateCustomAmountSplit(totalBill, customAmounts, roommates);
    }
  }, [splitMethod, totalBill, roommates, appliances, settings, customPercentages, customAmounts]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      phone: '',
      email: '',
      roomNumber: settings?.roomNumber || '204',
      splitPercentage: 33.3,
      paymentStatus: 'Pending'
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (rm) => {
    setEditingItem(rm);
    setFormData({
      name: rm.name,
      phone: rm.phone || '',
      email: rm.email || '',
      roomNumber: rm.roomNumber || settings?.roomNumber || '204',
      splitPercentage: rm.splitPercentage || 33.3,
      paymentStatus: rm.paymentStatus || 'Pending'
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const validation = validateRoommate(formData);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      addToast('Please correct form errors.', 'error');
      return;
    }

    try {
      if (editingItem) {
        await updateRoommate(editingItem.id, formData);
        addToast(`Updated details for ${formData.name}`, 'success');
      } else {
        await addRoommate(formData);
        addToast(`Added ${formData.name} to room`, 'success');
      }
      setIsModalOpen(false);
    } catch {
      addToast('Failed to save roommate.', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return;
    try {
      await deleteRoommate(deleteTargetId);
      addToast('Roommate removed from PG', 'info');
      setDeleteTargetId(null);
    } catch {
      addToast('Failed to remove roommate.', 'error');
    }
  };

  // Generate WhatsApp Share Link for a roommate
  const generateWhatsAppLink = (roommateShare) => {
    const text = encodeURIComponent(
      `⚡ *Smart PG Electricity Bill Notice*\n\n` +
      `Hi ${roommateShare.name},\n` +
      `Here is your share for Room ${settings?.roomNumber || '204'} (${settings?.pgName || 'PG'}):\n\n` +
      `• *Your Share:* ₹${roommateShare.shareAmount}\n` +
      (roommateShare.totalUnits ? `• *Units Consumed:* ${roommateShare.totalUnits} kWh\n` : '') +
      `• *Splitting Mode:* ${splitMethod.toUpperCase()}\n` +
      `• *Status:* ${roommateShare.paymentStatus || 'Pending'}\n\n` +
      `Please clear your electricity share via UPI at your earliest convenience. Thank you!`
    );
    const phone = roommateShare.phone ? roommateShare.phone.replace(/[^0-9]/g, '') : '';
    return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
  };

  return (
    <div className="space-y-6 pb-12 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Roommate Management & Bill Splitting
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage flatmates, assign personal appliances, and divide energy costs fairly.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportRoommateSplitCSV(splitResult.breakdown, {
              periodStart: 'Current Billing Cycle',
              periodEnd: '30 Days',
              totalBill,
              ratePerUnit: settings?.defaultRatePerUnit || 8.5
            })}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-50 shadow-sm transition"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/25 transition"
          >
            <Plus className="w-4 h-4" /> Add Roommate
          </button>
        </div>
      </div>

      {/* Bill Splitting Method Selector Card */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Choose Splitting Method</h3>
            <p className="text-xs text-slate-500">Pick how your room divides the monthly energy bill</p>
          </div>
          <span className="text-xs font-mono font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950 px-3 py-1 rounded-full self-start">
            Total to Split: {formatCurrency(totalBill)}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { id: 'equal', title: 'Equal Split', desc: 'Divided 1/N evenly', icon: Users },
            { id: 'usage', title: 'Usage-Based', desc: 'Shared + Personal devices', icon: Sliders },
            { id: 'percentage', title: 'Custom %', desc: 'Must total 100%', icon: Percent },
            { id: 'amount', title: 'Fixed Amounts', desc: 'Manual rupee entries', icon: DollarSign },
          ].map(m => {
            const Icon = m.icon;
            const isSelected = splitMethod === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setSplitMethod(m.id)}
                className={`p-4 rounded-2xl border text-left transition flex flex-col justify-between ${
                  isSelected
                    ? 'bg-brand-50/80 border-brand-500 text-brand-900 dark:bg-brand-950/60 dark:border-brand-500 dark:text-brand-100 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700/80 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Icon className={`w-5 h-5 ${isSelected ? 'text-brand-600' : 'text-slate-400'}`} />
                  {isSelected && <span className="w-2 h-2 rounded-full bg-brand-600" />}
                </div>
                <div>
                  <p className="font-bold text-sm">{m.title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{m.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Validation message if custom percentage is invalid */}
        {splitMethod === 'percentage' && splitResult.errorMessage && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{splitResult.errorMessage}</span>
          </div>
        )}
      </div>

      {/* Roommates Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {splitResult.breakdown.map((share) => {
          const rm = roommates.find(r => r.id === share.roommateId);
          const isPaid = rm?.paymentStatus === 'Paid';

          return (
            <div
              key={share.roommateId}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-brand-300 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-500 to-sky-400 text-white font-extrabold flex items-center justify-center text-sm shadow-sm">
                      {share.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
                        {share.name}
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        {rm?.phone ? `+91 ${rm.phone}` : 'Room ' + (share.roomNumber || settings?.roomNumber)}
                      </p>
                    </div>
                  </div>

                  {/* Payment status badge button (click to toggle) */}
                  <button
                    onClick={() => toggleRoommatePayment(share.roommateId)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition flex items-center gap-1 ${
                      isPaid
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 hover:bg-emerald-200'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 hover:bg-amber-200'
                    }`}
                    title="Click to toggle Paid / Pending"
                  >
                    {isPaid ? <CheckCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                    <span>{rm?.paymentStatus || 'Pending'}</span>
                  </button>
                </div>

                {/* Amount Due Big Banner */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 my-3 text-center border border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Calculated Share Due
                  </span>
                  <span className="text-2xl font-black font-mono text-slate-900 dark:text-white block mt-0.5">
                    {formatCurrency(share.shareAmount)}
                  </span>
                  {splitMethod === 'percentage' && (
                    <span className="text-xs text-brand-600 font-semibold">{share.percentage}% allocation</span>
                  )}
                </div>

                {/* Specific Breakdown Details */}
                {splitMethod === 'usage' && (
                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 p-2">
                    <div className="flex items-center justify-between">
                      <span>Shared Room Units:</span>
                      <span className="font-mono font-semibold">{share.sharedUnits} kWh</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Personal Device Units:</span>
                      <span className="font-mono font-semibold">{share.personalUnits} kWh</span>
                    </div>
                    <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200 pt-1 border-t border-slate-200 dark:border-slate-700">
                      <span>Total Units:</span>
                      <span className="font-mono">{share.totalUnits} kWh</span>
                    </div>
                  </div>
                )}

                {/* Inputs for Custom Percentage or Amount */}
                {splitMethod === 'percentage' && (
                  <div className="mt-2">
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">Custom Share %</label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      max="100"
                      value={customPercentages[share.roommateId] || 0}
                      onChange={(e) => setCustomPercentages({
                        ...customPercentages,
                        [share.roommateId]: Number(e.target.value)
                      })}
                      className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-mono font-bold dark:text-white"
                    />
                  </div>
                )}

                {splitMethod === 'amount' && (
                  <div className="mt-2">
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">Custom Amount (₹)</label>
                    <input
                      type="number"
                      step="10"
                      min="0"
                      value={customAmounts[share.roommateId] || 0}
                      onChange={(e) => setCustomAmounts({
                        ...customAmounts,
                        [share.roommateId]: Number(e.target.value)
                      })}
                      className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-mono font-bold dark:text-white"
                    />
                  </div>
                )}
              </div>

              {/* Card Footer Actions */}
              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <a
                  href={generateWhatsAppLink(share)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold transition"
                  title="Send bill share breakdown on WhatsApp"
                >
                  <Send className="w-3.5 h-3.5" /> Share on WhatsApp
                </a>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(rm)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTargetId(share.roommateId)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Roommate Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingItem ? 'Edit Roommate' : 'Add New Roommate'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Rohan Verma"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                />
                {formErrors.name && <p className="text-xs text-rose-500 mt-1">{formErrors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Phone Number (WhatsApp)
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="e.g. 9876543210"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                />
                {formErrors.phone && <p className="text-xs text-rose-500 mt-1">{formErrors.phone}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Room Number / Bed
                </label>
                <input
                  type="text"
                  value={formData.roomNumber}
                  onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-brand-500/25 transition"
                >
                  {editingItem ? 'Save Changes' : 'Add Roommate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        title="Remove Roommate"
        message="Are you sure you want to remove this roommate from your room list? Future bill splitting will exclude them."
        confirmText="Remove Roommate"
        confirmVariant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
