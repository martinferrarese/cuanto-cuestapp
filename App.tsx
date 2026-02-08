import React, { useState, useEffect, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import CameraScreen from './components/CameraScreen';
import SettingsModal from './components/SettingsModal';
import {
  AppSettings,
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
} from './utils/storage';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Cargar configuración guardada al iniciar
  useEffect(() => {
    loadSettings().then((s) => {
      setSettings(s);
      setIsLoading(false);
    });
  }, []);

  const handleSaveSettings = useCallback(
    async (newSettings: AppSettings) => {
      setSettings(newSettings);
      await saveSettings(newSettings);
      setSettingsVisible(false);
    },
    []
  );

  const handleOpenSettings = useCallback(() => {
    setSettingsVisible(true);
  }, []);

  const handleCloseSettings = useCallback(() => {
    setSettingsVisible(false);
  }, []);

  if (isLoading) {
    return <View style={styles.loading} />;
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" translucent />
      <CameraScreen
        settings={settings}
        onOpenSettings={handleOpenSettings}
        isActive={!settingsVisible}
      />
      <SettingsModal
        visible={settingsVisible}
        settings={settings}
        onSave={handleSaveSettings}
        onClose={handleCloseSettings}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  loading: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
});
