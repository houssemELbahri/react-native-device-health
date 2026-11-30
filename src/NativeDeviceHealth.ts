import {
  TurboModuleRegistry,
  type TurboModule,
  type CodegenTypes,
} from 'react-native';

export type StorageInfo = {
  free: number;
  total: number;
};

export type DeviceSnapshot = {
  thermal: string;
  lowPowerMode: boolean;
  storage: StorageInfo;
  cacheSize: number;
};

export interface Spec extends TurboModule {
  getThermalState(): string;
  isLowPowerMode(): boolean;
  getStorageInfo(): Promise<StorageInfo>;
  getCacheSize(): Promise<number>;
  clearCache(): Promise<void>;
  getSnapshot(): Promise<DeviceSnapshot>;
  readonly onThermalChange: CodegenTypes.EventEmitter<string>;
  readonly onLowPowerModeChange: CodegenTypes.EventEmitter<boolean>;
  readonly onMemoryWarning: CodegenTypes.EventEmitter<string>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('DeviceHealth');
