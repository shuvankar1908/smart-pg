import { describe, it, expect } from 'vitest';
import {
  calculateDailyEnergyKWh,
  calculateMonthlyEnergyKWh,
  calculateEnergyCost,
  calculatePotentialSavings,
  safeNumber
} from '../utils/energyCalculations.js';
import {
  calculateEqualSplit,
  calculateUsageBasedSplit,
  calculateCustomPercentageSplit,
  calculateCustomAmountSplit,
  analyzeBudget,
  compareActualVsEstimated
} from '../utils/billCalculations.js';

describe('1. Daily Energy Consumption', () => {
  it('calculates daily kWh accurately: 75W fan for 6h = 0.45 kWh', () => {
    const daily = calculateDailyEnergyKWh({ watts: 75, quantity: 1, dailyHours: 6 });
    expect(daily).toBe(0.45);
  });

  it('calculates multiple quantities: two 65W laptops for 8h = 1.04 kWh', () => {
    const daily = calculateDailyEnergyKWh({ watts: 65, quantity: 2, dailyHours: 8 });
    expect(daily).toBe(1.04);
  });

  it('handles standby power: 150W TV with 3W standby for 20h', () => {
    // 150 * 1 * 4 / 1000 = 0.6 kWh active
    // 3 * 1 * 20 / 1000 = 0.06 kWh standby
    // Total = 0.66 kWh
    const daily = calculateDailyEnergyKWh({
      watts: 150,
      quantity: 1,
      dailyHours: 4,
      standbyWatts: 3,
      standbyHours: 20
    });
    expect(daily).toBe(0.66);
  });
});

describe('2. Monthly Energy Consumption', () => {
  it('multiplies daily units by 30 billing days: 0.45 kWh * 30 = 13.5 kWh', () => {
    const monthly = calculateMonthlyEnergyKWh({ dailyKWh: 0.45, daysInMonth: 30 });
    expect(monthly).toBe(13.5);
  });

  it('supports custom billing period: 31 days', () => {
    const monthly = calculateMonthlyEnergyKWh({ dailyKWh: 2.0, daysInMonth: 31 });
    expect(monthly).toBe(62.0);
  });
});

describe('3. Estimated Electricity Cost', () => {
  it('computes flat rate energy cost: 100 units @ ₹8.50 = ₹850', () => {
    const cost = calculateEnergyCost({ unitsKWh: 100, ratePerUnit: 8.5 });
    expect(cost.energyCharges).toBe(850);
    expect(cost.totalAmount).toBe(850);
  });

  it('includes fixed charges and taxes', () => {
    const cost = calculateEnergyCost({
      unitsKWh: 100,
      ratePerUnit: 8.5,
      fixedCharges: 50,
      taxPercent: 5 // 5% of (850 + 50) = 45
    });
    expect(cost.fixedCharges).toBe(50);
    expect(cost.subtotalBeforeTax).toBe(900);
    expect(cost.taxAmount).toBe(45);
    expect(cost.totalAmount).toBe(945);
  });

  it('supports tiered slab tariff calculation', () => {
    const slabs = [
      { maxUnits: 100, rate: 4.5 },
      { maxUnits: 200, rate: 6.0 },
      { maxUnits: Infinity, rate: 8.0 }
    ];
    // 150 units: 100 * 4.5 (= 450) + 50 * 6.0 (= 300) = 750
    const cost = calculateEnergyCost({
      unitsKWh: 150,
      slabTariff: slabs
    });
    expect(cost.energyCharges).toBe(750);
    expect(cost.slabBreakdown.length).toBe(2);
    expect(cost.slabBreakdown[0].units).toBe(100);
    expect(cost.slabBreakdown[1].units).toBe(50);
  });
});

describe('4. Equal Bill Splitting', () => {
  const roommates = [
    { id: '1', name: 'Aman' },
    { id: '2', name: 'Rohan' },
    { id: '3', name: 'Priya' }
  ];

  it('splits total bill equally among 3 roommates', () => {
    const result = calculateEqualSplit(900, roommates);
    expect(result.perPersonShare).toBe(300);
    expect(result.breakdown.length).toBe(3);
    const sum = result.breakdown.reduce((acc, r) => acc + r.shareAmount, 0);
    expect(sum).toBe(900);
  });

  it('handles division with recurring decimals cleanly (e.g. ₹1000 / 3)', () => {
    const result = calculateEqualSplit(1000, roommates);
    const sum = result.breakdown.reduce((acc, r) => acc + r.shareAmount, 0);
    expect(Number(sum.toFixed(2))).toBe(1000);
  });
});

