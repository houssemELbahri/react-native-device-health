import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import {
  addLowPowerModeListener,
  addMemoryWarningListener,
  addThermalChangeListener,
  getThermalState,
  isLowPowerMode,
  type MemoryWarningLevel,
} from './deviceHealth';

export type MemoryWarning = {
  level: MemoryWarningLevel;
  timestamp: number;
};

export type DeviceHealthState = {
  thermal: string;
  lowPowerMode: boolean;
  lastMemoryWarning: MemoryWarning | null;
};

export function useDeviceHealth(): DeviceHealthState {
  const [thermal, setThermal] = useState(getThermalState);
  const [lowPowerMode, setLowPowerMode] = useState(isLowPowerMode);
  const [lastMemoryWarning, setLastMemoryWarning] =
    useState<MemoryWarning | null>(null);

  useEffect(() => {
    const subscriptions = [
      addThermalChangeListener(setThermal),
      addLowPowerModeListener(setLowPowerMode),
      addMemoryWarningListener((level) =>
        setLastMemoryWarning({ level, timestamp: Date.now() })
      ),
      AppState.addEventListener('change', (state) => {
        if (state === 'active') {
          setThermal(getThermalState());
          setLowPowerMode(isLowPowerMode());
        }
      }),
    ];

    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, []);

  return { thermal, lowPowerMode, lastMemoryWarning };
}
