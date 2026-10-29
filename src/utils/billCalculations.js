/**
 * Bill Splitting and Budget Management Calculations for Smart PG
 */
import { calculateDailyEnergyKWh, calculateEnergyCost, calculateMonthlyEnergyKWh, safeNumber } from './energyCalculations.js';

/**
 * Split a bill equally among roommates.
 */
export function calculateEqualSplit(totalBill = 0, roommates = []) {
  const bill = safeNumber(totalBill);
  const activeRoommates = Array.isArray(roommates) ? roommates.filter(r => r.active !== false) : [];
  const count = activeRoommates.length;

  if (count === 0) {
    return {
      perPersonShare: 0,
      breakdown: []
    };
  }

  const baseShare = Math.floor((bill / count) * 100) / 100;
  // Handle any 1-2 paise rounding discrepancy gracefully
  const remainder = Number((bill - baseShare * count).toFixed(2));

  const breakdown = activeRoommates.map((roommate, idx) => {
    // Add residual rounding cents to the first roommate
    const share = idx === 0 ? Number((baseShare + remainder).toFixed(2)) : baseShare;
    return {
      roommateId: roommate.id,
      name: roommate.name,
      roomNumber: roommate.roomNumber || '',
      shareAmount: share,
      percentage: Number(((share / (bill || 1)) * 100).toFixed(1)),
      paymentStatus: roommate.paymentStatus || 'Pending',
      paymentDate: roommate.paymentDate || null
    };
  });

  return {
    perPersonShare: baseShare,
    totalAllocated: bill,
    breakdown
  };
}

/**
 * Usage-based splitting among roommates.
 * Appliances assigned to "shared" are divided equally among all roommates.
 * Appliances assigned to a specific roommate are charged directly to them.
 * Fixed charges and other surcharges are divided equally.
 */
export function calculateUsageBasedSplit({
  appliances = [],
  roommates = [],
  ratePerUnit = 8.5,
  fixedCharges = 0,
  taxPercent = 0,
  slabTariff = null,
  otherCharges = 0,
  daysInMonth = 30
} = {}) {
  const activeRoommates = Array.isArray(roommates) ? roommates.filter(r => r.active !== false) : [];
  const count = activeRoommates.length;

  if (count === 0) {
    return {
      totalRoomUnits: 0,
      totalBill: 0,
      breakdown: []
    };
  }

  const rate = safeNumber(ratePerUnit, 8.5);

  let sharedKWh = 0;
  const roommatePersonalKWh = {};
  activeRoommates.forEach(r => {
    roommatePersonalKWh[r.id] = 0;
  });

  appliances.forEach(app => {
    const dailyKWh = calculateDailyEnergyKWh(app);
    const appDays = app.daysPerMonth ? safeNumber(app.daysPerMonth, daysInMonth) : daysInMonth;
    const monthlyKWh = calculateMonthlyEnergyKWh({ dailyKWh, daysInMonth: appDays });

    if (!app.assignedTo || app.assignedTo === 'shared' || app.assignedTo === 'all') {
      sharedKWh += monthlyKWh;
    } else if (roommatePersonalKWh[app.assignedTo] !== undefined) {
      roommatePersonalKWh[app.assignedTo] += monthlyKWh;
    } else {
      // Default fallback to shared if assigned ID is missing
      sharedKWh += monthlyKWh;
    }
  });

  const sharedPerPersonKWh = sharedKWh / count;
  const personUsages = activeRoommates.map(roommate => {
    const personalKWh = roommatePersonalKWh[roommate.id] || 0;
    const totalPersonKWh = sharedPerPersonKWh + personalKWh;
    return {
      roommate,
      sharedUnits: Number(sharedPerPersonKWh.toFixed(2)),
      personalUnits: Number(personalKWh.toFixed(2)),
      totalUnits: totalPersonKWh
    };
  });
  const totalRoomUnits = personUsages.reduce((sum, item) => sum + item.totalUnits, 0);
  const roomCost = calculateEnergyCost({
    unitsKWh: totalRoomUnits,
    ratePerUnit: rate,
    fixedCharges,
    taxPercent,
    slabTariff,
    otherCharges
  });

  const shares = personUsages.map(usage => {
    const usageRatio = totalRoomUnits > 0 ? usage.totalUnits / totalRoomUnits : 0;
    const energyCost = roomCost.energyCharges * usageRatio;
    const fixedShare = roomCost.fixedCharges / count;
    const otherShare = roomCost.otherCharges / count;
    const preTaxShare = energyCost + fixedShare + otherShare;
    const taxShare = roomCost.subtotalBeforeTax > 0
      ? roomCost.taxAmount * preTaxShare / roomCost.subtotalBeforeTax
      : 0;
    return {
      energyCost: Number(energyCost.toFixed(2)),
      fixedShare: Number(fixedShare.toFixed(2)),
      taxShare: Number(taxShare.toFixed(2)),
      shareAmount: Number((preTaxShare + taxShare).toFixed(2))
    };
  });
  const roundedShareTotal = shares.reduce((sum, share) => sum + share.shareAmount, 0);
  if (shares.length > 0) {
    shares[0].shareAmount = Number((shares[0].shareAmount + roomCost.totalAmount - roundedShareTotal).toFixed(2));
  }

  const breakdown = personUsages.map((usage, index) => ({
    roommateId: usage.roommate.id,
    name: usage.roommate.name,
    roomNumber: usage.roommate.roomNumber || '',
    sharedUnits: usage.sharedUnits,
    personalUnits: usage.personalUnits,
    totalUnits: Number(usage.totalUnits.toFixed(2)),
    ...shares[index],
    paymentStatus: usage.roommate.paymentStatus || 'Pending',
    paymentDate: usage.roommate.paymentDate || null
  }));

  return {
    totalRoomUnits: Number(totalRoomUnits.toFixed(2)),
    sharedRoomUnits: Number(sharedKWh.toFixed(2)),
    sharedPerPersonUnits: Number(sharedPerPersonKWh.toFixed(2)),
    totalBill: roomCost.totalAmount,
    breakdown
  };
}

