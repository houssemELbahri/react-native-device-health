import type { EventSubscription } from 'react-native';
import type { DeviceSnapshot, StorageInfo } from './NativeDeviceHealth';

export type MemoryWarningLevel = 'low' | 'critical';

const NOT_SUPPORTED =
  "'react-native-device-health' is only supported on native platforms.";

export function getThermalState(): string {
  throw new Error(NOT_SUPPORTED);
}

export function isLowPowerMode(): boolean {
  throw new Error(NOT_SUPPORTED);
}

export async function getStorageInfo(): Promise<StorageInfo> {
  throw new Error(NOT_SUPPORTED);
}

export async function getCacheSize(): Promise<number> {
  throw new Error(NOT_SUPPORTED);
}

export async function clearCache(): Promise<void> {
  throw new Error(NOT_SUPPORTED);
}

export async function getSnapshot(): Promise<DeviceSnapshot> {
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

export function addMemoryWarningListener(
  _listener: (level: MemoryWarningLevel) => void
): EventSubscription {
  throw new Error(NOT_SUPPORTED);
}
