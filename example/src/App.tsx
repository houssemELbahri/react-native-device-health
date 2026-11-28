import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  addLowPowerModeListener,
  addThermalChangeListener,
  getThermalState,
  isLowPowerMode,
} from 'react-native-device-health';

export default function App() {
  const [thermal, setThermal] = useState(getThermalState());
  const [lowPower, setLowPower] = useState(isLowPowerMode());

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
