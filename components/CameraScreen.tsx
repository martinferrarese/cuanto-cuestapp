import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Pressable,
  Animated,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import TextRecognition from '@react-native-ml-kit/text-recognition';
import PriceOverlay from './PriceOverlay';
import { extractPrices, DetectedPrice } from '../utils/priceParser';
import { AppSettings } from '../utils/storage';

const SCAN_INTERVAL_MS = 1000;

interface Props {
  settings: AppSettings;
  onOpenSettings: () => void;
  isActive: boolean;
}

interface FocusPoint {
  x: number;
  y: number;
}

export default function CameraScreen({
  settings,
  onOpenSettings,
  isActive,
}: Props) {
  const cameraRef = useRef<Camera>(null);
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');

  const [prices, setPrices] = useState<DetectedPrice[]>([]);
  const [previewSize, setPreviewSize] = useState({ width: 0, height: 0 });
  const [focusPoint, setFocusPoint] = useState<FocusPoint | null>(null);
  const isProcessing = useRef(false);
  const isMounted = useRef(true);
  const focusTimeout = useRef<ReturnType<typeof setTimeout>>();
  const focusAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  // Auto-captura y procesamiento OCR
  useEffect(() => {
    if (!hasPermission || !device || !isActive) {
      return;
    }

    let interval: ReturnType<typeof setInterval>;

    const timeout = setTimeout(() => {
      interval = setInterval(async () => {
        if (isProcessing.current || !cameraRef.current) return;

        isProcessing.current = true;

        try {
          const snapshot = await cameraRef.current.takeSnapshot({
            quality: 80,
          });

          const snapshotUri = snapshot.path.startsWith('file://')
            ? snapshot.path
            : `file://${snapshot.path}`;

          const result = await TextRecognition.recognize(snapshotUri);

          if (isMounted.current) {
            const segments = result.blocks.flatMap((block) =>
              block.lines.map((line) => ({
                text: line.text,
                frame: line.frame,
              }))
            );

            const detected = extractPrices(segments, settings.numberFormat);
            setPrices(detected);
          }
        } catch (e) {
          // Silenciar errores durante el escaneo continuo
        } finally {
          isProcessing.current = false;
        }
      }, SCAN_INTERVAL_MS);
    }, 800);

    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, [hasPermission, device, isActive, settings.numberFormat]);

  // Tap to focus
  const handleTapToFocus = useCallback(
    async (evt: { nativeEvent: { locationX: number; locationY: number } }) => {
      if (!cameraRef.current || !device?.supportsFocus) return;

      const { locationX, locationY } = evt.nativeEvent;

      setFocusPoint({ x: locationX, y: locationY });

      focusAnim.setValue(1.3);
      Animated.spring(focusAnim, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }).start();

      if (focusTimeout.current) clearTimeout(focusTimeout.current);
      focusTimeout.current = setTimeout(() => {
        if (isMounted.current) setFocusPoint(null);
      }, 2000);

      try {
        await cameraRef.current.focus({ x: locationX, y: locationY });
      } catch (e) {
        // Algunos dispositivos no soportan focus en ciertas condiciones
      }
    },
    [device, focusAnim]
  );

  const handlePreviewLayout = useCallback(
    (e: { nativeEvent: { layout: { width: number; height: number } } }) => {
      const { width, height } = e.nativeEvent.layout;
      setPreviewSize({ width, height });
    },
    []
  );

  if (!hasPermission) {
    return (
      <View style={styles.centered}>
        <Text style={styles.messageTitle}>Acceso a la c&#225;mara</Text>
        <Text style={styles.messageText}>
          Se necesita acceso a la c&#225;mara para leer etiquetas de precios
        </Text>
        <TouchableOpacity
          style={styles.permButton}
          onPress={requestPermission}
        >
          <Text style={styles.permButtonText}>Permitir c&#225;mara</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#00C853" />
        <Text style={styles.messageText}>Cargando c&#225;mara...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container} onLayout={handlePreviewLayout}>
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isActive}
        photo={true}
      />

      {/* Zona táctil para tap-to-focus */}
      <Pressable style={StyleSheet.absoluteFill} onPress={handleTapToFocus} />

      {/* Indicador visual de foco */}
      {focusPoint && (
        <Animated.View
          style={[
            styles.focusIndicator,
            {
              left: focusPoint.x - 30,
              top: focusPoint.y - 30,
              transform: [{ scale: focusAnim }],
            },
          ]}
          pointerEvents="none"
        />
      )}

      {/* Overlays de precios convertidos */}
      <PriceOverlay
        prices={prices}
        settings={settings}
        imageWidth={0}
        imageHeight={0}
        previewWidth={previewSize.width}
        previewHeight={previewSize.height}
      />

      {/* Barra superior */}
      <View style={styles.topBar} pointerEvents="box-none">
        <View style={styles.infoChip}>
          <Text style={styles.infoText}>
            {settings.activeCurrencies.join(', ')} &#8594; ARS
          </Text>
        </View>
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={onOpenSettings}
        >
          <Text style={styles.settingsIcon}>&#9881;</Text>
        </TouchableOpacity>
      </View>

      {/* Indicador cuando no se detectan precios */}
      {prices.length === 0 && (
        <View style={styles.hintContainer} pointerEvents="none">
          <Text style={styles.hintText}>
            Apunt&#225; la c&#225;mara a una etiqueta de precio
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centered: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  messageTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  messageText: {
    color: '#aaa',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  permButton: {
    marginTop: 24,
    backgroundColor: '#00C853',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
  },
  permButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  topBar: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoChip: {
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  infoText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  settingsButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsIcon: {
    fontSize: 22,
    color: '#fff',
  },
  focusIndicator: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FFD600',
  },
  hintContainer: {
    position: 'absolute',
    bottom: 60,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  hintText: {
    color: '#fff',
    fontSize: 15,
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    overflow: 'hidden',
  },
});
