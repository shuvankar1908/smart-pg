/**
 * Storage Service for Smart PG
 * Provides unified data access for both Local Demo Mode (localStorage)
 * and Supabase Cloud PostgreSQL when credentials are provided.
 */
import { supabase, isSupabaseConfigured } from './supabaseClient.js';

const STORAGE_KEYS = {
  APPLIANCES: 'smart_pg_appliances_v1',
  ROOMMATES: 'smart_pg_roommates_v1',
  SETTINGS: 'smart_pg_settings_v1',
  BILLS: 'smart_pg_bills_v1',
  ACTIVITIES: 'smart_pg_activities_v1',
  SETUP_DONE: 'smart_pg_setup_completed_v1'
};

// Preset initial demo data for college students
export const SAMPLE_PG_DATA = {
  settings: {
    pgName: 'Green Meadows Student PG',
    roomNumber: '204',
    roomNickname: 'Engineers Den',
    monthlyBudget: 2500,
    defaultRatePerUnit: 8.50,
    tariffType: 'flat', // 'flat' or 'slab'
    slabConfig: [
      { maxUnits: 100, rate: 5.50 },
      { maxUnits: 200, rate: 7.50 },
      { maxUnits: null, rate: 9.50 }
    ],
    fixedCharges: 60,
    taxPercent: 5.0,
    currency: 'INR',
    theme: 'light',
    billingCycleDay: 1,
    openingMeterReading: 4210.5
  },
  roommates: [
    {
      id: 'rm-1',
      name: 'Aman Sharma',
      phone: '9876543210',
      email: 'aman.pg@example.com',
      roomNumber: '204',
      splitPercentage: 35,
      paymentStatus: 'Paid',
      paymentDate: '2026-10-15',
      active: true
    },
    {
      id: 'rm-2',
      name: 'Rohan Verma',
      phone: '9876543211',
      email: 'rohan.pg@example.com',
      roomNumber: '204',
      splitPercentage: 35,
      paymentStatus: 'Pending',
      paymentDate: null,
      active: true
    },
    {
      id: 'rm-3',
      name: 'Priya Patel',
      phone: '9876543212',
      email: 'priya.pg@example.com',
      roomNumber: '204',
      splitPercentage: 30,
      paymentStatus: 'Pending',
      paymentDate: null,
      active: true
    }
  ],
  appliances: [
    {
      id: 'app-1',
      name: 'Ceiling Fan (Havells 1200mm)',
      category: 'Cooling',
      watts: 75,
      quantity: 2,
      dailyHours: 10,
      daysPerMonth: 30,
      standbyWatts: 0,
      standbyHours: 0,
      assignedTo: 'shared',
      notes: 'Common room ceiling fans'
    },
    {
      id: 'app-2',
      name: 'LED Batten Light',
      category: 'Lighting',
      watts: 20,
      quantity: 2,
      dailyHours: 6,
      daysPerMonth: 30,
      standbyWatts: 0,
      standbyHours: 0,
      assignedTo: 'shared',
      notes: 'Tubelight replacements'
    },
    {
      id: 'app-3',
      name: 'Laptop (Aman - Coding/Simulations)',
      category: 'Computing',
      watts: 65,
      quantity: 1,
      dailyHours: 8,
      daysPerMonth: 30,
      standbyWatts: 2,
      standbyHours: 16,
      assignedTo: 'rm-1',
      notes: 'Personal work laptop'
    },
    {
      id: 'app-4',
      name: 'Gaming Desktop (Rohan)',
      category: 'Computing',
      watts: 250,
      quantity: 1,
      dailyHours: 4,
      daysPerMonth: 30,
      standbyWatts: 5,
      standbyHours: 20,
      assignedTo: 'rm-2',
      notes: 'Dedicated GPU rig'
    },
    {
      id: 'app-5',
      name: 'Mini Refrigerator (Single Door)',
      category: 'Kitchen',
      watts: 120,
      quantity: 1,
      dailyHours: 8, // Compressor running ~8 hrs effective per day
      daysPerMonth: 30,
      standbyWatts: 1,
      standbyHours: 16,
      assignedTo: 'shared',
      notes: 'Shared mini fridge'
    },
    {
      id: 'app-6',
      name: 'Room Air Cooler (Desert Cooler)',
      category: 'Cooling',
      watts: 180,
      quantity: 1,
      dailyHours: 6,
      daysPerMonth: 30,
      standbyWatts: 0,
      standbyHours: 0,
      assignedTo: 'shared',
      notes: 'Common room cooler'
    },
    {
      id: 'app-7',
      name: 'Fast Phone Chargers',
      category: 'Electronics',
      watts: 25,
      quantity: 3,
      dailyHours: 2.5,
      daysPerMonth: 30,
      standbyWatts: 0.3,
      standbyHours: 21.5,
      assignedTo: 'shared',
      notes: 'Type-C adapters'
    }
  ],
  bills: [
    {
      id: 'bill-1',
      periodStart: '2026-08-01',
      periodEnd: '2026-08-31',
      billingDays: 31,
      ratePerUnit: 8.50,
      estimatedUnits: 208.5,
      estimatedAmount: 1832.25,
      actualUnits: 214.0,
      actualAmount: 1879.00,
      openingMeterReading: 3782.5,
      closingMeterReading: 3996.5,
      splitMethod: 'equal',
      status: 'Settled',
      notes: 'August electricity bill settled via UPI'
    },
    {
      id: 'bill-2',
      periodStart: '2026-09-01',
      periodEnd: '2026-09-30',
      billingDays: 30,
      ratePerUnit: 8.50,
      estimatedUnits: 215.0,
      estimatedAmount: 1887.50,
      actualUnits: 218.0,
      actualAmount: 1913.00,
      openingMeterReading: 3996.5,
      closingMeterReading: 4214.5,
      splitMethod: 'usage',
      status: 'Settled',
      notes: 'September cooler usage settled'
    }
  ],
  activities: [
    {
      id: 'act-1',
      action: 'PG Initialized',
      description: 'Green Meadows Room 204 created in Smart PG',
      timestamp: new Date(Date.now() - 86400000 * 5).toISOString()
    },
    {
      id: 'act-2',
      action: 'Appliance Added',
      description: 'Added Mini Refrigerator (120W)',
      timestamp: new Date(Date.now() - 86400000 * 3).toISOString()
    },
    {
      id: 'act-3',
      action: 'Payment Recorded',
      description: 'Aman Sharma marked as Paid for current cycle',
      timestamp: new Date(Date.now() - 86400000 * 1).toISOString()
    }
  ]
};

