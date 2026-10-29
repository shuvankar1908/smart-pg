import test, { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDailyEnergyKWh,
  calculateMonthlyEnergyKWh,
  calculateEnergyCost,
  calculateApplianceBreakdown,
  calculatePotentialSavings,
  safeNumber
} from './src/utils/energyCalculations.js';
import {
  calculateEqualSplit,
  calculateUsageBasedSplit,
  calculateCustomPercentageSplit,
  calculateCustomAmountSplit,
  analyzeBudget,
  compareActualVsEstimated
} from './src/utils/billCalculations.js';

describe('1. Daily Energy Consumption', () => {
  it('calculates daily kWh accurately: 75W fan for 6h = 0.45 kWh', () => {
    const daily = calculateDailyEnergyKWh({ watts: 75, quantity: 1, dailyHours: 6 });
    assert.equal(daily, 0.45);
  });

  it('calculates multiple quantities: two 65W laptops for 8h = 1.04 kWh', () => {
    const daily = calculateDailyEnergyKWh({ watts: 65, quantity: 2, dailyHours: 8 });
    assert.equal(daily, 1.04);
  });

  it('handles standby power: 150W TV with 3W standby for 20h', () => {
    const daily = calculateDailyEnergyKWh({
      watts: 150,
      quantity: 1,
      dailyHours: 4,
      standbyWatts: 3,
      standbyHours: 20
    });
    assert.equal(daily, 0.66);
  });
});

describe('2. Monthly Energy Consumption', () => {
  it('multiplies daily units by 30 billing days: 0.45 kWh * 30 = 13.5 kWh', () => {
    const monthly = calculateMonthlyEnergyKWh({ dailyKWh: 0.45, daysInMonth: 30 });
    assert.equal(monthly, 13.5);
  });

  it('supports custom billing period: 31 days', () => {
    const monthly = calculateMonthlyEnergyKWh({ dailyKWh: 2.0, daysInMonth: 31 });
    assert.equal(monthly, 62.0);
  });
});

describe('3. Estimated Electricity Cost', () => {
  it('computes flat rate energy cost: 100 units @ ₹8.50 = ₹850', () => {
    const cost = calculateEnergyCost({ unitsKWh: 100, ratePerUnit: 8.5 });
    assert.equal(cost.energyCharges, 850);
    assert.equal(cost.totalAmount, 850);
  });

  it('includes fixed charges and taxes', () => {
    const cost = calculateEnergyCost({
      unitsKWh: 100,
      ratePerUnit: 8.5,
      fixedCharges: 50,
      taxPercent: 5
    });
    assert.equal(cost.fixedCharges, 50);
    assert.equal(cost.subtotalBeforeTax, 900);
    assert.equal(cost.taxAmount, 45);
    assert.equal(cost.totalAmount, 945);
  });

  it('supports tiered slab tariff calculation', () => {
    const slabs = [
      { maxUnits: 100, rate: 4.5 },
      { maxUnits: 200, rate: 6.0 },
      { maxUnits: Infinity, rate: 8.0 }
    ];
    const cost = calculateEnergyCost({
      unitsKWh: 150,
      slabTariff: slabs
    });
    assert.equal(cost.energyCharges, 750);
    assert.equal(cost.slabBreakdown.length, 2);
    assert.equal(cost.slabBreakdown[0].units, 100);
    assert.equal(cost.slabBreakdown[1].units, 50);
  });

  it('allocates configured charges across appliances so item costs equal the bill', () => {
    const breakdown = calculateApplianceBreakdown([
      { name: 'Fan', watts: 100, quantity: 1, dailyHours: 10, daysPerMonth: 30 },
      { name: 'Light', watts: 100, quantity: 1, dailyHours: 5, daysPerMonth: 30 }
    ], 30, 8.5, {
      fixedCharges: 10,
      taxPercent: 10,
      slabTariff: [{ maxUnits: 100, rate: 2 }, { maxUnits: null, rate: 4 }]
    });
    const itemTotal = breakdown.items.reduce((sum, item) => sum + item.monthlyCost, 0);
    assert.equal(breakdown.totalEstimatedCost, 110);
    assert.equal(itemTotal, breakdown.totalEstimatedCost);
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
    assert.equal(result.perPersonShare, 300);
    assert.equal(result.breakdown.length, 3);
    const sum = result.breakdown.reduce((acc, r) => acc + r.shareAmount, 0);
    assert.equal(sum, 900);
  });

  it('handles division with recurring decimals cleanly (e.g. ₹1000 / 3)', () => {
    const result = calculateEqualSplit(1000, roommates);
    const sum = result.breakdown.reduce((acc, r) => acc + r.shareAmount, 0);
    assert.equal(Number(sum.toFixed(2)), 1000);
  });
});

