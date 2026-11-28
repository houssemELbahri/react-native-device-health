import {
  TurboModuleRegistry,
  type TurboModule,
  type CodegenTypes,
} from 'react-native';

export interface Spec extends TurboModule {
  getThermalState(): string; // 'nominal' | 'fair' | 'serious' | 'critical'
  isLowPowerMode(): boolean;
  readonly onThermalChange: CodegenTypes.EventEmitter<string>;
  readonly onLowPowerModeChange: CodegenTypes.EventEmitter<boolean>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('DeviceHealth');
