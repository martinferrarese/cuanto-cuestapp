// Monedas que no usan decimales
const NO_DECIMAL_CURRENCIES = ['JPY', 'CLP', 'COP', 'KRW', 'PYG'];

export function convertPrice(amount: number, exchangeRate: number): number {
  return amount * exchangeRate;
}

/**
 * Formatea el precio convertido con separadores de miles (punto)
 * y decimales (coma) al estilo latinoamericano.
 */
export function formatConvertedPrice(
  amount: number,
  currencyCode: string
): string {
  const useDecimals = !NO_DECIMAL_CURRENCIES.includes(currencyCode);

  if (useDecimals) {
    const parts = amount.toFixed(2).split('.');
    const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${intPart},${parts[1]}`;
  }

  return Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
