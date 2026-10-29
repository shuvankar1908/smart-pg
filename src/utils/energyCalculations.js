/**
 * Energy Calculation Utilities for Smart PG Electricity Tracker
 * Formula: Energy (kWh) = (Power in Watts × Quantity × Hours) / 1000
 * 1 kWh = 1 Electricity Unit
 */

/**
 * Safely parse any input into a non-negative number.
 * Returns fallback (default 0) if invalid or negative.
 */
export function safeNumber(val, fallback = 0) {
  if (val === null || val === undefined || val === '') return fallback;
  const num = Number(val);
  if (isNaN(num) || !isFinite(num) || num < 0) return fallback;
  return num;
}

/**
 * Calculate daily energy consumption in kWh (units).
 * Handles operational power and standby power.
 */
export function calculateDailyEnergyKWh({
  watts = 0,
  quantity = 1,
  dailyHours = 0,
  standbyWatts = 0,
  standbyHours = 0
} = {}) {
  const safeWatts = safeNumber(watts);
  const safeQty = Math.max(1, Math.floor(safeNumber(quantity, 1)));
  const safeHours = Math.min(24, safeNumber(dailyHours));
  const safeStbyWatts = safeNumber(standbyWatts);
  const safeStbyHours = Math.min(24, safeNumber(standbyHours));

  // Active energy in kWh
  const activeKWh = (safeWatts * safeQty * safeHours) / 1000;

  // Standby energy in kWh
  const standbyKWh = (safeStbyWatts * safeQty * safeStbyHours) / 1000;

  const totalKWh = activeKWh + standbyKWh;
  return Number(totalKWh.toFixed(4));
}

/**
 * Calculate energy consumption for a given number of billing days.
 * Defaults to 30 days per billing cycle.
 */
export function calculateMonthlyEnergyKWh({ dailyKWh = 0, daysInMonth = 30 } = {}) {
  const safeDaily = safeNumber(dailyKWh);
  const safeDays = Math.max(1, Math.min(366, safeNumber(daysInMonth, 30)));
  const total = safeDaily * safeDays;
  return Number(total.toFixed(3));
}

/**
 * Calculate electricity cost based on flat rate or tiered slab tariff.
 * Includes optional fixed charges and electricity tax / duty percentage.
 *
 * Slabs format example:
 * [
 *   { maxUnits: 100, rate: 4.5 },
 *   { maxUnits: 200, rate: 6.0 },
 *   { maxUnits: Infinity, rate: 8.5 }
 * ]
 */
export function calculateEnergyCost({
  unitsKWh = 0,
  ratePerUnit = 8.5,
  fixedCharges = 0,
  taxPercent = 0,
  slabTariff = null,
  otherCharges = 0
} = {}) {
  const safeUnits = safeNumber(unitsKWh);
  const safeRate = safeNumber(ratePerUnit, 8.5);
  const safeFixed = safeNumber(fixedCharges, 0);
  const safeTaxPct = Math.min(100, safeNumber(taxPercent, 0));
  const safeOther = safeNumber(otherCharges, 0);

  let energyCharges = 0;
  const slabBreakdown = [];

  if (Array.isArray(slabTariff) && slabTariff.length > 0) {
    let remainingUnits = safeUnits;
    let prevLimit = 0;

    for (const slab of slabTariff) {
      if (remainingUnits <= 0) break;
      const slabLimit = slab.maxUnits === null || slab.maxUnits === undefined || slab.maxUnits === 'Infinity' 
        ? Infinity 
        : Number(slab.maxUnits);
      const slabRate = safeNumber(slab.rate, safeRate);
      const unitsInThisSlab = Math.min(remainingUnits, slabLimit - prevLimit);

      if (unitsInThisSlab > 0) {
        const cost = unitsInThisSlab * slabRate;
        energyCharges += cost;
        slabBreakdown.push({
          from: prevLimit,
          to: slabLimit === Infinity ? 'Above' : slabLimit,
          units: Number(unitsInThisSlab.toFixed(2)),
          rate: slabRate,
          cost: Number(cost.toFixed(2))
        });
        remainingUnits -= unitsInThisSlab;
        prevLimit = slabLimit;
      }
    }
  } else {
    // Flat tariff rate
    energyCharges = safeUnits * safeRate;
  }

  const subtotalBeforeTax = energyCharges + safeFixed + safeOther;
  const taxAmount = (subtotalBeforeTax * safeTaxPct) / 100;
  const totalAmount = subtotalBeforeTax + taxAmount;

  return {
    unitsKWh: Number(safeUnits.toFixed(2)),
    energyCharges: Number(energyCharges.toFixed(2)),
    fixedCharges: Number(safeFixed.toFixed(2)),
    otherCharges: Number(safeOther.toFixed(2)),
    subtotalBeforeTax: Number(subtotalBeforeTax.toFixed(2)),
    taxPercent: safeTaxPct,
    taxAmount: Number(taxAmount.toFixed(2)),
    totalAmount: Number(totalAmount.toFixed(2)),
    slabBreakdown
  };
}

/**
 * Breakdown consumption and costs by appliance.
 */
