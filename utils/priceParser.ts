import { NumberFormat, CURRENCY_OCR_PATTERNS } from '../constants/currencies';

export interface DetectedPrice {
  originalText: string;
  value: number;
  /** Moneda detectada por símbolo en el texto, null si no se detectó */
  detectedCurrency: string | null;
  bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

// Formato europeo: coma decimal (5,99 o 1.234,56)
const EU_PRICE_REGEX = /\d{1,3}(?:\.\d{3})*,\d{1,2}/g;
// Formato americano: punto decimal (5.99 o 1,234.56)
const US_PRICE_REGEX = /\d{1,3}(?:,\d{3})*\.\d{1,2}/g;

function parseEUNumber(text: string): number {
  return parseFloat(text.replace(/\./g, '').replace(',', '.'));
}

function parseUSNumber(text: string): number {
  return parseFloat(text.replace(/,/g, ''));
}

/**
 * Detecta la moneda de un texto buscando símbolos conocidos.
 * Retorna el código de moneda o null si no se detectó.
 */
function detectCurrencyFromText(text: string): string | null {
  for (const { pattern, code } of CURRENCY_OCR_PATTERNS) {
    if (pattern.test(text)) {
      return code;
    }
  }
  return null;
}

/**
 * Extrae precios de los segmentos de texto reconocidos por OCR.
 * Detecta automáticamente la moneda si encuentra un símbolo conocido.
 */
export function extractPrices(
  segments: Array<{
    text: string;
    frame?: { x: number; y: number; width: number; height: number };
  }>,
  format: NumberFormat
): DetectedPrice[] {
  const regex = format === 'EU' ? EU_PRICE_REGEX : US_PRICE_REGEX;
  const parser = format === 'EU' ? parseEUNumber : parseUSNumber;
  const prices: DetectedPrice[] = [];

  for (const segment of segments) {
    // Preprocesar: quitar espacios alrededor de separadores decimales
    const cleaned = segment.text.replace(/(\d)\s*([.,])\s*(\d)/g, '$1$2$3');

    // Detectar moneda del texto de esta línea
    const detectedCurrency = detectCurrencyFromText(segment.text);

    regex.lastIndex = 0;
    let match;

    while ((match = regex.exec(cleaned)) !== null) {
      const value = parser(match[0]);
      if (value > 0 && value < 1_000_000 && isFinite(value)) {
        prices.push({
          originalText: match[0],
          value,
          detectedCurrency,
          bounds: segment.frame || { x: 0, y: 0, width: 0, height: 0 },
        });
      }
    }
  }

  return prices;
}
