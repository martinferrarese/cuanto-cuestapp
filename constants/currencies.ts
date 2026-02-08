export type NumberFormat = 'EU' | 'US';

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  defaultRate: number; // Tipo de cambio por defecto a ARS
  numberFormat: NumberFormat; // Formato numérico típico de esta moneda
}

export const CURRENCIES: Currency[] = [
  { code: 'EUR', name: 'Euro', symbol: '€', defaultRate: 2300, numberFormat: 'EU' },
  { code: 'USD', name: 'Dólar estadounidense', symbol: '$', defaultRate: 1700, numberFormat: 'US' },
  { code: 'GBP', name: 'Libra esterlina', symbol: '£', defaultRate: 2700, numberFormat: 'US' },
  { code: 'BRL', name: 'Real brasileño', symbol: 'R$', defaultRate: 340, numberFormat: 'EU' },
  { code: 'CLP', name: 'Peso chileno', symbol: '$', defaultRate: 2, numberFormat: 'EU' },
  { code: 'MXN', name: 'Peso mexicano', symbol: '$', defaultRate: 100, numberFormat: 'US' },
  { code: 'UYU', name: 'Peso uruguayo', symbol: '$', defaultRate: 56, numberFormat: 'EU' },
  { code: 'COP', name: 'Peso colombiano', symbol: '$', defaultRate: 1, numberFormat: 'EU' },
  { code: 'PEN', name: 'Sol peruano', symbol: 'S/', defaultRate: 460, numberFormat: 'US' },
  { code: 'JPY', name: 'Yen japonés', symbol: '¥', defaultRate: 12, numberFormat: 'US' },
  { code: 'CHF', name: 'Franco suizo', symbol: 'CHF', defaultRate: 2500, numberFormat: 'EU' },
  { code: 'CNY', name: 'Yuan chino', symbol: '¥', defaultRate: 240, numberFormat: 'US' },
  { code: 'PYG', name: 'Guaraní paraguayo', symbol: '₲', defaultRate: 1, numberFormat: 'EU' },
  { code: 'BOB', name: 'Boliviano', symbol: 'Bs', defaultRate: 250, numberFormat: 'US' },
];

/**
 * Patrones para detectar monedas en texto OCR.
 * Ordenados del más específico al menos específico para evitar falsos positivos.
 * "$" solo no se incluye porque es ambiguo (USD, ARS, CLP, MXN, etc.)
 */
export const CURRENCY_OCR_PATTERNS: { pattern: RegExp; code: string }[] = [
  { pattern: /US\s?\$/i, code: 'USD' },
  { pattern: /U\$S/i, code: 'USD' },
  { pattern: /R\s?\$/i, code: 'BRL' },
  { pattern: /€/, code: 'EUR' },
  { pattern: /£/, code: 'GBP' },
  { pattern: /¥/, code: 'JPY' },
  { pattern: /₲/, code: 'PYG' },
  { pattern: /CHF/i, code: 'CHF' },
  { pattern: /EUR/i, code: 'EUR' },
  { pattern: /USD/i, code: 'USD' },
  { pattern: /GBP/i, code: 'GBP' },
  { pattern: /BRL/i, code: 'BRL' },
  { pattern: /S\/\.?\s?\d/, code: 'PEN' },
];

export const NUMBER_FORMATS: { key: NumberFormat; label: string; example: string }[] = [
  { key: 'EU', label: 'Europeo', example: '1.234,56' },
  { key: 'US', label: 'Americano', example: '1,234.56' },
];

export function getDefaultRates(): Record<string, number> {
  const rates: Record<string, number> = {};
  for (const c of CURRENCIES) {
    rates[c.code] = c.defaultRate;
  }
  return rates;
}