export function calculateApplianceBreakdown(appliances = [], daysInMonth = 30, ratePerUnit = 8.5, costOptions = {}) {
  if (!Array.isArray(appliances) || appliances.length === 0) {
    const emptyCost = calculateEnergyCost({
      unitsKWh: 0,
      ratePerUnit,
      ...costOptions
    });
    return {
      items: [],
      totalDailyKWh: 0,
      totalMonthlyKWh: 0,
      totalEstimatedCost: emptyCost.totalAmount,
      highestConsumer: null
    };
  }

  let totalDailyKWh = 0;
  let totalMonthlyKWh = 0;

  const items = appliances.map((app) => {
    const dailyKWh = calculateDailyEnergyKWh({
      watts: app.watts,
      quantity: app.quantity,
      dailyHours: app.dailyHours,
      standbyWatts: app.standbyWatts,
      standbyHours: app.standbyHours
    });

    const appDays = app.daysPerMonth ? safeNumber(app.daysPerMonth, daysInMonth) : daysInMonth;
    const monthlyKWh = calculateMonthlyEnergyKWh({ dailyKWh, daysInMonth: appDays });
    totalDailyKWh += dailyKWh;
    totalMonthlyKWh += monthlyKWh;

    return {
      ...app,
      dailyKWh,
      monthlyKWh,
      appDays
    };
  });

  // Calculate percentages and find highest consumer
  let highestConsumer = null;
  const totalCostObj = calculateEnergyCost({
    unitsKWh: totalMonthlyKWh,
    ratePerUnit,
    ...costOptions
  });

  const enrichedItems = items.map((item, index) => {
    const percentage = totalMonthlyKWh > 0 
      ? Number(((item.monthlyKWh / totalMonthlyKWh) * 100).toFixed(1)) 
      : 0;

    const monthlyCost = totalMonthlyKWh > 0
      ? Number((totalCostObj.totalAmount * item.monthlyKWh / totalMonthlyKWh).toFixed(2))
      : index === 0 ? totalCostObj.totalAmount : 0;
    const enriched = { ...item, monthlyCost, percentage };
    if (!highestConsumer || enriched.monthlyKWh > highestConsumer.monthlyKWh) {
      highestConsumer = enriched;
    }
    return enriched;
  });

  if (enrichedItems.length > 0) {
    const allocatedCost = enrichedItems.reduce((sum, item) => sum + item.monthlyCost, 0);
    enrichedItems[0].monthlyCost = Number((enrichedItems[0].monthlyCost + totalCostObj.totalAmount - allocatedCost).toFixed(2));
  }

  // Sort descending by monthly consumption
  enrichedItems.sort((a, b) => b.monthlyKWh - a.monthlyKWh);

  return {
    items: enrichedItems,
    totalDailyKWh: Number(totalDailyKWh.toFixed(3)),
    totalMonthlyKWh: Number(totalMonthlyKWh.toFixed(2)),
    totalEstimatedCost: totalCostObj.totalAmount,
    highestConsumer
  };
}

/**
 * Calculate potential energy and cost saved by replacing an appliance with a more efficient one.
 * Example: 60W incandescent bulb -> 9W LED bulb
 */
export function calculatePotentialSavings({
  currentWatts = 60,
  targetWatts = 9,
  dailyHours = 6,
  daysInMonth = 30,
  ratePerUnit = 8.5,
  quantity = 1
} = {}) {
  const curW = safeNumber(currentWatts);
  const tgtW = safeNumber(targetWatts);
  const hours = Math.min(24, safeNumber(dailyHours));
  const days = Math.max(1, safeNumber(daysInMonth, 30));
  const rate = safeNumber(ratePerUnit, 8.5);
  const qty = Math.max(1, safeNumber(quantity, 1));

  const wattsDifference = Math.max(0, curW - tgtW);
  const dailyKWhSaved = (wattsDifference * qty * hours) / 1000;
  const monthlyKWhSaved = dailyKWhSaved * days;
  const monthlyCostSaved = monthlyKWhSaved * rate;
  const yearlyCostSaved = monthlyCostSaved * 12;

  const percentageReduction = curW > 0 ? Number(((wattsDifference / curW) * 100).toFixed(1)) : 0;

  return {
    wattsSaved: wattsDifference,
    dailyKWhSaved: Number(dailyKWhSaved.toFixed(3)),
    monthlyKWhSaved: Number(monthlyKWhSaved.toFixed(2)),
    monthlyCostSaved: Number(monthlyCostSaved.toFixed(2)),
    yearlyCostSaved: Number(yearlyCostSaved.toFixed(2)),
    percentageReduction
  };
}

/**
 * Calculate savings from simply reducing daily usage hours.
 * Example: Reducing AC from 8 hours to 6 hours = 2 hours reduced.
 */
export function calculateUsageReductionSavings({
  watts = 1500,
  quantity = 1,
  hoursReducedPerDay = 2,
  daysInMonth = 30,
  ratePerUnit = 8.5
} = {}) {
  const w = safeNumber(watts);
  const qty = Math.max(1, safeNumber(quantity, 1));
  const hrsReduced = Math.min(24, safeNumber(hoursReducedPerDay));
  const days = Math.max(1, safeNumber(daysInMonth, 30));
  const rate = safeNumber(ratePerUnit, 8.5);

  const dailyKWhSaved = (w * qty * hrsReduced) / 1000;
  const monthlyKWhSaved = dailyKWhSaved * days;
  const monthlyCostSaved = monthlyKWhSaved * rate;

  return {
    hoursReducedPerDay: hrsReduced,
    dailyKWhSaved: Number(dailyKWhSaved.toFixed(3)),
    monthlyKWhSaved: Number(monthlyKWhSaved.toFixed(2)),
    monthlyCostSaved: Number(monthlyCostSaved.toFixed(2))
  };
}
