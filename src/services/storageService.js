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

let roomPromiseByUser = new Map();

async function getCloudRoom() {
  if (!isSupabaseConfigured) return null;

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) return null;

  if (!roomPromiseByUser.has(user.id)) {
    const roomPromise = (async () => {
      const { data: existingRoom, error: roomError } = await supabase
        .from('pg_rooms')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle();
      if (roomError) throw roomError;
      if (existingRoom) return existingRoom;

      const { data: newRoom, error: createError } = await supabase
        .from('pg_rooms')
        .insert({
          owner_id: user.id,
          pg_name: 'My PG',
          room_number: user.user_metadata?.room_number || '101',
          room_nickname: 'My Room'
        })
        .select('*')
        .single();
      if (createError) throw createError;
      return newRoom;
    })();

    roomPromiseByUser.set(user.id, roomPromise);
    roomPromise.catch(() => roomPromiseByUser.delete(user.id));
  }

  return roomPromiseByUser.get(user.id);
}

function mapSettings(room) {
  return {
    pgName: room.pg_name,
    roomNumber: room.room_number,
    roomNickname: room.room_nickname,
    monthlyBudget: Number(room.monthly_budget),
    defaultRatePerUnit: Number(room.default_rate_per_unit),
    tariffType: room.tariff_type || 'flat',
    slabConfig: room.slab_config || SAMPLE_PG_DATA.settings.slabConfig,
    fixedCharges: Number(room.fixed_charges || 0),
    taxPercent: Number(room.tax_percent || 0),
    billingCycleDay: room.billing_cycle_day || 1,
    openingMeterReading: Number(room.opening_meter_reading || 0),
    currency: 'INR',
    theme: getLocalItem('smart_pg_theme', 'light')
  };
}

function mapAppliance(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    watts: Number(row.watts),
    quantity: row.quantity,
    dailyHours: Number(row.daily_hours),
    daysPerMonth: row.days_per_month,
    standbyWatts: Number(row.standby_watts || 0),
    standbyHours: Number(row.standby_hours || 0),
    assignedTo: row.assigned_to || 'shared',
    notes: row.notes || ''
  };
}

function mapRoommate(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone || '',
    email: row.email || '',
    roomNumber: row.room_number || '',
    splitPercentage: Number(row.split_percentage || 0),
    paymentStatus: row.payment_status || 'Pending',
    paymentDate: row.payment_date || null,
    active: row.active !== false
  };
}

function mapBillRecord(row) {
  return {
    id: row.id,
    periodStart: row.period_start,
    periodEnd: row.period_end,
    billingDays: row.billing_days,
    ratePerUnit: Number(row.rate_per_unit),
    estimatedUnits: Number(row.estimated_units),
    estimatedAmount: Number(row.estimated_amount),
    actualUnits: row.actual_units === null ? null : Number(row.actual_units),
    actualAmount: row.actual_amount === null ? null : Number(row.actual_amount),
    openingMeterReading: row.opening_meter_reading === null ? null : Number(row.opening_meter_reading),
    closingMeterReading: row.closing_meter_reading === null ? null : Number(row.closing_meter_reading),
    splitMethod: row.split_method || 'equal',
    roommateAllocations: row.roommate_allocations || [],
    status: row.status || 'Settled',
    notes: row.notes || '',
    createdAt: row.created_at
  };
}

function toBillRecordRow(bill, roomId) {
  return {
    room_id: roomId,
    period_start: bill.periodStart,
    period_end: bill.periodEnd,
    billing_days: bill.billingDays,
    rate_per_unit: bill.ratePerUnit,
    estimated_units: bill.estimatedUnits,
    estimated_amount: bill.estimatedAmount,
    actual_units: bill.actualUnits ?? null,
    actual_amount: bill.actualAmount ?? null,
    opening_meter_reading: bill.openingMeterReading ?? null,
    closing_meter_reading: bill.closingMeterReading ?? null,
    split_method: bill.splitMethod || 'equal',
    roommate_allocations: bill.roommateAllocations || [],
    status: bill.status || 'Settled',
    notes: bill.notes || null
  };
}

// ----------------- SETTINGS & ROOM PROFILE -----------------
export async function getSettings() {
  const room = await getCloudRoom();
  if (room) return mapSettings(room);
  initializeStorage();
  return getLocalItem(STORAGE_KEYS.SETTINGS, SAMPLE_PG_DATA.settings);
}

