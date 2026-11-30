import { useEffect, useState } from 'react';
import { Button, ScrollView, StyleSheet, Text } from 'react-native';
import {
  clearCache,
  getCacheSize,
  getSnapshot,
  getStorageInfo,
  useDeviceHealth,
  type DeviceSnapshot,
  type StorageInfo,
} from 'react-native-device-health';

export default function App() {
  const { thermal, lowPowerMode, lastMemoryWarning } = useDeviceHealth();
  const [storage, setStorage] = useState<StorageInfo | null>(null);
  const [cacheSize, setCacheSize] = useState<number | null>(null);
  const [snapshot, setSnapshot] = useState<DeviceSnapshot | null>(null);

  const loadCacheSize = () => {
    getCacheSize().then(setCacheSize).catch(console.warn);
  };

  useEffect(() => {
    getStorageInfo().then(setStorage).catch(console.warn);
    loadCacheSize();
  }, []);

  const onClearCache = async () => {
    await clearCache();
    loadCacheSize();
  };

  const onLoadSnapshot = () => {
    getSnapshot().then(setSnapshot).catch(console.warn);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text>Thermal: {thermal}</Text>
      <Text>Low Power Mode: {lowPowerMode ? 'ON' : 'OFF'}</Text>
      <Text>
        Last memory warning:{' '}
        {lastMemoryWarning
          ? `${lastMemoryWarning.level} at ${new Date(lastMemoryWarning.timestamp).toLocaleTimeString()}`
          : 'none'}
      </Text>
      <Text>
        Storage:{' '}
        {storage
          ? `${(storage.free / 1e9).toFixed(1)} GB free of ${(storage.total / 1e9).toFixed(1)} GB`
          : 'loading…'}
      </Text>
      <Text>
        Cache:{' '}
        {cacheSize === null ? 'loading…' : `${(cacheSize / 1e6).toFixed(2)} MB`}
      </Text>
      <Button title="Clear cache" onPress={onClearCache} />
      <Button title="Load snapshot" onPress={onLoadSnapshot} />
      {snapshot && <Text>{JSON.stringify(snapshot, null, 2)}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
});