describe('5. Usage-Based Bill Splitting', () => {
  const roommates = [
    { id: 'r1', name: 'Aman' },
    { id: 'r2', name: 'Rohan' }
  ];

  const appliances = [
    // Shared ceiling fan: 75W, 10h/day for 30 days = 22.5 kWh (11.25 kWh each)
    { id: 'a1', name: 'Ceiling Fan', watts: 75, quantity: 1, dailyHours: 10, assignedTo: 'shared' },
    // Aman's personal gaming PC: 300W, 5h/day for 30 days = 45 kWh
    { id: 'a2', name: 'Gaming PC', watts: 300, quantity: 1, dailyHours: 5, assignedTo: 'r1' }
  ];

  it('assigns personal appliance kWh directly and splits shared appliances equally', () => {
    const result = calculateUsageBasedSplit({
      appliances,
      roommates,
      ratePerUnit: 10,
      fixedCharges: 0,
      daysInMonth: 30
    });

    const aman = result.breakdown.find(r => r.roommateId === 'r1');
    const rohan = result.breakdown.find(r => r.roommateId === 'r2');

    // Shared units per person = 22.5 / 2 = 11.25 kWh
    expect(aman.sharedUnits).toBe(11.25);
    expect(rohan.sharedUnits).toBe(11.25);

    // Aman has 45 personal units; Rohan has 0
    expect(aman.personalUnits).toBe(45);
    expect(rohan.personalUnits).toBe(0);

    // Aman total = 56.25 kWh @ ₹10 = ₹562.50
    // Rohan total = 11.25 kWh @ ₹10 = ₹112.50
    expect(aman.shareAmount).toBe(562.5);
    expect(rohan.shareAmount).toBe(112.5);
    expect(result.totalBill).toBe(675);
  });
});

describe('6. Custom Percentage and Amount Splitting', () => {
  const roommates = [
    { id: 'r1', name: 'Aman' },
    { id: 'r2', name: 'Rohan' }
  ];

  it('validates 100% total correctly', () => {
    const valid = calculateCustomPercentageSplit(1000, { r1: 60, r2: 40 }, roommates);
    expect(valid.isValid).toBe(true);
    expect(valid.breakdown[0].shareAmount).toBe(600);
    expect(valid.breakdown[1].shareAmount).toBe(400);
  });

  it('rejects percentage totals not summing to 100%', () => {
    const invalid = calculateCustomPercentageSplit(1000, { r1: 50, r2: 40 }, roommates);
    expect(invalid.isValid).toBe(false);
    expect(invalid.remainingPercentage).toBe(10);
    expect(invalid.errorMessage).toContain('10% unallocated');
  });

  it('validates custom amounts matching total bill', () => {
    const valid = calculateCustomAmountSplit(1000, { r1: 600, r2: 400 }, roommates);
    expect(valid.isValid).toBe(true);
    expect(valid.difference).toBe(0);
  });
});

describe('7. Budget Analysis & Alerts', () => {
  it('returns normal status when within 75%', () => {
    const analysis = analyzeBudget({ estimatedCost: 1200, monthlyBudget: 2000 });
    expect(analysis.status).toBe('normal');
    expect(analysis.usagePercentage).toBe(60.0);
    expect(analysis.remaining).toBe(800);
  });

  it('returns caution status between 75% and 89.9%', () => {
    const analysis = analyzeBudget({ estimatedCost: 1600, monthlyBudget: 2000 });
    expect(analysis.status).toBe('caution');
    expect(analysis.usagePercentage).toBe(80.0);
  });

  it('returns warning status between 90% and 99.9%', () => {
    const analysis = analyzeBudget({ estimatedCost: 1900, monthlyBudget: 2000 });
    expect(analysis.status).toBe('warning');
    expect(analysis.usagePercentage).toBe(95.0);
  });

  it('returns danger status when budget is exceeded (>= 100%)', () => {
    const analysis = analyzeBudget({ estimatedCost: 2400, monthlyBudget: 2000 });
    expect(analysis.status).toBe('danger');
    expect(analysis.usagePercentage).toBe(120.0);
    expect(analysis.remaining).toBe(-400);
  });
});

describe('8. Zero Usage & Edge Case Handling', () => {
  it('handles zero usage hours gracefully', () => {
    const daily = calculateDailyEnergyKWh({ watts: 1500, quantity: 1, dailyHours: 0 });
    expect(daily).toBe(0);
  });

  it('handles invalid strings and negative inputs via safeNumber', () => {
    expect(safeNumber('-10')).toBe(0);
    expect(safeNumber('abc')).toBe(0);
    expect(safeNumber(null)).toBe(0);
    expect(safeNumber(undefined)).toBe(0);
    expect(safeNumber('42.5')).toBe(42.5);
  });

  it('handles empty roommate lists without crashing', () => {
    const split = calculateEqualSplit(500, []);
    expect(split.perPersonShare).toBe(0);
    expect(split.breakdown).toEqual([]);
  });

  it('handles zero budget without division by zero', () => {
    const analysis = analyzeBudget({ estimatedCost: 500, monthlyBudget: 0 });
    expect(analysis.status).toBe('normal');
    expect(analysis.usagePercentage).toBe(0);
  });
});
