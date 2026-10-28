/**
 * Export Service for Smart PG
 * Generates properly formatted CSVs and triggers print views for reports.
 */

// Helper to escape CSV cell values
function escapeCSV(val) {
  if (val === null || val === undefined) return '""';
  const str = String(val).replace(/"/g, '""');
  return `"${str}"`;
}

// Download a CSV string with a specific filename
export function downloadCSV(filename, csvContent) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export Appliances to CSV
 */
export function exportAppliancesCSV(appliances = [], ratePerUnit = 8.5) {
  const headers = [
    'Appliance Name',
    'Category',
    'Power (Watts)',
    'Quantity',
    'Daily Hours',
    'Days/Month',
    'Daily Energy (kWh)',
    'Monthly Energy (kWh)',
    `Est Monthly Cost (₹ @ ${ratePerUnit}/unit)`,
    'Assigned To',
    'Notes'
  ];

  const rows = appliances.map(app => {
    const dailyKWh = ((Number(app.watts || 0) * Number(app.quantity || 1) * Number(app.dailyHours || 0)) / 1000).toFixed(3);
    const monthlyKWh = (dailyKWh * Number(app.daysPerMonth || 30)).toFixed(2);
    const cost = (monthlyKWh * ratePerUnit).toFixed(2);

    return [
      escapeCSV(app.name),
      escapeCSV(app.category),
      app.watts,
      app.quantity,
      app.dailyHours,
      app.daysPerMonth || 30,
      dailyKWh,
      monthlyKWh,
      cost,
      escapeCSV(app.assignedTo === 'shared' ? 'Shared Room' : app.assignedTo),
      escapeCSV(app.notes || '')
    ].join(',');
  });

  const csv = [headers.join(','), ...rows].join('\r\n');
  const filename = `smart_pg_appliances_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCSV(filename, csv);
}

/**
 * Export Billing History to CSV
 */
export function exportBillsCSV(bills = []) {
  const headers = [
    'Period Start',
    'Period End',
    'Billing Days',
    'Tariff Rate (₹/unit)',
    'Estimated Units (kWh)',
    'Estimated Cost (₹)',
    'Actual Meter Units (kWh)',
    'Actual Bill Amount (₹)',
    'Variance (Actual - Est ₹)',
    'Split Method',
    'Status',
    'Notes'
  ];

  const rows = bills.map(bill => {
    const varAmount = bill.actualAmount ? (bill.actualAmount - bill.estimatedAmount).toFixed(2) : 'N/A';
    return [
      bill.periodStart,
      bill.periodEnd,
      bill.billingDays || 30,
      bill.ratePerUnit,
      bill.estimatedUnits,
      bill.estimatedAmount,
      bill.actualUnits || 'N/A',
      bill.actualAmount || 'N/A',
      varAmount,
      escapeCSV(bill.splitMethod || 'equal'),
      escapeCSV(bill.status || 'Settled'),
      escapeCSV(bill.notes || '')
    ].join(',');
  });

  const csv = [headers.join(','), ...rows].join('\r\n');
  const filename = `smart_pg_bill_history_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCSV(filename, csv);
}

/**
 * Export Roommate Bill Allocations to CSV
 */
export function exportRoommateSplitCSV(breakdown = [], billMeta = {}) {
  const headers = [
    'Roommate Name',
    'Room Number',
    'Shared Units (kWh)',
    'Personal Units (kWh)',
    'Total Units (kWh)',
    'Energy Cost (₹)',
    'Fixed/Other Share (₹)',
    'Total Share Amount (₹)',
    'Payment Status',
    'Payment Date'
  ];

  const rows = breakdown.map(item => [
    escapeCSV(item.name),
    escapeCSV(item.roomNumber || ''),
    item.sharedUnits || '0.00',
    item.personalUnits || '0.00',
    item.totalUnits || '0.00',
    item.energyCost || '0.00',
    item.fixedShare || '0.00',
    item.shareAmount,
    escapeCSV(item.paymentStatus || 'Pending'),
    escapeCSV(item.paymentDate || '—')
  ].join(','));

  const summary = [
    '',
    `Bill Period:,${billMeta.periodStart || ''} to ${billMeta.periodEnd || ''}`,
    `Total Bill:,₹${billMeta.totalBill || 0}`,
    `Rate Per Unit:,₹${billMeta.ratePerUnit || 8.5}/kWh`,
    `Generated on:,${new Date().toLocaleString('en-IN')}`
  ].join('\r\n');

  const csv = [headers.join(','), ...rows, '', summary].join('\r\n');
  const filename = `smart_pg_roommate_split_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCSV(filename, csv);
}

/**
 * Trigger browser print dialog for the current report view
 */
export function triggerPrintReport() {
  window.print();
}