export async function updateSettings(newSettings) {
  const room = await getCloudRoom();
  if (room) {
    const roomUpdates = {
      pg_name: newSettings.pgName,
      room_number: newSettings.roomNumber,
      room_nickname: newSettings.roomNickname,
      monthly_budget: newSettings.monthlyBudget,
      default_rate_per_unit: newSettings.defaultRatePerUnit,
      tariff_type: newSettings.tariffType,
      slab_config: newSettings.slabConfig,
      fixed_charges: newSettings.fixedCharges,
      tax_percent: newSettings.taxPercent,
      billing_cycle_day: newSettings.billingCycleDay,
      opening_meter_reading: newSettings.openingMeterReading
    };
    Object.keys(roomUpdates).forEach(key => {
      if (roomUpdates[key] === undefined) delete roomUpdates[key];
    });
    const { data, error } = await supabase
      .from('pg_rooms')
      .update(roomUpdates)
      .eq('id', room.id)
      .eq('owner_id', room.owner_id)
      .select('*')
      .single();
    if (error) throw error;
    roomPromiseByUser.set(room.owner_id, Promise.resolve(data));
    if (newSettings.theme) localStorage.setItem('smart_pg_theme', newSettings.theme);
    await logActivity('Settings Updated', `Updated PG settings: ${data.pg_name} (${data.room_number})`);
    return mapSettings(data);
  }

  initializeStorage();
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
  const room = await getCloudRoom();
  if (room) {
    const { data, error } = await supabase
      .from('appliances')
      .select('*')
      .eq('room_id', room.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data.map(mapAppliance);
  }
  initializeStorage();
  return getLocalItem(STORAGE_KEYS.APPLIANCES, SAMPLE_PG_DATA.appliances);
}

export async function addAppliance(appliance) {
  const room = await getCloudRoom();
  if (room) {
    const { data, error } = await supabase.from('appliances').insert({
      room_id: room.id,
      name: appliance.name,
      category: appliance.category || 'Other',
      watts: appliance.watts,
      quantity: appliance.quantity || 1,
      daily_hours: appliance.dailyHours,
      days_per_month: appliance.daysPerMonth || 30,
      standby_watts: appliance.standbyWatts || 0,
      standby_hours: appliance.standbyHours || 0,
      assigned_to: appliance.assignedTo || 'shared',
      notes: appliance.notes || null
    }).select('*').single();
    if (error) throw error;
    await logActivity('Appliance Added', `Added ${data.name} (${data.watts}W)`);
    return mapAppliance(data);
  }

  initializeStorage();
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
  const room = await getCloudRoom();
  if (room) {
    const rowUpdates = {
      name: updates.name,
      category: updates.category,
      watts: updates.watts,
      quantity: updates.quantity,
      daily_hours: updates.dailyHours,
      days_per_month: updates.daysPerMonth,
      standby_watts: updates.standbyWatts,
      standby_hours: updates.standbyHours,
      assigned_to: updates.assignedTo,
      notes: updates.notes
    };
    Object.keys(rowUpdates).forEach(key => {
      if (rowUpdates[key] === undefined) delete rowUpdates[key];
    });
    const { error } = await supabase.from('appliances').update(rowUpdates).eq('id', id).eq('room_id', room.id);
    if (error) throw error;
    await logActivity('Appliance Updated', `Updated appliance details for ${updates.name || 'appliance'}`);
    return getAppliances();
  }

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
  if (await getCloudRoom()) return addAppliance(duplicated);
  const updated = [duplicated, ...list];
  setLocalItem(STORAGE_KEYS.APPLIANCES, updated);
  logActivity('Appliance Duplicated', `Duplicated ${target.name}`);
  return duplicated;
}

export async function deleteAppliance(id) {
  const room = await getCloudRoom();
  if (room) {
    const { error } = await supabase.from('appliances').delete().eq('id', id).eq('room_id', room.id);
    if (error) throw error;
    await logActivity('Appliance Removed', 'Deleted appliance');
    return getAppliances();
  }

  const list = await getAppliances();
  const target = list.find(item => item.id === id);
  const updated = list.filter(item => item.id !== id);
  setLocalItem(STORAGE_KEYS.APPLIANCES, updated);
  logActivity('Appliance Removed', `Deleted ${target ? target.name : 'appliance'}`);
  return updated;
}

// ----------------- ROOMMATES CRUD -----------------
export async function getRoommates() {
  const room = await getCloudRoom();
  if (room) {
    const { data, error } = await supabase
      .from('roommates')
      .select('*')
      .eq('room_id', room.id)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data.map(mapRoommate);
  }
  initializeStorage();
  return getLocalItem(STORAGE_KEYS.ROOMMATES, SAMPLE_PG_DATA.roommates);
}

export async function addRoommate(roommate) {
  const room = await getCloudRoom();
  if (room) {
    const { data, error } = await supabase.from('roommates').insert({
      room_id: room.id,
      name: roommate.name,
      phone: roommate.phone || null,
      email: roommate.email || null,
      room_number: roommate.roomNumber || null,
      split_percentage: roommate.splitPercentage || 0,
      payment_status: roommate.paymentStatus || 'Pending',
      payment_date: roommate.paymentDate || null,
      active: true
    }).select('*').single();
    if (error) throw error;
    await logActivity('Roommate Added', `Added ${data.name} to room`);
    return mapRoommate(data);
  }

  initializeStorage();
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
  const room = await getCloudRoom();
  if (room) {
    const rowUpdates = {
      name: updates.name,
      phone: updates.phone,
      email: updates.email,
      room_number: updates.roomNumber,
      split_percentage: updates.splitPercentage,
      payment_status: updates.paymentStatus,
      payment_date: updates.paymentDate,
      active: updates.active
    };
    Object.keys(rowUpdates).forEach(key => {
      if (rowUpdates[key] === undefined) delete rowUpdates[key];
    });
    const { error } = await supabase.from('roommates').update(rowUpdates).eq('id', id).eq('room_id', room.id);
    if (error) throw error;
    await logActivity('Roommate Updated', `Updated details for ${updates.name || 'roommate'}`);
    return getRoommates();
  }

  const list = await getRoommates();
  const updated = list.map(item => item.id === id ? { ...item, ...updates } : item);
  setLocalItem(STORAGE_KEYS.ROOMMATES, updated);
  logActivity('Roommate Updated', `Updated details for ${updates.name || 'roommate'}`);
  return updated;
}

export async function toggleRoommatePayment(id) {
  const room = await getCloudRoom();
  if (room) {
    const list = await getRoommates();
    const target = list.find(r => r.id === id);
    if (!target) return list;
    const nextStatus = target.paymentStatus === 'Paid' ? 'Pending' : 'Paid';
    const paymentDate = nextStatus === 'Paid' ? new Date().toISOString().split('T')[0] : null;
    const { error } = await supabase.from('roommates').update({
      payment_status: nextStatus,
      payment_date: paymentDate
    }).eq('id', id).eq('room_id', room.id);
    if (error) throw error;
    await logActivity('Payment Status Changed', `${target.name} marked as ${nextStatus}`);
    return getRoommates();
  }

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
  const room = await getCloudRoom();
  if (room) {
    const { error } = await supabase.from('roommates').delete().eq('id', id).eq('room_id', room.id);
    if (error) throw error;
    await logActivity('Roommate Removed', 'Removed roommate from room');
    return getRoommates();
  }

  const list = await getRoommates();
  const target = list.find(r => r.id === id);
  const updated = list.filter(r => r.id !== id);
  setLocalItem(STORAGE_KEYS.ROOMMATES, updated);
  logActivity('Roommate Removed', `Removed ${target ? target.name : 'roommate'} from room`);
  return updated;
}

// ----------------- BILL RECORDS CRUD -----------------
export async function getBillRecords() {
  const room = await getCloudRoom();
  if (room) {
    const { data, error } = await supabase
      .from('bill_records')
      .select('*')
      .eq('room_id', room.id)
      .order('period_start', { ascending: false });
    if (error) throw error;
    return data.map(mapBillRecord);
  }
  initializeStorage();
  return getLocalItem(STORAGE_KEYS.BILLS, SAMPLE_PG_DATA.bills);
}

export async function addBillRecord(bill) {
  const room = await getCloudRoom();
  if (room) {
    const { data, error } = await supabase
      .from('bill_records')
      .insert(toBillRecordRow(bill, room.id))
      .select('*')
      .single();
    if (error) throw error;
    await logActivity('Bill Recorded', `Added bill record for ${bill.periodStart} - ${bill.periodEnd} (₹${bill.actualAmount || bill.estimatedAmount})`);
    return mapBillRecord(data);
  }

  initializeStorage();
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
  const room = await getCloudRoom();
  if (room) {
    const rowUpdates = toBillRecordRow(updates, room.id);
    delete rowUpdates.room_id;
    const { error } = await supabase
      .from('bill_records')
      .update(rowUpdates)
      .eq('id', id)
      .eq('room_id', room.id);
    if (error) throw error;
    await logActivity('Bill Updated', `Updated bill record ${id}`);
    return getBillRecords();
  }

  const list = await getBillRecords();
  const updated = list.map(b => b.id === id ? { ...b, ...updates } : b);
  setLocalItem(STORAGE_KEYS.BILLS, updated);
  logActivity('Bill Updated', `Updated bill record ${id}`);
  return updated;
}

export async function deleteBillRecord(id) {
  const room = await getCloudRoom();
  if (room) {
    const { error } = await supabase
      .from('bill_records')
      .delete()
      .eq('id', id)
      .eq('room_id', room.id);
    if (error) throw error;
    await logActivity('Bill Deleted', `Deleted bill record ${id}`);
    return getBillRecords();
  }

  const list = await getBillRecords();
  const updated = list.filter(b => b.id !== id);
  setLocalItem(STORAGE_KEYS.BILLS, updated);
  logActivity('Bill Deleted', `Deleted bill record ${id}`);
  return updated;
}

// ----------------- ACTIVITY LOGS -----------------
export async function getActivities() {
  const room = await getCloudRoom();
  if (room) {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .eq('room_id', room.id)
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    return data.map(row => ({
      id: row.id,
      action: row.action_type,
      description: row.description,
      timestamp: row.created_at
    }));
  }

  initializeStorage();
  return getLocalItem(STORAGE_KEYS.ACTIVITIES, SAMPLE_PG_DATA.activities);
}

export async function logActivity(action, description) {
  if (isSupabaseConfigured && localStorage.getItem('smart_pg_local_demo_mode_v1') !== 'true') {
    try {
      const room = await getCloudRoom();
      if (!room) return [];
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      const { error } = await supabase.from('activity_logs').insert({
        room_id: room.id,
        user_id: user.id,
        action_type: action,
        description
      });
      if (error) throw error;
      return await getActivities();
    } catch (error) {
      console.warn('Activity log could not be saved:', error);
      return [];
    }
  }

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

export async function exportFullBackupJSON() {
  const [settings, roommates, appliances, bills, activities] = await Promise.all([
    getSettings(),
    getRoommates(),
    getAppliances(),
    getBillRecords(),
    getActivities()
  ]);
  return JSON.stringify({
    version: '1.0',
    exportDate: new Date().toISOString(),
    settings,
    roommates,
    appliances,
    bills,
    activities
  }, null, 2);
}

export async function importBackupJSON(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    if (!data.settings || !data.appliances) {
      throw new Error('Invalid backup file format.');
    }

    const room = await getCloudRoom();
    if (room) {
      await updateSettings(data.settings);

      for (const table of ['bill_records', 'appliances', 'roommates']) {
        const { error } = await supabase.from(table).delete().eq('room_id', room.id);
        if (error) throw error;
      }

      const sourceRoommates = data.roommates || [];
      const roommateIdMap = new Map();
      if (sourceRoommates.length > 0) {
        const { data: insertedRoommates, error } = await supabase.from('roommates').insert(
          sourceRoommates.map(roommate => ({
            room_id: room.id,
            name: roommate.name,
            phone: roommate.phone || null,
            email: roommate.email || null,
            room_number: roommate.roomNumber || null,
            split_percentage: roommate.splitPercentage || 0,
            payment_status: roommate.paymentStatus || 'Pending',
            payment_date: roommate.paymentDate || null,
            active: roommate.active !== false
          }))
        ).select('id');
        if (error) throw error;
        sourceRoommates.forEach((roommate, index) => {
          if (roommate.id && insertedRoommates[index]) roommateIdMap.set(roommate.id, insertedRoommates[index].id);
        });
      }

      if (data.appliances.length > 0) {
        const { error } = await supabase.from('appliances').insert(data.appliances.map(appliance => ({
          room_id: room.id,
          name: appliance.name,
          category: appliance.category || 'Other',
          watts: appliance.watts,
          quantity: appliance.quantity || 1,
          daily_hours: appliance.dailyHours,
          days_per_month: appliance.daysPerMonth || 30,
          standby_watts: appliance.standbyWatts || 0,
          standby_hours: appliance.standbyHours || 0,
          assigned_to: roommateIdMap.get(appliance.assignedTo) || appliance.assignedTo || 'shared',
          notes: appliance.notes || null
        })));
        if (error) throw error;
      }

      if ((data.bills || []).length > 0) {
        const { error } = await supabase.from('bill_records').insert(data.bills.map(bill => toBillRecordRow(bill, room.id)));
        if (error) throw error;
      }

      await logActivity('Backup Restored', 'Restored PG data from uploaded JSON backup');
      return true;
    }

    setLocalItem(STORAGE_KEYS.SETTINGS, data.settings);
    setLocalItem(STORAGE_KEYS.ROOMMATES, data.roommates || []);
    setLocalItem(STORAGE_KEYS.APPLIANCES, data.appliances || []);
    setLocalItem(STORAGE_KEYS.BILLS, data.bills || []);
    setLocalItem(STORAGE_KEYS.ACTIVITIES, data.activities || []);
    logActivity('Backup Restored', 'Restored PG data from uploaded JSON backup');
    return true;
  } catch (e) {
    if (e instanceof SyntaxError) throw new Error('Failed to parse backup JSON: ' + e.message);
    throw e;
  }
}
