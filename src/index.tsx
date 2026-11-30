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

export type { MemoryWarningLevel } from './deviceHealth';
export type { DeviceSnapshot, StorageInfo } from './NativeDeviceHealth';
