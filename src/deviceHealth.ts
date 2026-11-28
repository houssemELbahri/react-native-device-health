import type { EventSubscription } from 'react-native';

const NOT_SUPPORTED =
  "'react-native-device-health' is only supported on native platforms.";

export function getThermalState(): string {
  throw new Error(NOT_SUPPORTED);
}

export function isLowPowerMode(): boolean {
  throw new Error(NOT_SUPPORTED);
}

export function addThermalChangeListener(
  _listener: (state: string) => void
): EventSubscription {
  throw new Error(NOT_SUPPORTED);
}

export function addLowPowerModeListener(
  _listener: (enabled: boolean) => void
): EventSubscription {
  throw new Error(NOT_SUPPORTED);
}