// Safe JSON LocalStorage Helpers
function getLocalItem(key, defaultValue) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw);
  } catch (e) {
    console.warn(`Error reading localStorage key ${key}:`, e);
    return defaultValue;
  }
}

function setLocalItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error saving localStorage key ${key}:`, e);
  }
}

// Initialize default data if fresh visit
export function initializeStorage() {
  const existingSettings = getLocalItem(STORAGE_KEYS.SETTINGS, null);
  if (!existingSettings) {
    setLocalItem(STORAGE_KEYS.SETTINGS, SAMPLE_PG_DATA.settings);
    setLocalItem(STORAGE_KEYS.ROOMMATES, SAMPLE_PG_DATA.roommates);
    setLocalItem(STORAGE_KEYS.APPLIANCES, SAMPLE_PG_DATA.appliances);
    setLocalItem(STORAGE_KEYS.BILLS, SAMPLE_PG_DATA.bills);
    setLocalItem(STORAGE_KEYS.ACTIVITIES, SAMPLE_PG_DATA.activities);
    setLocalItem(STORAGE_KEYS.SETUP_DONE, true);
  }
}

// ----------------- SETTINGS & ROOM PROFILE -----------------
export async function getSettings() {
  initializeStorage();
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('pg_rooms').select('*').limit(1).maybeSingle();
      if (!error && data) {
        return {
          pgName: data.pg_name,
          roomNumber: data.room_number,
          roomNickname: data.room_nickname,
          monthlyBudget: Number(data.monthly_budget),
          defaultRatePerUnit: Number(data.default_rate_per_unit),
          tariffType: data.tariff_type || 'flat',
          slabConfig: data.slab_config || SAMPLE_PG_DATA.settings.slabConfig,
          fixedCharges: Number(data.fixed_charges || 0),
          taxPercent: Number(data.tax_percent || 0),
          billingCycleDay: data.billing_cycle_day || 1,
          currency: 'INR',
          theme: getLocalItem('smart_pg_theme', 'light')
        };
      }
    } catch (e) {
      console.warn('Falling back to local storage for settings:', e);
    }
  }
  return getLocalItem(STORAGE_KEYS.SETTINGS, SAMPLE_PG_DATA.settings);
}

export async function updateSettings(newSettings) {
  const current = await getSettings();
  const merged = { ...current, ...newSettings };
  setLocalItem(STORAGE_KEYS.SETTINGS, merged);

  if (newSettings.theme) {
    localStorage.setItem('smart_pg_theme', newSettings.theme);
  }

  logActivity('Settings Updated', `Updated PG settings: ${merged.pgName} (${merged.roomNumber})`);
  return merged;
}

// ----------------- APPLIANCES CRUD -----------------
export async function getAppliances() {
  initializeStorage();
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('appliances').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        return data.map(d => ({
          id: d.id,
          name: d.name,
          category: d.category,
          watts: Number(d.watts),
          quantity: d.quantity,
          dailyHours: Number(d.daily_hours),
          daysPerMonth: d.days_per_month,
          standbyWatts: Number(d.standby_watts || 0),
          standbyHours: Number(d.standby_hours || 0),
          assignedTo: d.assigned_to || 'shared',
          notes: d.notes || ''
        }));
      }
    } catch (e) {
      console.warn('Supabase fetch failed for appliances, using local storage:', e);
    }
  }
  return getLocalItem(STORAGE_KEYS.APPLIANCES, SAMPLE_PG_DATA.appliances);
}

export async function addAppliance(appliance) {
  const list = await getAppliances();
  const newApp = {
    ...appliance,
    id: appliance.id || `app-${Date.now()}`
  };
  const updated = [newApp, ...list];
  setLocalItem(STORAGE_KEYS.APPLIANCES, updated);
  logActivity('Appliance Added', `Added ${newApp.name} (${newApp.watts}W)`);
  return newApp;
}

export async function updateAppliance(id, updates) {
  const list = await getAppliances();
  const updated = list.map(item => item.id === id ? { ...item, ...updates } : item);
  setLocalItem(STORAGE_KEYS.APPLIANCES, updated);
  logActivity('Appliance Updated', `Updated appliance details for ${updates.name || 'appliance'}`);
  return updated;
}

export async function duplicateAppliance(id) {
  const list = await getAppliances();
  const target = list.find(item => item.id === id);
  if (!target) return list;

  const duplicated = {
    ...target,
    id: `app-${Date.now()}`,
    name: `${target.name} (Copy)`
  };
  const updated = [duplicated, ...list];
  setLocalItem(STORAGE_KEYS.APPLIANCES, updated);
  logActivity('Appliance Duplicated', `Duplicated ${target.name}`);
  return duplicated;
}

export async function deleteAppliance(id) {
  const list = await getAppliances();
  const target = list.find(item => item.id === id);
  const updated = list.filter(item => item.id !== id);
  setLocalItem(STORAGE_KEYS.APPLIANCES, updated);
  logActivity('Appliance Removed', `Deleted ${target ? target.name : 'appliance'}`);
  return updated;
}

// ----------------- ROOMMATES CRUD -----------------
export async function getRoommates() {
  initializeStorage();
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('roommates').select('*').order('created_at', { ascending: true });
      if (!error && data && data.length > 0) {
        return data.map(d => ({
          id: d.id,
          name: d.name,
          phone: d.phone,
          email: d.email,
          roomNumber: d.room_number,
          splitPercentage: Number(d.split_percentage || 0),
          paymentStatus: d.payment_status || 'Pending',
          active: d.active !== false
        }));
      }
    } catch (e) {
      console.warn('Supabase fetch failed for roommates, using local storage:', e);
    }
  }
  return getLocalItem(STORAGE_KEYS.ROOMMATES, SAMPLE_PG_DATA.roommates);
}

export async function addRoommate(roommate) {
  const list = await getRoommates();
  const newRm = {
    ...roommate,
    id: roommate.id || `rm-${Date.now()}`,
    paymentStatus: roommate.paymentStatus || 'Pending',
    active: true
  };
  const updated = [...list, newRm];
  setLocalItem(STORAGE_KEYS.ROOMMATES, updated);
  logActivity('Roommate Added', `Added ${newRm.name} to room`);
  return newRm;
}

export async function updateRoommate(id, updates) {
  const list = await getRoommates();
  const updated = list.map(item => item.id === id ? { ...item, ...updates } : item);
  setLocalItem(STORAGE_KEYS.ROOMMATES, updated);
  logActivity('Roommate Updated', `Updated details for ${updates.name || 'roommate'}`);
  return updated;
}

export async function toggleRoommatePayment(id) {
  const list = await getRoommates();
  const target = list.find(r => r.id === id);
  if (!target) return list;

  const nextStatus = target.paymentStatus === 'Paid' ? 'Pending' : 'Paid';
  const paymentDate = nextStatus === 'Paid' ? new Date().toISOString().split('T')[0] : null;

  const updated = list.map(r => r.id === id ? { ...r, paymentStatus: nextStatus, paymentDate } : r);
  setLocalItem(STORAGE_KEYS.ROOMMATES, updated);
  logActivity('Payment Status Changed', `${target.name} marked as ${nextStatus}`);
  return updated;
}

export async function deleteRoommate(id) {
  const list = await getRoommates();
  const target = list.find(r => r.id === id);
  const updated = list.filter(r => r.id !== id);
  setLocalItem(STORAGE_KEYS.ROOMMATES, updated);
  logActivity('Roommate Removed', `Removed ${target ? target.name : 'roommate'} from room`);
  return updated;
}

// ----------------- BILL RECORDS CRUD -----------------
export async function getBillRecords() {
  initializeStorage();
  return getLocalItem(STORAGE_KEYS.BILLS, SAMPLE_PG_DATA.bills);
}

export async function addBillRecord(bill) {
  const list = await getBillRecords();
  const newBill = {
    ...bill,
    id: bill.id || `bill-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  const updated = [newBill, ...list];
  setLocalItem(STORAGE_KEYS.BILLS, updated);
  logActivity('Bill Recorded', `Added bill record for ${bill.periodStart} - ${bill.periodEnd} (₹${bill.actualAmount || bill.estimatedAmount})`);
  return newBill;
}

