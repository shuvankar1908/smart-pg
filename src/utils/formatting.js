/**
 * Formatting Utilities for Smart PG
 */

export function formatCurrency(amount, currency = 'INR') {
  const num = Number(amount) || 0;
  if (currency === 'INR') {
    return `₹${num.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD'
  }).format(num);
}

export function formatKWh(units) {
  const num = Number(units) || 0;
  return `${num.toLocaleString('en-IN', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2
  })} kWh`;
}

export function formatUnits(units) {
  const num = Number(units) || 0;
  return `${num.toLocaleString('en-IN', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2
  })} units`;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateString;
  }
}

export function formatPercentage(val) {
  const num = Number(val) || 0;
  return `${num.toFixed(1)}%`;
}
