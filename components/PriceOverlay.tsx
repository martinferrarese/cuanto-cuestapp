import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { DetectedPrice } from '../utils/priceParser';
import { convertPrice, formatConvertedPrice } from '../utils/currencyConverter';
import { AppSettings } from '../utils/storage';
import { CURRENCIES } from '../constants/currencies';

interface Props {
  prices: DetectedPrice[];
  settings: AppSettings;
  imageWidth: number;
  imageHeight: number;
  previewWidth: number;
  previewHeight: number;
}

export default function PriceOverlay({ prices, settings }: Props) {
  if (prices.length === 0 || settings.activeCurrencies.length === 0) {
    return null;
  }

  return (
    <View style={styles.container} pointerEvents="none">
      {prices.map((price, index) => (
        <View
          key={`${index}-${price.originalText}-${price.bounds.x}`}
          style={styles.badge}
        >
          <Text style={styles.originalText}>{price.originalText}</Text>

          {settings.activeCurrencies.map((currencyCode) => {
            const rate = settings.rates[currencyCode] || 0;
            if (rate <= 0) return null;

            const converted = convertPrice(price.value, rate);
            const formattedPrice = formatConvertedPrice(converted, 'ARS');
            const currency = CURRENCIES.find((c) => c.code === currencyCode);
            const symbol = currency?.symbol || currencyCode;

            return (
              <View key={currencyCode} style={styles.conversionRow}>
                <Text style={styles.currencyLabel}>
                  {symbol} {currencyCode}
                </Text>
                <Text style={styles.arrow}>&#8594;</Text>
                <Text style={styles.priceText}>ARS {formattedPrice}</Text>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '55%',
    alignItems: 'center',
    gap: 10,
  },
  badge: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(0, 200, 83, 0.6)',
    minWidth: 220,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  originalText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    marginBottom: 8,
  },
  conversionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 3,
  },
  currencyLabel: {
    color: '#aaa',
    fontSize: 13,
    width: 55,
  },
  arrow: {
    color: '#666',
    fontSize: 13,
  },
  priceText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
});