describe('5. Usage-Based Bill Splitting', () => {
  const roommates = [
    { id: 'r1', name: 'Aman' },
    { id: 'r2', name: 'Rohan' }
  ];

  const appliances = [
    { id: 'a1', name: 'Ceiling Fan', watts: 75, quantity: 1, dailyHours: 10, assignedTo: 'shared' },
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

    assert.equal(aman.sharedUnits, 11.25);
    assert.equal(rohan.sharedUnits, 11.25);
    assert.equal(aman.personalUnits, 45);
    assert.equal(rohan.personalUnits, 0);
    assert.equal(aman.shareAmount, 562.5);
    assert.equal(rohan.shareAmount, 112.5);
    assert.equal(result.totalBill, 675);
  });

  it('includes standby power and allocates tariff, fixed charges, and tax exactly', () => {
    const result = calculateUsageBasedSplit({
      appliances: [
        { watts: 100, quantity: 1, dailyHours: 1, assignedTo: 'shared', daysPerMonth: 30 },
        { watts: 100, quantity: 1, dailyHours: 1, standbyWatts: 10, standbyHours: 2, assignedTo: 'r1', daysPerMonth: 30 }
      ],
      roommates: [{ id: 'r1', name: 'Aman' }, { id: 'r2', name: 'Rohan' }],
      ratePerUnit: 8.5,
      fixedCharges: 5,
      taxPercent: 10,
      slabTariff: [{ maxUnits: 5, rate: 2 }, { maxUnits: null, rate: 4 }]
    });
    const shareTotal = result.breakdown.reduce((sum, roommate) => sum + roommate.shareAmount, 0);
    assert.equal(result.totalRoomUnits, 6.6);
    assert.equal(result.totalBill, 23.54);
    assert.equal(shareTotal, result.totalBill);
  });
});

describe('6. Custom Percentage and Amount Splitting', () => {
  const roommates = [
    { id: 'r1', name: 'Aman' },
    { id: 'r2', name: 'Rohan' }
  ];

  it('validates 100% total correctly', () => {
    const valid = calculateCustomPercentageSplit(1000, { r1: 60, r2: 40 }, roommates);
    assert.equal(valid.isValid, true);
    assert.equal(valid.breakdown[0].shareAmount, 600);
    assert.equal(valid.breakdown[1].shareAmount, 400);
  });

  it('rejects percentage totals not summing to 100%', () => {
    const invalid = calculateCustomPercentageSplit(1000, { r1: 50, r2: 40 }, roommates);
    assert.equal(invalid.isValid, false);
    assert.equal(invalid.remainingPercentage, 10);
    assert.match(invalid.errorMessage, /10% unallocated/);
  });

  it('validates custom amounts matching total bill', () => {
    const valid = calculateCustomAmountSplit(1000, { r1: 600, r2: 400 }, roommates);
    assert.equal(valid.isValid, true);
    assert.equal(valid.difference, 0);
  });
});

describe('7. Budget Analysis & Alerts', () => {
  it('returns normal status when within 75%', () => {
    const analysis = analyzeBudget({ estimatedCost: 1200, monthlyBudget: 2000 });
    assert.equal(analysis.status, 'normal');
    assert.equal(analysis.usagePercentage, 60.0);
    assert.equal(analysis.remaining, 800);
  });

  it('returns caution status between 75% and 89.9%', () => {
    const analysis = analyzeBudget({ estimatedCost: 1600, monthlyBudget: 2000 });
    assert.equal(analysis.status, 'caution');
    assert.equal(analysis.usagePercentage, 80.0);
  });

  it('returns warning status between 90% and 99.9%', () => {
    const analysis = analyzeBudget({ estimatedCost: 1900, monthlyBudget: 2000 });
    assert.equal(analysis.status, 'warning');
    assert.equal(analysis.usagePercentage, 95.0);
  });

  it('returns danger status when budget is exceeded (>= 100%)', () => {
    const analysis = analyzeBudget({ estimatedCost: 2400, monthlyBudget: 2000 });
    assert.equal(analysis.status, 'danger');
    assert.equal(analysis.usagePercentage, 120.0);
    assert.equal(analysis.remaining, -400);
  });
});

describe('8. Zero Usage & Edge Case Handling', () => {
  it('handles zero usage hours gracefully', () => {
    const daily = calculateDailyEnergyKWh({ watts: 1500, quantity: 1, dailyHours: 0 });
    assert.equal(daily, 0);
  });

  it('handles invalid strings and negative inputs via safeNumber', () => {
    assert.equal(safeNumber('-10'), 0);
    assert.equal(safeNumber('abc'), 0);
    assert.equal(safeNumber(null), 0);
    assert.equal(safeNumber(undefined), 0);
    assert.equal(safeNumber('42.5'), 42.5);
  });

  it('handles empty roommate lists without crashing', () => {
    const split = calculateEqualSplit(500, []);
    assert.equal(split.perPersonShare, 0);
    assert.deepEqual(split.breakdown, []);
  });

  it('handles zero budget without division by zero', () => {
    const analysis = analyzeBudget({ estimatedCost: 500, monthlyBudget: 0 });
    assert.equal(analysis.status, 'normal');
    assert.equal(analysis.usagePercentage, 0);
  });
});
