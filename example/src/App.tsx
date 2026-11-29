import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  addLowPowerModeListener,
  addThermalChangeListener,
  getStorageInfo,
  getThermalState,
  isLowPowerMode,
  type StorageInfo,
} from 'react-native-device-health';

export default function App() {
  const [thermal, setThermal] = useState(getThermalState());
  const [lowPower, setLowPower] = useState(isLowPowerMode());
  const [storage, setStorage] = useState<StorageInfo | null>(null);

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