/**
 * Validate and compute Custom Percentage Split.
 * Validates that percentages sum to 100%.
 */
export function calculateCustomPercentageSplit(totalBill = 0, percentageMap = {}, roommates = []) {
  const bill = safeNumber(totalBill);
  const activeRoommates = Array.isArray(roommates) ? roommates.filter(r => r.active !== false) : [];

  let totalPercentage = 0;
  const breakdown = activeRoommates.map(roommate => {
    const pct = safeNumber(percentageMap[roommate.id], 0);
    totalPercentage += pct;
    const shareAmount = Number(((bill * pct) / 100).toFixed(2));

    return {
      roommateId: roommate.id,
      name: roommate.name,
      percentage: pct,
      shareAmount,
      paymentStatus: roommate.paymentStatus || 'Pending'
    };
  });

  const isComplete = Math.abs(totalPercentage - 100) < 0.01;
  const diffPercentage = Number((100 - totalPercentage).toFixed(2));

  return {
    isValid: isComplete,
    totalPercentage: Number(totalPercentage.toFixed(2)),
    remainingPercentage: diffPercentage,
    totalAllocated: breakdown.reduce((sum, item) => sum + item.shareAmount, 0),
    breakdown,
    errorMessage: isComplete 
      ? null 
      : `Percentages sum to ${totalPercentage.toFixed(1)}%. ${diffPercentage > 0 ? `${diffPercentage}% unallocated` : `${Math.abs(diffPercentage)}% over-allocated`}.`
  };
}

/**
 * Validate and compute Custom Amount Split.
 */
