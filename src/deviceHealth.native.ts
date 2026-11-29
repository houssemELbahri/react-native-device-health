import DeviceHealth, {
  type StorageInfo,
  type DeviceSnapshot,
} from './NativeDeviceHealth';
import type { EventSubscription } from 'react-native';

export function getThermalState(): string {
  return DeviceHealth.getThermalState();
}

export function isLowPowerMode(): boolean {
  return DeviceHealth.isLowPowerMode();
}

export function addThermalChangeListener(
  listener: (state: string) => void
): EventSubscription {
  return DeviceHealth.onThermalChange(listener);
}

export function addLowPowerModeListener(
  listener: (enabled: boolean) => void
): EventSubscription {
  return DeviceHealth.onLowPowerModeChange(listener);
}

export function getStorageInfo(): Promise<StorageInfo> {
  return DeviceHealth.getStorageInfo();
}

export function getCacheSize(): Promise<number> {
  return DeviceHealth.getCacheSize();
}

export function clearCache(): Promise<void> {
  return DeviceHealth.clearCache();
}

export function getSnapshot(): Promise<DeviceSnapshot> {
  return DeviceHealth.getSnapshot();
}
