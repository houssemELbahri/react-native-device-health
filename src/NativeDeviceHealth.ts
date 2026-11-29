import {
  TurboModuleRegistry,
  type TurboModule,
  type CodegenTypes,
} from 'react-native';

export type StorageInfo = {
  free: number;
  total: number;
};
export interface Spec extends TurboModule {
  getThermalState(): string; // 'nominal' | 'fair' | 'serious' | 'critical'
  isLowPowerMode(): boolean;
  getStorageInfo(): Promise<StorageInfo>;
  getCacheSize(): Promise<number>;
  clearCache(): Promise<void>;
  readonly onThermalChange: CodegenTypes.EventEmitter<string>;
  readonly onLowPowerModeChange: CodegenTypes.EventEmitter<boolean>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('DeviceHealth');