export async function updateBillRecord(id, updates) {
  const list = await getBillRecords();
  const updated = list.map(b => b.id === id ? { ...b, ...updates } : b);
  setLocalItem(STORAGE_KEYS.BILLS, updated);
  logActivity('Bill Updated', `Updated bill record ${id}`);
  return updated;
}

export async function deleteBillRecord(id) {
  const list = await getBillRecords();
  const updated = list.filter(b => b.id !== id);
  setLocalItem(STORAGE_KEYS.BILLS, updated);
  logActivity('Bill Deleted', `Deleted bill record ${id}`);
  return updated;
}

// ----------------- ACTIVITY LOGS -----------------
export function getActivities() {
  initializeStorage();
  return getLocalItem(STORAGE_KEYS.ACTIVITIES, SAMPLE_PG_DATA.activities);
}

export function logActivity(action, description) {
  const list = getLocalItem(STORAGE_KEYS.ACTIVITIES, []);
  const newLog = {
    id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    action,
    description,
    timestamp: new Date().toISOString()
  };
  const trimmed = [newLog, ...list].slice(0, 50); // Keep latest 50
  setLocalItem(STORAGE_KEYS.ACTIVITIES, trimmed);
  return trimmed;
}

export function clearActivities() {
  setLocalItem(STORAGE_KEYS.ACTIVITIES, []);
  return [];
}

