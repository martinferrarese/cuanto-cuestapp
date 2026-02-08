import AsyncStorage from '@react-native-async-storage/async-storage';
import { NumberFormat, getDefaultRates } from '../constants/currencies';

export interface AppSettings {
  /** Monedas activas para mostrar conversiones */
  activeCurrencies: string[];
  /** Formato numérico para parsear precios */
  numberFormat: NumberFormat;
  /** Tipos de cambio: moneda → valor en ARS */
  rates: Record<string, number>;
}

const SETTINGS_KEY = '@cuanto_cuestapp_settings_v2';

export const DEFAULT_SETTINGS: AppSettings = {
  activeCurrencies: ['EUR', 'USD'],
  numberFormat: 'EU',
  rates: getDefaultRates(),
};

export async function loadSettings(): Promise<AppSettings> {
  try {
    const json = await AsyncStorage.getItem(SETTINGS_KEY);
    if (json) {
      const saved = JSON.parse(json);
      // Merge con defaults para agregar monedas nuevas
      return {
        ...DEFAULT_SETTINGS,
        ...saved,
        rates: { ...DEFAULT_SETTINGS.rates, ...saved.rates },
      };
    }
  } catch (e) {
    console.warn('Error cargando configuración:', e);
  }
  return DEFAULT_SETTINGS;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('Error guardando configuración:', e);
  }
}
