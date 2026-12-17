export type CurrencyCode = 'ARS' | 'USD' | 'VES';

const LOCALE_BY_CURRENCY: Record<CurrencyCode, string> = {
  ARS: 'es-AR',
  USD: 'en-US',
  VES: 'es-VE',
};

/**
 * Format a numeric amount using Intl.NumberFormat.
 * Phase 1 uses ARS, while keeping USD and VES ready for future phases.
 */
export function formatCurrency(amount: number, currency: CurrencyCode = 'ARS'): string {
  const locale = LOCALE_BY_CURRENCY[currency] ?? 'es-AR';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
