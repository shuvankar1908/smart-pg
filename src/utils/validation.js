/**
 * Input Validation Utilities for Smart PG Forms
 */

export function validateAppliance(app) {
  const errors = {};

  if (!app.name || !app.name.trim()) {
    errors.name = 'Appliance name is required.';
  } else if (app.name.trim().length > 50) {
    errors.name = 'Name must be under 50 characters.';
  }

  const watts = Number(app.watts);
  if (isNaN(watts) || watts <= 0) {
    errors.watts = 'Rated power must be greater than 0 Watts.';
  } else if (watts > 10000) {
    errors.watts = 'Power rating seems unusually high (>10,000 W). Please check.';
  }

  const quantity = Number(app.quantity);
  if (isNaN(quantity) || quantity < 1) {
    errors.quantity = 'Quantity must be at least 1.';
  }

  const hours = Number(app.dailyHours);
  if (isNaN(hours) || hours < 0 || hours > 24) {
    errors.dailyHours = 'Daily usage hours must be between 0 and 24.';
  }

  if (app.daysPerMonth !== undefined && app.daysPerMonth !== '') {
    const days = Number(app.daysPerMonth);
    if (isNaN(days) || days < 1 || days > 31) {
      errors.daysPerMonth = 'Usage days must be between 1 and 31.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

export function validateRoommate(roommate) {
  const errors = {};

  if (!roommate.name || !roommate.name.trim()) {
    errors.name = 'Roommate name is required.';
  } else if (roommate.name.trim().length > 40) {
    errors.name = 'Name must be under 40 characters.';
  }

  if (roommate.phone && !/^[0-9+\s-]{8,15}$/.test(roommate.phone.trim())) {
    errors.phone = 'Please enter a valid phone number (8-15 digits).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

export function validateBillRecord(bill) {
  const errors = {};

  if (!bill.periodStart) {
    errors.periodStart = 'Period start date is required.';
  }
  if (!bill.periodEnd) {
    errors.periodEnd = 'Period end date is required.';
  }
  if (bill.periodStart && bill.periodEnd && new Date(bill.periodStart) > new Date(bill.periodEnd)) {
    errors.periodEnd = 'End date cannot be earlier than start date.';
  }

  if (bill.actualUnits !== undefined && bill.actualUnits !== '') {
    const units = Number(bill.actualUnits);
    if (isNaN(units) || units < 0) {
      errors.actualUnits = 'Actual units cannot be negative.';
    }
  }

  if (bill.actualAmount !== undefined && bill.actualAmount !== '') {
    const amt = Number(bill.actualAmount);
    if (isNaN(amt) || amt < 0) {
      errors.actualAmount = 'Actual amount cannot be negative.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}
