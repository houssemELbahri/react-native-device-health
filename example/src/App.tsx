import { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { getThermalState, isLowPowerMode } from 'react-native-device-health';

export default function App() {
  const [thermal, setThermal] = useState(getThermalState());
  const [lowPower, setLowPower] = useState(isLowPowerMode());

  const refresh = () => {
    setThermal(getThermalState());
    setLowPower(isLowPowerMode());
  };

  return (
    <View style={styles.container}>
      <Text>Thermal: {thermal}</Text>
      <Text>Low Power Mode: {lowPower ? 'ON' : 'OFF'}</Text>
      <Button title="Refresh" onPress={refresh} />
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
