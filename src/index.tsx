export {
  getThermalState,
  isLowPowerMode,
  getStorageInfo,
  addThermalChangeListener,
  addLowPowerModeListener,
  getCacheSize,
  clearCache,
  getSnapshot,
} from './deviceHealth';

export type { StorageInfo, DeviceSnapshot } from './NativeDeviceHealth';
