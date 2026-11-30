export {
  getThermalState,
  isLowPowerMode,
  getStorageInfo,
  getCacheSize,
  clearCache,
  getSnapshot,
  addThermalChangeListener,
  addLowPowerModeListener,
  addMemoryWarningListener,
} from './deviceHealth';

export { useDeviceHealth } from './useDeviceHealth';

export type { MemoryWarningLevel } from './deviceHealth';
export type { DeviceHealthState, MemoryWarning } from './useDeviceHealth';
export type { DeviceSnapshot, StorageInfo } from './NativeDeviceHealth';