// ----------------- RESET & EXPORT / IMPORT BACKUP -----------------
export function resetToDemoData() {
  setLocalItem(STORAGE_KEYS.SETTINGS, SAMPLE_PG_DATA.settings);
  setLocalItem(STORAGE_KEYS.ROOMMATES, SAMPLE_PG_DATA.roommates);
  setLocalItem(STORAGE_KEYS.APPLIANCES, SAMPLE_PG_DATA.appliances);
  setLocalItem(STORAGE_KEYS.BILLS, SAMPLE_PG_DATA.bills);
  setLocalItem(STORAGE_KEYS.ACTIVITIES, [
    {
      id: `act-reset-${Date.now()}`,
      action: 'Data Reset',
      description: 'Reset project data to standard college PG demo set',
      timestamp: new Date().toISOString()
    }
  ]);
  return true;
}

export function clearAllLocalData() {
  localStorage.removeItem(STORAGE_KEYS.SETTINGS);
  localStorage.removeItem(STORAGE_KEYS.ROOMMATES);
  localStorage.removeItem(STORAGE_KEYS.APPLIANCES);
  localStorage.removeItem(STORAGE_KEYS.BILLS);
  localStorage.removeItem(STORAGE_KEYS.ACTIVITIES);
  localStorage.removeItem(STORAGE_KEYS.SETUP_DONE);
  return true;
}

export function exportFullBackupJSON() {
  return JSON.stringify({
    version: '1.0',
    exportDate: new Date().toISOString(),
    settings: getLocalItem(STORAGE_KEYS.SETTINGS, SAMPLE_PG_DATA.settings),
    roommates: getLocalItem(STORAGE_KEYS.ROOMMATES, SAMPLE_PG_DATA.roommates),
    appliances: getLocalItem(STORAGE_KEYS.APPLIANCES, SAMPLE_PG_DATA.appliances),
    bills: getLocalItem(STORAGE_KEYS.BILLS, SAMPLE_PG_DATA.bills),
    activities: getLocalItem(STORAGE_KEYS.ACTIVITIES, SAMPLE_PG_DATA.activities)
  }, null, 2);
}

export function importBackupJSON(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    if (!data.settings || !data.appliances) {
      throw new Error('Invalid backup file format.');
    }
    setLocalItem(STORAGE_KEYS.SETTINGS, data.settings);
    setLocalItem(STORAGE_KEYS.ROOMMATES, data.roommates || []);
    setLocalItem(STORAGE_KEYS.APPLIANCES, data.appliances || []);
    setLocalItem(STORAGE_KEYS.BILLS, data.bills || []);
    setLocalItem(STORAGE_KEYS.ACTIVITIES, data.activities || []);
    logActivity('Backup Restored', 'Restored PG data from uploaded JSON backup');
    return true;
  } catch (e) {
    throw new Error('Failed to parse backup JSON: ' + e.message);
  }
}
