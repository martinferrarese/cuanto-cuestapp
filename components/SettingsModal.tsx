import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Switch,
} from 'react-native';
import {
  CURRENCIES,
  NUMBER_FORMATS,
  NumberFormat,
} from '../constants/currencies';
import { AppSettings } from '../utils/storage';

interface Props {
  visible: boolean;
  settings: AppSettings;
  onSave: (settings: AppSettings) => void;
  onClose: () => void;
}

export default function SettingsModal({
  visible,
  settings,
  onSave,
  onClose,
}: Props) {
  const [activeCurrencies, setActiveCurrencies] = useState<string[]>(
    settings.activeCurrencies
  );
  const [numberFormat, setNumberFormat] = useState<NumberFormat>(
    settings.numberFormat
  );
  const [rates, setRates] = useState<Record<string, string>>({});

  useEffect(() => {
    if (visible) {
      setActiveCurrencies([...settings.activeCurrencies]);
      setNumberFormat(settings.numberFormat);
      const stringRates: Record<string, string> = {};
      for (const c of CURRENCIES) {
        stringRates[c.code] = String(settings.rates[c.code] || 0);
      }
      setRates(stringRates);
    }
  }, [visible, settings]);

  const handleSave = () => {
    const numericRates: Record<string, number> = {};
    for (const [code, value] of Object.entries(rates)) {
      const parsed = parseFloat(value.replace(',', '.'));
      numericRates[code] = isNaN(parsed) || parsed < 0 ? 0 : parsed;
    }
    onSave({
      activeCurrencies,
      numberFormat,
      rates: numericRates,
    });
  };

  const toggleCurrency = (code: string) => {
    setActiveCurrencies((prev) =>
      prev.includes(code)
        ? prev.filter((c) => c !== code)
        : [...prev, code]
    );
  };

  const updateRate = (code: string, value: string) => {
    setRates((prev) => ({ ...prev, [code]: value }));
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.cancelButton}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Configuraci&#243;n</Text>
            <TouchableOpacity onPress={handleSave}>
              <Text style={styles.saveButton}>Guardar</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.form}
            keyboardShouldPersistTaps="handled"
          >
            {/* Formato numérico */}
            <Text style={styles.sectionTitle}>Formato num&#233;rico</Text>
            <View style={styles.formatRow}>
              {NUMBER_FORMATS.map((f) => (
                <TouchableOpacity
                  key={f.key}
                  style={[
                    styles.formatChip,
                    numberFormat === f.key && styles.formatChipSelected,
                  ]}
                  onPress={() => setNumberFormat(f.key)}
                >
                  <Text
                    style={[
                      styles.formatChipText,
                      numberFormat === f.key && styles.formatChipTextSelected,
                    ]}
                  >
                    {f.label} ({f.example})
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Monedas y tipos de cambio */}
            <Text style={styles.sectionTitle}>
              Monedas (1 moneda = X ARS)
            </Text>
            <Text style={styles.sectionHint}>
              Activ&#225; las monedas que quer&#233;s ver. Para cada precio
              detectado se muestra la conversi&#243;n de todas las activas.
            </Text>

            {CURRENCIES.map((c) => {
              const isActive = activeCurrencies.includes(c.code);
              return (
                <View
                  key={c.code}
                  style={[styles.rateRow, isActive && styles.rateRowActive]}
                >
                  <Switch
                    value={isActive}
                    onValueChange={() => toggleCurrency(c.code)}
                    trackColor={{ false: '#333', true: '#00C853' }}
                    thumbColor={isActive ? '#fff' : '#888'}
                  />
                  <View style={styles.currencyInfo}>
                    <Text style={styles.currencySymbol}>{c.symbol}</Text>
                    <View style={styles.currencyTextCol}>
                      <Text
                        style={[
                          styles.currencyCode,
                          isActive && styles.currencyCodeActive,
                        ]}
                      >
                        {c.code}
                      </Text>
                      <Text style={styles.currencyName}>{c.name}</Text>
                    </View>
                  </View>
                  <TextInput
                    style={[
                      styles.rateInput,
                      isActive && styles.rateInputActive,
                    ]}
                    value={rates[c.code] || '0'}
                    onChangeText={(text) => updateRate(c.code, text)}
                    keyboardType="decimal-pad"
                    placeholder="0"
                    placeholderTextColor="#555"
                    selectTextOnFocus
                  />
                </View>
              );
            })}

            <View style={{ height: 60 }} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    paddingTop: (StatusBar.currentHeight || 0) + 14,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a4a',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  cancelButton: {
    fontSize: 16,
    color: '#aaa',
  },
  saveButton: {
    fontSize: 16,
    color: '#00C853',
    fontWeight: 'bold',
  },
  form: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 13,
    color: '#8a8aaa',
    marginBottom: 10,
    marginTop: 20,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionHint: {
    fontSize: 13,
    color: '#666',
    marginBottom: 12,
    lineHeight: 18,
  },
  formatRow: {
    flexDirection: 'row',
    gap: 10,
  },
  formatChip: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#16213e',
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  formatChipSelected: {
    borderColor: '#00C853',
    backgroundColor: '#1a2e4a',
  },
  formatChipText: {
    color: '#aaa',
    fontSize: 14,
  },
  formatChipTextSelected: {
    color: '#00C853',
    fontWeight: '600',
  },
  rateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16213e',
    padding: 10,
    borderRadius: 10,
    marginVertical: 3,
    borderWidth: 1,
    borderColor: 'transparent',
    gap: 8,
  },
  rateRowActive: {
    borderColor: '#00C853',
    backgroundColor: '#1a2e4a',
  },
  currencyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  currencySymbol: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    width: 28,
    textAlign: 'center',
  },
  currencyTextCol: {
    flex: 1,
  },
  currencyCode: {
    color: '#aaa',
    fontSize: 14,
    fontWeight: '600',
  },
  currencyCodeActive: {
    color: '#fff',
  },
  currencyName: {
    color: '#555',
    fontSize: 11,
  },
  rateInput: {
    backgroundColor: '#0d1525',
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    textAlign: 'right',
    minWidth: 90,
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  rateInputActive: {
    color: '#fff',
    borderColor: '#00C853',
  },
});