export function calculateCustomAmountSplit(totalBill = 0, amountMap = {}, roommates = []) {
  const bill = safeNumber(totalBill);
  const activeRoommates = Array.isArray(roommates) ? roommates.filter(r => r.active !== false) : [];

  let totalAllocated = 0;
  const breakdown = activeRoommates.map(roommate => {
    const amount = safeNumber(amountMap[roommate.id], 0);
    totalAllocated += amount;

    return {
      roommateId: roommate.id,
      name: roommate.name,
      shareAmount: amount,
      percentage: bill > 0 ? Number(((amount / bill) * 100).toFixed(1)) : 0,
      paymentStatus: roommate.paymentStatus || 'Pending'
    };
  });

  const difference = Number((bill - totalAllocated).toFixed(2));
  const isValid = Math.abs(difference) < 0.01;

  return {
    isValid,
    totalBill: bill,
    totalAllocated: Number(totalAllocated.toFixed(2)),
    difference,
    breakdown,
    errorMessage: isValid 
      ? null 
      : difference > 0 
        ? `₹${difference} remaining to be allocated.` 
        : `₹${Math.abs(difference)} over total bill amount.`
  };
}

/**
 * Budget Analysis & Alert System
 * Thresholds:
 * - < 75%: 'normal' (Good, within budget)
 * - 75% - 89.9%: 'caution' (Approaching threshold)
 * - 90% - 99.9%: 'warning' (Critically close to budget)
 * - >= 100%: 'danger' (Budget exceeded!)
 */
export function analyzeBudget({ estimatedCost = 0, monthlyBudget = 2000 } = {}) {
  const cost = safeNumber(estimatedCost);
  const budget = safeNumber(monthlyBudget, 2000);

  if (budget <= 0) {
    return {
      budget: 0,
      estimatedCost: cost,
      remaining: 0,
      usagePercentage: 0,
      status: 'normal',
      alertMessage: 'No monthly budget configured.'
    };
  }

  const usagePercentage = Number(((cost / budget) * 100).toFixed(1));
  const remaining = Number((budget - cost).toFixed(2));

  let status = 'normal';
  let alertMessage = 'Consumption is within budget.';

  if (usagePercentage >= 100) {
    status = 'danger';
    alertMessage = `Budget exceeded by ₹${Math.abs(remaining).toFixed(2)} (${usagePercentage}% used)! Consider turning off high-wattage appliances.`;
  } else if (usagePercentage >= 90) {
    status = 'warning';
    alertMessage = `Critical alert: ${usagePercentage}% of monthly budget reached. Only ₹${remaining.toFixed(2)} remaining.`;
  } else if (usagePercentage >= 75) {
    status = 'caution';
    alertMessage = `Notice: ${usagePercentage}% of budget consumed. Watch high-usage cooling and heating.`;
  }

  return {
    budget,
    estimatedCost: cost,
    remaining,
    usagePercentage,
    status,
    alertMessage
  };
}

/**
 * Compare Actual Meter Reading with Estimated Model.
 */
export function compareActualVsEstimated({
  estimatedUnits = 0,
  estimatedCost = 0,
  actualUnits = 0,
  actualCost = 0
} = {}) {
  const estU = safeNumber(estimatedUnits);
  const estC = safeNumber(estimatedCost);
  const actU = safeNumber(actualUnits);
  const actC = safeNumber(actualCost);

  const unitsDiff = Number((actU - estU).toFixed(2));
  const costDiff = Number((actC - estC).toFixed(2));
  const unitsPctDiff = estU > 0 ? Number(((unitsDiff / estU) * 100).toFixed(1)) : 0;
  const costPctDiff = estC > 0 ? Number(((costDiff / estC) * 100).toFixed(1)) : 0;

  let insight = '';
  if (actU === 0) {
    insight = 'Enter your actual electricity meter reading or utility bill to view variance analysis.';
  } else if (Math.abs(unitsPctDiff) <= 5) {
    insight = 'Excellent accuracy! Estimated appliances model closely mirrors actual meter consumption (within 5%).';
  } else if (unitsDiff > 0) {
    insight = `Actual consumption is ${unitsPctDiff}% higher than registered appliances. Possible causes: unmonitored room heaters/geysers, guest usage, or appliances running longer than estimated.`;
  } else {
    insight = `Actual consumption is ${Math.abs(unitsPctDiff)}% lower than estimated. Great job conserving power or appliances were turned off while away!`;
  }

  return {
    estimatedUnits: estU,
    estimatedCost: estC,
    actualUnits: actU,
    actualCost: actC,
    unitsDiff,
    costDiff,
    unitsPctDiff,
    costPctDiff,
    insight
  };
}
