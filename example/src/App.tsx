import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Button } from 'react-native';
import {
  addLowPowerModeListener,
  addThermalChangeListener,
  getStorageInfo,
  getThermalState,
  isLowPowerMode,
  getCacheSize,
  clearCache,
  getSnapshot,
  type StorageInfo,
  type DeviceSnapshot,
} from 'react-native-device-health';

export default function App() {
  const [thermal, setThermal] = useState(getThermalState());
  const [lowPower, setLowPower] = useState(isLowPowerMode());
  const [storage, setStorage] = useState<StorageInfo | null>(null);
  const [cacheSize, setCacheSize] = useState<number | null>(null);
  const [snapshot, setSnapshot] = useState<DeviceSnapshot | null>(null);

  const loadSnapshot = () => {
    getSnapshot().then(setSnapshot).catch(console.warn);
  };

  const loadCacheSize = () => {
    getCacheSize().then(setCacheSize).catch(console.warn);
  };

  useEffect(loadCacheSize, []);

  const onClearCache = async () => {
    await clearCache();
    loadCacheSize();
  };

  useEffect(() => {
    getStorageInfo().then(setStorage).catch(console.warn);
  }, []);

  useEffect(() => {
    const thermalSub = addThermalChangeListener(setThermal);
    const powerSub = addLowPowerModeListener(setLowPower);
    return () => {
      thermalSub.remove();
      powerSub.remove();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text>Thermal: {thermal}</Text>
      <Text>Low Power Mode: {lowPower ? 'ON' : 'OFF'}</Text>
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
      <Button title="Load snapshot" onPress={loadSnapshot} />
      {snapshot && <Text>{JSON.stringify(snapshot, null, 2)}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
});
