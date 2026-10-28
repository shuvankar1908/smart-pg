import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  getSettings,
  updateSettings as saveSettings,
  getAppliances,
  addAppliance as storageAddAppliance,
  updateAppliance as storageUpdateAppliance,
  duplicateAppliance as storageDuplicateAppliance,
  deleteAppliance as storageDeleteAppliance,
  getRoommates,
  addRoommate as storageAddRoommate,
  updateRoommate as storageUpdateRoommate,
  deleteRoommate as storageDeleteRoommate,
  toggleRoommatePayment as storageTogglePayment,
  getBillRecords,
  addBillRecord as storageAddBill,
  updateBillRecord as storageUpdateBill,
  deleteBillRecord as storageDeleteBill,
  getActivities,
  resetToDemoData,
  clearAllLocalData,
  exportFullBackupJSON,
  importBackupJSON
} from '../services/storageService.js';
import { isSupabaseConfigured } from '../services/supabaseClient.js';
import { calculateApplianceBreakdown } from '../utils/energyCalculations.js';
import { analyzeBudget } from '../utils/billCalculations.js';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [currentPage, setCurrentPage] = useState('landing');
  const [settings, setSettings] = useState(null);
  const [appliances, setAppliances] = useState([]);
  const [roommates, setRoommates] = useState([]);
  const [bills, setBills] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSetupWizard, setShowSetupWizard] = useState(false);

  // Load all initial data from storage service
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [s, a, r, b, act] = await Promise.all([
        getSettings(),
        getAppliances(),
        getRoommates(),
        getBillRecords(),
        getActivities()
      ]);
      setSettings(s);
      setAppliances(a);
      setRoommates(r);
      setBills(b);
      setActivities(act);

      // Check if first-time setup completed
      const setupCompleted = localStorage.getItem('smart_pg_setup_completed_v1');
      if (!setupCompleted) {
        setShowSetupWizard(true);
      }
    } catch (err) {
      console.error('Failed to initialize application data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Derived Appliance and Energy Breakdown
  const breakdown = useMemo(() => {
    if (!settings) return { items: [], totalDailyKWh: 0, totalMonthlyKWh: 0, totalEstimatedCost: 0, highestConsumer: null };
    return calculateApplianceBreakdown(
      appliances,
      30,
      settings.defaultRatePerUnit || 8.5
    );
  }, [appliances, settings]);

  // Derived Budget Status
  const budgetAnalysis = useMemo(() => {
    if (!settings) return { budget: 2500, estimatedCost: 0, remaining: 2500, usagePercentage: 0, status: 'normal' };
    return analyzeBudget({
      estimatedCost: breakdown.totalEstimatedCost,
      monthlyBudget: settings.monthlyBudget || 2500
    });
  }, [breakdown, settings]);

  // Dynamic In-App Notifications
  const notifications = useMemo(() => {
    const list = [];

    // Budget Alerts
    if (budgetAnalysis.status === 'danger') {
      list.push({
        id: 'notif-budget-danger',
        type: 'danger',
        title: 'Budget Exceeded!',
        message: `Current estimated bill (₹${breakdown.totalEstimatedCost}) exceeds your budget of ₹${settings?.monthlyBudget}.`,
        link: 'budget'
      });
    } else if (budgetAnalysis.status === 'warning') {
      list.push({
        id: 'notif-budget-warning',
        type: 'warning',
        title: 'High Consumption Alert',
        message: `${budgetAnalysis.usagePercentage}% of your monthly budget has been reached.`,
        link: 'budget'
      });
    }

    // Pending Roommate Payments
    const pendingRoommates = roommates.filter(r => r.paymentStatus === 'Pending' && r.active !== false);
    if (pendingRoommates.length > 0) {
      list.push({
        id: 'notif-pending-payments',
        type: 'info',
        title: 'Pending Roommate Dues',
        message: `${pendingRoommates.length} roommate(s) have pending bill shares for the current cycle.`,
        link: 'roommates'
      });
    }

    // Missing actual readings notice
    if (bills.length === 0) {
      list.push({
        id: 'notif-record-bill',
        type: 'info',
        title: 'Record First Utility Bill',
        message: 'Compare your PG meter readings against estimated appliances.',
        link: 'predictor'
      });
    }

    return list;
  }, [budgetAnalysis, breakdown, settings, roommates, bills]);

  // Appliance Actions
  const addAppliance = async (item) => {
    const newItem = await storageAddAppliance(item);
    setAppliances(prev => [newItem, ...prev]);
    setActivities(getActivities());
    return newItem;
  };

  const updateAppliance = async (id, updates) => {
    const updated = await storageUpdateAppliance(id, updates);
    setAppliances(updated);
    setActivities(getActivities());
    return updated;
  };

  const duplicateAppliance = async (id) => {
    const duplicated = await storageDuplicateAppliance(id);
    setAppliances(prev => [duplicated, ...prev]);
    setActivities(getActivities());
    return duplicated;
  };

  const deleteAppliance = async (id) => {
    const updated = await storageDeleteAppliance(id);
    setAppliances(updated);
    setActivities(getActivities());
    return updated;
  };

  // Roommate Actions
  const addRoommate = async (roommate) => {
    const newRm = await storageAddRoommate(roommate);
    setRoommates(prev => [...prev, newRm]);
    setActivities(getActivities());
    return newRm;
  };

  const updateRoommate = async (id, updates) => {
    const updated = await storageUpdateRoommate(id, updates);
    setRoommates(updated);
    setActivities(getActivities());
    return updated;
  };

  const toggleRoommatePayment = async (id) => {
    const updated = await storageTogglePayment(id);
    setRoommates(updated);
    setActivities(getActivities());
    return updated;
  };

  const deleteRoommate = async (id) => {
    const updated = await storageDeleteRoommate(id);
    setRoommates(updated);
    setActivities(getActivities());
    return updated;
  };

  // Bill Actions
  const addBillRecord = async (bill) => {
    const newBill = await storageAddBill(bill);
    setBills(prev => [newBill, ...prev]);
    setActivities(getActivities());
    return newBill;
  };

  const updateBillRecord = async (id, updates) => {
    const updated = await storageUpdateBill(id, updates);
    setBills(updated);
    setActivities(getActivities());
    return updated;
  };

  const deleteBillRecord = async (id) => {
    const updated = await storageDeleteBill(id);
    setBills(updated);
    setActivities(getActivities());
    return updated;
  };

  // Settings Actions
  const updateAppSettings = async (newSettings) => {
    const updated = await saveSettings(newSettings);
    setSettings(updated);
    setActivities(getActivities());
    return updated;
  };

  const handleResetData = async () => {
    resetToDemoData();
    await loadData();
  };

  const handleClearData = async () => {
    clearAllLocalData();
    await loadData();
  };

  const handleImportBackup = async (jsonString) => {
    importBackupJSON(jsonString);
    await loadData();
  };

  return (
    <AppContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        settings,
        appliances,
        roommates,
        bills,
        activities,
        breakdown,
        budgetAnalysis,
        notifications,
        loading,
        isSupabase: isSupabaseConfigured,
        showSetupWizard,
        setShowSetupWizard,
        // Actions
        addAppliance,
        updateAppliance,
        duplicateAppliance,
        deleteAppliance,
        addRoommate,
        updateRoommate,
        toggleRoommatePayment,
        deleteRoommate,
        addBillRecord,
        updateBillRecord,
        deleteBillRecord,
        updateAppSettings,
        handleResetData,
        handleClearData,
        handleImportBackup,
        exportFullBackupJSON,
        refreshData: loadData
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
