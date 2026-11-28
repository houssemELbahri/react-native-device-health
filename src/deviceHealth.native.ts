import DeviceHealth from './NativeDeviceHealth';

export function getThermalState(): string {
  return DeviceHealth.getThermalState();
}

export function isLowPowerMode(): boolean {
  return DeviceHealth.isLowPowerMode();
}
